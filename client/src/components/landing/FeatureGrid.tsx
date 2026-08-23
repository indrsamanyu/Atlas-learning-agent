import React from 'react';
import { motion } from 'framer-motion';
import { FolderOpen, Globe, Puzzle, ListOrdered, Search, StickyNote, TrendingUp, Activity } from 'lucide-react';
import { SectionHeader } from '../ui/SectionHeader';

const features = [
  { icon: FolderOpen, title: 'Learning Workspaces', desc: 'Organize resources by topic. Binary search, React, System Design — each gets its own space.' },
  { icon: Globe, title: 'Cross Platform', desc: 'Play, LeetCode, ExternalLink, ChatGPT, PDFs. Save anything from anywhere.' },
  { icon: Puzzle, title: 'Browser Extension', desc: 'One click to save the current page directly into any workspace.' },
  { icon: ListOrdered, title: 'Smart Playlists', desc: 'Build curated learning sequences. Share them or keep them private.' },
  { icon: Search, title: 'Powerful Search', desc: 'Find any resource, note, or workspace instantly across your entire library.' },
  { icon: StickyNote, title: 'Personal Notes', desc: 'Attach notes to any resource or workspace. Never lose an insight again.' },
  { icon: TrendingUp, title: 'Progress Tracking', desc: 'Mark resources as In Progress, Completed, or Needs Revision. See your growth.' },
  { icon: Activity, title: 'Activity Timeline', desc: 'A log of everything you have done. Track your daily learning habits.' },
];

export const FeatureGrid = () => {
  return (
    <section id="features" className="bg-[#000000] py-24">
      <div className="max-w-7xl mx-auto px-6 w-full">
        <SectionHeader 
          badge="Features" 
          title="Everything you need to learn better." 
        />
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-12">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <motion.div 
                key={idx}
                className="bg-[#0A0A0A] border border-[#27272A] rounded-[12px] p-5 cursor-default transition-all duration-200 hover:-translate-y-0.5 hover:border-[#3F3F46] hover:bg-[#0F0F0F] group"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.05 }}
              >
                <Icon className="w-9 h-9 text-[#52525B] mb-4 group-hover:text-[#A1A1AA] transition-colors" />
                <h3 className="text-[#FAFAFA] font-medium text-sm mb-2">{feat.title}</h3>
                <p className="text-[#52525B] text-sm leading-relaxed">{feat.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
