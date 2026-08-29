import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { ArrowLeft, Plus, LayoutGrid, FileText, Activity, ExternalLink, ListOrdered } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { CreateResourceModal } from '../../components/app/CreateResourceModal';
import { ResourceIcon } from '../../components/app/ResourceIcon';
import { WorkspaceNotes } from '../../components/app/WorkspaceNotes';
import { ResourceDetailPanel } from '../../components/app/ResourceDetailPanel';
import { TagManager } from '../../components/app/TagManager';
import { LinkPlaylistModal } from '../../components/app/LinkPlaylistModal';

type Tab = 'resources' | 'notes' | 'progress';

export const WorkspaceDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  
  const [workspace, setWorkspace] = useState<any>(null);
  const [resources, setResources] = useState<any[]>([]);
  const [playlists, setPlaylists] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('resources');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLinkPlaylistOpen, setIsLinkPlaylistOpen] = useState(false);
  const [selectedResourceId, setSelectedResourceId] = useState<string | null>(null);

  useEffect(() => {
    fetchWorkspaceData();
  }, [id]);

  const fetchWorkspaceData = async () => {
    if (!id) return;
    try {
      setLoading(true);
      
      // Fetch workspace info
      const { data: wsData, error: wsError } = await supabase
        .from('workspaces')
        .select('*')
        .eq('id', id)
        .single();
        
      if (wsError) throw wsError;
      setWorkspace(wsData);

      // Fetch resources mapped to this workspace
      const { data: wrData, error: wrError } = await supabase
        .from('workspace_resources')
        .select(`
          resource:resources (*)
        `)
        .eq('workspaceId', id);

      if (wrError) throw wrError;
      
      const resData = wrData
        .map((item: any) => item.resource)
        .filter(Boolean)
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
        
      setResources(resData);

      // Fetch playlists mapped to this workspace
      const { data: wpData, error: wpError } = await supabase
        .from('workspace_playlists')
        .select(`
          playlist:playlists (*, items:playlist_items(count))
        `)
        .eq('workspaceId', id);

      if (wpError && wpError.code !== '42P01') throw wpError; // ignore if relation doesn't exist yet
      
      const plData = (wpData || [])
        .map((item: any) => item.playlist)
        .filter(Boolean)
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
        
      setPlaylists(plData);
      
    } catch (error) {
      console.error('Error fetching workspace detail:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto h-full flex flex-col">
        <div className="h-8 w-32 bg-[#1C1C1F] rounded animate-pulse mb-6" />
        <div className="h-10 w-64 bg-[#1C1C1F] rounded animate-pulse mb-8" />
        <div className="flex gap-4 border-b border-[#1C1C1F] mb-6">
          <div className="h-8 w-24 bg-[#1C1C1F] rounded animate-pulse mb-2" />
        </div>
      </div>
    );
  }

  if (!workspace) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-[#71717A]">
        <p>Workspace not found.</p>
        <Button variant="ghost" className="mt-4" onClick={() => navigate('/app/workspaces')}>Go Back</Button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto h-full flex flex-col">
      {/* Header */}
      <button 
        onClick={() => navigate('/app/workspaces')}
        className="flex items-center gap-2 text-[#71717A] hover:text-[#FAFAFA] text-sm mb-6 transition self-start"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Workspaces
      </button>

      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-semibold text-[#FAFAFA] tracking-tight mb-2">
            {workspace.title}
          </h1>
          {workspace.description && (
            <p className="text-[#A1A1AA] text-base max-w-2xl mb-4">{workspace.description}</p>
          )}
          <TagManager targetType="workspace" targetId={workspace.id} />
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" icon={ListOrdered} onClick={() => setIsLinkPlaylistOpen(true)}>Add Playlist</Button>
          <Button variant="primary" icon={Plus} onClick={() => setIsModalOpen(true)}>Add Resource</Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-6 border-b border-[#1C1C1F] mb-6">
        <button
          onClick={() => setActiveTab('resources')}
          className={`flex items-center gap-2 pb-3 px-1 text-sm font-medium transition border-b-2 ${
            activeTab === 'resources' 
              ? 'border-white text-[#FAFAFA]' 
              : 'border-transparent text-[#71717A] hover:text-[#FAFAFA]'
          }`}
        >
          <LayoutGrid className="w-4 h-4" />
          Resources
          <span className="bg-[#1C1C1F] text-[#A1A1AA] text-xs px-2 py-0.5 rounded-full ml-1">
            {resources.length + playlists.length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab('notes')}
          className={`flex items-center gap-2 pb-3 px-1 text-sm font-medium transition border-b-2 ${
            activeTab === 'notes' 
              ? 'border-white text-[#FAFAFA]' 
              : 'border-transparent text-[#71717A] hover:text-[#FAFAFA]'
          }`}
        >
          <FileText className="w-4 h-4" />
          Notes
        </button>
        <button
          onClick={() => setActiveTab('progress')}
          className={`flex items-center gap-2 pb-3 px-1 text-sm font-medium transition border-b-2 ${
            activeTab === 'progress' 
              ? 'border-white text-[#FAFAFA]' 
              : 'border-transparent text-[#71717A] hover:text-[#FAFAFA]'
          }`}
        >
          <Activity className="w-4 h-4" />
          Progress
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1">
        {activeTab === 'resources' && (
          resources.length === 0 && playlists.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 border border-dashed border-[#27272A] rounded-[12px]">
              <LayoutGrid className="w-8 h-8 text-[#52525B] mb-3" />
              <p className="text-[#FAFAFA] font-medium mb-1">No resources yet</p>
              <p className="text-[#71717A] text-sm mb-4">Add your first video, article, problem, or playlist here.</p>
              <div className="flex gap-2">
                <Button variant="secondary" icon={ListOrdered} onClick={() => setIsLinkPlaylistOpen(true)}>Add Playlist</Button>
                <Button variant="primary" icon={Plus} onClick={() => setIsModalOpen(true)}>Add Resource</Button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {[
                ...resources.map(r => ({ ...r, itemType: 'resource' })),
                ...playlists.map(p => ({ ...p, itemType: 'playlist' }))
              ].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).map((item) => {
                if (item.itemType === 'playlist') {
                  return (
                    <div 
                      key={`pl-${item.id}`} 
                      onClick={() => navigate(`/app/playlists/${item.id}`)}
                      className="group bg-[#0A0A0A] border border-[#27272A] hover:border-[#3F3F46] rounded-[8px] p-4 flex items-center justify-between transition cursor-pointer"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-[8px] bg-[#111111] flex items-center justify-center shrink-0 text-[#A1A1AA]">
                          <ListOrdered className="w-5 h-5 text-[#A1A1AA]" />
                        </div>
                        <div>
                          <h3 className="text-[#FAFAFA] text-sm font-medium mb-1">{item.title}</h3>
                          <p className="text-[#71717A] text-xs uppercase tracking-wider">Playlist • {item.items?.[0]?.count || 0} items</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <span className="text-xs px-2 py-1 rounded-[4px] bg-[#1C1C1F] text-[#A1A1AA] border border-[#27272A]">
                          Playlist
                        </span>
                      </div>
                    </div>
                  );
                }

                // Render resource (item.itemType === 'resource')
                return (
                  <div 
                    key={`res-${item.id}`} 
                    onClick={() => setSelectedResourceId(item.id)}
                    className="group bg-[#0A0A0A] border border-[#27272A] hover:border-[#3F3F46] rounded-[8px] p-4 flex items-center justify-between transition cursor-pointer"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-[8px] bg-[#1C1C1F] flex items-center justify-center shrink-0 text-[#A1A1AA]">
                        <ResourceIcon type={item.type} className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-[#FAFAFA] text-sm font-medium mb-1">{item.title}</h3>
                        <div className="flex items-center gap-2">
                          <span className="text-[#71717A] text-xs uppercase tracking-wider">
                            {item.type}
                          </span>
                          {item.difficulty && (
                            <span className="text-xs px-2 py-1 rounded-[4px] bg-[#1C1C1F] text-[#A1A1AA] border border-[#27272A]">
                              {item.difficulty}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      {item.url && (
                        <button 
                          onClick={(e) => { e.stopPropagation(); window.open(item.url, '_blank'); }}
                          className="p-1.5 text-[#71717A] hover:text-[#FAFAFA] bg-[#111111] hover:bg-[#1C1C1F] rounded-[4px] transition opacity-0 group-hover:opacity-100"
                          title="Open link"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </button>
                      )}
                      <span className="text-xs px-2 py-1 rounded-[4px] bg-[#1C1C1F] text-[#A1A1AA] border border-[#27272A]">
                        {item.currentStatus.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        )}

        {activeTab === 'notes' && (
          <div className="py-6 max-w-3xl">
            <WorkspaceNotes workspaceId={workspace.id} />
          </div>
        )}

        {activeTab === 'progress' && (
          <div className="flex items-center justify-center py-20 text-[#71717A]">
            Progress tracking coming soon.
          </div>
        )}
      </div>

      <CreateResourceModal 
        isOpen={isModalOpen}
        workspaceId={workspace.id}
        onClose={() => setIsModalOpen(false)}
        onCreated={(resource) => {
          setResources([resource, ...resources]);
        }}
      />

      <LinkPlaylistModal
        isOpen={isLinkPlaylistOpen}
        onClose={() => setIsLinkPlaylistOpen(false)}
        workspaceId={workspace.id}
        existingPlaylistIds={playlists.map(p => p.id)}
        onLinked={fetchWorkspaceData}
      />

      <ResourceDetailPanel
        isOpen={!!selectedResourceId}
        resourceId={selectedResourceId}
        onClose={() => setSelectedResourceId(null)}
        onUpdate={fetchWorkspaceData}
        onSwitchResource={setSelectedResourceId}
      />
    </div>
  );
};
