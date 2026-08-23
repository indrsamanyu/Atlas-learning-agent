import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, Folder } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { CreateWorkspaceModal } from '../../components/app/CreateWorkspaceModal';
import { formatDistanceToNow } from 'date-fns';

import { useNavigate } from 'react-router-dom';

export const WorkspacesPage = () => {
  const navigate = useNavigate();
  const [workspaces, setWorkspaces] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchWorkspaces();
  }, []);

  const fetchWorkspaces = async () => {
    try {
      const { data } = await supabase
        .from('workspaces')
        .select('*, resources(count)')
        .order('updatedAt', { ascending: false });
      
      if (data) setWorkspaces(data);
    } catch (error) {
      console.error('Error fetching workspaces:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto h-full flex flex-col">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-[#FAFAFA] mb-1">Workspaces</h1>
          <p className="text-[#71717A] text-sm">Organize your learning paths and resources.</p>
        </div>
        <Button variant="primary" icon={Plus} onClick={() => setIsModalOpen(true)}>New Workspace</Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-[#0A0A0A] border border-[#27272A] rounded-[12px] h-32 animate-pulse" />
          ))}
        </div>
      ) : workspaces.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-[#27272A] rounded-[12px] p-8">
          <div className="w-12 h-12 rounded-full bg-[#111111] flex items-center justify-center mb-4">
            <Folder className="w-5 h-5 text-[#52525B]" />
          </div>
          <h3 className="text-[#FAFAFA] font-medium mb-1">No workspaces yet</h3>
          <p className="text-[#71717A] text-sm mb-4">Create your first workspace to start saving resources.</p>
          <Button variant="secondary" icon={Plus} onClick={() => setIsModalOpen(true)}>Create Workspace</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {workspaces.map((ws) => (
            <div
              key={ws.id}
              onClick={() => navigate(`/app/workspaces/${ws.id}`)}
              className="bg-[#0A0A0A] border border-[#27272A] hover:border-[#3F3F46] hover:bg-[#0D0D0D] rounded-[12px] p-5 transition cursor-pointer flex flex-col"
            >
              <h3 className="text-[#FAFAFA] font-medium mb-2">{ws.title}</h3>
              {ws.description && (
                <p className="text-[#71717A] text-sm line-clamp-2 mb-4 flex-1">
                  {ws.description}
                </p>
              )}
              <div className="mt-auto pt-4 border-t border-[#1C1C1F] flex items-center justify-between">
                <span className="text-[#52525B] text-xs">
                  {ws.resources?.[0]?.count || 0} resources
                </span>
                <span className="text-[#52525B] text-xs">
                  {ws.updatedAt ? formatDistanceToNow(new Date(ws.updatedAt), { addSuffix: true }) : ''}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      <CreateWorkspaceModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onCreated={(ws) => {
          setWorkspaces([ws, ...workspaces]);
        }}
      />
    </div>
  );
};
