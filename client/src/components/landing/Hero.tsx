import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ExternalLink, Play, Code2, MessageCircle, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../ui/Button';

export const Hero = () => {
  const navigate = useNavigate();
  return (
    <section className="relative bg-[#000000] min-h-screen flex items-center pt-20 pb-16 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 w-full flex flex-col lg:flex-row items-center gap-16">
        
        <div className="flex-1 flex flex-col items-start z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block bg-[#0F0F0F] border border-[#27272A] text-[#71717A] text-xs font-medium px-3 py-1 rounded-full mb-6">
              Learning, reimagined
            </span>
            <h1 className="text-[48px] lg:text-[64px] font-semibold text-[#FAFAFA] tracking-tight leading-[0.97] max-w-[580px]">
              The home for everything you learn.
            </h1>
          </motion.div>
          
          <motion.p 
            className="text-[#71717A] text-lg max-w-[460px] mt-5"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          >
            Atlas brings together every resource you study — videos, problems, articles, AI conversations — into one organized, searchable workspace.
          </motion.p>
          
          <motion.div 
            className="flex items-center gap-4 mt-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Button variant="primary" icon={ArrowRight} onClick={() => navigate('/login')}>Start Building</Button>
            <Button variant="secondary" icon={ExternalLink} href="https://github.com">View on GitHub</Button>
          </motion.div>
          
          <motion.p 
            className="text-[#52525B] text-sm mt-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
          >
            — No credit card required. Free to start.
          </motion.p>
        </div>

        <motion.div 
          className="flex-1 w-full relative z-10"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.04)_0%,transparent_70%)] pointer-events-none" />
          
          <div className="relative w-full max-w-[640px] ml-auto aspect-[16/10] rounded-[20px] border border-[#27272A] bg-[#0A0A0A] overflow-hidden shadow-2xl flex flex-col md:flex-row scale-[0.85] md:scale-100 origin-right">
            
            <div className="w-full md:w-52 bg-[#050505] border-r border-[#1C1C1F] p-3 flex flex-col hidden md:flex">
              <span className="text-[#FAFAFA] font-semibold text-sm px-2">Atlas</span>
              
              <div className="mt-4">
                <p className="text-[#52525B] text-[10px] uppercase tracking-wider px-2 mb-1">Workspaces</p>
                <div className="bg-[#111111] text-white rounded-md px-2 py-1.5 text-xs font-medium cursor-default">Binary Search</div>
                <div className="text-[#52525B] rounded-md px-2 py-1.5 text-xs cursor-default hover:text-[#A1A1AA] transition">System Design</div>
                <div className="text-[#52525B] rounded-md px-2 py-1.5 text-xs cursor-default hover:text-[#A1A1AA] transition">React Patterns</div>
                <div className="text-[#52525B] rounded-md px-2 py-1.5 text-xs cursor-default hover:text-[#A1A1AA] transition">DSA Fundamentals</div>
              </div>

              <div className="mt-4">
                <p className="text-[#52525B] text-[10px] uppercase tracking-wider px-2 mb-1">Playlists</p>
                <div className="text-[#52525B] rounded-md px-2 py-1.5 text-xs cursor-default hover:text-[#A1A1AA] transition">NeetCode 150</div>
                <div className="text-[#52525B] rounded-md px-2 py-1.5 text-xs cursor-default hover:text-[#A1A1AA] transition">Advanced Algorithms</div>
              </div>
              
              <div className="mt-auto flex items-center gap-2 px-2 py-2 border-t border-[#1C1C1F]">
                <div className="w-5 h-5 rounded-full bg-[#27272A]" />
                <span className="text-[#71717A] text-xs">Alex Chen</span>
              </div>
            </div>

            <div className="flex-1 bg-[#080808] p-4 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-[#FAFAFA] text-lg">Binary Search</h3>
                <span className="border border-[#27272A] text-[#71717A] text-xs px-2 py-0.5 rounded-full">In Progress</span>
              </div>

              <div className="flex items-center gap-4 mb-4 border-b border-[#1C1C1F] pb-2">
                <span className="text-[#FAFAFA] text-sm font-medium border-b-2 border-white pb-2 -mb-[9px]">Resources</span>
                <span className="text-[#71717A] text-sm">Notes</span>
                <span className="text-[#71717A] text-sm">Progress</span>
              </div>

              <div className="flex-1 flex flex-col gap-1.5">
                <div className="bg-[#0D0D0D] rounded-[8px] p-3 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#FF0000]/10 flex items-center justify-center flex-shrink-0">
                    <Play className="w-4 h-4 text-[#FF0000]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[#FAFAFA] text-sm font-medium truncate">NeetCode Binary Search Tutorial</p>
                    <p className="text-[#52525B] text-xs">Play • 47 min</p>
                  </div>
                  <span className="bg-[#00C16A]/10 text-[#00C16A] text-[10px] px-2 py-0.5 rounded-full border border-[#00C16A]/20">Completed</span>
                </div>

                <div className="bg-[#0D0D0D] rounded-[8px] p-3 flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-[#27272A] flex items-center justify-center flex-shrink-0">
                    <Code2 className="w-4 h-4 text-[#A1A1AA]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[#FAFAFA] text-sm font-medium truncate">LC 704 — Binary Search</p>
                    <p className="text-[#52525B] text-xs">LeetCode • Easy</p>
                  </div>
                  <span className="bg-[#00C16A]/10 text-[#00C16A] text-[10px] px-2 py-0.5 rounded-full border border-[#00C16A]/20">Completed</span>
                </div>

                <div className="bg-[#0D0D0D] rounded-[8px] p-3 flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-[#27272A] flex items-center justify-center flex-shrink-0">
                    <Code2 className="w-4 h-4 text-[#A1A1AA]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[#FAFAFA] text-sm font-medium truncate">LC 33 — Search in Rotated Array</p>
                    <p className="text-[#52525B] text-xs">LeetCode • Medium</p>
                  </div>
                  <span className="bg-[#F5A623]/10 text-[#F5A623] text-[10px] px-2 py-0.5 rounded-full border border-[#F5A623]/20">In Progress</span>
                </div>

                <div className="bg-[#0D0D0D] rounded-[8px] p-3 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#10A37F]/10 flex items-center justify-center flex-shrink-0">
                    <MessageCircle className="w-4 h-4 text-[#10A37F]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[#FAFAFA] text-sm font-medium truncate">Edge Cases Discussion</p>
                    <p className="text-[#52525B] text-xs">ChatGPT</p>
                  </div>
                  <span className="text-[#52525B] text-[10px] px-2 py-0.5 rounded-full border border-[#1C1C1F]">Not Started</span>
                </div>

                <div className="bg-[#0D0D0D] rounded-[8px] p-3 flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-[#FF4500]/10 flex items-center justify-center flex-shrink-0">
                    <FileText className="w-4 h-4 text-[#FF4500]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[#FAFAFA] text-sm font-medium truncate">Binary Search Cheatsheet</p>
                    <p className="text-[#52525B] text-xs">PDF</p>
                  </div>
                  <span className="text-[#52525B] text-[10px] px-2 py-0.5 rounded-full border border-[#1C1C1F]">Not Started</span>
                </div>
              </div>
            </div>

          </div>
        </motion.div>
      </div>
    </section>
  );
};
