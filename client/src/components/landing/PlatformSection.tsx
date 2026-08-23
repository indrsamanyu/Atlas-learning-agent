import React from 'react';
import { motion } from 'framer-motion';
import { Play, ExternalLink, Code2, MessageCircle, FileText, Globe } from 'lucide-react';

const platforms = [
  { name: 'Play', icon: Play },
  { name: 'LeetCode', icon: Code2 },
  { name: 'ExternalLink', icon: ExternalLink },
  { name: 'ChatGPT', icon: MessageCircle },
  { name: 'Claude', icon: MessageCircle },
  { name: 'PDF', icon: FileText },
  { name: 'Codeforces', icon: Code2 },
  { name: 'Web', icon: Globe },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1 }
};

export const PlatformSection = () => {
  return (
    <section id="platforms" className="bg-[#000000] py-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 w-full">
        <h2 className="text-[#52525B] text-sm font-medium uppercase tracking-widest mb-10 text-center">
          Works with your favorite platforms
        </h2>
        
        <motion.div 
          className="flex overflow-x-auto md:grid md:grid-cols-8 gap-4 pb-4 md:pb-0 hide-scrollbar"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          {platforms.map((platform, idx) => {
            const Icon = platform.icon;
            return (
              <motion.div
                key={idx}
                variants={itemVariants}
                className="flex-shrink-0 w-16 h-16 bg-[#0A0A0A] border border-[#1C1C1F] rounded-[12px] flex items-center justify-center transition-all duration-200 hover:scale-105 hover:border-[#27272A] hover:bg-[#111111] group"
              >
                <Icon className="w-6 h-6 text-[#52525B] group-hover:text-[#A1A1AA] transition-colors" />
              </motion.div>
            );
          })}
        </motion.div>

        <div className="w-full h-[1px] bg-[#1C1C1F] mt-16" />
      </div>
    </section>
  );
};
