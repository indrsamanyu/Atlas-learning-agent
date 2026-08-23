import { Prisma, ResourceType, Difficulty, ProgressStatus } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { AppError } from '../../utils/AppError';
import { activityService } from '../activity/activity.service';
import { PromotedFields } from './resource.types';

/**
 * Extract columns that are promoted out of the metadata JSON blob
 * so they can be indexed and filtered directly on the Resource table.
 */
const extractPromotedFields = (
  type: ResourceType,
  metadata?: Record<string, unknown>
): PromotedFields => {
  if (!metadata) return {};
  const out: PromotedFields = {};

  if (type === ResourceType.LEETCODE) {
    const d = metadata.difficulty as string | undefined;
    if (d && Object.values(Difficulty).includes(d as Difficulty)) {
      out.difficulty = d as Difficulty;
    }
  }

  if (type === ResourceType.YOUTUBE) {
    const dur = metadata.durationSeconds as number | undefined;
    if (typeof dur === 'number' && dur > 0) {
      out.durationSeconds = Math.round(dur);
    }
  }

  return out;
};

/** Verify resource exists and belongs to the calling user. */
const assertOwnership = async (resourceId: string, userId: string) => {
  const resource = await prisma.resource.findUnique({ where: { id: resourceId } });
  if (!resource) throw new AppError('Resource not found', 404);
  if (resource.userId !== userId) throw new AppError('Forbidden', 403);
  return resource;
};

export const resourceService = {
  async listResources(
    userId: string,
    opts: {
      type?: ResourceType;
      status?: ProgressStatus;
      favorite?: boolean;
      tagId?: string;
      page: number;
      limit: number;
    }
  ) {
    const skip = (opts.page - 1) * opts.limit;
    const where: Prisma.ResourceWhereInput = {
      userId,
      ...(opts.type && { type: opts.type }),
      ...(opts.status && { currentStatus: opts.status }),
      ...(opts.favorite !== undefined && { favorite: opts.favorite }),
      ...(opts.tagId && { tags: { some: { tagId: opts.tagId } } }),
    };

    const [resources, total] = await Promise.all([
      prisma.resource.findMany({
        where,
        skip,
        take: opts.limit,
        orderBy: { updatedAt: 'desc' },
        include: {
          tags: { include: { tag: true } },
          _count: { select: { notes: true, progress: true } },
        },
      }),
      prisma.resource.count({ where }),
    ]);

    return { resources, total, page: opts.page, limit: opts.limit, totalPages: Math.ceil(total / opts.limit) };
  },

  async createResource(
    userId: string,
    data: {
      title: string;
      type: ResourceType;
      url?: string;
      metadata?: Record<string, unknown>;
      favorite?: boolean;
    }
  ) {
    const promoted = extractPromotedFields(data.type, data.metadata);

    const resource = await prisma.resource.create({
      data: {
        userId,
        title: data.title,
        type: data.type,
        url: data.url ?? null,
        metadata: data.metadata ? (data.metadata as Prisma.InputJsonValue) : undefined,
        favorite: data.favorite ?? false,
        ...promoted,
      },
    });

    activityService.log(userId, 'RESOURCE_SAVED', { resourceId: resource.id });
    return resource;
  },

  async getResource(resourceId: string, userId: string) {
    const resource = await prisma.resource.findUnique({
      where: { id: resourceId },
      include: {
        tags: { include: { tag: true } },
        notes: { orderBy: { updatedAt: 'desc' } },
        progress: { orderBy: { recordedAt: 'desc' }, take: 5 },
        workspaces: {
          include: {
            workspace: { select: { id: true, title: true, color: true, status: true } },
          },
        },
        _count: { select: { progress: true } },
      },
    });

    if (!resource) throw new AppError('Resource not found', 404);
    if (resource.userId !== userId) throw new AppError('Forbidden', 403);
    return resource;
  },

  async updateResource(
    resourceId: string,
    userId: string,
    data: {
      title?: string;
      url?: string | null;
      metadata?: Record<string, unknown>;
      favorite?: boolean;
    }
  ) {
    const existing = await assertOwnership(resourceId, userId);
    const promoted = data.metadata
      ? extractPromotedFields(existing.type, data.metadata)
      : {};

    return prisma.resource.update({
      where: { id: resourceId },
      data: {
        ...(data.title !== undefined && { title: data.title }),
        ...(data.url !== undefined && { url: data.url }),
        ...(data.metadata !== undefined && {
          metadata: data.metadata as Prisma.InputJsonValue,
        }),
        ...(data.favorite !== undefined && { favorite: data.favorite }),
        ...promoted,
      },
    });
  },

  async deleteResource(resourceId: string, userId: string) {
    await assertOwnership(resourceId, userId);
    await prisma.resource.delete({ where: { id: resourceId } });
  },

  async toggleFavorite(resourceId: string, userId: string) {
    const resource = await assertOwnership(resourceId, userId);
    return prisma.resource.update({
      where: { id: resourceId },
      data: { favorite: !resource.favorite },
      select: { id: true, favorite: true },
    });
  },

  async getProgressHistory(resourceId: string, userId: string) {
    await assertOwnership(resourceId, userId);
    return prisma.progress.findMany({
      where: { resourceId },
      orderBy: { recordedAt: 'desc' },
    });
  },

  /**
   * Append a progress entry and update the denormalized currentStatus cache
   * on the Resource row — both in a single transaction.
   */
  async logProgress(
    resourceId: string,
    userId: string,
    data: {
      status: ProgressStatus;
      rating?: number;
      timeSpent?: number;
      note?: string;
    }
  ) {
    await assertOwnership(resourceId, userId);

    const [progressEntry] = await prisma.$transaction([
      prisma.progress.create({ data: { resourceId, ...data } }),
      prisma.resource.update({
        where: { id: resourceId },
        data: {
          currentStatus: data.status,
          lastReviewedAt: new Date(),
        },
      }),
    ]);

    activityService.log(userId, 'PROGRESS_UPDATED', { resourceId });
    return progressEntry;
  },

  async getResourceNotes(resourceId: string, userId: string) {
    await assertOwnership(resourceId, userId);
    return prisma.note.findMany({
      where: { resourceId },
      orderBy: { updatedAt: 'desc' },
    });
  },

  async getResourceTags(resourceId: string, userId: string) {
    await assertOwnership(resourceId, userId);
    return prisma.resourceTag.findMany({
      where: { resourceId },
      include: { tag: true },
    });
  },

  async addTagToResource(resourceId: string, tagId: string, userId: string) {
    await assertOwnership(resourceId, userId);
    const tag = await prisma.tag.findUnique({ where: { id: tagId } });
    if (!tag) throw new AppError('Tag not found', 404);
    if (tag.userId !== userId) throw new AppError('Forbidden', 403);

    const result = await prisma.resourceTag.upsert({
      where: { resourceId_tagId: { resourceId, tagId } },
      create: { resourceId, tagId },
      update: {},
    });

    activityService.log(userId, 'TAG_ADDED', { resourceId });
    return result;
  },

  async removeTagFromResource(resourceId: string, tagId: string, userId: string) {
    await assertOwnership(resourceId, userId);
    await prisma.resourceTag.delete({
      where: { resourceId_tagId: { resourceId, tagId } },
    });
  },
};
