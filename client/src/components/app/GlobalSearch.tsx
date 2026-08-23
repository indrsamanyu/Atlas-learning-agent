import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { Search, FolderOpen, ListOrdered, Loader2 } from 'lucide-react';
import { ResourceIcon } from './ResourceIcon';
import { ResourceDetailPanel } from './ResourceDetailPanel';

export const GlobalSearch = () => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedResourceId, setSelectedResourceId] = useState<string | null>(null);
  
  const [results, setResults] = useState<{
    workspaces: any[];
    resources: any[];
    playlists: any[];
  }>({ workspaces: [], resources: [], playlists: [] });

  const navigate = useNavigate();
  const searchRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (query.trim().length > 1) {
      const delayDebounceFn = setTimeout(() => {
        performSearch();
      }, 300);
      return () => clearTimeout(delayDebounceFn);
    } else {
      setResults({ workspaces: [], resources: [], playlists: [] });
    }
  }, [query]);

  const performSearch = async () => {
    if (!user) return;
    setLoading(true);
    
    try {
      const q = `%${query}%`;
      
      const [wsData, resData, plData] = await Promise.all([
        supabase.from('workspaces').select('id, title').eq('userId', user.id).ilike('title', q).limit(3),
        supabase.from('resources').select('id, title, type').eq('userId', user.id).ilike('title', q).limit(5),
        supabase.from('playlists').select('id, title').eq('userId', user.id).ilike('title', q).limit(3),
      ]);

      setResults({
        workspaces: wsData.data || [],
        resources: resData.data || [],
        playlists: plData.data || []
      });
      setIsOpen(true);
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectWorkspace = (id: string) => {
    setIsOpen(false);
    setQuery('');
    navigate(`/app/workspaces/${id}`);
  };

  const handleSelectPlaylist = (id: string) => {
    setIsOpen(false);
    setQuery('');
    navigate(`/app/playlists/${id}`);
  };

  const handleSelectResource = (id: string) => {
    setIsOpen(false);
    setSelectedResourceId(id);
  };

  const hasResults = results.workspaces.length > 0 || results.resources.length > 0 || results.playlists.length > 0;

  return (
    <div className="relative z-50" ref={searchRef}>
      <Search className="w-4 h-4 text-[#71717A] absolute left-3 top-1/2 -translate-y-1/2" />
      <input
        type="text"
        placeholder="Search everything..."
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setIsOpen(true);
        }}
        onFocus={() => {
          if (query.trim().length > 1) setIsOpen(true);
        }}
        className="bg-[#0A0A0A] border border-[#27272A] rounded-[8px] h-8 pl-9 pr-8 text-sm text-[#FAFAFA] outline-none focus:border-[#3F3F46] transition w-64 md:w-80"
      />
      
      {loading && (
        <Loader2 className="w-3.5 h-3.5 text-[#52525B] absolute right-3 top-1/2 -translate-y-1/2 animate-spin" />
      )}

      {/* Dropdown */}
      {isOpen && query.trim().length > 1 && (
        <div className="absolute top-full right-0 mt-2 w-full min-w-[320px] bg-[#0A0A0A] border border-[#27272A] rounded-[12px] shadow-2xl overflow-hidden flex flex-col max-h-[400px]">
          {!loading && !hasResults ? (
            <div className="p-4 text-center text-[#71717A] text-sm">
              No results found for "{query}"
            </div>
          ) : (
            <div className="overflow-y-auto p-2 space-y-4">
              
              {results.workspaces.length > 0 && (
                <div>
                  <div className="text-[#52525B] text-xs font-semibold px-2 mb-1 tracking-wider uppercase">Workspaces</div>
                  {results.workspaces.map(ws => (
                    <button
                      key={ws.id}
                      onClick={() => handleSelectWorkspace(ws.id)}
                      className="w-full text-left px-3 py-2 rounded-[6px] hover:bg-[#1C1C1F] flex items-center gap-3 transition"
                    >
                      <FolderOpen className="w-4 h-4 text-[#71717A]" />
                      <span className="text-sm text-[#FAFAFA] truncate">{ws.title}</span>
                    </button>
                  ))}
                </div>
              )}

              {results.playlists.length > 0 && (
                <div>
                  <div className="text-[#52525B] text-xs font-semibold px-2 mb-1 tracking-wider uppercase">Playlists</div>
                  {results.playlists.map(pl => (
                    <button
                      key={pl.id}
                      onClick={() => handleSelectPlaylist(pl.id)}
                      className="w-full text-left px-3 py-2 rounded-[6px] hover:bg-[#1C1C1F] flex items-center gap-3 transition"
                    >
                      <ListOrdered className="w-4 h-4 text-[#71717A]" />
                      <span className="text-sm text-[#FAFAFA] truncate">{pl.title}</span>
                    </button>
                  ))}
                </div>
              )}

              {results.resources.length > 0 && (
                <div>
                  <div className="text-[#52525B] text-xs font-semibold px-2 mb-1 tracking-wider uppercase">Resources</div>
                  {results.resources.map(res => (
                    <button
                      key={res.id}
                      onClick={() => handleSelectResource(res.id)}
                      className="w-full text-left px-3 py-2 rounded-[6px] hover:bg-[#1C1C1F] flex items-center gap-3 transition"
                    >
                      <ResourceIcon type={res.type} className="w-4 h-4 text-[#71717A]" />
                      <div className="truncate flex-1">
                        <div className="text-sm text-[#FAFAFA] truncate">{res.title}</div>
                        <div className="text-[10px] text-[#71717A] uppercase">{res.type}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Dedicated Global Resource Panel */}
      <ResourceDetailPanel 
        isOpen={!!selectedResourceId}
        resourceId={selectedResourceId}
        onClose={() => setSelectedResourceId(null)}
        onUpdate={() => {}} // Search doesn't strictly need a UI refresh callback here
        onSwitchResource={setSelectedResourceId}
      />
    </div>
  );
};
