import { WorkspaceStatus } from '@prisma/client';

export interface CreateWorkspaceBody {
  title: string;
  description?: string;
  coverImage?: string;
  status?: WorkspaceStatus;
  color?: string;
}

export interface UpdateWorkspaceBody {
  title?: string;
  description?: string | null;
  coverImage?: string | null;
  status?: WorkspaceStatus;
  color?: string | null;
}

export interface ListWorkspacesQuery {
  status?: WorkspaceStatus;
  page?: number;
  limit?: number;
}

export interface ListResourcesInWorkspaceQuery {
  page?: number;
  limit?: number;
  type?: string;
  status?: string;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
