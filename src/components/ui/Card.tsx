import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({ children, className = '', onClick }) => {
  return (
    <div 
      onClick={onClick}
      className={`bg-slate-900/80 backdrop-blur-md border border-slate-800/80 rounded-2xl p-6 shadow-xl transition-all duration-200 hover:border-slate-700/80 ${onClick ? 'cursor-pointer hover:translate-y-[-2px]' : ''} ${className}`}
    >
      {children}
    </div>
  );
};
