import React from 'react';
import { motion } from 'framer-motion';
import { Zap, Search, Sparkles, Calendar, Bot } from 'lucide-react';
import { SectionHeader } from '../ui/SectionHeader';

const roadmapNodes = [
  { title: 'AI Summaries', desc: 'Auto-generate summaries for videos and articles.', icon: Zap, soon: true },
  { title: 'Semantic Search', desc: 'Find answers based on meaning, not just keywords.', icon: Search, soon: false },
  { title: 'Smart Recommendations', desc: 'Discover what to learn next based on your progress.', icon: Sparkles, soon: false },
  { title: 'Revision Planning', desc: 'Spaced repetition schedules generated automatically.', icon: Calendar, soon: false },
  { title: 'Knowledge Assistant', desc: 'Chat with your entire learning library.', icon: Bot, soon: false },
];

export const FutureSection = () => {
  return (
    <section id="future" className="bg-[#000000] py-24">
      <div className="max-w-7xl mx-auto px-6 w-full flex flex-col items-center">
        <SectionHeader 
          badge="Roadmap" 
          title="The future of personal learning." 
          centered
        />
        
        <div className="mt-16 flex flex-col items-start w-full max-w-lg mx-auto">
          {roadmapNodes.map((node, idx) => {
            const Icon = node.icon;
            return (
              <motion.div 
                key={idx}
                className="flex items-start w-full"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
              >
                <div className="flex flex-col items-center mr-6">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border ${node.soon ? 'bg-[#111111] border-[#3F3F46]' : 'bg-[#0A0A0A] border-[#27272A]'}`}>
                    <Icon className={`w-4 h-4 ${node.soon ? 'text-[#FAFAFA]' : 'text-[#52525B]'}`} />
                  </div>
                  {idx !== roadmapNodes.length - 1 && (
                    <div className="h-[40px] border-l border-dashed border-[#1C1C1F] my-1" />
                  )}
                </div>
                <div className="pt-2 pb-6">
                  <h4 className="text-[#A1A1AA] font-medium text-base">{node.title}</h4>
                  <p className="text-[#52525B] text-sm mt-1">{node.desc}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
        
        <p className="text-[#52525B] text-xs mt-8">These features are in development. Atlas is actively growing.</p>
      </div>
    </section>
  );
};
