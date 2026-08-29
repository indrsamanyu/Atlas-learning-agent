import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import { ExternalLink, ArrowRight, Activity, Play, FilePlus, BookOpen, ListOrdered, Tag as TagIcon } from 'lucide-react';
import { ResourceIcon } from '../../components/app/ResourceIcon';
import { ResourceDetailPanel } from '../../components/app/ResourceDetailPanel';

import { useNavigate } from 'react-router-dom';

export const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ workspaces: 0, resources: 0, inProgress: 0 });
  const [workspaces, setWorkspaces] = useState<any[]>([]);
  const [resources, setResources] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [showAllResources, setShowAllResources] = useState(false);
  const [selectedResourceId, setSelectedResourceId] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        if (!user) return;

        // Fetch counts
        const [wsCount, resCount, inProgressCount] = await Promise.all([
          supabase.from('workspaces').select('*', { count: 'exact', head: true }),
          supabase.from('resources').select('*', { count: 'exact', head: true }),
          supabase.from('resources').select('*', { count: 'exact', head: true }).eq('currentStatus', 'IN_PROGRESS'),
        ]);

        setStats({
          workspaces: wsCount.count || 0,
          resources: resCount.count || 0,
          inProgress: inProgressCount.count || 0,
        });

        // Fetch recent workspaces
        const { data: recentWs } = await supabase
          .from('workspaces')
          .select('*, resources(count)')
          .order('updatedAt', { ascending: false })
          .limit(3);
        
        if (recentWs) setWorkspaces(recentWs);

        // Fetch in-progress resources (up to 50 for the view all state)
        const { data: recentRes } = await supabase
          .from('resources')
          .select('*, workspace_resources(workspaces(id, title))')
          .eq('currentStatus', 'IN_PROGRESS')
          .order('updatedAt', { ascending: false })
          .limit(50);
        
        if (recentRes) setResources(recentRes);

        // Fetch recent activities
        const { data: recentAct } = await supabase
          .from('activities')
          .select('*, resource:resources(title, type), workspace:workspaces(title)')
          .order('createdAt', { ascending: false })
          .limit(5);
          
        if (recentAct) setActivities(recentAct);

      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  // Derive first name from metadata
  const firstName = user?.user_metadata?.full_name?.split(' ')[0] 
    || user?.email?.split('@')[0] 
    || 'there';

  // Derive dynamic greeting based on time of day
  const currentHour = new Date().getHours();
  let greeting = 'Good evening';
  if (currentHour < 12) {
    greeting = 'Good morning';
  } else if (currentHour < 18) {
    greeting = 'Good afternoon';
  }

  const getActivityIcon = (action: string) => {
    switch (action) {
      case 'RESOURCE_SAVED': return <FilePlus className="w-3.5 h-3.5 text-emerald-500/70" />;
      case 'NOTE_ADDED': return <BookOpen className="w-3.5 h-3.5 text-pink-500/70" />;
      case 'PROGRESS_UPDATED': return <Play className="w-3.5 h-3.5 text-purple-500/70" />;
      case 'PLAYLIST_CREATED': return <ListOrdered className="w-3.5 h-3.5 text-amber-500/70" />;
      case 'TAG_ADDED': return <TagIcon className="w-3.5 h-3.5 text-blue-500/70" />;
      default: return <Activity className="w-3.5 h-3.5 text-[#71717A]" />;
    }
  };

  const getActivityText = (act: any) => {
    const rTitle = act.resource?.title;
    const wTitle = act.workspace?.title;
    switch (act.action) {
      case 'RESOURCE_SAVED': 
        return <span>Saved <strong>{rTitle || 'a resource'}</strong></span>;
      case 'PROGRESS_UPDATED': 
        return <span>Logged a session on <strong>{rTitle || 'a resource'}</strong></span>;
      case 'NOTE_ADDED':
        return <span>Added a note to <strong>{rTitle || wTitle || 'a workspace'}</strong></span>;
      case 'PLAYLIST_CREATED':
        return <span>Created playlist <strong>{wTitle || 'New Playlist'}</strong></span>;
      default: 
        return <span>Completed an activity</span>;
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-2xl font-semibold text-[#FAFAFA] mb-6">
        {greeting}, {firstName}.
      </h1>
      
      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        <div className="bg-[#0A0A0A] border border-[#27272A] rounded-[12px] p-4">
          <div className="text-[#71717A] text-xs mb-1">Workspaces</div>
          <div className="text-[#FAFAFA] text-2xl font-medium">
            {loading ? '-' : stats.workspaces}
          </div>
        </div>
        <div className="bg-[#0A0A0A] border border-[#27272A] rounded-[12px] p-4">
          <div className="text-[#71717A] text-xs mb-1">Resources saved</div>
          <div className="text-[#FAFAFA] text-2xl font-medium">
            {loading ? '-' : stats.resources}
          </div>
        </div>
        <div className="bg-[#0A0A0A] border border-[#27272A] rounded-[12px] p-4">
          <div className="text-[#71717A] text-xs mb-1">In progress</div>
          <div className="text-[#FAFAFA] text-2xl font-medium">
            {loading ? '-' : stats.inProgress}
          </div>
        </div>
      </div>

      {/* Section: Recent Workspaces */}
      <div className="mb-10">
        <h2 className="text-[#FAFAFA] font-medium mb-4">Recent Workspaces</h2>
        {workspaces.length === 0 && !loading ? (
          <div className="text-[#71717A] text-sm py-4">No workspaces yet. Create one to get started!</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {workspaces.map((ws) => (
              <div
                key={ws.id}
                onClick={() => navigate(`/app/workspaces/${ws.id}`)}
                className="bg-[#0A0A0A] border border-[#27272A] hover:border-[#3F3F46] rounded-[12px] p-5 transition cursor-pointer"
              >
                <h3 className="text-[#FAFAFA] font-medium mb-1">{ws.title}</h3>
                <p className="text-[#71717A] text-sm">
                  {ws.resources?.[0]?.count || 0} resources • Updated {ws.updatedAt ? formatDistanceToNow(new Date(ws.updatedAt), { addSuffix: true }) : 'recently'}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section: Continue Learning */}
      <div className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[#FAFAFA] font-medium">Continue Learning</h2>
          {!loading && resources.length > 6 && (
            <button 
              onClick={() => setShowAllResources(!showAllResources)}
              className="text-xs text-[#71717A] hover:text-[#FAFAFA] transition"
            >
              {showAllResources ? 'Show less' : 'View all'}
            </button>
          )}
        </div>
        
        {resources.length === 0 && !loading ? (
          <div className="text-[#71717A] text-sm py-4">No resources in progress. Add some resources to your workspaces!</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(showAllResources ? resources : resources.slice(0, 6)).map((resource) => {
              // Safely extract workspace name if available
              let workspaceName = null;
              if (resource.workspace_resources && resource.workspace_resources.length > 0) {
                const wr = resource.workspace_resources[0];
                if (wr.workspaces) {
                  workspaceName = wr.workspaces.title;
                }
              }
              
              let lastOpenedText = '';
              if (resource.lastReviewedAt) {
                lastOpenedText = `Last reviewed ${formatDistanceToNow(new Date(resource.lastReviewedAt), { addSuffix: true })}`;
              } else if (resource.updatedAt) {
                lastOpenedText = `Last updated ${formatDistanceToNow(new Date(resource.updatedAt), { addSuffix: true })}`;
              }

              return (
                <div 
                  key={resource.id} 
                  onClick={() => setSelectedResourceId(resource.id)}
                  className="group relative bg-[#0A0A0A] hover:bg-[#111111] border border-[#1C1C1F] hover:border-[#27272A] rounded-[12px] p-4 transition-all duration-200 hover:-translate-y-[1px] cursor-pointer shadow-sm flex flex-col justify-between min-h-[120px]"
                >
                  {/* Header: Icon, Title, and Workspace */}
                  <div className="flex gap-3 items-start">
                    {/* Icon */}
                    <div className="w-9 h-9 rounded-[8px] bg-[#111111] border border-[#27272A] flex items-center justify-center shrink-0">
                      <ResourceIcon type={resource.type} className="w-4 h-4 opacity-80 group-hover:opacity-100 transition-opacity" />
                    </div>
                    
                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-[#FAFAFA] text-sm font-medium truncate leading-tight mb-1">
                        {resource.title}
                      </h3>
                      <div className="flex items-center gap-1.5 text-[11px] text-[#71717A] truncate">
                        <span>{resource.type}</span>
                        {workspaceName && (
                          <>
                            <span className="text-[#3F3F46]">•</span>
                            <span className="truncate">{workspaceName}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Footer: Last opened / Status / Continue Button */}
                  <div className="mt-4 pt-3 border-t border-[#1C1C1F] flex items-center justify-between">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[10px] uppercase tracking-wider font-medium text-[#A1A1AA]">
                        In Progress
                      </span>
                      <span className="text-[11px] text-[#52525B]">
                        {lastOpenedText}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-1 text-xs font-medium text-[#FAFAFA] opacity-0 group-hover:opacity-100 transition-all duration-200 -translate-x-2 group-hover:translate-x-0">
                      Continue <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <ResourceDetailPanel 
        isOpen={!!selectedResourceId}
        resourceId={selectedResourceId}
        onClose={() => setSelectedResourceId(null)}
        onUpdate={() => {}} // Could trigger refresh if needed
        onSwitchResource={setSelectedResourceId}
      />
      
      {/* Section: Recent Activity */}
      <div className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-[#FAFAFA] font-medium">Recent Activity</h2>
          <button 
            onClick={() => navigate('/app/activity')}
            className="text-xs text-[#71717A] hover:text-[#FAFAFA] transition"
          >
            View all activity
          </button>
        </div>
        
        {activities.length === 0 && !loading ? (
          <div className="text-[#71717A] text-sm py-4">No activity yet. Your learning activity will appear here as you use Atlas.</div>
        ) : (
          <div className="flex flex-col border-t border-[#1C1C1F]">
            {activities.map((act) => (
              <div 
                key={act.id} 
                className="group flex items-center justify-between py-3 border-b border-[#1C1C1F] hover:bg-[#0A0A0A] transition px-2 -mx-2 rounded-[8px] cursor-pointer"
                onClick={() => {
                  if (act.resourceId) setSelectedResourceId(act.resourceId);
                  else if (act.workspaceId) navigate(`/app/workspaces/${act.workspaceId}`);
                }}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#0A0A0A] group-hover:bg-[#111111] border border-[#1C1C1F] flex items-center justify-center shrink-0">
                    {getActivityIcon(act.action)}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[#FAFAFA] text-sm group-hover:text-white transition">
                      {getActivityText(act)}
                    </span>
                    <span className="text-xs text-[#52525B]">
                      {formatDistanceToNow(new Date(act.createdAt), { addSuffix: true })}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
