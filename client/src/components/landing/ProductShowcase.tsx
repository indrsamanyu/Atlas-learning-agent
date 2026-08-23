import React from 'react';
import { motion } from 'framer-motion';
import { FolderOpen, FileText, TrendingUp, Search, StickyNote, Tag, Play, Code2, MessageCircle } from 'lucide-react';
import { SectionHeader } from '../ui/SectionHeader';

export const ProductShowcase = () => {
  return (
    <section id="product" className="bg-[#000000] py-24">
      <div className="max-w-7xl mx-auto px-6 w-full">
        <SectionHeader 
          badge="Product" 
          title="Your learning, organized." 
          centered
        />
        
        <div className="mt-16 relative flex justify-center max-w-5xl mx-auto">
          
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.03)_0%,transparent_70%)] pointer-events-none" />
          
          <motion.div 
            className="w-full relative z-10 aspect-[16/10] rounded-[20px] border border-[#27272A] bg-[#0A0A0A] overflow-hidden shadow-2xl flex scale-[0.85] md:scale-100"
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            
            <div className="w-56 bg-[#050505] border-r border-[#1C1C1F] p-3 flex flex-col hidden md:flex">
              <span className="text-[#FAFAFA] font-semibold text-sm px-2">Atlas</span>
              
              <div className="mt-6 flex flex-col gap-1">
                <p className="text-[#52525B] text-[10px] uppercase tracking-wider px-2 mb-2">Workspaces</p>
                <div className="bg-[#111111] text-white rounded-md px-2 py-1.5 text-xs font-medium cursor-default">Binary Search</div>
                <div className="text-[#52525B] rounded-md px-2 py-1.5 text-xs cursor-default hover:text-[#A1A1AA] transition">System Design</div>
                <div className="text-[#52525B] rounded-md px-2 py-1.5 text-xs cursor-default hover:text-[#A1A1AA] transition">React Patterns</div>
                <div className="text-[#52525B] rounded-md px-2 py-1.5 text-xs cursor-default hover:text-[#A1A1AA] transition">DSA Fundamentals</div>
              </div>
            </div>

            <div className="flex-1 bg-[#080808] flex flex-col">
              <div className="p-5 border-b border-[#1C1C1F] flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-[#FAFAFA] text-xl">Binary Search</h3>
                  <p className="text-[#71717A] text-xs mt-1">Mastering O(log n) search algorithms.</p>
                </div>
                <span className="border border-[#27272A] text-[#71717A] text-xs px-3 py-1 rounded-full">In Progress</span>
              </div>

              <div className="flex flex-1 overflow-hidden">
                <div className="flex-1 p-5 flex flex-col gap-4 overflow-y-auto hide-scrollbar">
                  <div className="flex items-center gap-6 border-b border-[#1C1C1F] pb-3">
                    <span className="text-[#FAFAFA] text-sm font-medium border-b-2 border-white pb-3 -mb-[13px]">Resources</span>
                    <span className="text-[#71717A] text-sm">Notes</span>
                    <span className="text-[#71717A] text-sm">Progress</span>
                  </div>

                  <div className="flex flex-col gap-2 mt-2">
                    {[
                      { icon: Play, color: '#FF0000', title: 'NeetCode Binary Search Tutorial', type: 'Play', status: 'Completed', sColor: '#00C16A' },
                      { icon: Code2, color: '#A1A1AA', title: 'LC 704 — Binary Search', type: 'LeetCode', status: 'Completed', sColor: '#00C16A' },
                      { icon: Code2, color: '#A1A1AA', title: 'LC 33 — Search in Rotated Array', type: 'LeetCode', status: 'In Progress', sColor: '#F5A623' },
                      { icon: MessageCircle, color: '#10A37F', title: 'Edge Cases Discussion', type: 'ChatGPT', status: 'Not Started', sColor: '#52525B' },
                      { icon: FileText, color: '#FF4500', title: 'Binary Search Cheatsheet', type: 'PDF', status: 'Not Started', sColor: '#52525B' },
                      { icon: Code2, color: '#A1A1AA', title: 'LC 153 — Find Minimum in Rotated Sorted Array', type: 'LeetCode', status: 'Needs Review', sColor: '#3B82F6' },
                    ].map((res, i) => (
                      <div key={i} className="bg-[#0D0D0D] border border-[#1C1C1F] rounded-[8px] p-3 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${res.color}1A` }}>
                          <res.icon className="w-4 h-4" style={{ color: res.color }} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[#FAFAFA] text-sm font-medium truncate">{res.title}</p>
                          <p className="text-[#52525B] text-xs">{res.type}</p>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded-full border border-current" style={{ color: res.sColor }}>{res.status}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="w-64 border-l border-[#1C1C1F] p-5 hidden lg:block bg-[#0A0A0A]">
                  <h4 className="text-[#FAFAFA] text-sm font-medium mb-4">Progress Widget</h4>
                  <div className="bg-[#0D0D0D] border border-[#1C1C1F] rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[#71717A] text-xs">Total Resources</span>
                      <span className="text-[#FAFAFA] font-medium text-sm">12</span>
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[#71717A] text-xs">Completed</span>
                      <span className="text-[#00C16A] font-medium text-sm">4</span>
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[#71717A] text-xs">In Progress</span>
                      <span className="text-[#F5A623] font-medium text-sm">6</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#71717A] text-xs">Not Started</span>
                      <span className="text-[#52525B] font-medium text-sm">2</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </motion.div>

          <div className="absolute inset-0 z-20 pointer-events-none hidden md:block">
            <motion.div 
              className="absolute -top-4 -left-4 bg-[#0A0A0A] border border-[#27272A] rounded-[8px] px-3 py-1.5 flex items-center gap-2"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              <FolderOpen className="w-3.5 h-3.5 text-[#A1A1AA]" />
              <span className="text-xs text-[#A1A1AA]">Workspaces</span>
            </motion.div>

            <motion.div 
              className="absolute top-1/4 -right-6 bg-[#0A0A0A] border border-[#27272A] rounded-[8px] px-3 py-1.5 flex items-center gap-2"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
            >
              <TrendingUp className="w-3.5 h-3.5 text-[#A1A1AA]" />
              <span className="text-xs text-[#A1A1AA]">Progress</span>
            </motion.div>

            <motion.div 
              className="absolute bottom-1/4 -left-6 bg-[#0A0A0A] border border-[#27272A] rounded-[8px] px-3 py-1.5 flex items-center gap-2"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.5 }}
            >
              <FileText className="w-3.5 h-3.5 text-[#A1A1AA]" />
              <span className="text-xs text-[#A1A1AA]">Resources</span>
            </motion.div>

            <motion.div 
              className="absolute -bottom-4 right-1/4 bg-[#0A0A0A] border border-[#27272A] rounded-[8px] px-3 py-1.5 flex items-center gap-2"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.6 }}
            >
              <StickyNote className="w-3.5 h-3.5 text-[#A1A1AA]" />
              <span className="text-xs text-[#A1A1AA]">Notes</span>
            </motion.div>

            <motion.div 
              className="absolute top-8 left-1/3 bg-[#0A0A0A] border border-[#27272A] rounded-[8px] px-3 py-1.5 flex items-center gap-2"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.7 }}
            >
              <Search className="w-3.5 h-3.5 text-[#A1A1AA]" />
              <span className="text-xs text-[#A1A1AA]">Search</span>
            </motion.div>

            <motion.div 
              className="absolute bottom-12 -right-2 bg-[#0A0A0A] border border-[#27272A] rounded-[8px] px-3 py-1.5 flex items-center gap-2"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.8 }}
            >
              <Tag className="w-3.5 h-3.5 text-[#A1A1AA]" />
              <span className="text-xs text-[#A1A1AA]">Tags</span>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
