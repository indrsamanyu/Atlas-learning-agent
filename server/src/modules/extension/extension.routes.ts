import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { getWorkspaces, quickSave, checkUrl, fetchMetadata } from './extension.controller';

export const extensionRouter = Router();

// All extension endpoints require a valid Supabase JWT
extensionRouter.use(authenticate);

// GET  /ext/v1/workspaces — lightweight workspace list
extensionRouter.get('/workspaces', getWorkspaces);

// POST /ext/v1/resources — quick-save a resource
extensionRouter.post('/resources', quickSave);

// GET  /ext/v1/resources/check?url= — duplicate URL check (before /resources/:id)
extensionRouter.get('/resources/check', checkUrl);

// GET  /ext/v1/metadata?url= — fetch OG metadata server-side
extensionRouter.get('/metadata', fetchMetadata);
