import React, { useState } from 'react';
import { X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/Button';
import { logActivity } from '../../lib/activity';

interface Props {
  isOpen: boolean;
  workspaceId: string;
  onClose: () => void;
  onCreated: (resource: any) => void;
}

const RESOURCE_TYPES = [
  'ARTICLE', 'YOUTUBE', 'LEETCODE', 'GITHUB', 
  'DOCUMENTATION', 'WEBSITE', 'PDF', 'NOTE', 'FILE'
];

export const CreateResourceModal = ({ isOpen, workspaceId, onClose, onCreated }: Props) => {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [type, setType] = useState('ARTICLE');
  const [difficulty, setDifficulty] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !user) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const resourceId = crypto.randomUUID();
      const now = new Date().toISOString();

      // 1. Create the resource
      const { data: resourceData, error: resourceErr } = await supabase
        .from('resources')
        .insert({
          id: resourceId,
          userId: user.id,
          title: title.trim(),
          url: url.trim() || null,
          type: type,
          difficulty: difficulty || null,
          currentStatus: 'NOT_STARTED',
          updatedAt: now,
        })
        .select()
        .single();

      if (resourceErr) throw resourceErr;

      // 2. Link it to the workspace
      const { error: linkErr } = await supabase
        .from('workspace_resources')
        .insert({
          workspaceId,
          resourceId: resourceData.id,
          addedAt: now
        });

      if (linkErr) {
        // Rollback (best effort) if linking fails
        await supabase.from('resources').delete().eq('id', resourceId);
        throw linkErr;
      }
      
      await logActivity(user.id, 'RESOURCE_SAVED', resourceData.id, workspaceId);
      
      onCreated(resourceData);
      
      // Reset form
      setTitle('');
      setUrl('');
      setType('ARTICLE');
      setDifficulty('');
      onClose();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to create resource');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div 
        className="bg-[#0A0A0A] border border-[#27272A] rounded-[16px] w-full max-w-md shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1C1C1F]">
          <h2 className="text-[#FAFAFA] font-medium text-lg">Add Resource</h2>
          <button 
            onClick={onClose}
            className="text-[#71717A] hover:text-[#FAFAFA] transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
          {error && (
            <div className="bg-red-500/10 text-red-500 text-sm p-3 rounded-md border border-red-500/20">
              {error}
            </div>
          )}
          
          <div>
            <label className="block text-[#FAFAFA] text-sm font-medium mb-1.5">
              URL (optional)
            </label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://..."
              className="w-full bg-[#050505] border border-[#27272A] focus:border-[#3F3F46] rounded-[8px] h-10 px-3 text-[#FAFAFA] text-sm outline-none transition"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-[#FAFAFA] text-sm font-medium mb-1.5">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. React Server Components Tutorial"
              className="w-full bg-[#050505] border border-[#27272A] focus:border-[#3F3F46] rounded-[8px] h-10 px-3 text-[#FAFAFA] text-sm outline-none transition"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-[#FAFAFA] text-sm font-medium mb-1.5">
                Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full bg-[#050505] border border-[#27272A] focus:border-[#3F3F46] rounded-[8px] h-10 px-3 text-[#FAFAFA] text-sm outline-none transition appearance-none"
              >
                {RESOURCE_TYPES.map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-[#FAFAFA] text-sm font-medium mb-1.5">
                Difficulty
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full bg-[#050505] border border-[#27272A] focus:border-[#3F3F46] rounded-[8px] h-10 px-3 text-[#FAFAFA] text-sm outline-none transition appearance-none"
              >
                <option value="">None</option>
                <option value="EASY">Easy</option>
                <option value="MEDIUM">Medium</option>
                <option value="HARD">Hard</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-4">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={!title.trim() || isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Add Resource'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
