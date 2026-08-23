import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { search } from './search.controller';

export const searchRouter = Router();

searchRouter.use(authenticate);

// GET /api/v1/search?q=<query>&limit=<n>
searchRouter.get('/', search);
