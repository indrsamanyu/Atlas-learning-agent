import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { getFeed } from './activity.controller';

export const activityRouter = Router();

activityRouter.use(authenticate);

// GET /api/v1/activities?cursor=<id>&limit=<n>
activityRouter.get('/', getFeed);
