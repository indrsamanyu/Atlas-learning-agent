import React, { useState } from 'react';
import { X, Trash2, AlertTriangle, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Button } from '../ui/Button';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  playlistId: string;
  playlistTitle: string;
  onDeleted: () => void;
}

export const DeletePlaylistModal = ({ isOpen, onClose, playlistId, playlistTitle, onDeleted }: Props) => {
  const [deleteResources, setDeleteResources] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      if (deleteResources) {
        // Find all resources associated with this playlist
        const { data: items } = await supabase
          .from('playlist_items')
          .select('resourceId')
          .eq('playlistId', playlistId);

        if (items && items.length > 0) {
          const resourceIds = items.map(item => item.resourceId);
          // Delete those resources (playlist_items will cascade)
          await supabase
            .from('resources')
            .delete()
            .in('id', resourceIds);
        }
      }

      // Delete the playlist (playlist_items will cascade regardless)
      await supabase
        .from('playlists')
        .delete()
        .eq('id', playlistId);

      onDeleted();
      onClose();
    } catch (err) {
      console.error('Error deleting playlist:', err);
      alert('Failed to delete playlist.');
    } finally {
      setIsDeleting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div 
        className="bg-[#0A0A0A] border border-[#27272A] rounded-[16px] w-full max-w-md shadow-2xl overflow-hidden flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-[#1C1C1F]">
          <h2 className="text-[#FAFAFA] font-medium text-lg flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-400" />
            Delete Playlist
          </h2>
          <button onClick={onClose} className="text-[#71717A] hover:text-[#FAFAFA] transition">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6">
          <p className="text-[#A1A1AA] text-sm mb-6">
            Are you sure you want to delete <strong className="text-[#FAFAFA]">{playlistTitle}</strong>?
          </p>

          <div className="space-y-3 mb-6">
            <label 
              className={`flex items-start gap-3 p-3 rounded-[8px] border cursor-pointer transition ${!deleteResources ? 'bg-[#111111] border-[#3F3F46]' : 'bg-[#050505] border-[#27272A] hover:border-[#3F3F46]'}`}
              onClick={() => setDeleteResources(false)}
            >
              <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${!deleteResources ? 'border-white' : 'border-[#52525B]'}`}>
                {!deleteResources && <div className="w-2 h-2 rounded-full bg-white" />}
              </div>
              <div>
                <p className="text-[#FAFAFA] text-sm font-medium">Keep Resources</p>
                <p className="text-[#71717A] text-xs mt-0.5">The playlist will be removed, but all its resources will remain in your library.</p>
              </div>
            </label>

            <label 
              className={`flex items-start gap-3 p-3 rounded-[8px] border cursor-pointer transition ${deleteResources ? 'bg-red-500/10 border-red-500/50' : 'bg-[#050505] border-[#27272A] hover:border-[#3F3F46]'}`}
              onClick={() => setDeleteResources(true)}
            >
              <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${deleteResources ? 'border-red-400' : 'border-[#52525B]'}`}>
                {deleteResources && <div className="w-2 h-2 rounded-full bg-red-400" />}
              </div>
              <div>
                <p className="text-[#FAFAFA] text-sm font-medium">Delete Everything</p>
                <p className="text-[#71717A] text-xs mt-0.5">Delete the playlist AND permanently delete all resources inside it.</p>
              </div>
            </label>
          </div>

          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button>
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="flex-1 bg-red-500 hover:bg-red-600 text-white font-medium h-11 rounded-[12px] flex items-center justify-center gap-2 transition disabled:opacity-50"
            >
              {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
