import { z } from 'zod';

export const createNoteSchema = z
  .object({
    workspaceId: z.string().optional(),
    resourceId: z.string().optional(),
    content: z.string().min(1, 'Content is required'),
  })
  .refine((data) => data.workspaceId || data.resourceId, {
    message: 'At least one of workspaceId or resourceId must be provided',
    path: ['workspaceId'],
  });

export const updateNoteSchema = z.object({
  content: z.string().min(1, 'Content is required'),
});
