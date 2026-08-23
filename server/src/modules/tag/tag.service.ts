import { prisma } from '../../lib/prisma';
import { AppError } from '../../utils/AppError';

const assertOwnership = async (tagId: string, userId: string) => {
  const tag = await prisma.tag.findUnique({ where: { id: tagId } });
  if (!tag) throw new AppError('Tag not found', 404);
  if (tag.userId !== userId) throw new AppError('Forbidden', 403);
  return tag;
};

export const tagService = {
  async listTags(userId: string) {
    return prisma.tag.findMany({
      where: { userId },
      orderBy: { name: 'asc' },
      include: {
        _count: { select: { workspaces: true, resources: true } },
      },
    });
  },

  async createTag(userId: string, data: { name: string; color?: string }) {
    return prisma.tag.create({
      data: { userId, ...data },
    });
  },

  async updateTag(
    tagId: string,
    userId: string,
    data: { name?: string; color?: string | null }
  ) {
    await assertOwnership(tagId, userId);
    return prisma.tag.update({ where: { id: tagId }, data });
  },

  async deleteTag(tagId: string, userId: string) {
    await assertOwnership(tagId, userId);
    // Cascade removes WorkspaceTag and ResourceTag rows via Prisma schema
    await prisma.tag.delete({ where: { id: tagId } });
  },
};
