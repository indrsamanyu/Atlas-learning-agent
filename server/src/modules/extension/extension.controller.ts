import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { extensionService } from './extension.service';
import {
  quickSaveSchema,
  metadataQuerySchema,
  checkUrlQuerySchema,
} from './extension.validation';

/** GET /ext/v1/workspaces — lightweight workspace list for dropdowns */
export const getWorkspaces = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const workspaces = await extensionService.getWorkspaces(req.user.id);
  sendSuccess(res, workspaces);
});

/** POST /ext/v1/resources — quick-save a resource from the extension */
export const quickSave = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const body = quickSaveSchema.parse(req.body);
  const resource = await extensionService.quickSave(req.user.id, body);
  sendSuccess(res, resource, 201);
});

/** GET /ext/v1/resources/check?url= — check if URL is already saved */
export const checkUrl = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { url } = checkUrlQuerySchema.parse(req.query);
  const result = await extensionService.checkUrl(req.user.id, url);
  sendSuccess(res, result);
});

/** GET /ext/v1/metadata?url= — fetch OG metadata for a URL server-side */
export const fetchMetadata = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { url } = metadataQuerySchema.parse(req.query);
  const metadata = await extensionService.fetchOgMetadata(url);
  sendSuccess(res, metadata);
});
