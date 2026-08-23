export interface CreateNoteBody {
  workspaceId?: string;
  resourceId?: string;
  content: string;
}

export interface UpdateNoteBody {
  content: string;
}
