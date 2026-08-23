import React from 'react';
import { motion } from 'framer-motion';
import { Compass, BookmarkPlus, LayoutGrid, GraduationCap, RefreshCw } from 'lucide-react';
import { SectionHeader } from '../ui/SectionHeader';

const steps = [
  { id: 1, title: 'Discover', icon: Compass, desc: 'Find resources on any platform.' },
  { id: 2, title: 'Save', icon: BookmarkPlus, desc: 'One click to add to Atlas.' },
  { id: 3, title: 'Organize', icon: LayoutGrid, desc: 'Group by topic or playlist.' },
  { id: 4, title: 'Learn', icon: GraduationCap, desc: 'Take notes, track progress.' },
  { id: 5, title: 'Revisit', icon: RefreshCw, desc: 'Review spaced repetitions.' },
];

export const HowItWorks = () => {
  return (
    <section id="how-it-works" className="bg-[#000000] py-24">
      <div className="max-w-7xl mx-auto px-6 w-full">
        <SectionHeader 
          badge="Workflow" 
          title="Five steps to own your learning." 
        />
        
        <div className="mt-16 relative">
          <div className="hidden md:block absolute top-6 left-6 right-6 h-[1px] bg-[#1C1C1F] z-0" />
          <div className="md:hidden absolute left-6 top-6 bottom-6 w-[1px] bg-[#1C1C1F] z-0" />
          
          <div className="flex flex-col md:flex-row justify-between gap-8 md:gap-4 relative z-10">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <motion.div 
                  key={step.id}
                  className="flex md:flex-col items-center md:items-center text-left md:text-center gap-4 md:gap-3 bg-[#000] md:bg-transparent"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                >
                  <div className="w-12 h-12 rounded-full bg-[#0A0A0A] border border-[#27272A] flex items-center justify-center flex-shrink-0 relative">
                    <span className="absolute -top-5 text-[#52525B] text-xs font-medium md:hidden">{step.id}</span>
                    <Icon className="w-5 h-5 text-[#71717A]" />
                  </div>
                  <div>
                    <div className="hidden md:block text-[#52525B] text-xs mb-1">0{step.id}</div>
                    <h4 className="font-medium text-[#FAFAFA] text-sm">{step.title}</h4>
                    <p className="text-[#52525B] text-xs max-w-[120px] mt-1">{step.desc}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
