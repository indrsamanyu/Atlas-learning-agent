import React, { useState, useEffect } from 'react';
import { X, Search, ListOrdered, Check } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/Button';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  workspaceId: string;
  onLinked: () => void;
  existingPlaylistIds: string[];
}

export const LinkPlaylistModal = ({ isOpen, onClose, workspaceId, onLinked, existingPlaylistIds }: Props) => {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [playlists, setPlaylists] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && user) {
      fetchPlaylists();
    }
  }, [isOpen, user, query]);

  const fetchPlaylists = async () => {
    try {
      setLoading(true);
      let q = supabase
        .from('playlists')
        .select('*, items:playlist_items(count)')
        .eq('userId', user?.id)
        .order('updatedAt', { ascending: false })
        .limit(20);

      if (query.trim()) {
        q = q.ilike('title', `%${query.trim()}%`);
      }

      const { data } = await q;
      if (data) setPlaylists(data);
    } catch (err) {
      console.error('Error fetching playlists:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLink = async (playlistId: string) => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from('workspace_playlists')
        .insert({
          workspaceId,
          playlistId,
        });

      if (error) throw error;
      onLinked();
      onClose();
    } catch (err) {
      console.error('Error linking playlist:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div 
        className="bg-[#0A0A0A] border border-[#27272A] rounded-[16px] w-full max-w-md shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-[#1C1C1F] shrink-0">
          <h2 className="text-[#FAFAFA] font-medium text-lg">Add Playlist to Workspace</h2>
          <button onClick={onClose} className="text-[#71717A] hover:text-[#FAFAFA] transition">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-4 border-b border-[#1C1C1F] shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoFocus
              placeholder="Search your playlists..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              className="w-full bg-[#050505] border border-[#27272A] focus:border-[#3F3F46] rounded-[8px] h-10 pl-9 pr-4 text-[#FAFAFA] text-sm outline-none transition"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {loading && playlists.length === 0 ? (
            <div className="text-center text-[#71717A] text-sm py-8">Searching...</div>
          ) : playlists.length === 0 ? (
            <div className="text-center text-[#71717A] text-sm py-8">No playlists found.</div>
          ) : (
            playlists.map(playlist => {
              const isAlreadyLinked = existingPlaylistIds.includes(playlist.id);
              return (
                <div 
                  key={playlist.id} 
                  className={`flex items-center justify-between p-3 rounded-[8px] border ${isAlreadyLinked ? 'bg-[#050505] border-[#1C1C1F] opacity-60' : 'bg-[#0D0D0D] border-[#27272A] hover:border-[#3F3F46] cursor-pointer transition'}`}
                  onClick={() => !isAlreadyLinked && handleLink(playlist.id)}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-[6px] bg-[#111111] flex items-center justify-center shrink-0">
                      <ListOrdered className="w-4 h-4 text-[#A1A1AA]" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[#FAFAFA] text-sm font-medium">{playlist.title}</span>
                      <span className="text-[#71717A] text-xs">{playlist.items?.[0]?.count || 0} resources</span>
                    </div>
                  </div>
                  {isAlreadyLinked ? (
                    <span className="text-[#52525B] text-xs flex items-center gap-1">
                      <Check className="w-3 h-3" /> Added
                    </span>
                  ) : (
                    <Button variant="secondary" size="sm" onClick={(e) => { e.stopPropagation(); handleLink(playlist.id); }}>
                      Add
                    </Button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
