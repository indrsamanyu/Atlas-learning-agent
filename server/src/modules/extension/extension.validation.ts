import { z } from 'zod';
import { ResourceType } from '@prisma/client';

export const quickSaveSchema = z.object({
  title: z.string().min(1).max(500),
  url: z.string().url('URL must be valid'),
  type: z.nativeEnum(ResourceType).default(ResourceType.WEBSITE),
  metadata: z.record(z.unknown()).optional(),
  workspaceId: z.string().optional(),
});

export const metadataQuerySchema = z.object({
  url: z.string().url('URL must be valid'),
});

export const checkUrlQuerySchema = z.object({
  url: z.string().url('URL must be valid'),
});
