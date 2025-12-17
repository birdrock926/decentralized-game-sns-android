'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  gradient?: boolean;
  onClick?: () => void;
}

export default function Card({ children, className = '', hover = false, gradient = false, onClick }: CardProps) {
  const baseStyles = 'bg-dark-800/80 backdrop-blur-sm border border-dark-700 rounded-xl overflow-hidden';
  const hoverStyles = hover ? 'cursor-pointer transition-all duration-300 hover:border-primary-500/50 hover:shadow-xl hover:shadow-primary-500/20' : '';
  const gradientStyles = gradient ? 'bg-gradient-to-br from-dark-800/90 to-dark-900/90' : '';

  if (hover || onClick) {
    return (
      <motion.div
        whileHover={{ y: -4 }}
        className={`${baseStyles} ${hoverStyles} ${gradientStyles} ${className}`}
        onClick={onClick}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div className={`${baseStyles} ${gradientStyles} ${className}`}>
      {children}
    </div>
  );
}
