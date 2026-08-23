import React from 'react';
import { motion } from 'framer-motion';
import { SectionHeader } from '../ui/SectionHeader';

const features = [
  { name: 'Resource organization by topic', atlas: '✓', bookmarks: '✓', notion: '✓', notes: '—' },
  { name: 'Progress tracking per resource', atlas: '✓', bookmarks: '—', notion: 'partial', notes: '—' },
  { name: 'Multi-platform support', atlas: '✓', bookmarks: '—', notion: 'partial', notes: '—' },
  { name: 'Browser extension', atlas: '✓', bookmarks: '—', notion: '—', notes: '—' },
  { name: 'Notes per resource', atlas: '✓', bookmarks: '—', notion: '✓', notes: '✓' },
  { name: 'Learning playlists', atlas: '✓', bookmarks: '—', notion: '—', notes: '—' },
  { name: 'Workspace collaboration', atlas: 'Soon', bookmarks: '—', notion: '—', notes: '—' },
  { name: 'AI-powered suggestions', atlas: 'Soon', bookmarks: '—', notion: '—', notes: '—' },
];

const renderCell = (value: string) => {
  if (value === '✓') return <span className="text-[#FAFAFA] font-medium">✓</span>;
  if (value === '—') return <span className="text-[#3F3F46]">—</span>;
  if (value === 'partial') return <span className="text-[#71717A] text-xs">Partial</span>;
  if (value === 'Soon') return <span className="text-[#52525B] text-xs italic">Soon</span>;
  return value;
};

export const ComparisonTable = () => {
  return (
    <section id="comparison" className="bg-[#000000] py-24">
      <div className="max-w-7xl mx-auto px-6 w-full">
        <SectionHeader 
          badge="Why Atlas" 
          title="Built for learners, not just note-takers." 
        />
        
        <div className="mt-16 overflow-x-auto hide-scrollbar">
          <table className="w-full min-w-[700px] border-collapse">
            <thead>
              <tr className="bg-[#0A0A0A] border-b border-[#1C1C1F]">
                <th className="text-left py-4 px-4 text-[#A1A1AA] font-medium text-sm">Feature</th>
                <th className="py-4 px-4 text-[#FAFAFA] font-medium text-sm border-l-2 border-[#3F3F46]">Atlas</th>
                <th className="py-4 px-4 text-[#71717A] font-medium text-sm">Browser Bookmarks</th>
                <th className="py-4 px-4 text-[#71717A] font-medium text-sm">Notion</th>
                <th className="py-4 px-4 text-[#71717A] font-medium text-sm">Notes App</th>
              </tr>
            </thead>
            <tbody>
              {features.map((feat, idx) => (
                <motion.tr 
                  key={idx}
                  className="border-b border-[#1C1C1F] hover:bg-[#0A0A0A] transition-colors"
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <td className="py-4 px-4 text-sm text-[#A1A1AA]">{feat.name}</td>
                  <td className="py-4 px-4 text-center border-l-2 border-[#3F3F46] bg-[#0D0D0D]">{renderCell(feat.atlas)}</td>
                  <td className="py-4 px-4 text-center">{renderCell(feat.bookmarks)}</td>
                  <td className="py-4 px-4 text-center">{renderCell(feat.notion)}</td>
                  <td className="py-4 px-4 text-center">{renderCell(feat.notes)}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
