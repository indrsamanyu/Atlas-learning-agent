import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { workspaceService } from './workspace.service';
import {
  createWorkspaceSchema,
  updateWorkspaceSchema,
  listWorkspacesQuerySchema,
  listResourcesInWorkspaceQuerySchema,
} from './workspace.validation';

export const listWorkspaces = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const query = listWorkspacesQuerySchema.parse(req.query);
  const result = await workspaceService.listWorkspaces(
    req.user.id,
    query.status,
    query.page,
    query.limit
  );
  sendSuccess(res, result);
});

export const createWorkspace = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const body = createWorkspaceSchema.parse(req.body);
  const workspace = await workspaceService.createWorkspace(req.user.id, body);
  sendSuccess(res, workspace, 201);
});

export const getWorkspace = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const workspace = await workspaceService.getWorkspace(req.params.id, req.user.id);
  sendSuccess(res, workspace);
});

export const updateWorkspace = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const body = updateWorkspaceSchema.parse(req.body);
  const workspace = await workspaceService.updateWorkspace(req.params.id, req.user.id, body);
  sendSuccess(res, workspace);
});

export const deleteWorkspace = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  await workspaceService.deleteWorkspace(req.params.id, req.user.id);
  sendSuccess(res, { deleted: true });
});

export const getWorkspaceResources = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const query = listResourcesInWorkspaceQuerySchema.parse(req.query);
    const result = await workspaceService.getWorkspaceResources(
      req.params.id,
      req.user.id,
      query
    );
    sendSuccess(res, result);
  }
);

export const linkResource = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const link = await workspaceService.linkResource(
    req.params.id,
    req.params.resourceId,
    req.user.id
  );
  sendSuccess(res, link, 201);
});

export const unlinkResource = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  await workspaceService.unlinkResource(req.params.id, req.params.resourceId, req.user.id);
  sendSuccess(res, { unlinked: true });
});

export const getWorkspaceNotes = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const notes = await workspaceService.getWorkspaceNotes(req.params.id, req.user.id);
    sendSuccess(res, notes);
  }
);

export const getWorkspaceTags = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const tags = await workspaceService.getWorkspaceTags(req.params.id, req.user.id);
    sendSuccess(res, tags);
  }
);

export const addTagToWorkspace = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const result = await workspaceService.addTagToWorkspace(
      req.params.id,
      req.params.tagId,
      req.user.id
    );
    sendSuccess(res, result, 201);
  }
);

export const removeTagFromWorkspace = asyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    await workspaceService.removeTagFromWorkspace(req.params.id, req.params.tagId, req.user.id);
    sendSuccess(res, { removed: true });
  }
);
