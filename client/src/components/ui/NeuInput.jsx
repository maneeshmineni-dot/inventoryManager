import React from 'react';

export default function NeuInput({
  label,
  error,
  className = '',
  id,
  type = 'text',
  pill = true,
  ...props
}) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="space-y-1.5 w-full">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-bold uppercase tracking-wider text-[#1E293B]">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          id={inputId}
          type={type}
          className={`w-full bg-[#EBF0F6] text-[#1E293B] placeholder-[#64748B] text-xs font-medium ${
            pill ? 'rounded-full px-5' : 'rounded-2xl px-4'
          } py-3 shadow-neu-inset transition-all duration-300 focus:outline-none focus:shadow-neu-inset-deep focus:ring-2 focus:ring-[#6366F1] focus:ring-offset-2 focus:ring-offset-[#EBF0F6] ${className}`}
          {...props}
        />
      </div>
      {error && (
        <p className="text-[11px] font-bold text-[#E11D48] mt-1">{error}</p>
      )}
    </div>
  );
}
