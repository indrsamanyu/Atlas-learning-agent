import { prisma } from '../../lib/prisma';

/**
 * Cross-entity full-text search using Prisma's `contains` with `mode: insensitive`.
 *
 * Designed as a swappable service: replace the Prisma implementation here with
 * a semantic search provider (e.g. pgvector, Pinecone) without touching routes
 * or controllers.
 */
export const searchService = {
  async search(userId: string, query: string, limit = 10) {
    const q = query.trim();
    if (!q) return { workspaces: [], resources: [], notes: [] };

    const [workspaces, resources, notes] = await Promise.all([
      // Workspaces — match on title or description
      prisma.workspace.findMany({
        where: {
          userId,
          OR: [
            { title: { contains: q, mode: 'insensitive' } },
            { description: { contains: q, mode: 'insensitive' } },
          ],
        },
        take: limit,
        orderBy: { updatedAt: 'desc' },
        select: {
          id: true,
          title: true,
          description: true,
          color: true,
          status: true,
          updatedAt: true,
        },
      }),

      // Resources — match on title
      prisma.resource.findMany({
        where: {
          userId,
          title: { contains: q, mode: 'insensitive' },
        },
        take: limit,
        orderBy: { updatedAt: 'desc' },
        select: {
          id: true,
          title: true,
          type: true,
          url: true,
          currentStatus: true,
          favorite: true,
          updatedAt: true,
        },
      }),

      // Notes — match on content; ownership resolved through workspace or resource
      prisma.note.findMany({
        where: {
          content: { contains: q, mode: 'insensitive' },
          OR: [
            { workspace: { userId } },
            { resource: { userId } },
          ],
        },
        take: limit,
        orderBy: { updatedAt: 'desc' },
        select: {
          id: true,
          content: true,
          workspaceId: true,
          resourceId: true,
          updatedAt: true,
        },
      }),
    ]);

    return { workspaces, resources, notes };
  },
};
