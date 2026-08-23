import { ResourceType, Difficulty, ProgressStatus } from '@prisma/client';

export interface CreateResourceBody {
  title: string;
  type: ResourceType;
  url?: string;
  metadata?: Record<string, unknown>;
  favorite?: boolean;
}

export interface UpdateResourceBody {
  title?: string;
  url?: string | null;
  metadata?: Record<string, unknown>;
  favorite?: boolean;
}

export interface ListResourcesQuery {
  type?: ResourceType;
  status?: ProgressStatus;
  favorite?: boolean;
  tagId?: string;
  page: number;
  limit: number;
}

export interface LogProgressBody {
  status: ProgressStatus;
  rating?: number;
  timeSpent?: number;
  note?: string;
}

export interface PromotedFields {
  difficulty?: Difficulty;
  durationSeconds?: number;
}
