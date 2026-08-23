import React from 'react';
import { motion } from 'framer-motion';


export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  href?: string;
  icon?: React.ComponentType<{ className?: string }>;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({
  variant = 'primary',
  size = 'md',
  children,
  onClick,
  href,
  className = '',
  icon: Icon,
  ...props
}, ref) => {
  const baseClasses = "inline-flex items-center justify-center font-medium transition-all duration-200 outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[#000] focus:ring-[#3F3F46]";
  
  const variants = {
    primary: "bg-[#FAFAFA] text-[#09090B] rounded-[12px] shadow hover:shadow-md",
    secondary: "bg-[#0A0A0A] border border-[#27272A] text-[#A1A1AA] hover:text-[#FAFAFA] hover:border-[#3F3F46] hover:bg-[#111111] rounded-[12px]",
    ghost: "bg-transparent text-[#71717A] hover:text-[#FAFAFA] rounded-[12px]"
  };

  const sizes = {
    sm: "h-8 px-4 text-sm",
    md: "h-11 px-5 text-base",
    lg: "h-14 px-8 text-lg"
  };

  const classes = `${baseClasses} ${variants[variant]} ${sizes[size]} ${className}`;
  
  const content = (
    <>
      {Icon && <Icon className="w-5 h-5 mr-2" />}
      {children}
    </>
  );

  if (href) {
    return (
      <motion.a
        href={href}
        className={classes}
        whileHover={variant === 'primary' ? { y: -1 } : {}}
        whileTap={variant === 'primary' ? { y: 0 } : {}}
      >
        {content}
      </motion.a>
    );
  }

  return (
    <motion.button
      ref={ref}
      onClick={onClick}
      className={classes}
      whileHover={variant === 'primary' ? { y: -1 } : {}}
      whileTap={variant === 'primary' ? { y: 0 } : {}}
      {...props}
    >
      {content}
    </motion.button>
  );
});

Button.displayName = 'Button';
