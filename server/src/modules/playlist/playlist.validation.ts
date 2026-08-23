import { z } from 'zod';
import { PlaylistVisibility } from '@prisma/client';

export const createPlaylistSchema = z.object({
  title: z.string().min(1, 'Title is required').max(200),
  description: z.string().max(1000).optional(),
  visibility: z.nativeEnum(PlaylistVisibility).optional(),
});

export const updatePlaylistSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).nullable().optional(),
  visibility: z.nativeEnum(PlaylistVisibility).optional(),
});

export const addPlaylistItemSchema = z.object({
  resourceId: z.string().min(1, 'resourceId is required'),
});

export const reorderPlaylistItemsSchema = z.object({
  items: z.array(
    z.object({
      id: z.string(),
      position: z.number().int().positive(),
    })
  ).min(1, 'items array must not be empty'),
});
