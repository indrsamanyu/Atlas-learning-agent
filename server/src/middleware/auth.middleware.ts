import { Request, Response, NextFunction } from 'express';
import { supabaseAdmin } from '../lib/supabase';
import { prisma } from '../lib/prisma';
import { AppError } from '../utils/AppError';

/**
 * JWT authentication middleware.
 *
 * 1. Extracts the Bearer token from the Authorization header.
 * 2. Verifies it with Supabase (handles expiry, signature, etc.).
 * 3. Looks up the corresponding Prisma User row via supabaseId.
 * 4. Attaches req.user = { id, supabaseId, email } for downstream handlers.
 */
export const authenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      throw new AppError('Missing or invalid Authorization header', 401);
    }

    const token = authHeader.slice(7);

    const {
      data: { user: supabaseUser },
      error,
    } = await supabaseAdmin.auth.getUser(token);

    if (error || !supabaseUser) {
      throw new AppError('Invalid or expired token', 401);
    }

    const prismaUser = await prisma.user.findUnique({
      where: { supabaseId: supabaseUser.id },
      select: { id: true, supabaseId: true, email: true },
    });

    if (!prismaUser) {
      throw new AppError(
        'User profile not found. Please call POST /api/v1/auth/me to initialise your account.',
        401
      );
    }

    req.user = {
      id: prismaUser.id,
      supabaseId: prismaUser.supabaseId,
      email: prismaUser.email,
    };

    next();
  } catch (err) {
    next(err);
  }
};
