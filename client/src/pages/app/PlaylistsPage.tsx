import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Plus, ListOrdered } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { formatDistanceToNow } from 'date-fns';
import { CreatePlaylistModal } from '../../components/app/CreatePlaylistModal';

export const PlaylistsPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [playlists, setPlaylists] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchPlaylists();
  }, [user]);

  const fetchPlaylists = async () => {
    if (!user) return;
    try {
      const { data } = await supabase
        .from('playlists')
        .select('*, playlist_items(count)')
        .order('updatedAt', { ascending: false });
      
      if (data) setPlaylists(data);
    } catch (error) {
      console.error('Error fetching playlists:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto h-full flex flex-col">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-[#FAFAFA] mb-1">Playlists</h1>
          <p className="text-[#71717A] text-sm">Curate step-by-step learning paths.</p>
        </div>
        <Button variant="primary" icon={Plus} onClick={() => setIsModalOpen(true)}>New Playlist</Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-[#0A0A0A] border border-[#27272A] rounded-[12px] h-32 animate-pulse" />
          ))}
        </div>
      ) : playlists.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-[#27272A] rounded-[12px] p-8">
          <div className="w-12 h-12 rounded-full bg-[#111111] flex items-center justify-center mb-4">
            <ListOrdered className="w-5 h-5 text-[#52525B]" />
          </div>
          <h3 className="text-[#FAFAFA] font-medium mb-1">No playlists yet</h3>
          <p className="text-[#71717A] text-sm mb-4">Create your first playlist to organize resources into a sequence.</p>
          <Button variant="secondary" icon={Plus} onClick={() => setIsModalOpen(true)}>Create Playlist</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {playlists.map((pl) => (
            <div
              key={pl.id}
              onClick={() => navigate(`/app/playlists/${pl.id}`)}
              className="bg-[#0A0A0A] border border-[#27272A] hover:border-[#3F3F46] hover:bg-[#0D0D0D] rounded-[12px] p-5 transition cursor-pointer flex flex-col"
            >
              <h3 className="text-[#FAFAFA] font-medium mb-2">{pl.title}</h3>
              <div className="mt-auto flex items-center gap-2 text-xs text-[#71717A]">
                <span>{pl.playlist_items?.[0]?.count || 0} items</span>
                <span>•</span>
                <span>Updated {formatDistanceToNow(new Date(pl.updatedAt), { addSuffix: true })}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <CreatePlaylistModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onCreated={(playlist) => navigate(`/app/playlists/${playlist.id}`)}
      />
    </div>
  );
};
