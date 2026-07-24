import React from 'react';

export default function NeuWell({ children, className = '', deep = false, concentric = false, ...props }) {
  if (concentric) {
    return (
      <div className={`bg-[#EBF0F6] rounded-full shadow-neu-inset-deep flex items-center justify-center p-4 relative ${className}`} {...props}>
        <div className="bg-[#EBF0F6] rounded-full shadow-neu-extruded flex items-center justify-center p-3">
          <div className="bg-gradient-to-tr from-[#6366F1] to-[#8B5CF6] rounded-full shadow-neu-pill-glow flex items-center justify-center">
            {children}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`bg-[#EBF0F6] rounded-2xl ${
        deep ? 'shadow-neu-inset-deep' : 'shadow-neu-inset'
      } flex items-center justify-center p-3 text-[#1E293B] ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
