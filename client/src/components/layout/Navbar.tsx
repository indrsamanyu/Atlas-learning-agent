import React, { useState, useEffect } from 'react';
import { BookOpen, Menu, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../ui/Button';

export const Navbar = () => {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-50 h-[56px] flex items-center transition-all duration-300 ${
        scrolled ? 'bg-[#000000]/80 backdrop-blur-md border-b border-white/5' : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto w-full px-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#FAFAFA]" />
          <span className="text-[#FAFAFA] font-semibold text-lg tracking-tight">Atlas</span>
        </div>

        <nav className="hidden md:flex items-center gap-6">
          <a href="#features" className="text-[#71717A] hover:text-[#FAFAFA] transition text-sm">Features</a>
          <a href="#how-it-works" className="text-[#71717A] hover:text-[#FAFAFA] transition text-sm">How it Works</a>
          <a href="#extension" className="text-[#71717A] hover:text-[#FAFAFA] transition text-sm">Extension</a>
        </nav>

        <div className="hidden md:flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>Sign in</Button>
          <Button variant="primary" size="sm" onClick={() => navigate('/login')}>Get Started</Button>
        </div>

        <button 
          className="md:hidden text-[#FAFAFA]"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="absolute top-[56px] left-0 right-0 bg-[#0A0A0A] border-b border-[#1C1C1F] p-4 flex flex-col gap-4 md:hidden">
          <a href="#features" className="text-[#71717A] hover:text-[#FAFAFA] transition text-sm py-2" onClick={() => setMobileMenuOpen(false)}>Features</a>
          <a href="#how-it-works" className="text-[#71717A] hover:text-[#FAFAFA] transition text-sm py-2" onClick={() => setMobileMenuOpen(false)}>How it Works</a>
          <a href="#extension" className="text-[#71717A] hover:text-[#FAFAFA] transition text-sm py-2" onClick={() => setMobileMenuOpen(false)}>Extension</a>
          <div className="flex flex-col gap-2 pt-2 border-t border-[#1C1C1F]">
            <Button variant="ghost" size="sm" className="justify-start px-0" onClick={() => navigate('/login')}>Sign in</Button>
            <Button variant="primary" size="sm" className="w-full" onClick={() => navigate('/login')}>Get Started</Button>
          </div>
        </div>
      )}
    </header>
  );
};
