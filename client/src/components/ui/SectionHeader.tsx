import React from 'react';
import { motion } from 'framer-motion';

export interface SectionHeaderProps {
  badge?: string;
  title: string;
  subtitle?: string;
  centered?: boolean;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({ badge, title, subtitle, centered = false }) => {
  return (
    <motion.div 
      className={`flex flex-col ${centered ? 'items-center text-center mx-auto' : 'items-start'} max-w-2xl`}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      {badge && (
        <span className="bg-[#0F0F0F] border border-[#27272A] text-[#71717A] text-xs font-medium px-3 py-1 rounded-full mb-4">
          {badge}
        </span>
      )}
      <h2 className="text-3xl md:text-4xl font-semibold text-[#FAFAFA] tracking-tight leading-tight">
        {title}
      </h2>
      {subtitle && (
        <p className="text-[#71717A] text-base mt-3 max-w-xl">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
};
