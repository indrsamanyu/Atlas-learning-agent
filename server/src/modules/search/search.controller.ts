import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { searchService } from './search.service';
import { searchQuerySchema } from './search.validation';

export const search = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { q, limit } = searchQuerySchema.parse(req.query);
  const results = await searchService.search(req.user.id, q, limit);
  sendSuccess(res, results);
});
