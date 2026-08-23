import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import * as ctrl from './workspace.controller';

export const workspaceRouter = Router();

workspaceRouter.use(authenticate);

// Core CRUD
workspaceRouter.get('/', ctrl.listWorkspaces);
workspaceRouter.post('/', ctrl.createWorkspace);
workspaceRouter.get('/:id', ctrl.getWorkspace);
workspaceRouter.patch('/:id', ctrl.updateWorkspace);
workspaceRouter.delete('/:id', ctrl.deleteWorkspace);

// Resource membership
workspaceRouter.get('/:id/resources', ctrl.getWorkspaceResources);
workspaceRouter.post('/:id/resources/:resourceId', ctrl.linkResource);
workspaceRouter.delete('/:id/resources/:resourceId', ctrl.unlinkResource);

// Notes
workspaceRouter.get('/:id/notes', ctrl.getWorkspaceNotes);

// Tags
workspaceRouter.get('/:id/tags', ctrl.getWorkspaceTags);
workspaceRouter.post('/:id/tags/:tagId', ctrl.addTagToWorkspace);
workspaceRouter.delete('/:id/tags/:tagId', ctrl.removeTagFromWorkspace);
