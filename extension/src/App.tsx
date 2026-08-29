import React, { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import { LogIn, Loader2, LogOut } from 'lucide-react';

function App() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
    }
    setIsLoggingIn(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="w-6 h-6 animate-spin text-[#71717A]" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="p-6 flex flex-col h-screen bg-black">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-[#FAFAFA] tracking-tight">Atlas</h1>
          <p className="text-[#71717A] text-sm mt-1">Sign in to save resources.</p>
        </div>

        <form onSubmit={handleLogin} className="flex-1 flex flex-col gap-4">
          <div>
            <label className="block text-[#A1A1AA] text-xs font-medium mb-1.5 uppercase tracking-wider">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#0A0A0A] border border-[#27272A] focus:border-[#3F3F46] rounded-[8px] h-10 px-3 text-[#FAFAFA] text-sm outline-none transition"
              required
            />
          </div>
          
          <div>
            <label className="block text-[#A1A1AA] text-xs font-medium mb-1.5 uppercase tracking-wider">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-[#0A0A0A] border border-[#27272A] focus:border-[#3F3F46] rounded-[8px] h-10 px-3 text-[#FAFAFA] text-sm outline-none transition"
              required
            />
          </div>

          {error && <p className="text-red-400 text-xs">{error}</p>}

          <button
            type="submit"
            disabled={isLoggingIn}
            className="mt-2 w-full bg-[#FAFAFA] text-[#09090B] font-medium h-10 rounded-[8px] flex items-center justify-center gap-2 hover:bg-[#E4E4E7] transition disabled:opacity-50"
          >
            {isLoggingIn ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
            Sign In
          </button>
        </form>
      </div>
    );
  }

  // Authenticated State -> Save Form
  return <AuthenticatedApp session={session} onLogout={handleLogout} />;
}

const AuthenticatedApp = ({ session, onLogout }: { session: any, onLogout: () => void }) => {
  const [loading, setLoading] = useState(true);
  const [workspaces, setWorkspaces] = useState<any[]>([]);
  const [metadata, setMetadata] = useState<any>(null);
  
  // Form State
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string>('');
  const [title, setTitle] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    fetchWorkspaces();
    scrapeCurrentTab();
  }, []);

  const fetchWorkspaces = async () => {
    const { data } = await supabase
      .from('workspaces')
      .select('id, title')
      .order('updatedAt', { ascending: false });
    
    if (data) {
      setWorkspaces(data);
      if (data.length > 0) setSelectedWorkspaceId(data[0].id);
    }
  };

  const scrapeCurrentTab = () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const activeTab = tabs[0];
      if (activeTab && activeTab.id) {
        // Ping content script
        chrome.tabs.sendMessage(activeTab.id, { action: 'GET_METADATA' }, (response) => {
          if (response) {
            setMetadata(response);
            setTitle(response.title);
          } else {
            // Fallback if content script didn't run
            setTitle(activeTab.title || '');
            setMetadata({
              url: activeTab.url,
              type: 'ARTICLE'
            });
          }
          setLoading(false);
        });
      }
    });
  };

  const handleSave = async () => {
    if (!title.trim() || !metadata) return;
    setIsSaving(true);
    
    try {
      const now = new Date().toISOString();
      const isPlaylist = metadata.type === 'PLAYLIST';

      if (isPlaylist) {
        // Save as a full Playlist
        const playlistId = crypto.randomUUID();
        const { error: plErr } = await supabase
          .from('playlists')
          .insert({
            id: playlistId,
            userId: session.user.id,
            title: title.trim(),
            description: `Imported from YouTube`,
            visibility: 'PRIVATE',
            updatedAt: now
          });
        if (plErr) throw plErr;

        // Insert playlist items
        if (metadata.items && metadata.items.length > 0) {
          // 1. Create a Resource for each video
          const resourcesToInsert = metadata.items.map((item: any) => ({
            id: crypto.randomUUID(),
            userId: session.user.id,
            title: item.title.trim(),
            url: item.url,
            type: 'YOUTUBE',
            currentStatus: 'NOT_STARTED',
            updatedAt: now
          }));
          
          const { error: resErr } = await supabase
            .from('resources')
            .insert(resourcesToInsert);
          if (resErr) throw resErr;

          // 2. Create PlaylistItems mapping the playlist to the resources
          const playlistItems = resourcesToInsert.map((res: any, idx: number) => ({
            id: crypto.randomUUID(),
            playlistId: playlistId,
            resourceId: res.id,
            position: idx,
            addedAt: now
          }));
          
          const { error: itemErr } = await supabase
            .from('playlist_items')
            .insert(playlistItems);
          if (itemErr) throw itemErr;
        }

        // Optionally link to workspace
        if (selectedWorkspaceId) {
          await supabase
            .from('workspace_playlists')
            .insert({
              workspaceId: selectedWorkspaceId,
              playlistId: playlistId
            });
          await supabase
            .from('workspaces')
            .update({ updatedAt: now })
            .eq('id', selectedWorkspaceId);
        }
      } else {
        // Save as a single Resource
        if (!selectedWorkspaceId) {
          alert('Please select a workspace to save this resource.');
          setIsSaving(false);
          return;
        }

        const resourceId = crypto.randomUUID();
        const { error: resErr } = await supabase
          .from('resources')
          .insert({
            id: resourceId,
            userId: session.user.id,
            title: title.trim(),
            url: metadata.url,
            type: metadata.type === 'AI_CHAT' ? 'ARTICLE' : metadata.type,
            difficulty: metadata.difficulty || null,
            currentStatus: 'NOT_STARTED',
            updatedAt: now
          });
          
        if (resErr) throw resErr;

        const { error: linkErr } = await supabase
          .from('workspace_resources')
          .insert({
            workspaceId: selectedWorkspaceId,
            resourceId: resourceId
          });

        if (linkErr) throw linkErr;

        await supabase
          .from('workspaces')
          .update({ updatedAt: now })
          .eq('id', selectedWorkspaceId);
      }

      setSuccess(true);
      setTimeout(() => window.close(), 1500);

    } catch (err) {
      console.error('Error saving:', err);
      alert('Failed to save.');
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-black">
        <Loader2 className="w-6 h-6 animate-spin text-[#71717A]" />
      </div>
    );
  }

  const isPlaylist = metadata?.type === 'PLAYLIST';

  return (
    <div className="p-5 flex flex-col h-screen bg-black relative">
      {success && (
        <div className="absolute inset-0 z-10 bg-black/90 flex flex-col items-center justify-center">
          <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center mb-3">
            <svg className="w-6 h-6 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <p className="text-[#FAFAFA] font-medium">Saved to Atlas!</p>
        </div>
      )}

      <div className="flex items-center justify-between border-b border-[#1C1C1F] pb-4 mb-5">
        <h1 className="text-lg font-semibold text-[#FAFAFA]">{isPlaylist ? 'Import Playlist' : 'Save to Atlas'}</h1>
        <button onClick={onLogout} className="p-1.5 text-[#71717A] hover:text-[#FAFAFA] transition rounded-md hover:bg-[#111111]" title="Sign out">
          <LogOut className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 flex flex-col gap-5">
        <div>
          <label className="block text-[#A1A1AA] text-xs font-medium mb-1.5 uppercase tracking-wider">Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-[#0A0A0A] border border-[#27272A] focus:border-[#3F3F46] rounded-[8px] h-10 px-3 text-[#FAFAFA] text-sm outline-none transition"
          />
        </div>

        <div className="flex gap-3">
          <div className="flex-1">
            <label className="block text-[#A1A1AA] text-xs font-medium mb-1.5 uppercase tracking-wider">Type</label>
            <div className="w-full bg-[#050505] border border-[#1C1C1F] rounded-[8px] h-10 px-3 text-[#71717A] text-sm flex items-center cursor-not-allowed">
              {metadata?.type || 'ARTICLE'}
            </div>
          </div>
          {isPlaylist && (
            <div className="flex-1">
              <label className="block text-[#A1A1AA] text-xs font-medium mb-1.5 uppercase tracking-wider">Items</label>
              <div className="w-full bg-[#050505] border border-[#1C1C1F] rounded-[8px] h-10 px-3 text-emerald-500 text-sm flex items-center cursor-not-allowed">
                {metadata.items?.length || 0} Videos
              </div>
            </div>
          )}
          {!isPlaylist && metadata?.difficulty && (
            <div className="flex-1">
              <label className="block text-[#A1A1AA] text-xs font-medium mb-1.5 uppercase tracking-wider">Difficulty</label>
              <div className="w-full bg-[#050505] border border-[#1C1C1F] rounded-[8px] h-10 px-3 text-emerald-500 text-sm flex items-center capitalize cursor-not-allowed">
                {metadata.difficulty.toLowerCase()}
              </div>
            </div>
          )}
        </div>

        <div>
          <label className="block text-[#A1A1AA] text-xs font-medium mb-1.5 uppercase tracking-wider">
            {isPlaylist ? 'Workspace (Optional)' : 'Workspace'}
          </label>
          <select
            value={selectedWorkspaceId}
            onChange={(e) => setSelectedWorkspaceId(e.target.value)}
            className="w-full bg-[#0A0A0A] border border-[#27272A] focus:border-[#3F3F46] rounded-[8px] h-10 px-3 text-[#FAFAFA] text-sm outline-none transition appearance-none"
          >
            {isPlaylist && <option value="">None (Save to Playlists only)</option>}
            {workspaces.map(ws => (
              <option key={ws.id} value={ws.id}>{ws.title}</option>
            ))}
            {workspaces.length === 0 && !isPlaylist && <option value="">No workspaces found</option>}
          </select>
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={isSaving || (!isPlaylist && !selectedWorkspaceId) || !title.trim()}
        className="mt-auto w-full bg-[#FAFAFA] text-[#09090B] font-medium h-10 rounded-[8px] flex items-center justify-center gap-2 hover:bg-[#E4E4E7] transition disabled:opacity-50"
      >
        {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : (isPlaylist ? 'Import Playlist' : 'Save Resource')}
      </button>
    </div>
  );
}

export default App;
