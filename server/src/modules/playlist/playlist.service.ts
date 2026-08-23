import { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { AppError } from '../../utils/AppError';
import { activityService } from '../activity/activity.service';

const assertOwnership = async (playlistId: string, userId: string) => {
  const playlist = await prisma.playlist.findUnique({ where: { id: playlistId } });
  if (!playlist) throw new AppError('Playlist not found', 404);
  if (playlist.userId !== userId) throw new AppError('Forbidden', 403);
  return playlist;
};

export const playlistService = {
  async listPlaylists(userId: string) {
    return prisma.playlist.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      include: { _count: { select: { items: true } } },
    });
  },

  async createPlaylist(
    userId: string,
    data: { title: string; description?: string; visibility?: Prisma.PlaylistCreateInput['visibility'] }
  ) {
    const playlist = await prisma.playlist.create({
      data: { userId, ...data },
    });
    activityService.log(userId, 'PLAYLIST_CREATED');
    return playlist;
  },

  async getPlaylist(playlistId: string, userId: string) {
    const playlist = await prisma.playlist.findUnique({
      where: { id: playlistId },
      include: {
        items: {
          orderBy: { position: 'asc' },
          include: {
            resource: {
              include: { tags: { include: { tag: true } } },
            },
          },
        },
      },
    });
    if (!playlist) throw new AppError('Playlist not found', 404);
    if (playlist.userId !== userId) throw new AppError('Forbidden', 403);
    return playlist;
  },

  async updatePlaylist(
    playlistId: string,
    userId: string,
    data: { title?: string; description?: string | null; visibility?: Prisma.PlaylistUpdateInput['visibility'] }
  ) {
    await assertOwnership(playlistId, userId);
    return prisma.playlist.update({ where: { id: playlistId }, data });
  },

  async deletePlaylist(playlistId: string, userId: string) {
    await assertOwnership(playlistId, userId);
    await prisma.playlist.delete({ where: { id: playlistId } });
  },

  async addItem(playlistId: string, resourceId: string, userId: string) {
    await assertOwnership(playlistId, userId);

    const resource = await prisma.resource.findUnique({ where: { id: resourceId } });
    if (!resource) throw new AppError('Resource not found', 404);
    if (resource.userId !== userId) throw new AppError('Forbidden', 403);

    // Append at the end by finding the current max position
    const lastItem = await prisma.playlistItem.findFirst({
      where: { playlistId },
      orderBy: { position: 'desc' },
      select: { position: true },
    });
    const position = (lastItem?.position ?? 0) + 1;

    return prisma.playlistItem.create({
      data: { playlistId, resourceId, position },
      include: { resource: { select: { id: true, title: true, type: true } } },
    });
  },

  async removeItem(playlistId: string, itemId: string, userId: string) {
    await assertOwnership(playlistId, userId);
    const item = await prisma.playlistItem.findUnique({ where: { id: itemId } });
    if (!item || item.playlistId !== playlistId) throw new AppError('Item not found', 404);
    await prisma.playlistItem.delete({ where: { id: itemId } });
  },

  /**
   * Atomically reorder playlist items.
   *
   * Strategy: shift all to large negative positions first to avoid the
   * unique(playlistId, position) constraint firing during intermediate states,
   * then set final positions — all inside a single transaction.
   */
  async reorderItems(
    playlistId: string,
    userId: string,
    items: { id: string; position: number }[]
  ) {
    await assertOwnership(playlistId, userId);

    await prisma.$transaction(async (tx) => {
      // Phase 1: move all to negatives to vacate position slots
      for (const item of items) {
        await tx.playlistItem.update({
          where: { id: item.id },
          data: { position: -(item.position + 100_000) },
        });
      }
      // Phase 2: set final positions
      for (const item of items) {
        await tx.playlistItem.update({
          where: { id: item.id },
          data: { position: item.position },
        });
      }
    });
  },
};
