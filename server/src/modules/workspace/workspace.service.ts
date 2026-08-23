import { Prisma, WorkspaceStatus, ResourceType, ProgressStatus } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { AppError } from '../../utils/AppError';
import { activityService } from '../activity/activity.service';

/** Verify workspace exists and belongs to the calling user. */
const assertOwnership = async (workspaceId: string, userId: string) => {
  const workspace = await prisma.workspace.findUnique({ where: { id: workspaceId } });
  if (!workspace) throw new AppError('Workspace not found', 404);
  if (workspace.userId !== userId) throw new AppError('Forbidden', 403);
  return workspace;
};

export const workspaceService = {
  async listWorkspaces(
    userId: string,
    status?: WorkspaceStatus,
    page = 1,
    limit = 20
  ) {
    const skip = (page - 1) * limit;
    const where: Prisma.WorkspaceWhereInput = {
      userId,
      ...(status && { status }),
    };

    const [workspaces, total] = await Promise.all([
      prisma.workspace.findMany({
        where,
        skip,
        take: limit,
        orderBy: { updatedAt: 'desc' },
        include: {
          _count: { select: { resources: true, notes: true, tags: true } },
        },
      }),
      prisma.workspace.count({ where }),
    ]);

    return { workspaces, total, page, limit, totalPages: Math.ceil(total / limit) };
  },

  async createWorkspace(
    userId: string,
    data: {
      title: string;
      description?: string;
      coverImage?: string;
      status?: WorkspaceStatus;
      color?: string;
    }
  ) {
    return prisma.workspace.create({
      data: { ...data, userId },
    });
  },

  async getWorkspace(workspaceId: string, userId: string) {
    const workspace = await prisma.workspace.findUnique({
      where: { id: workspaceId },
      include: {
        tags: { include: { tag: true } },
        _count: { select: { resources: true, notes: true } },
      },
    });
    if (!workspace) throw new AppError('Workspace not found', 404);
    if (workspace.userId !== userId) throw new AppError('Forbidden', 403);
    return workspace;
  },

  async updateWorkspace(
    workspaceId: string,
    userId: string,
    data: Prisma.WorkspaceUpdateInput
  ) {
    await assertOwnership(workspaceId, userId);
    return prisma.workspace.update({ where: { id: workspaceId }, data });
  },

  async deleteWorkspace(workspaceId: string, userId: string) {
    await assertOwnership(workspaceId, userId);
    await prisma.workspace.delete({ where: { id: workspaceId } });
  },

  async getWorkspaceResources(
    workspaceId: string,
    userId: string,
    opts: { page: number; limit: number; type?: ResourceType; status?: ProgressStatus }
  ) {
    await assertOwnership(workspaceId, userId);
    const skip = (opts.page - 1) * opts.limit;

    const where: Prisma.WorkspaceResourceWhereInput = {
      workspaceId,
      ...(opts.type && { resource: { type: opts.type } }),
      ...(opts.status && { resource: { currentStatus: opts.status } }),
    };

    const [items, total] = await Promise.all([
      prisma.workspaceResource.findMany({
        where,
        skip,
        take: opts.limit,
        orderBy: { addedAt: 'desc' },
        include: {
          resource: {
            include: { tags: { include: { tag: true } } },
          },
        },
      }),
      prisma.workspaceResource.count({ where }),
    ]);

    return {
      resources: items.map((i) => ({ ...i.resource, addedAt: i.addedAt })),
      total,
      page: opts.page,
      limit: opts.limit,
      totalPages: Math.ceil(total / opts.limit),
    };
  },

  async linkResource(workspaceId: string, resourceId: string, userId: string) {
    await assertOwnership(workspaceId, userId);

    const resource = await prisma.resource.findUnique({ where: { id: resourceId } });
    if (!resource) throw new AppError('Resource not found', 404);
    if (resource.userId !== userId) throw new AppError('Forbidden', 403);

    const link = await prisma.workspaceResource.upsert({
      where: { workspaceId_resourceId: { workspaceId, resourceId } },
      create: { workspaceId, resourceId },
      update: {},
    });

    activityService.log(userId, 'RESOURCE_LINKED', { resourceId, workspaceId });
    return link;
  },

  async unlinkResource(workspaceId: string, resourceId: string, userId: string) {
    await assertOwnership(workspaceId, userId);
    await prisma.workspaceResource.delete({
      where: { workspaceId_resourceId: { workspaceId, resourceId } },
    });
  },

  async getWorkspaceNotes(workspaceId: string, userId: string) {
    await assertOwnership(workspaceId, userId);
    return prisma.note.findMany({
      where: { workspaceId },
      orderBy: { updatedAt: 'desc' },
    });
  },

  async getWorkspaceTags(workspaceId: string, userId: string) {
    await assertOwnership(workspaceId, userId);
    return prisma.workspaceTag.findMany({
      where: { workspaceId },
      include: { tag: true },
    });
  },

  async addTagToWorkspace(workspaceId: string, tagId: string, userId: string) {
    await assertOwnership(workspaceId, userId);

    const tag = await prisma.tag.findUnique({ where: { id: tagId } });
    if (!tag) throw new AppError('Tag not found', 404);
    if (tag.userId !== userId) throw new AppError('Forbidden', 403);

    const result = await prisma.workspaceTag.upsert({
      where: { workspaceId_tagId: { workspaceId, tagId } },
      create: { workspaceId, tagId },
      update: {},
    });

    activityService.log(userId, 'TAG_ADDED', { workspaceId });
    return result;
  },

  async removeTagFromWorkspace(workspaceId: string, tagId: string, userId: string) {
    await assertOwnership(workspaceId, userId);
    await prisma.workspaceTag.delete({
      where: { workspaceId_tagId: { workspaceId, tagId } },
    });
  },
};
