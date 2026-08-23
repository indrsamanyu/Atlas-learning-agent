import React from 'react';
import { BookOpen } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-[#000000] border-t border-[#1C1C1F] py-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#FAFAFA]" />
              <span className="text-[#FAFAFA] font-semibold text-lg tracking-tight">Atlas</span>
            </div>
            <p className="text-[#71717A] text-sm">
              The home for everything you learn.
            </p>
            <p className="text-[#52525B] text-sm mt-2">
              © {new Date().getFullYear()} Atlas Inc.
            </p>
          </div>
          
          <div className="flex flex-col gap-3">
            <h4 className="text-[#FAFAFA] font-medium text-sm mb-2">Product</h4>
            <a href="#features" className="text-[#71717A] hover:text-[#FAFAFA] transition text-sm">Features</a>
            <a href="#how-it-works" className="text-[#71717A] hover:text-[#FAFAFA] transition text-sm">How it Works</a>
            <a href="#extension" className="text-[#71717A] hover:text-[#FAFAFA] transition text-sm">Extension</a>
            <a href="#" className="text-[#71717A] hover:text-[#FAFAFA] transition text-sm">Changelog</a>
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="text-[#FAFAFA] font-medium text-sm mb-2">Company</h4>
            <a href="#" className="text-[#71717A] hover:text-[#FAFAFA] transition text-sm">About</a>
            <a href="#" className="text-[#71717A] hover:text-[#FAFAFA] transition text-sm">Blog</a>
            <a href="#" className="text-[#71717A] hover:text-[#FAFAFA] transition text-sm">ExternalLink</a>
            <a href="#" className="text-[#71717A] hover:text-[#FAFAFA] transition text-sm">Twitter</a>
          </div>

          <div className="flex flex-col gap-3">
            <h4 className="text-[#FAFAFA] font-medium text-sm mb-2">Legal</h4>
            <a href="#" className="text-[#71717A] hover:text-[#FAFAFA] transition text-sm">Privacy</a>
            <a href="#" className="text-[#71717A] hover:text-[#FAFAFA] transition text-sm">Terms</a>
            <a href="#" className="text-[#71717A] hover:text-[#FAFAFA] transition text-sm">Cookies</a>
          </div>
        </div>

        <div className="pt-8 border-t border-[#1C1C1F] flex items-center justify-between">
          <p className="text-[#52525B] text-sm">
            Built for learners. Made with care.
          </p>
        </div>
      </div>
    </footer>
  );
};
