import { prisma } from '../../lib/prisma';
import { AppError } from '../../utils/AppError';

export const authService = {
  /**
   * Upsert a User record after successful Supabase authentication.
   * Called from POST /auth/me on first login (and safe to call on every login).
   */
  async upsertUser(
    supabaseId: string,
    name: string,
    email: string,
    avatar?: string
  ) {
    return prisma.user.upsert({
      where: { supabaseId },
      update: {
        name,
        email,
        ...(avatar !== undefined && { avatar }),
      },
      create: {
        supabaseId,
        name,
        email,
        avatar: avatar ?? null,
      },
    });
  },

  async getUserProfile(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new AppError('User not found', 404);
    return user;
  },

  async updateUserProfile(userId: string, data: { name?: string; avatar?: string | null }) {
    return prisma.user.update({
      where: { id: userId },
      data,
    });
  },
};
