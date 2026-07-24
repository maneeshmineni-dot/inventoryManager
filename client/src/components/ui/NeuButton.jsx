import React from 'react';

export default function NeuButton({
  children,
  variant = 'secondary',
  size = 'md',
  className = '',
  disabled = false,
  ...props
}) {
  const baseStyles = 'inline-flex items-center justify-center font-bold rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[#6366F1] focus:ring-offset-2 focus:ring-offset-[#EBF0F6] disabled:opacity-50 disabled:cursor-not-allowed select-none tracking-tight';

  const sizeStyles = {
    sm: 'px-4 py-2 text-xs gap-1.5 h-9 min-w-[36px]',
    md: 'px-6 py-2.5 text-xs gap-2 h-11 min-w-[44px]',
    lg: 'px-8 py-3.5 text-sm gap-2.5 h-12 min-w-[48px]'
  };

  const variantStyles = {
    primary: 'bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white shadow-neu-pill-glow hover:-translate-y-0.5 hover:from-[#4F46E5] hover:to-[#7C3AED] active:translate-y-0.5 active:shadow-neu-accent-inset',
    secondary: 'bg-[#EBF0F6] text-[#1E293B] shadow-neu-extruded hover:-translate-y-0.5 hover:shadow-neu-extruded-hover active:translate-y-0.5 active:shadow-neu-inset',
    danger: 'bg-[#E11D48] text-white shadow-[0_10px_24px_-4px_rgba(225,29,72,0.45),-6px_-6px_14px_rgba(255,255,255,0.7)] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-neu-accent-inset',
    inset: 'bg-[#EBF0F6] text-[#1E293B] shadow-neu-inset active:shadow-neu-inset-deep'
  };

  return (
    <button
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
