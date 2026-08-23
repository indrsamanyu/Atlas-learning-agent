import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import { Button } from '../ui/Button';
import { Trash2, Edit2, Check, X } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface Props {
  workspaceId: string;
}

export const WorkspaceNotes = ({ workspaceId }: Props) => {
  const { user } = useAuth();
  const [notes, setNotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Editor state
  const [isCreating, setIsCreating] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editorContent, setEditorContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchNotes();
  }, [workspaceId]);

  const fetchNotes = async () => {
    try {
      const { data } = await supabase
        .from('notes')
        .select('*')
        .eq('workspaceId', workspaceId)
        .is('resourceId', null) // Only workspace-level notes
        .order('updatedAt', { ascending: false });
        
      if (data) setNotes(data);
    } catch (err) {
      console.error('Failed to fetch notes', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!editorContent.trim() || !user) return;
    setIsSaving(true);
    
    try {
      const now = new Date().toISOString();
      
      if (editingNoteId) {
        // Update
        await supabase
          .from('notes')
          .update({ content: editorContent.trim(), updatedAt: now })
          .eq('id', editingNoteId);
          
        setNotes(notes.map(n => n.id === editingNoteId ? { ...n, content: editorContent.trim(), updatedAt: now } : n));
      } else {
        // Create
        const newNote = {
          id: crypto.randomUUID(),
          workspaceId,
          content: editorContent.trim(),
          updatedAt: now
        };
        await supabase.from('notes').insert(newNote);
        setNotes([newNote, ...notes]);
      }
      
      cancelEdit();
    } catch (err) {
      console.error('Failed to save note', err);
    } finally {
      setIsSaving(false);
    }
  };

  const deleteNote = async (id: string) => {
    try {
      await supabase.from('notes').delete().eq('id', id);
      setNotes(notes.filter(n => n.id !== id));
    } catch (err) {
      console.error('Failed to delete note', err);
    }
  };

  const startEdit = (note: any) => {
    setEditingNoteId(note.id);
    setEditorContent(note.content);
    setIsCreating(false);
  };

  const startCreate = () => {
    setEditingNoteId(null);
    setEditorContent('');
    setIsCreating(true);
  };

  const cancelEdit = () => {
    setIsCreating(false);
    setEditingNoteId(null);
    setEditorContent('');
  };

  if (loading) {
    return (
      <div className="py-12 flex flex-col items-center">
        <div className="h-4 w-32 bg-[#1C1C1F] rounded animate-pulse mb-4" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-[#FAFAFA] font-medium">Workspace Notes</h2>
        {!isCreating && !editingNoteId && (
          <Button variant="secondary" onClick={startCreate} className="h-8 text-xs">
            New Note
          </Button>
        )}
      </div>

      {/* Editor */}
      {(isCreating || editingNoteId) && (
        <div className="bg-[#0A0A0A] border border-[#27272A] rounded-[12px] overflow-hidden">
          <div className="p-3 border-b border-[#1C1C1F] bg-[#050505] flex justify-between items-center">
            <span className="text-[#A1A1AA] text-xs font-medium uppercase tracking-wider">
              {isCreating ? 'Write Note (Markdown supported)' : 'Edit Note'}
            </span>
          </div>
          <textarea
            value={editorContent}
            onChange={(e) => setEditorContent(e.target.value)}
            placeholder="Type your notes here..."
            className="w-full h-48 bg-transparent p-4 text-[#FAFAFA] text-sm outline-none resize-y"
            autoFocus
          />
          <div className="p-3 border-t border-[#1C1C1F] bg-[#050505] flex justify-end gap-2">
            <Button variant="ghost" onClick={cancelEdit} className="h-8 text-xs" icon={X}>Cancel</Button>
            <Button variant="primary" onClick={handleSave} disabled={isSaving || !editorContent.trim()} className="h-8 text-xs" icon={Check}>
              {isSaving ? 'Saving...' : 'Save Note'}
            </Button>
          </div>
        </div>
      )}

      {/* Notes List */}
      <div className="space-y-4">
        {notes.length === 0 && !isCreating ? (
          <div className="flex flex-col items-center justify-center py-20 border border-dashed border-[#27272A] rounded-[12px]">
            <p className="text-[#FAFAFA] font-medium mb-1">No notes yet</p>
            <p className="text-[#71717A] text-sm mb-4">Capture your high-level thoughts for this workspace.</p>
            <Button variant="secondary" onClick={startCreate}>Write Note</Button>
          </div>
        ) : (
          notes.map((note) => {
            if (editingNoteId === note.id) return null; // Don't show read-only version if editing
            
            return (
              <div key={note.id} className="bg-[#0A0A0A] border border-[#27272A] hover:border-[#3F3F46] rounded-[12px] p-5 transition group">
                <div className="flex justify-between items-start mb-4">
                  <span className="text-[#71717A] text-xs">
                    {formatDistanceToNow(new Date(note.updatedAt), { addSuffix: true })}
                  </span>
                  <div className="opacity-0 group-hover:opacity-100 transition flex gap-1">
                    <button 
                      onClick={() => startEdit(note)}
                      className="p-1.5 text-[#71717A] hover:text-[#FAFAFA] hover:bg-[#1C1C1F] rounded-md transition"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={() => deleteNote(note.id)}
                      className="p-1.5 text-[#71717A] hover:text-red-500 hover:bg-red-500/10 rounded-md transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                
                <div className="prose prose-invert max-w-none text-sm prose-p:text-[#A1A1AA] prose-a:text-white prose-a:no-underline hover:prose-a:underline prose-headings:text-[#FAFAFA] prose-strong:text-[#FAFAFA] prose-code:bg-[#1C1C1F] prose-code:text-[#FAFAFA] prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:before:content-none prose-code:after:content-none">
                  <ReactMarkdown>{note.content}</ReactMarkdown>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
