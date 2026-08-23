import React from 'react';
import { 
  Globe, FileText, StickyNote, File, BookOpen, Library, Bot 
} from 'lucide-react';
import { FaYoutube, FaGithub } from 'react-icons/fa';
import { SiLeetcode, SiAnthropic, SiGooglegemini } from 'react-icons/si';

interface Props {
  type: string;
  className?: string;
}

export const ResourceIcon = ({ type, className = "w-4 h-4" }: Props) => {
  switch (type?.toUpperCase()) {
    case 'YOUTUBE':
      return <FaYoutube className={className} />;
    case 'LEETCODE':
      return <SiLeetcode className={className} />;
    case 'CHATGPT':
      return <Bot className={className} />;
    case 'CLAUDE':
      return <SiAnthropic className={className} />;
    case 'GEMINI':
      return <SiGooglegemini className={className} />;
    case 'GITHUB':
      return <FaGithub className={className} />;
    case 'WEBSITE':
      return <Globe className={className} />;
    case 'PDF':
      return <FileText className={className} />;
    case 'NOTE':
      return <StickyNote className={className} />;
    case 'ARTICLE':
      return <BookOpen className={className} />;
    case 'DOCUMENTATION':
      return <Library className={className} />;
    case 'FILE':
    default:
      return <File className={className} />;
  }
};
