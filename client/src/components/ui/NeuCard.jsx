import React from 'react';

export default function NeuCard({ children, className = '', hoverable = false, ...props }) {
  return (
    <div
      className={`bg-[#EBF0F6] rounded-[32px] shadow-neu-extruded transition-all duration-300 ${
        hoverable ? 'hover:-translate-y-1 hover:shadow-neu-extruded-hover' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
