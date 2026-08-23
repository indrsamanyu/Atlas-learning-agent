import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Plus, X, Tag as TagIcon } from 'lucide-react';

interface Tag {
  id: string;
  name: string;
  color: string;
}

interface Props {
  targetType: 'workspace' | 'resource';
  targetId: string;
}

const COLORS = ['#71717A', '#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899'];

export const TagManager = ({ targetType, targetId }: Props) => {
  const { user } = useAuth();
  const [allTags, setAllTags] = useState<Tag[]>([]);
  const [linkedTags, setLinkedTags] = useState<Tag[]>([]);
  
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [selectedColor, setSelectedColor] = useState(COLORS[0]);
  
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchTags();
    
    const handleClickOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setInputValue('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [targetId]);

  const fetchTags = async () => {
    if (!user) return;
    
    // Fetch all user tags
    const { data: allData } = await supabase
      .from('tags')
      .select('*')
      .eq('userId', user.id);
      
    if (allData) setAllTags(allData);

    // Fetch linked tags
    const joinTable = targetType === 'workspace' ? 'workspace_tags' : 'resource_tags';
    const idField = targetType === 'workspace' ? 'workspaceId' : 'resourceId';
    
    const { data: linkedData } = await supabase
      .from(joinTable)
      .select('tag:tags(*)')
      .eq(idField, targetId);
      
    if (linkedData) {
      setLinkedTags(linkedData.map((item: any) => item.tag));
    }
  };

  const handleCreateAndLinkTag = async () => {
    if (!inputValue.trim() || !user) return;
    
    const tagName = inputValue.trim();
    let tag = allTags.find(t => t.name.toLowerCase() === tagName.toLowerCase());
    
    if (!tag) {
      // Create new tag
      const newTag = {
        id: crypto.randomUUID(),
        userId: user.id,
        name: tagName,
        color: selectedColor
      };
      
      const { error } = await supabase.from('tags').insert(newTag);
      if (error) {
        console.error('Failed to create tag', error);
        return;
      }
      tag = newTag;
      setAllTags([...allTags, tag]);
    }

    await linkTag(tag);
    setInputValue('');
  };

  const linkTag = async (tag: Tag) => {
    if (linkedTags.some(t => t.id === tag.id)) return;

    const joinTable = targetType === 'workspace' ? 'workspace_tags' : 'resource_tags';
    const idField = targetType === 'workspace' ? 'workspaceId' : 'resourceId';

    await supabase.from(joinTable).insert({
      [idField]: targetId,
      tagId: tag.id
    });

    setLinkedTags([...linkedTags, tag]);
  };

  const unlinkTag = async (tagId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const joinTable = targetType === 'workspace' ? 'workspace_tags' : 'resource_tags';
    const idField = targetType === 'workspace' ? 'workspaceId' : 'resourceId';

    await supabase
      .from(joinTable)
      .delete()
      .match({ [idField]: targetId, tagId });

    setLinkedTags(linkedTags.filter(t => t.id !== tagId));
  };

  const unlinkedTags = allTags.filter(t => !linkedTags.some(lt => lt.id === t.id));
  const exactMatch = allTags.find(t => t.name.toLowerCase() === inputValue.trim().toLowerCase());

  return (
    <div className="relative inline-flex items-center gap-2 flex-wrap">
      {linkedTags.map(tag => (
        <span 
          key={tag.id}
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border border-[#27272A] bg-[#0A0A0A]"
          style={{ color: tag.color }}
        >
          {tag.name}
          <button 
            onClick={(e) => unlinkTag(tag.id, e)}
            className="hover:bg-[#1C1C1F] rounded-full p-0.5 transition-colors text-[#71717A] hover:text-white"
          >
            <X className="w-3 h-3" />
          </button>
        </span>
      ))}
      
      <div className="relative" ref={popoverRef}>
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border border-dashed border-[#27272A] text-[#71717A] hover:text-[#FAFAFA] hover:border-[#3F3F46] transition-colors"
        >
          <Plus className="w-3 h-3" />
          Add Tag
        </button>

        {isOpen && (
          <div className="absolute top-full mt-2 left-0 w-64 bg-[#0A0A0A] border border-[#27272A] rounded-[12px] shadow-xl z-50 overflow-hidden">
            <div className="p-2 border-b border-[#1C1C1F]">
              <input
                type="text"
                autoFocus
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCreateAndLinkTag();
                }}
                placeholder="Search or create..."
                className="w-full bg-[#050505] border border-[#27272A] rounded-[6px] h-8 px-3 text-[#FAFAFA] text-sm outline-none focus:border-[#3F3F46]"
              />
            </div>
            
            <div className="max-h-48 overflow-y-auto p-2">
              {inputValue.trim() && !exactMatch && (
                <div className="mb-2">
                  <div className="text-xs text-[#71717A] px-2 mb-2">Create new tag</div>
                  <div className="flex gap-2 px-2 mb-2">
                    {COLORS.map(c => (
                      <button
                        key={c}
                        onClick={() => setSelectedColor(c)}
                        className={`w-4 h-4 rounded-full border ${selectedColor === c ? 'border-white' : 'border-transparent'}`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                  <button 
                    onClick={handleCreateAndLinkTag}
                    className="w-full text-left px-2 py-1.5 rounded-[6px] hover:bg-[#1C1C1F] text-sm text-[#FAFAFA] flex items-center gap-2"
                  >
                    <Plus className="w-3 h-3" />
                    Create "{inputValue}"
                  </button>
                </div>
              )}

              {unlinkedTags.length > 0 && (
                <div>
                  <div className="text-xs text-[#71717A] px-2 mb-1 mt-2">Select existing</div>
                  {unlinkedTags
                    .filter(t => t.name.toLowerCase().includes(inputValue.toLowerCase()))
                    .map(tag => (
                      <button
                        key={tag.id}
                        onClick={() => {
                          linkTag(tag);
                          setInputValue('');
                          setIsOpen(false);
                        }}
                        className="w-full text-left px-2 py-1.5 rounded-[6px] hover:bg-[#1C1C1F] text-sm flex items-center gap-2"
                        style={{ color: tag.color }}
                      >
                        <TagIcon className="w-3 h-3" />
                        {tag.name}
                      </button>
                    ))}
                </div>
              )}
              
              {unlinkedTags.length === 0 && !inputValue.trim() && (
                <div className="text-xs text-[#71717A] px-2 py-2 text-center">
                  No tags available. Type to create one!
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
