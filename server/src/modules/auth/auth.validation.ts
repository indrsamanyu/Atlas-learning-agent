import { z } from 'zod';

export const bootstrapUserSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  email: z.string().email('Invalid email address'),
  avatar: z.string().url('Avatar must be a valid URL').optional(),
});

export const updateProfileSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  avatar: z.string().url('Avatar must be a valid URL').nullable().optional(),
});
