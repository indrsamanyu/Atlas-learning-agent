import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { authService } from './auth.service';
import { bootstrapUserSchema, updateProfileSchema } from './auth.validation';
import { supabaseAdmin } from '../../lib/supabase';
import { AppError } from '../../utils/AppError';

/**
 * POST /api/v1/auth/me
 * Called right after Supabase sign-in to create/sync the Prisma user record.
 * Does its own token verification (no authenticate middleware, since the user
 * row may not exist yet).
 */
export const bootstrapUser = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    throw new AppError('Missing Authorization header', 401);
  }

  const token = authHeader.slice(7);
  const {
    data: { user: supabaseUser },
    error,
  } = await supabaseAdmin.auth.getUser(token);

  if (error || !supabaseUser) {
    throw new AppError('Invalid or expired token', 401);
  }

  const body = bootstrapUserSchema.parse(req.body);
  const user = await authService.upsertUser(
    supabaseUser.id,
    body.name,
    body.email,
    body.avatar
  );

  sendSuccess(res, user, 201);
});

/** GET /api/v1/auth/me */
export const getProfile = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const user = await authService.getUserProfile(req.user.id);
  sendSuccess(res, user);
});

/** PATCH /api/v1/auth/me */
export const updateProfile = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const body = updateProfileSchema.parse(req.body);
  const user = await authService.updateUserProfile(req.user.id, body);
  sendSuccess(res, user);
});
