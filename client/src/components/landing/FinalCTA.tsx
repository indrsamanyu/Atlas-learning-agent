import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../ui/Button';

export const FinalCTA = () => {
  const navigate = useNavigate();
  return (
    <section id="cta" className="relative bg-[#000000] py-32 overflow-hidden border-t border-[#1C1C1F]">
      <div 
        className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: 'linear-gradient(#FAFAFA 1px, transparent 1px), linear-gradient(90deg, #FAFAFA 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }}
      />
      
      <div className="max-w-7xl mx-auto px-6 w-full relative z-10 flex flex-col items-center text-center">
        
        <motion.span 
          className="text-[#52525B] text-sm font-medium uppercase tracking-widest mb-4"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          Ready?
        </motion.span>
        
        <motion.h2 
          className="text-[48px] md:text-[56px] font-semibold tracking-tight text-[#FAFAFA] max-w-2xl mx-auto leading-tight"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          Start building your personal learning workspace.
        </motion.h2>
        
        <motion.p 
          className="text-[#71717A] mt-4 max-w-lg mx-auto text-lg"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          Bring your resources together and build a system around how you learn.
        </motion.p>
        
        <motion.div 
          className="flex items-center gap-4 mt-8"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
        >
          <Button variant="primary" icon={ArrowRight} onClick={() => navigate('/login')}>Start Building</Button>
          <Button variant="secondary" icon={ExternalLink} href="https://github.com">View on GitHub</Button>
        </motion.div>
        
        <motion.p 
          className="text-[#52525B] text-sm mt-5"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 }}
        >
          Free to start. No credit card required.
        </motion.p>
        
      </div>
    </section>
  );
};
