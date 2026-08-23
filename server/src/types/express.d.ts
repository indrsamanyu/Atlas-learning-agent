import 'express';

declare global {
  namespace Express {
    interface Request {
      /** Populated by the authenticate middleware for every protected route. */
      user: {
        /** Prisma User.id (CUID) — use this as the userId in all DB queries. */
        id: string;
        /** Supabase auth.users UUID — used only for auth bridging. */
        supabaseId: string;
        email: string;
      };
    }
  }
}
