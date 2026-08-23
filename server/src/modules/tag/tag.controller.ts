import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { tagService } from './tag.service';
import { createTagSchema, updateTagSchema } from './tag.validation';

export const listTags = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const tags = await tagService.listTags(req.user.id);
  sendSuccess(res, tags);
});

export const createTag = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const body = createTagSchema.parse(req.body);
  const tag = await tagService.createTag(req.user.id, body);
  sendSuccess(res, tag, 201);
});

export const updateTag = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const body = updateTagSchema.parse(req.body);
  const tag = await tagService.updateTag(req.params.id, req.user.id, body);
  sendSuccess(res, tag);
});

export const deleteTag = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  await tagService.deleteTag(req.params.id, req.user.id);
  sendSuccess(res, { deleted: true });
});
