import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, ChevronDown, Play, CheckCircle2 } from 'lucide-react';
import { SectionHeader } from '../ui/SectionHeader';
import { Button } from '../ui/Button';

export const ExtensionShowcase = () => {
  return (
    <section id="extension" className="bg-[#000000] py-24">
      <div className="max-w-7xl mx-auto px-6 w-full">
        <SectionHeader 
          badge="Browser Extension" 
          title="Save anything in one click." 
        />
        
        <div className="mt-16 flex flex-col md:flex-row items-center justify-center gap-8 md:gap-6 lg:gap-12">
          
          <motion.div 
            className="w-full max-w-[320px] bg-[#0A0A0A] rounded-[12px] border border-[#27272A] overflow-hidden aspect-[4/3] flex flex-col"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <div className="h-10 bg-[#0F0F0F] border-b border-[#1C1C1F] flex items-center px-4">
              <span className="text-[#FAFAFA] text-xs font-medium">Play</span>
            </div>
            <div className="flex-1 p-4 flex flex-col gap-3">
              <div className="w-full bg-[#111111] rounded-[8px] aspect-video border border-[#1C1C1F] flex items-center justify-center">
                <Play className="w-8 h-8 text-[#52525B]" />
              </div>
              <p className="text-[#FAFAFA] text-sm font-medium">NeetCode Binary Search Tutorial</p>
              <div className="h-2 w-1/2 bg-[#1C1C1F] rounded-full" />
            </div>
          </motion.div>

          <ChevronRight className="hidden md:block w-8 h-8 text-[#3F3F46] flex-shrink-0" />
          <ChevronDown className="md:hidden w-8 h-8 text-[#3F3F46] flex-shrink-0" />

          <motion.div 
            className="w-full max-w-[280px] bg-[#0A0A0A] rounded-[16px] border border-[#27272A] shadow-2xl overflow-hidden p-4 flex flex-col gap-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[#FAFAFA] font-semibold text-sm">Atlas</span>
              <span className="text-[#71717A] text-xs">— Save Resource</span>
            </div>
            
            <div className="flex flex-col gap-1">
              <label className="text-[#52525B] text-[10px] uppercase">Title</label>
              <div className="bg-[#050505] border border-[#1C1C1F] rounded-md px-3 py-2 text-[#FAFAFA] text-xs">
                NeetCode Binary Search Tutorial
              </div>
            </div>

            <div className="flex gap-2">
              <div className="flex-1 flex flex-col gap-1">
                <label className="text-[#52525B] text-[10px] uppercase">Type</label>
                <div className="bg-[#050505] border border-[#1C1C1F] rounded-md px-3 py-2 text-[#FAFAFA] text-xs flex items-center gap-2">
                  <Play className="w-3 h-3 text-[#FF0000]" /> Play
                </div>
              </div>
              <div className="flex-1 flex flex-col gap-1">
                <label className="text-[#52525B] text-[10px] uppercase">Workspace</label>
                <div className="bg-[#050505] border border-[#1C1C1F] rounded-md px-3 py-2 text-[#FAFAFA] text-xs">
                  Binary Search
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[#52525B] text-[10px] uppercase">Tags</label>
              <div className="flex gap-2">
                <span className="bg-[#111111] border border-[#27272A] text-[#A1A1AA] text-[10px] px-2 py-1 rounded-md">algorithms</span>
                <span className="bg-[#111111] border border-[#27272A] text-[#A1A1AA] text-[10px] px-2 py-1 rounded-md">binary-search</span>
              </div>
            </div>

            <Button variant="primary" size="sm" className="w-full mt-2">Save to Atlas</Button>
          </motion.div>

          <ChevronRight className="hidden md:block w-8 h-8 text-[#3F3F46] flex-shrink-0" />
          <ChevronDown className="md:hidden w-8 h-8 text-[#3F3F46] flex-shrink-0" />

          <motion.div 
            className="w-full max-w-[320px] bg-[#0A0A0A] rounded-[12px] border border-[#27272A] overflow-hidden flex flex-col"
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.4 }}
          >
            <div className="p-4 border-b border-[#1C1C1F]">
              <h3 className="font-semibold text-[#FAFAFA] text-sm">Binary Search</h3>
            </div>
            <div className="p-4 bg-[#080808] flex-1">
              <div className="bg-[#111111] rounded-[8px] p-3 flex items-center gap-3 border border-[#27272A]">
                <div className="w-8 h-8 rounded-full bg-[#FF0000]/10 flex items-center justify-center flex-shrink-0">
                  <Play className="w-4 h-4 text-[#FF0000]" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[#FAFAFA] text-xs font-medium truncate">NeetCode Binary Search...</p>
                  <p className="text-[#52525B] text-[10px]">Play</p>
                </div>
                <div className="flex items-center gap-1 text-[#00C16A]">
                  <CheckCircle2 className="w-3 h-3" />
                  <span className="text-[10px]">Just saved ✓</span>
                </div>
              </div>
            </div>
          </motion.div>

        </div>

        <motion.div 
          className="mt-16 flex flex-wrap justify-center items-center gap-4 text-[#71717A] text-sm"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.6 }}
        >
          <span>1-click save</span>
          <span className="w-1 h-1 rounded-full bg-[#27272A]" />
          <span>Auto-detect type</span>
          <span className="w-1 h-1 rounded-full bg-[#27272A]" />
          <span>Duplicate detection</span>
          <span className="w-1 h-1 rounded-full bg-[#27272A]" />
          <span>Workspace linking</span>
        </motion.div>
      </div>
    </section>
  );
};
