import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { listTags, createTag, updateTag, deleteTag } from './tag.controller';

export const tagRouter = Router();

tagRouter.use(authenticate);

tagRouter.get('/', listTags);
tagRouter.post('/', createTag);
tagRouter.patch('/:id', updateTag);
tagRouter.delete('/:id', deleteTag);
