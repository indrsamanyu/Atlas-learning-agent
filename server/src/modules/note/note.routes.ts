import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { createNote, getNote, updateNote, deleteNote } from './note.controller';

export const noteRouter = Router();

noteRouter.use(authenticate);

// POST /api/v1/notes — body must include at least one of workspaceId / resourceId
noteRouter.post('/', createNote);
noteRouter.get('/:id', getNote);
noteRouter.patch('/:id', updateNote);
noteRouter.delete('/:id', deleteNote);
