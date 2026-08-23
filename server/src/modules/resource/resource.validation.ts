import { z } from 'zod';
import { ResourceType, ProgressStatus } from '@prisma/client';

export const createResourceSchema = z.object({
  title: z.string().min(1, 'Title is required').max(500),
  type: z.nativeEnum(ResourceType),
  url: z.string().url('URL must be a valid URL').optional(),
  metadata: z.record(z.unknown()).optional(),
  favorite: z.boolean().optional(),
});

export const updateResourceSchema = z.object({
  title: z.string().min(1).max(500).optional(),
  url: z.string().url().nullable().optional(),
  metadata: z.record(z.unknown()).optional(),
  favorite: z.boolean().optional(),
});

export const listResourcesQuerySchema = z.object({
  type: z.nativeEnum(ResourceType).optional(),
  status: z.nativeEnum(ProgressStatus).optional(),
  favorite: z
    .string()
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),
  tagId: z.string().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

export const logProgressSchema = z.object({
  status: z.nativeEnum(ProgressStatus),
  rating: z.number().int().min(1).max(5).optional(),
  timeSpent: z.number().int().positive().optional(),
  note: z.string().max(2000).optional(),
});
