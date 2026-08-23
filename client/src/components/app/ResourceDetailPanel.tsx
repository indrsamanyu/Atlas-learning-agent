import React, { useEffect, useState, useRef } from 'react';
import { X, Play, Square, Trash2, Star, ExternalLink, Network, Search, ArrowRight, Activity, Clock, Plus } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Button } from '../ui/Button';
import { formatDistanceToNow } from 'date-fns';
import { TagManager } from './TagManager';
import { useAuth } from '../../contexts/AuthContext';
import { logActivity } from '../../lib/activity';
import { ResourceIcon } from './ResourceIcon';

interface Props {
  isOpen: boolean;
  resourceId: string | null;
  onClose: () => void;
  onUpdate: () => void;
  onSwitchResource?: (id: string) => void;
}

export const ResourceDetailPanel = ({ isOpen, resourceId, onClose, onUpdate, onSwitchResource }: Props) => {
  const { user } = useAuth();
  const [resource, setResource] = useState<any>(null);
  const [progressHistory, setProgressHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  
  const [isLogging, setIsLogging] = useState(false);
  const [timeSpent, setTimeSpent] = useState('');
  const [rating, setRating] = useState('3');
  const [note, setNote] = useState('');

  // Related Resources State
  const [relatedResources, setRelatedResources] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isLinking, setIsLinking] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Active Session State
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null);
  const [elapsedTimeStr, setElapsedTimeStr] = useState<string>('00:00');

  useEffect(() => {
    if (isOpen && resourceId) {
      fetchData();
      const stored = localStorage.getItem(`session_${resourceId}`);
      if (stored) {
        setSessionStartTime(parseInt(stored));
      } else {
        setSessionStartTime(null);
      }
    } else {
      setResource(null);
      setProgressHistory([]);
      setIsLogging(false);
      setSessionStartTime(null);
    }
  }, [isOpen, resourceId]);

  useEffect(() => {
    let interval: any;
    if (sessionStartTime) {
      // update immediately
      const updateElapsed = () => {
        const diff = Math.floor((Date.now() - sessionStartTime) / 1000);
        const h = Math.floor(diff / 3600);
        const m = Math.floor((diff % 3600) / 60).toString().padStart(2, '0');
        const s = (diff % 60).toString().padStart(2, '0');
        if (h > 0) {
          setElapsedTimeStr(`${h}:${m}:${s}`);
        } else {
          setElapsedTimeStr(`${m}:${s}`);
        }
      };
      updateElapsed();
      interval = setInterval(updateElapsed, 1000);
    } else {
      setElapsedTimeStr('00:00');
    }
    return () => clearInterval(interval);
  }, [sessionStartTime]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: resData } = await supabase
        .from('resources')
        .select('*')
        .eq('id', resourceId)
        .single();
      
      setResource(resData);

      const { data: progData } = await supabase
        .from('progress')
        .select('*')
        .eq('resourceId', resourceId)
        .order('recordedAt', { ascending: false });
        
      setProgressHistory(progData || []);

      // Fetch related resources (clusters)
      const { data: myItems } = await supabase
        .from('resource_cluster_items')
        .select('clusterId')
        .eq('resourceId', resourceId);

      if (myItems && myItems.length > 0) {
        const clusterIds = myItems.map((i: any) => i.clusterId);
        const { data: relatedItems } = await supabase
          .from('resource_cluster_items')
          .select('*, resource:resources(*)')
          .in('clusterId', clusterIds)
          .neq('resourceId', resourceId);

        // Deduplicate in case multiple clusters overlap
        const uniqueResources = Array.from(new Map((relatedItems || []).map((item: any) => [item.resource.id, item.resource])).values());
        setRelatedResources(uniqueResources);
      } else {
        setRelatedResources([]);
      }

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (newStatus: string) => {
    if (!resourceId) return;
    try {
      await supabase
        .from('resources')
        .update({ currentStatus: newStatus, updatedAt: new Date().toISOString() })
        .eq('id', resourceId);
      
      setResource({ ...resource, currentStatus: newStatus });
      onUpdate();
    } catch (err) {
      console.error('Failed to update status', err);
    }
  };

  const startSession = () => {
    const now = Date.now();
    setSessionStartTime(now);
    localStorage.setItem(`session_${resourceId}`, now.toString());
    // Auto-update status to In Progress
    if (resource?.currentStatus === 'NOT_STARTED') {
      updateStatus('IN_PROGRESS');
    }
  };

  const endSession = () => {
    if (!sessionStartTime) return;
    const mins = Math.max(1, Math.ceil((Date.now() - sessionStartTime) / 60000));
    setTimeSpent(mins.toString());
    setIsLogging(true);
  };

  const discardSession = () => {
    setSessionStartTime(null);
    if (resourceId) localStorage.removeItem(`session_${resourceId}`);
    setIsLogging(false);
  };

  const handleLogSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resourceId || !resource || !user) return;

    try {
      const now = new Date().toISOString();
      const newStatus = resource.currentStatus === 'NOT_STARTED' ? 'IN_PROGRESS' : resource.currentStatus;

      await supabase.from('progress').insert({
        id: crypto.randomUUID(),
        resourceId,
        status: newStatus,
        rating: parseInt(rating),
        timeSpent: timeSpent ? parseInt(timeSpent) : null,
        note: note.trim() || null,
        recordedAt: now
      });

      if (newStatus !== resource.currentStatus) {
        await supabase
          .from('resources')
          .update({ currentStatus: newStatus, updatedAt: now })
          .eq('id', resourceId);
      }

      await logActivity(user.id, 'PROGRESS_UPDATED', resourceId, null);

      // Clear timer
      setSessionStartTime(null);
      localStorage.removeItem(`session_${resourceId}`);
      
      setIsLogging(false);
      setTimeSpent('');
      setNote('');
      setRating('3');
      onUpdate();
      fetchData();
    } catch (err) {
      console.error('Failed to log session', err);
    }
  };

  const searchResources = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('resources')
      .select('*')
      .eq('userId', user.id)
      .ilike('title', `%${searchQuery}%`)
      .neq('id', resourceId)
      .limit(10);
      
    if (data) {
      const existingIds = new Set(relatedResources.map(r => r.id));
      setSearchResults(data.filter(r => !existingIds.has(r.id)));
    }
  };

  useEffect(() => {
    if (searchQuery.trim().length > 1) {
      searchResources();
    } else {
      setSearchResults([]);
    }
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsLinking(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const linkResource = async (targetResource: any) => {
    if (!resourceId) return;

    try {
      // Find if current resource is already in a cluster
      const { data: myItems } = await supabase
        .from('resource_cluster_items')
        .select('clusterId')
        .eq('resourceId', resourceId);

      let targetClusterId;

      if (myItems && myItems.length > 0) {
        // Just use the first cluster it belongs to
        targetClusterId = myItems[0].clusterId;
      } else {
        // Create new cluster
        targetClusterId = crypto.randomUUID();
        await supabase.from('resource_clusters').insert({
          id: targetClusterId
        });
        // Add current resource to this new cluster
        await supabase.from('resource_cluster_items').insert({
          clusterId: targetClusterId,
          resourceId: resourceId
        });
      }

      // Add target resource to the cluster
      await supabase.from('resource_cluster_items').insert({
        clusterId: targetClusterId,
        resourceId: targetResource.id
      });

      // Optimistic update
      setRelatedResources([...relatedResources, targetResource]);
      setSearchQuery('');
      setIsLinking(false);
      
      await logActivity(user!.id, 'RESOURCE_LINKED', resourceId, null);
    } catch (err) {
      console.error('Failed to link resource', err);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div 
        className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" 
        onClick={onClose} 
      />
      
      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-[#0A0A0A] border-l border-[#27272A] shadow-2xl flex flex-col transform transition-transform duration-300">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1C1C1F]">
          <h2 className="text-[#FAFAFA] font-medium text-lg">Resource Details</h2>
          <button onClick={onClose} className="text-[#71717A] hover:text-[#FAFAFA] transition">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        {loading || !resource ? (
          <div className="p-6 flex-1 flex flex-col gap-4">
            <div className="h-6 w-48 bg-[#1C1C1F] rounded animate-pulse" />
            <div className="h-4 w-24 bg-[#1C1C1F] rounded animate-pulse" />
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto">
            {/* Header section */}
            <div className="p-6 border-b border-[#1C1C1F]">
              <div className="flex items-start justify-between gap-4 mb-4">
                <h3 className="text-[#FAFAFA] font-semibold text-xl leading-tight">
                  {resource.title}
                </h3>
                {resource.url && (
                  <a 
                    href={resource.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="w-8 h-8 rounded-full bg-[#111111] border border-[#27272A] flex items-center justify-center text-[#A1A1AA] hover:text-[#FAFAFA] hover:border-[#3F3F46] transition shrink-0"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
              
              <div className="flex flex-wrap gap-2 mb-6">
                <span className="text-xs px-2 py-1 rounded-[4px] bg-[#1C1C1F] text-[#A1A1AA] border border-[#27272A]">
                  {resource.type}
                </span>
                {resource.difficulty && (
                  <span className="text-xs px-2 py-1 rounded-[4px] bg-[#1C1C1F] text-[#A1A1AA] border border-[#27272A]">
                    {resource.difficulty}
                  </span>
                )}
              </div>

              <div className="space-y-1.5 mb-6">
                <label className="text-xs font-medium text-[#71717A] uppercase tracking-wider">Status</label>
                <select
                  value={resource.currentStatus}
                  onChange={(e) => updateStatus(e.target.value)}
                  className="w-full bg-[#050505] border border-[#27272A] focus:border-[#3F3F46] rounded-[8px] h-10 px-3 text-[#FAFAFA] text-sm outline-none transition appearance-none"
                >
                  <option value="NOT_STARTED">Not Started</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="NEEDS_REVISION">Needs Revision</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#71717A] uppercase tracking-wider mb-1 block">Tags</label>
                <TagManager targetType="resource" targetId={resource.id} />
              </div>
            </div>

            {/* Study Sessions */}
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-[#FAFAFA] font-medium flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#71717A]" />
                  Study History
                </h4>
                
                {!isLogging && !sessionStartTime && (
                  <Button variant="primary" icon={Play} onClick={startSession} className="h-8 text-xs py-0 px-3 bg-white text-black hover:bg-gray-200">
                    Start Session
                  </Button>
                )}
              </div>

              {/* Active Timer Display */}
              {sessionStartTime && !isLogging && (
                <div className="bg-[#050505] border border-[#27272A] rounded-[12px] p-4 flex items-center justify-between mb-6 shadow-inner">
                  <div className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                    <div>
                      <div className="text-xs text-[#A1A1AA] uppercase tracking-wider font-medium mb-0.5">Session Active</div>
                      <div className="text-xl font-mono text-[#FAFAFA]">{elapsedTimeStr}</div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" onClick={discardSession} className="h-8 w-8 p-0 text-[#71717A] hover:text-red-500">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                    <Button variant="primary" icon={Square} onClick={endSession} className="h-8 text-xs py-0 px-3">
                      End
                    </Button>
                  </div>
                </div>
              )}

              {/* Logging Form (shows after clicking End Session or manual logging) */}
              {isLogging && (
                <form onSubmit={handleLogSession} className="bg-[#111111] border border-[#27272A] rounded-[12px] p-4 mb-6">
                  <div className="flex items-center justify-between mb-3 border-b border-[#1C1C1F] pb-3">
                    <span className="text-[#FAFAFA] font-medium text-sm">Save Session</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-[#A1A1AA] text-xs mb-1.5">Time Spent (mins)</label>
                      <input
                        type="number"
                        min="1"
                        value={timeSpent}
                        onChange={(e) => setTimeSpent(e.target.value)}
                        placeholder="e.g. 45"
                        className="w-full bg-[#050505] border border-[#27272A] rounded-[6px] h-9 px-3 text-[#FAFAFA] text-sm outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[#A1A1AA] text-xs mb-1.5">Rating (1-5)</label>
                      <select
                        value={rating}
                        onChange={(e) => setRating(e.target.value)}
                        className="w-full bg-[#050505] border border-[#27272A] rounded-[6px] h-9 px-3 text-[#FAFAFA] text-sm outline-none appearance-none"
                      >
                        <option value="1">1 - Poor</option>
                        <option value="2">2 - Fair</option>
                        <option value="3">3 - Good</option>
                        <option value="4">4 - Very Good</option>
                        <option value="5">5 - Excellent</option>
                      </select>
                    </div>
                  </div>
                  <div className="mb-4">
                    <label className="block text-[#A1A1AA] text-xs mb-1.5">Notes</label>
                    <textarea
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="What did you learn?"
                      className="w-full bg-[#050505] border border-[#27272A] rounded-[6px] p-2 h-20 text-[#FAFAFA] text-sm outline-none resize-none"
                    />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button 
                      type="button" 
                      variant="ghost" 
                      onClick={() => {
                        setIsLogging(false);
                        // If there is an active session, they just canceled the SAVE, not the timer.
                      }} 
                      className="h-8 text-xs"
                    >
                      Cancel
                    </Button>
                    <Button type="submit" variant="primary" className="h-8 text-xs">Save Log</Button>
                  </div>
                </form>
              )}

              {progressHistory.length === 0 ? (
                <div className="text-center py-8 text-[#71717A] text-sm">
                  No study sessions logged yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {progressHistory.map(prog => (
                    <div key={prog.id} className="border-l-2 border-[#27272A] pl-4 py-1 relative">
                      <div className="absolute w-2.5 h-2.5 bg-[#27272A] rounded-full -left-[5px] top-2" />
                      <div className="flex items-center gap-3 mb-1">
                        <span className="text-[#FAFAFA] text-sm font-medium">
                          {prog.timeSpent ? `${prog.timeSpent} mins` : 'Session'}
                        </span>
                        <span className="text-[#71717A] text-xs">
                          {formatDistanceToNow(new Date(prog.recordedAt), { addSuffix: true })}
                        </span>
                        {prog.rating && (
                          <span className="flex items-center text-yellow-500 text-xs gap-0.5 ml-auto">
                            <Star className="w-3 h-3 fill-current" /> {prog.rating}/5
                          </span>
                        )}
                      </div>
                      {prog.note && (
                        <p className="text-[#A1A1AA] text-sm mt-2 bg-[#111111] p-3 rounded-[8px]">
                          {prog.note}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Related Resources */}
            <div className="p-6 border-t border-[#1C1C1F]">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-[#FAFAFA] font-medium flex items-center gap-2">
                  <Network className="w-4 h-4 text-[#71717A]" />
                  Related Resources
                </h4>
                
                <div className="relative" ref={searchRef}>
                  <Button variant="ghost" icon={Plus} onClick={() => setIsLinking(!isLinking)} className="h-8 text-xs py-0 px-3">
                    Link
                  </Button>

                  {isLinking && (
                    <div className="absolute right-0 bottom-full mb-2 w-72 bg-[#0A0A0A] border border-[#27272A] rounded-[12px] shadow-xl z-50 overflow-hidden">
                      <div className="p-2 border-b border-[#1C1C1F] flex items-center gap-2 bg-[#050505]">
                        <Search className="w-4 h-4 text-[#71717A]" />
                        <input
                          autoFocus
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search to link..."
                          className="w-full bg-transparent text-[#FAFAFA] text-sm outline-none placeholder:text-[#52525B]"
                        />
                      </div>
                      <div className="max-h-64 overflow-y-auto p-2">
                        {searchResults.length > 0 ? (
                          searchResults.map(res => (
                            <button
                              key={res.id}
                              onClick={() => linkResource(res)}
                              className="w-full text-left px-3 py-2 rounded-[6px] hover:bg-[#1C1C1F] flex items-center gap-3 transition"
                            >
                              <div className="w-6 h-6 rounded bg-[#1C1C1F] flex items-center justify-center text-[#A1A1AA] shrink-0">
                                <ResourceIcon type={res.type} className="w-3 h-3" />
                              </div>
                              <div className="truncate">
                                <div className="text-sm text-[#FAFAFA] truncate">{res.title}</div>
                                <div className="text-[10px] text-[#71717A] uppercase">{res.type}</div>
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
              </div>

              {relatedResources.length === 0 ? (
                <div className="text-center py-6 border border-dashed border-[#27272A] rounded-[8px] text-[#71717A] text-sm">
                  No related resources yet. Link a resource to build a cluster.
                </div>
              ) : (
                <div className="space-y-2">
                  {relatedResources.map(res => (
                    <div 
                      key={res.id} 
                      onClick={() => onSwitchResource ? onSwitchResource(res.id) : null}
                      className={`bg-[#111111] border border-[#27272A] hover:border-[#3F3F46] rounded-[8px] p-3 flex items-center gap-3 transition ${onSwitchResource ? 'cursor-pointer' : ''}`}
                    >
                      <div className="w-8 h-8 rounded-[6px] bg-[#1C1C1F] flex items-center justify-center text-[#A1A1AA] shrink-0">
                        <ResourceIcon type={res.type} className="w-4 h-4" />
                      </div>
                      <div className="flex-1 truncate">
                        <div className="text-[#FAFAFA] text-sm font-medium truncate">{res.title}</div>
                        <div className="text-[#71717A] text-[10px] uppercase">{res.type}</div>
                      </div>
                      {onSwitchResource && <ArrowRight className="w-4 h-4 text-[#52525B]" />}
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}
      </div>
    </>
  );
};
