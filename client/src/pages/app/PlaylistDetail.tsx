import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { ExternalLink, ArrowDown, ArrowUp, Plus, Trash2, Search, ArrowLeft } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { ResourceIcon } from '../../components/app/ResourceIcon';
import { DeletePlaylistModal } from '../../components/app/DeletePlaylistModal';
import { ResourceDetailPanel } from '../../components/app/ResourceDetailPanel';

export const PlaylistDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [playlist, setPlaylist] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedResourceId, setSelectedResourceId] = useState<string | null>(null);

  // Search state for adding resources
  const [isAdding, setIsAdding] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [hideCompleted, setHideCompleted] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchData();

    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsAdding(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [id]);

  useEffect(() => {
    if (searchQuery.trim().length > 1) {
      searchResources();
    } else {
      setSearchResults([]);
    }
  }, [searchQuery]);

  const fetchData = async () => {
    if (!id) return;
    try {
      setLoading(true);
      
      const { data: plData } = await supabase
        .from('playlists')
        .select('*')
        .eq('id', id)
        .single();
        
      setPlaylist(plData);

      const { data: itemsData } = await supabase
        .from('playlist_items')
        .select('*, resource:resources(*)')
        .eq('playlistId', id)
        .order('position', { ascending: true });
        
      setItems(itemsData || []);
    } catch (error) {
      console.error('Error fetching playlist:', error);
    } finally {
      setLoading(false);
    }
  };

  const searchResources = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('resources')
      .select('*')
      .eq('userId', user.id)
      .ilike('title', `%${searchQuery}%`)
      .limit(10);
      
    if (data) {
      // Filter out resources already in playlist
      const existingIds = new Set(items.map(i => i.resourceId));
      setSearchResults(data.filter(r => !existingIds.has(r.id)));
    }
  };

  const removeItem = async (itemId: string) => {
    try {
      await supabase.from('playlist_items').delete().eq('id', itemId);
      setItems(items.filter(i => i.id !== itemId));
    } catch (error) {
      console.error('Failed to remove item:', error);
    }
  };

  const addResource = async (resource: any) => {
    const nextOrder = items.length > 0 ? Math.max(...items.map(i => i.position)) + 1 : 0;
    
    try {
      const newItem = {
        id: crypto.randomUUID(),
        playlistId: id!,
        resourceId: resource.id,
        position: nextOrder,
        addedAt: new Date().toISOString()
      };

      const { error } = await supabase.from('playlist_items').insert(newItem);
      if (error) throw error;
      
      // Update local state optimistically
      setItems([...items, { ...newItem, resource }]);
      setSearchQuery('');
      setIsAdding(false);
    } catch (error) {
      console.error('Failed to add resource:', error);
    }
  };

  const moveItem = async (index: number, direction: 'up' | 'down') => {
    if (
      (direction === 'up' && index === 0) || 
      (direction === 'down' && index === items.length - 1)
    ) return;

    const newItems = [...items];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;

    // Swap orders
    const tempOrder = newItems[index].position;
    newItems[index].position = newItems[swapIndex].position;
    newItems[swapIndex].position = tempOrder;

    // Swap array positions
    const temp = newItems[index];
    newItems[index] = newItems[swapIndex];
    newItems[swapIndex] = temp;

    setItems(newItems);

    // Persist to DB
    try {
      await Promise.all([
        supabase.from('playlist_items').update({ position: newItems[index].position }).eq('id', newItems[index].id),
        supabase.from('playlist_items').update({ position: newItems[swapIndex].position }).eq('id', newItems[swapIndex].id),
      ]);
    } catch (error) {
      console.error('Failed to reorder:', error);
    }
  };

  if (loading) return null;

  const totalItems = items.length;
  const completedItems = items.filter(item => item.resource.currentStatus === 'COMPLETED').length;
  const completionPercent = totalItems === 0 ? 0 : Math.round((completedItems / totalItems) * 100);

  const visibleItems = hideCompleted 
    ? items.filter(item => item.resource.currentStatus !== 'COMPLETED') 
    : items;

  return (
    <div className="max-w-3xl mx-auto h-full flex flex-col">
      <button 
        onClick={() => navigate('/app/playlists')}
        className="flex items-center gap-2 text-[#71717A] hover:text-[#FAFAFA] text-sm mb-6 transition self-start"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Playlists
      </button>

      <div className="mb-8">
        <div className="flex items-start justify-between mb-2">
          <h1 className="text-3xl font-semibold text-[#FAFAFA] tracking-tight">
            {playlist?.title}
          </h1>
          <div className="flex items-center gap-4">
            {totalItems > 0 && (
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-[#FAFAFA]">{completionPercent}%</span>
                <div className="w-32 h-2 bg-[#1C1C1F] rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-white transition-all duration-500 ease-out" 
                    style={{ width: `${completionPercent}%` }}
                  />
                </div>
              </div>
            )}
            <button
              onClick={() => setIsDeleteModalOpen(true)}
              className="p-2 text-[#71717A] hover:text-red-400 hover:bg-[#1C1C1F] rounded-md transition"
              title="Delete Playlist"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
        {playlist?.description && (
          <p className="text-[#A1A1AA] text-base mb-4">{playlist.description}</p>
        )}
      </div>

      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <h2 className="text-[#FAFAFA] font-medium text-lg">Curriculum ({visibleItems.length})</h2>
          
          {totalItems > 0 && (
            <label className="flex items-center gap-2 cursor-pointer group">
              <div className="relative">
                <input 
                  type="checkbox" 
                  className="sr-only" 
                  checked={hideCompleted} 
                  onChange={() => setHideCompleted(!hideCompleted)} 
                />
                <div className={`block w-8 h-5 rounded-full transition ${hideCompleted ? 'bg-white' : 'bg-[#27272A]'}`}></div>
                <div className={`absolute left-1 top-1 bg-black w-3 h-3 rounded-full transition transform ${hideCompleted ? 'translate-x-3' : ''}`}></div>
              </div>
              <span className="text-sm text-[#71717A] group-hover:text-[#FAFAFA] transition">Hide completed</span>
            </label>
          )}
        </div>
        
        <div className="relative" ref={searchRef}>
          <Button variant="secondary" icon={Plus} onClick={() => setIsAdding(!isAdding)}>
            Add Resource
          </Button>

          {isAdding && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-[#0A0A0A] border border-[#27272A] rounded-[12px] shadow-xl z-50 overflow-hidden">
              <div className="p-2 border-b border-[#1C1C1F] flex items-center gap-2 bg-[#050505]">
                <Search className="w-4 h-4 text-[#71717A]" />
                <input
                  autoFocus
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search your library..."
                  className="w-full bg-transparent text-[#FAFAFA] text-sm outline-none placeholder:text-[#52525B]"
                />
              </div>
              <div className="max-h-64 overflow-y-auto p-2">
                {searchResults.length > 0 ? (
                  searchResults.map(res => (
                    <button
                      key={res.id}
                      onClick={() => addResource(res)}
                      className="w-full text-left px-3 py-2 rounded-[6px] hover:bg-[#1C1C1F] flex items-center gap-3 transition"
                    >
                      <div className="w-6 h-6 rounded bg-[#1C1C1F] flex items-center justify-center text-[#A1A1AA] shrink-0">
                        <ResourceIcon type={res.type} className="w-3 h-3" />
                      </div>
                      <div className="truncate">
                        <div className="text-sm text-[#FAFAFA] truncate">{res.title}</div>
                        <div className="text-xs text-[#71717A]">{res.type}</div>
                      </div>
                    </button>
                  ))
                ) : searchQuery.length > 1 ? (
                  <div className="text-center py-4 text-[#71717A] text-sm">No new resources found</div>
                ) : (
                  <div className="text-center py-4 text-[#71717A] text-sm">Type to search...</div>
                )}
              </div>
            </div>
          )}
        </div>
        
        <DeletePlaylistModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
          playlistId={playlist.id}
          playlistTitle={playlist.title}
          onDeleted={() => navigate('/app/playlists')}
        />
      </div>

      <div className="space-y-2">
        {visibleItems.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-[#27272A] rounded-[12px] text-[#71717A]">
            {items.length === 0 ? 'No resources in this playlist yet.' : 'All resources completed!'}
          </div>
        ) : (
          visibleItems.map((item, index) => {
            const isCompleted = item.resource.currentStatus === 'COMPLETED';
            // Find the true original index in the full items array for reordering purposes
            const trueIndex = items.findIndex(i => i.id === item.id);
            
            return (
              <div 
                key={item.id}
                onClick={() => setSelectedResourceId(item.resource.id)}
                className={`bg-[#0A0A0A] border border-[#27272A] rounded-[8px] p-3 flex items-center gap-4 group hover:border-[#3F3F46] transition cursor-pointer ${isCompleted ? 'opacity-50' : ''}`}
              >
                <div className="text-[#52525B] font-mono text-sm w-4 text-center select-none">
                  {trueIndex + 1}
                </div>
                
                <div className="w-8 h-8 rounded-[6px] bg-[#1C1C1F] flex items-center justify-center shrink-0 text-[#A1A1AA]">
                  <ResourceIcon type={item.resource.type} className="w-4 h-4" />
                </div>
                
                <div className="flex-1 truncate">
                  <div className={`text-sm font-medium truncate ${isCompleted ? 'text-[#71717A] line-through' : 'text-[#FAFAFA]'}`}>
                    {item.resource.title}
                  </div>
                  <div className="text-[#71717A] text-xs uppercase tracking-wider flex items-center gap-2">
                    {item.resource.type}
                    {isCompleted && <span className="text-emerald-500 font-medium tracking-normal capitalize">• Completed</span>}
                  </div>
                </div>

                <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition">
                  {item.resource.url && (
                    <>
                      <button 
                        onClick={(e) => { e.stopPropagation(); window.open(item.resource.url, '_blank'); }}
                        className="p-1.5 text-[#71717A] hover:text-[#FAFAFA] rounded transition"
                        title="Open link"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>
                      <div className="w-px h-4 bg-[#27272A] mx-1" />
                    </>
                  )}
                  <button 
                    onClick={(e) => { e.stopPropagation(); moveItem(trueIndex, 'up'); }}
                    disabled={trueIndex === 0 || hideCompleted}
                    className="p-1.5 text-[#71717A] hover:text-[#FAFAFA] disabled:opacity-30 rounded transition"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); moveItem(trueIndex, 'down'); }}
                    disabled={trueIndex === items.length - 1 || hideCompleted}
                    className="p-1.5 text-[#71717A] hover:text-[#FAFAFA] disabled:opacity-30 rounded transition"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                  <div className="w-px h-4 bg-[#27272A] mx-1" />
                  <button 
                    onClick={(e) => { e.stopPropagation(); removeItem(item.id); }}
                    className="p-1.5 text-[#71717A] hover:text-red-500 rounded transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
      
      <ResourceDetailPanel
        isOpen={!!selectedResourceId}
        resourceId={selectedResourceId}
        onClose={() => setSelectedResourceId(null)}
        onUpdate={fetchData}
        onSwitchResource={setSelectedResourceId}
      />
    </div>
  );
};
