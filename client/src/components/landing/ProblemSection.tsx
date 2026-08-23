import React from 'react';
import { motion } from 'framer-motion';
import { Play, MessageCircle, Code2, Bookmark, HelpCircle } from 'lucide-react';
import { SectionHeader } from '../ui/SectionHeader';

export const ProblemSection = () => {
  return (
    <section id="problem" className="bg-[#000000] py-24">
      <div className="max-w-7xl mx-auto px-6 w-full">
        <SectionHeader 
          badge="The Problem" 
          title="Stop letting your learning scatter." 
        />
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12">
          
          <motion.div 
            className="bg-[#080808] border border-[#1C1C1F] rounded-[16px] p-6 flex flex-col"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h3 className="text-[#A1A1AA] font-medium mb-6">Fragmented Learning</h3>
            
            <div className="flex flex-col items-center gap-3">
              <div className="flex items-center gap-3 bg-[#0D0D0D] p-3 rounded-lg w-full max-w-sm border border-[#1C1C1F]">
                <Play className="w-5 h-5 text-[#52525B]" />
                <span className="text-[#A1A1AA] text-sm">Watch tutorial</span>
              </div>
              
              <div className="h-4 border-l border-dashed border-[#27272A]" />
              
              <div className="flex items-center gap-3 bg-[#0D0D0D] p-3 rounded-lg w-full max-w-sm border border-[#1C1C1F]">
                <MessageCircle className="w-5 h-5 text-[#52525B]" />
                <span className="text-[#A1A1AA] text-sm">Ask ChatGPT</span>
              </div>
              
              <div className="h-4 border-l border-dashed border-[#27272A]" />
              
              <div className="flex items-center gap-3 bg-[#0D0D0D] p-3 rounded-lg w-full max-w-sm border border-[#1C1C1F]">
                <Code2 className="w-5 h-5 text-[#52525B]" />
                <span className="text-[#A1A1AA] text-sm">Solve on LeetCode</span>
              </div>
              
              <div className="h-4 border-l border-dashed border-[#27272A]" />
              
              <div className="flex items-center gap-3 bg-[#0D0D0D] p-3 rounded-lg w-full max-w-sm border border-[#1C1C1F]">
                <Bookmark className="w-5 h-5 text-[#52525B]" />
                <span className="text-[#A1A1AA] text-sm">Save in bookmarks</span>
              </div>
              
              <div className="h-4 border-l border-dashed border-[#27272A]" />
              
              <div className="flex items-center gap-3 bg-[#0D0D0D] p-3 rounded-lg w-full max-w-sm border border-[#1C1C1F]">
                <HelpCircle className="w-5 h-5 text-[#52525B]" />
                <span className="text-[#71717A] text-sm italic">...forget it</span>
              </div>
            </div>
            
            <p className="text-[#52525B] text-sm mt-8 text-center">No system. No retention.</p>
          </motion.div>

          <motion.div 
            className="bg-[#0A0A0A] border border-[#27272A] rounded-[16px] p-6 shadow-xl flex flex-col"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-[#FAFAFA] font-medium flex items-center gap-2">Atlas Workspace <span className="bg-[#111111] text-[#71717A] text-xs font-normal px-2 py-0.5 rounded-md border border-[#1C1C1F]">Binary Search</span></h3>
            </div>
            
            <div className="flex flex-col gap-3 relative">
              <div className="absolute left-[20px] top-[30px] bottom-[30px] w-px bg-[#1C1C1F]" />
              
              <div className="flex items-center gap-3 bg-[#0D0D0D] p-3 rounded-lg w-full border border-[#1C1C1F] relative z-10">
                <div className="w-6 h-6 rounded-full bg-[#FF0000]/10 flex items-center justify-center">
                  <Play className="w-3 h-3 text-[#FF0000]" />
                </div>
                <span className="text-[#FAFAFA] text-sm flex-1">NeetCode Tutorial</span>
                <span className="text-[#00C16A] text-[10px] bg-[#00C16A]/10 px-2 py-0.5 rounded-full border border-[#00C16A]/20">Completed</span>
              </div>
              
              <div className="flex items-center gap-3 bg-[#0D0D0D] p-3 rounded-lg w-full border border-[#1C1C1F] relative z-10">
                <div className="w-6 h-6 rounded-full bg-[#10A37F]/10 flex items-center justify-center">
                  <MessageCircle className="w-3 h-3 text-[#10A37F]" />
                </div>
                <span className="text-[#FAFAFA] text-sm flex-1">Edge Cases</span>
                <span className="text-[#F5A623] text-[10px] bg-[#F5A623]/10 px-2 py-0.5 rounded-full border border-[#F5A623]/20">In Progress</span>
              </div>
              
              <div className="flex items-center gap-3 bg-[#0D0D0D] p-3 rounded-lg w-full border border-[#1C1C1F] relative z-10">
                <div className="w-6 h-6 rounded bg-[#27272A] flex items-center justify-center">
                  <Code2 className="w-3 h-3 text-[#A1A1AA]" />
                </div>
                <span className="text-[#FAFAFA] text-sm flex-1">LC 33 & 704</span>
                <span className="text-[#3B82F6] text-[10px] bg-[#3B82F6]/10 px-2 py-0.5 rounded-full border border-[#3B82F6]/20">Needs Review</span>
              </div>
            </div>
            
            <p className="text-[#71717A] text-sm mt-auto pt-8 text-center">Everything connected. Nothing lost.</p>
          </motion.div>

        </div>
      </div>
    </section>
  );
};
