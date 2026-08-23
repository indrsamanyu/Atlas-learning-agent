import { ActivityAction } from '@prisma/client';
import { prisma } from '../../lib/prisma';

export const activityService = {
  /**
   * Fire-and-forget activity log insert.
   * Errors are caught and logged — activity logging must never break the main flow.
   */
  log(
    userId: string,
    action: ActivityAction,
    opts: { resourceId?: string; workspaceId?: string } = {}
  ): void {
    prisma.activity
      .create({
        data: {
          userId,
          action,
          resourceId: opts.resourceId ?? null,
          workspaceId: opts.workspaceId ?? null,
        },
      })
      .catch((err) => console.error('[Activity Log Error]', err));
  },

  /**
   * Cursor-based activity feed for a user.
   * Returns at most `limit` items and a `nextCursor` for the next page.
   */
  async getFeed(userId: string, cursor?: string, limit = 20) {
    const take = limit + 1; // fetch one extra to detect if there are more pages

    const activities = await prisma.activity.findMany({
      where: { userId },
      take,
      ...(cursor && { skip: 1, cursor: { id: cursor } }),
      orderBy: { createdAt: 'desc' },
      include: {
        resource: { select: { id: true, title: true, type: true } },
        workspace: { select: { id: true, title: true, color: true } },
      },
    });

    const hasMore = activities.length > limit;
    const items = hasMore ? activities.slice(0, -1) : activities;
    const nextCursor = hasMore ? items[items.length - 1]?.id : undefined;

    return { activities: items, nextCursor, hasMore };
  },
};
