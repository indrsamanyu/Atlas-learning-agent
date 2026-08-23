import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { formatDistanceToNow, format } from 'date-fns';
import { Activity, Play, FolderPlus, FilePlus, BookOpen, ListOrdered, Tag as TagIcon } from 'lucide-react';

export const ActivityPage = () => {
  const { user } = useAuth();
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActivities();
  }, [user]);

  const fetchActivities = async () => {
    if (!user) return;
    try {
      const { data } = await supabase
        .from('activities') // Remember it's 'activities' in Prisma's map
        .select(`
          *,
          resource:resources(title, type),
          workspace:workspaces(title)
        `)
        .order('createdAt', { ascending: false })
        .limit(50);
        
      if (data) setActivities(data);
    } catch (err) {
      console.error('Error fetching activities:', err);
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (action: string) => {
    switch (action) {
      case 'RESOURCE_SAVED': return <FilePlus className="w-4 h-4 text-emerald-500" />;
      case 'NOTE_ADDED': return <BookOpen className="w-4 h-4 text-pink-500" />;
      case 'PROGRESS_UPDATED': return <Play className="w-4 h-4 text-purple-500" />;
      case 'PLAYLIST_CREATED': return <ListOrdered className="w-4 h-4 text-amber-500" />;
      case 'TAG_ADDED': return <TagIcon className="w-4 h-4 text-blue-500" />;
      default: return <Activity className="w-4 h-4 text-[#71717A]" />;
    }
  };

  const getActivityText = (act: any) => {
    const rTitle = act.resource?.title;
    const wTitle = act.workspace?.title;
    switch (act.action) {
      case 'RESOURCE_SAVED': 
        return <span>Saved resource <strong>{rTitle || 'Unknown'}</strong> {wTitle ? `to ${wTitle}` : ''}</span>;
      case 'PROGRESS_UPDATED': 
        return <span>Logged a session on <strong>{rTitle || 'a resource'}</strong></span>;
      case 'NOTE_ADDED':
        return <span>Added a new note to <strong>{rTitle || wTitle || 'a workspace'}</strong></span>;
      case 'PLAYLIST_CREATED':
        return <span>Created a new playlist</span>;
      default: 
        return <span>Completed an activity</span>;
    }
  };

  return (
    <div className="max-w-3xl mx-auto h-full flex flex-col">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-[#FAFAFA] mb-1">Activity Feed</h1>
        <p className="text-[#71717A] text-sm">Your learning journey, mapped out.</p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-16 bg-[#0A0A0A] rounded-[12px] border border-[#27272A] animate-pulse" />
          ))}
        </div>
      ) : activities.length === 0 ? (
        <div className="flex flex-col items-center justify-center border border-dashed border-[#27272A] rounded-[12px] py-16">
          <Activity className="w-8 h-8 text-[#52525B] mb-4" />
          <p className="text-[#FAFAFA] font-medium mb-1">It's quiet in here...</p>
          <p className="text-[#71717A] text-sm">Start tracking sessions and saving resources to build your timeline.</p>
        </div>
      ) : (
        <div className="relative border-l border-[#27272A] ml-4 space-y-6 pb-12">
          {activities.map((act) => (
            <div key={act.id} className="relative pl-6">
              {/* Timeline Dot */}
              <div className="absolute -left-[17px] top-1 w-8 h-8 rounded-full bg-[#111111] border border-[#27272A] flex items-center justify-center">
                {getActivityIcon(act.action)}
              </div>
              
              <div className="bg-[#0A0A0A] border border-[#27272A] rounded-[12px] p-4 flex flex-col">
                <span className="text-[#FAFAFA] text-sm mb-1">{getActivityText(act)}</span>
                <span className="text-[#71717A] text-xs">
                  {formatDistanceToNow(new Date(act.createdAt), { addSuffix: true })} 
                  {' • '}
                  {format(new Date(act.createdAt), 'MMM d, h:mm a')}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
