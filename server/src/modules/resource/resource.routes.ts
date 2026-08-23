import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import * as ctrl from './resource.controller';

export const resourceRouter = Router();

resourceRouter.use(authenticate);

// Core CRUD
resourceRouter.get('/', ctrl.listResources);
resourceRouter.post('/', ctrl.createResource);
resourceRouter.get('/:id', ctrl.getResource);
resourceRouter.patch('/:id', ctrl.updateResource);
resourceRouter.delete('/:id', ctrl.deleteResource);

// Favorite
resourceRouter.patch('/:id/favorite', ctrl.toggleFavorite);

// Progress tracking
resourceRouter.get('/:id/progress', ctrl.getProgressHistory);
resourceRouter.post('/:id/progress', ctrl.logProgress);

// Notes
resourceRouter.get('/:id/notes', ctrl.getResourceNotes);

// Tags
resourceRouter.get('/:id/tags', ctrl.getResourceTags);
resourceRouter.post('/:id/tags/:tagId', ctrl.addTagToResource);
resourceRouter.delete('/:id/tags/:tagId', ctrl.removeTagFromResource);
