import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { resourceService } from './resource.service';
import {
  createResourceSchema,
  updateResourceSchema,
  listResourcesQuerySchema,
  logProgressSchema,
} from './resource.validation';

export const listResources = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const query = listResourcesQuerySchema.parse(req.query);
  const result = await resourceService.listResources(req.user.id, query);
  sendSuccess(res, result);
});

export const createResource = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const body = createResourceSchema.parse(req.body);
  const resource = await resourceService.createResource(req.user.id, body);
  sendSuccess(res, resource, 201);
});

export const getResource = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const resource = await resourceService.getResource(req.params.id, req.user.id);
  sendSuccess(res, resource);
});

export const updateResource = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const body = updateResourceSchema.parse(req.body);
  const resource = await resourceService.updateResource(req.params.id, req.user.id, body);
  sendSuccess(res, resource);
});

export const deleteResource = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  await resourceService.deleteResource(req.params.id, req.user.id);
  sendSuccess(res, { deleted: true });
});

export const toggleFavorite = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const result = await resourceService.toggleFavorite(req.params.id, req.user.id);
  sendSuccess(res, result);
});

export const getProgressHistory = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const history = await resourceService.getProgressHistory(req.params.id, req.user.id);
    sendSuccess(res, history);
  }
);

export const logProgress = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const body = logProgressSchema.parse(req.body);
  const entry = await resourceService.logProgress(req.params.id, req.user.id, body);
  sendSuccess(res, entry, 201);
});

export const getResourceNotes = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const notes = await resourceService.getResourceNotes(req.params.id, req.user.id);
    sendSuccess(res, notes);
  }
);

export const getResourceTags = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const tags = await resourceService.getResourceTags(req.params.id, req.user.id);
  sendSuccess(res, tags);
});

export const addTagToResource = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const result = await resourceService.addTagToResource(
      req.params.id,
      req.params.tagId,
      req.user.id
    );
    sendSuccess(res, result, 201);
  }
);

export const removeTagFromResource = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    await resourceService.removeTagFromResource(req.params.id, req.params.tagId, req.user.id);
    sendSuccess(res, { removed: true });
  }
);
