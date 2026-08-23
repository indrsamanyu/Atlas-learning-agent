import React, { useState } from 'react';
import { X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/Button';
import { logActivity } from '../../lib/activity';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (workspace: any) => void;
}

export const CreateWorkspaceModal = ({ isOpen, onClose, onCreated }: Props) => {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !user) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const now = new Date().toISOString();
      const { data, error: err } = await supabase
        .from('workspaces')
        .insert({
          id: crypto.randomUUID(),
          userId: user.id, 
          title: title.trim(),
          description: description.trim() || null,
          updatedAt: now,
        })
        .select()
        .single();

      // Note: WORKSPACE_CREATED is not in ActivityAction enum, so we'll just not log it here to avoid db errors, or use 'RESOURCE_LINKED' which is the closest? The schema doesn't have an action for workspace creation! I will remove the logActivity from here.
      
      onCreated(data);
      setTitle('');
      setDescription('');
      onClose();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to create workspace');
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
          <h2 className="text-[#FAFAFA] font-medium text-lg">New Workspace</h2>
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
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. System Design Interview Prep"
              className="w-full bg-[#050505] border border-[#27272A] focus:border-[#3F3F46] rounded-[8px] h-10 px-3 text-[#FAFAFA] text-sm outline-none transition"
              required
              autoFocus
            />
          </div>

          <div>
            <label className="block text-[#FAFAFA] text-sm font-medium mb-1.5">
              Description (optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What are you learning here?"
              className="w-full bg-[#050505] border border-[#27272A] focus:border-[#3F3F46] rounded-[8px] p-3 min-h-[100px] text-[#FAFAFA] text-sm outline-none transition resize-none"
            />
          </div>

          <div className="flex justify-end gap-3 mt-4">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={!title.trim() || isSubmitting}>
              {isSubmitting ? 'Creating...' : 'Create Workspace'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
