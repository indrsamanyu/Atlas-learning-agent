import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { bootstrapUser, getProfile, updateProfile } from './auth.controller';

export const authRouter = Router();

// POST /api/v1/auth/me — no authenticate middleware (user row may not exist yet)
authRouter.post('/me', bootstrapUser);

// GET  /api/v1/auth/me
authRouter.get('/me', authenticate, getProfile);

// PATCH /api/v1/auth/me
authRouter.patch('/me', authenticate, updateProfile);
