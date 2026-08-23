import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';
import { ExternalLink } from 'lucide-react';
import { ResourceIcon } from '../../components/app/ResourceIcon';

export const Dashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ workspaces: 0, resources: 0, inProgress: 0 });
  const [workspaces, setWorkspaces] = useState<any[]>([]);
  const [resources, setResources] = useState<any[]>([]);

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

        // Fetch in-progress resources
        const { data: recentRes } = await supabase
          .from('resources')
          .select('*')
          .eq('currentStatus', 'IN_PROGRESS')
          .order('updatedAt', { ascending: false })
          .limit(5);
        
        if (recentRes) setResources(recentRes);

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

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-2xl font-semibold text-[#FAFAFA] mb-6">
        Good morning, {firstName}.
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
                className="bg-[#0A0A0A] border border-[#27272A] hover:border-[#3F3F46] rounded-[12px] p-5 transition cursor-pointer"
              >
                <h3 className="text-[#FAFAFA] font-medium mb-1">{ws.title}</h3>
                <p className="text-[#71717A] text-sm">
                  {ws.resources?.[0]?.count || 0} resources · Updated {ws.updatedAt ? formatDistanceToNow(new Date(ws.updatedAt), { addSuffix: true }) : 'recently'}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section: Continue Learning */}
      <div>
        <h2 className="text-[#FAFAFA] font-medium mb-4">Continue Learning</h2>
        {resources.length === 0 && !loading ? (
          <div className="text-[#71717A] text-sm py-4">No resources in progress. Add some resources to your workspaces!</div>
        ) : (
          <div className="space-y-3">
            {resources.map((resource) => (
              <div key={resource.id} className="group bg-[#0D0D0D] rounded-[8px] p-3 flex items-center justify-between gap-3 border border-transparent hover:border-[#27272A] transition cursor-pointer">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-[6px] bg-[#1C1C1F] flex items-center justify-center shrink-0 text-[#A1A1AA]">
                    <ResourceIcon type={resource.type} className="w-4 h-4" />
                  </div>
                  <span className="text-[#FAFAFA] text-sm font-medium">{resource.title}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#71717A] bg-[#1C1C1F] px-2 py-1 rounded-[4px] whitespace-nowrap">
                    In Progress
                  </span>
                  {resource.url && (
                    <button 
                      onClick={(e) => { e.stopPropagation(); window.open(resource.url, '_blank'); }}
                      className="p-1.5 text-[#71717A] hover:text-[#FAFAFA] bg-[#111111] hover:bg-[#1C1C1F] rounded-[4px] transition opacity-0 group-hover:opacity-100"
                      title="Open link"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
