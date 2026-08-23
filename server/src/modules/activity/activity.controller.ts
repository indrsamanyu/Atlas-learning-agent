import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { activityService } from './activity.service';

export const getFeed = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const cursor = typeof req.query.cursor === 'string' ? req.query.cursor : undefined;
  const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 20;

  const result = await activityService.getFeed(req.user.id, cursor, limit);
  sendSuccess(res, result);
});
