import React from 'react';
import NeuCard from './ui/NeuCard';

export default function KPICard({ title, value, subtext, icon: Icon, color = 'indigo', badge }) {
  const accentColors = {
    indigo: 'from-[#6366F1] to-[#8B5CF6] text-white',
    emerald: 'from-[#0D9488] to-[#14B8A6] text-white',
    amber: 'from-[#D97706] to-[#F59E0B] text-white',
    rose: 'from-[#E11D48] to-[#F43F5E] text-white',
    purple: 'from-[#8B5CF6] to-[#A855F7] text-white'
  };

  return (
    <NeuCard hoverable className="p-6 relative overflow-hidden">
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-bold text-[#64748B] tracking-wider uppercase">{title}</p>
          <h3 className="text-2xl font-extrabold text-[#1E293B] tracking-tight">{value}</h3>
          {subtext && <p className="text-xs font-medium text-[#64748B]">{subtext}</p>}
        </div>

        {/* 3D Concentric Nested Depth Ring (Matching target image graphic) */}
        <div className="bg-[#EBF0F6] rounded-full shadow-neu-inset-deep p-2 shrink-0">
          <div className="bg-[#EBF0F6] rounded-full shadow-neu-extruded-sm p-1.5">
            <div className={`w-9 h-9 rounded-full bg-gradient-to-tr ${accentColors[color] || 'from-[#6366F1] to-[#8B5CF6] text-white'} flex items-center justify-center shadow-neu-pill-glow`}>
              <Icon className="w-4 h-4 text-white" />
            </div>
          </div>
        </div>
      </div>

      {badge && (
        <div className="mt-4 pt-3 border-t border-slate-300/50 flex items-center justify-between text-[11px] font-bold text-[#64748B]">
          <span>{badge}</span>
        </div>
      )}
    </NeuCard>
  );
}
