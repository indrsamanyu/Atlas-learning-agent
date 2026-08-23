import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import * as ctrl from './playlist.controller';

export const playlistRouter = Router();

playlistRouter.use(authenticate);

// Playlist CRUD
playlistRouter.get('/', ctrl.listPlaylists);
playlistRouter.post('/', ctrl.createPlaylist);
playlistRouter.get('/:id', ctrl.getPlaylist);
playlistRouter.patch('/:id', ctrl.updatePlaylist);
playlistRouter.delete('/:id', ctrl.deletePlaylist);

// Item management
playlistRouter.post('/:id/items', ctrl.addItem);
playlistRouter.delete('/:id/items/:itemId', ctrl.removeItem);

// Reorder — accepts { items: [{id, position}] }
playlistRouter.patch('/:id/items/reorder', ctrl.reorderItems);
