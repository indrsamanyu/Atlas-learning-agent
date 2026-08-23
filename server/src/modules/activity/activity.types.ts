import { ActivityAction } from '@prisma/client';

export interface ActivityFeedItem {
  id: string;
  userId: string;
  action: ActivityAction;
  resourceId: string | null;
  workspaceId: string | null;
  createdAt: Date;
  resource: { id: string; title: string; type: string } | null;
  workspace: { id: string; title: string; color: string | null } | null;
}

export interface ActivityFeedResult {
  activities: ActivityFeedItem[];
  nextCursor: string | undefined;
  hasMore: boolean;
}

export interface ActivityFeedQuery {
  cursor?: string;
  limit?: number;
}
