import React, { useState } from 'react';
import { X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/Button';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (playlist: any) => void;
}

export const CreatePlaylistModal = ({ isOpen, onClose, onCreated }: Props) => {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !user) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('playlists')
        .insert({
          id: crypto.randomUUID(),
          userId: user.id,
          title: title.trim(),
          description: description.trim() || null,
          updatedAt: new Date().toISOString()
        })
        .select()
        .single();

      if (error) throw error;
      
      onCreated(data);
      setTitle('');
      setDescription('');
    } catch (err) {
      console.error('Error creating playlist:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div 
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={onClose}
      >
        <div 
          className="bg-[#0A0A0A] border border-[#27272A] rounded-[16px] w-full max-w-md shadow-2xl overflow-hidden"
          onClick={e => e.stopPropagation()}
        >
          <div className="flex items-center justify-between p-6 border-b border-[#1C1C1F]">
            <h2 className="text-[#FAFAFA] font-medium text-lg">Create Playlist</h2>
            <button onClick={onClose} className="text-[#71717A] hover:text-[#FAFAFA] transition">
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="p-6">
            <div className="space-y-4 mb-8">
              <div>
                <label className="block text-[#A1A1AA] text-sm mb-2">Title</label>
                <input
                  type="text"
                  autoFocus
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. System Design Prep"
                  className="w-full bg-[#050505] border border-[#27272A] focus:border-[#3F3F46] rounded-[8px] h-11 px-4 text-[#FAFAFA] text-base outline-none transition"
                />
              </div>
              
              <div>
                <label className="block text-[#A1A1AA] text-sm mb-2">Description <span className="text-[#52525B] text-xs">(optional)</span></label>
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="What is this playlist about?"
                  className="w-full bg-[#050505] border border-[#27272A] focus:border-[#3F3F46] rounded-[8px] p-4 text-[#FAFAFA] text-base outline-none transition resize-none h-24"
                />
              </div>
            </div>
            
            <div className="flex justify-end gap-3">
              <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
              <Button type="submit" variant="primary" disabled={loading || !title.trim()}>
                {loading ? 'Creating...' : 'Create Playlist'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};
