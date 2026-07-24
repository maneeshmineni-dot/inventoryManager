import React from 'react';

export default function NeuBadge({ children, variant = 'neutral', className = '' }) {
  const variantStyles = {
    neutral: 'bg-[#EBF0F6] text-[#64748B] shadow-neu-inset-sm font-bold',
    accent: 'bg-[#6366F1]/15 text-[#6366F1] shadow-neu-inset-sm font-bold',
    success: 'bg-[#0D9488]/15 text-[#0D9488] shadow-neu-inset-sm font-bold',
    warning: 'bg-[#D97706]/15 text-[#D97706] shadow-neu-inset-sm font-bold',
    danger: 'bg-[#E11D48]/15 text-[#E11D48] shadow-neu-inset-sm font-bold'
  };

  return (
    <span className={`inline-flex items-center px-4 py-1.5 rounded-full text-[11px] uppercase tracking-wider ${variantStyles[variant]} ${className}`}>
      {children}
    </span>
  );
}
