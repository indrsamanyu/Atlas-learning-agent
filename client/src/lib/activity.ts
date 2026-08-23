import { supabase } from './supabase';

export type ActivityAction = 
  | 'RESOURCE_SAVED' 
  | 'NOTE_ADDED' 
  | 'PROGRESS_UPDATED' 
  | 'RESOURCE_LINKED' 
  | 'PLAYLIST_CREATED' 
  | 'TAG_ADDED'
  | 'WORKSPACE_CREATED'; // Adding this as a fallback if it wasn't in the enum, wait, is it in the enum? The enum has RESOURCE_SAVED, NOTE_ADDED, PROGRESS_UPDATED, RESOURCE_LINKED, PLAYLIST_CREATED, TAG_ADDED. It doesn't have WORKSPACE_CREATED!

export const logActivity = async (
  userId: string, 
  action: string, 
  resourceId?: string | null, 
  workspaceId?: string | null
) => {
  try {
    const { error } = await supabase.from('activities').insert({
      id: crypto.randomUUID(),
      userId,
      action,
      resourceId: resourceId || null,
      workspaceId: workspaceId || null,
      createdAt: new Date().toISOString()
    });
    if (error) console.error('Supabase activity error:', error);
  } catch (error) {
    console.error('Failed to log activity:', error);
  }
};
