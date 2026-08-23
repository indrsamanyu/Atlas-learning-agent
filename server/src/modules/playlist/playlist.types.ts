import { PlaylistVisibility } from '@prisma/client';

export interface CreatePlaylistBody {
  title: string;
  description?: string;
  visibility?: PlaylistVisibility;
}

export interface UpdatePlaylistBody {
  title?: string;
  description?: string | null;
  visibility?: PlaylistVisibility;
}

export interface AddPlaylistItemBody {
  resourceId: string;
}

export interface ReorderPlaylistItemsBody {
  items: { id: string; position: number }[];
}
