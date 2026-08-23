import React, { useEffect, useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { BookOpen, LayoutGrid, FolderOpen, ListOrdered, Settings, Activity } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { GlobalSearch } from '../app/GlobalSearch';
import { supabase } from '../../lib/supabase';

export const AppLayout = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [recentWorkspaces, setRecentWorkspaces] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    
    const fetchRecent = async () => {
      const { data } = await supabase
        .from('workspaces')
        .select('id, title')
        .order('updatedAt', { ascending: false })
        .limit(5);
        
      if (data) setRecentWorkspaces(data);
    };
    
    fetchRecent();
  }, [user]);
  return (
    <div className="flex h-screen bg-[#080808]">
      {/* Left Sidebar */}
      <div className="w-60 bg-[#050505] border-r border-[#1C1C1F] flex flex-col p-4">
        {/* Top: Logo */}
        <div className="flex items-center gap-2 px-3 py-2 mb-6">
          <BookOpen className="w-5 h-5 text-[#FAFAFA]" />
          <span className="font-semibold text-[#FAFAFA] text-sm">Atlas</span>
        </div>

        {/* Section 'MAIN' */}
        <div className="mb-6">
          <p className="text-[#52525B] text-xs font-medium px-3 mb-2">MAIN</p>
          <nav className="space-y-1">
            <NavLink
              to=""
              end
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 rounded-[8px] text-sm transition ${
                  isActive ? 'text-[#FAFAFA] bg-[#111111]' : 'text-[#71717A] hover:text-[#FAFAFA] hover:bg-[#111111]'
                }`
              }
            >
              <LayoutGrid className="w-4 h-4" />
              Dashboard
            </NavLink>
            <NavLink
              to="workspaces"
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 rounded-[8px] text-sm transition ${
                  isActive ? 'text-[#FAFAFA] bg-[#111111]' : 'text-[#71717A] hover:text-[#FAFAFA] hover:bg-[#111111]'
                }`
              }
            >
              <FolderOpen className="w-4 h-4" />
              Workspaces
            </NavLink>
            <NavLink
              to="activity"
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 rounded-[8px] text-sm transition ${
                  isActive ? 'text-[#FAFAFA] bg-[#111111]' : 'text-[#71717A] hover:text-[#FAFAFA] hover:bg-[#111111]'
                }`
              }
            >
              <Activity className="w-4 h-4" />
              Activity
            </NavLink>
            <NavLink
              to="playlists"
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2 rounded-[8px] text-sm transition ${
                  isActive ? 'text-[#FAFAFA] bg-[#111111]' : 'text-[#71717A] hover:text-[#FAFAFA] hover:bg-[#111111]'
                }`
              }
            >
              <ListOrdered className="w-4 h-4" />
              Playlists
            </NavLink>
          </nav>
        </div>

        {/* Section 'RECENT' */}
        <div className="flex-1">
          <p className="text-[#52525B] text-xs font-medium px-3 mb-2">RECENT</p>
          <div className="space-y-1">
            {recentWorkspaces.map((ws, idx) => (
              <button
                key={ws.id}
                onClick={() => navigate(`/app/workspaces/${ws.id}`)}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-[8px] text-sm text-[#71717A] hover:text-[#FAFAFA] hover:bg-[#111111] transition text-left"
              >
                <div className={`shrink-0 w-2 h-2 rounded-full ${['bg-blue-500', 'bg-emerald-500', 'bg-purple-500', 'bg-amber-500', 'bg-pink-500'][idx % 5]}`} />
                <span className="truncate">{ws.title}</span>
              </button>
            ))}
            {recentWorkspaces.length === 0 && (
              <div className="px-3 py-2 text-xs text-[#52525B]">No recent workspaces</div>
            )}
          </div>
        </div>

        {/* Bottom: User Profile */}
        <div className="mt-auto pt-4 border-t border-[#1C1C1F]">
          <div className="flex items-center justify-between px-3 py-2 hover:bg-[#111111] rounded-[8px] transition cursor-pointer">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-[#27272A] flex items-center justify-center text-[#FAFAFA] text-xs font-medium uppercase">
                {user?.user_metadata?.full_name?.substring(0, 2) || user?.email?.substring(0, 2) || 'U'}
              </div>
              <span className="text-sm text-[#FAFAFA] font-medium truncate max-w-[100px]">
                {user?.user_metadata?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || 'User'}
              </span>
            </div>
            <Settings className="w-4 h-4 text-[#71717A] shrink-0" />
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-14 border-b border-[#1C1C1F] flex items-center justify-between px-6 shrink-0 z-40 relative">
          <div className="text-[#A1A1AA] text-sm font-medium">Dashboard</div>
          <GlobalSearch />
        </header>

        {/* Outlet Container */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
