import { z } from 'zod';
import { WorkspaceStatus, ResourceType, ProgressStatus } from '@prisma/client';

export const createWorkspaceSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(1000).optional(),
  coverImage: z.string().url('Cover image must be a valid URL').optional(),
  status: z.nativeEnum(WorkspaceStatus).optional(),
  color: z.string().max(50).optional(),
});

export const updateWorkspaceSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).nullable().optional(),
  coverImage: z.string().url().nullable().optional(),
  status: z.nativeEnum(WorkspaceStatus).optional(),
  color: z.string().max(50).nullable().optional(),
});

export const listWorkspacesQuerySchema = z.object({
  status: z.nativeEnum(WorkspaceStatus).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

export const listResourcesInWorkspaceQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  type: z.nativeEnum(ResourceType).optional(),
  status: z.nativeEnum(ProgressStatus).optional(),
});
