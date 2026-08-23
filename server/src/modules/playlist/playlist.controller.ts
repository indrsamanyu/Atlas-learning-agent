import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/response';
import { playlistService } from './playlist.service';
import {
  createPlaylistSchema,
  updatePlaylistSchema,
  addPlaylistItemSchema,
  reorderPlaylistItemsSchema,
} from './playlist.validation';

export const listPlaylists = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const playlists = await playlistService.listPlaylists(req.user.id);
  sendSuccess(res, playlists);
});

export const createPlaylist = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const body = createPlaylistSchema.parse(req.body);
  const playlist = await playlistService.createPlaylist(req.user.id, body);
  sendSuccess(res, playlist, 201);
});

export const getPlaylist = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const playlist = await playlistService.getPlaylist(req.params.id, req.user.id);
  sendSuccess(res, playlist);
});

export const updatePlaylist = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const body = updatePlaylistSchema.parse(req.body);
  const playlist = await playlistService.updatePlaylist(req.params.id, req.user.id, body);
  sendSuccess(res, playlist);
});

export const deletePlaylist = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  await playlistService.deletePlaylist(req.params.id, req.user.id);
  sendSuccess(res, { deleted: true });
});

export const addItem = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { resourceId } = addPlaylistItemSchema.parse(req.body);
  const item = await playlistService.addItem(req.params.id, resourceId, req.user.id);
  sendSuccess(res, item, 201);
});

export const removeItem = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  await playlistService.removeItem(req.params.id, req.params.itemId, req.user.id);
  sendSuccess(res, { deleted: true });
});

export const reorderItems = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { items } = reorderPlaylistItemsSchema.parse(req.body);
  await playlistService.reorderItems(req.params.id, req.user.id, items);
  sendSuccess(res, { reordered: true });
});
