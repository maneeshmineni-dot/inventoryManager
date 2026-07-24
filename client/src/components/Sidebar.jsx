import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Package, 
  TrendingUp, 
  SlidersHorizontal, 
  History, 
  User, 
  Sparkles,
  Layers
} from 'lucide-react';

export default function Sidebar() {
  const navItems = [
    { path: '/', label: 'Inventory Dashboard', icon: LayoutDashboard },
    { path: '/products', label: 'Products & Stock', icon: Package },
    { path: '/forecast', label: 'AI Demand Forecast', icon: TrendingUp, highlight: true },
    { path: '/scenarios', label: 'Forecast Scenarios', icon: SlidersHorizontal },
    { path: '/history', label: 'History & Decisions', icon: History },
    { path: '/profile', label: 'User Profile', icon: User },
  ];

  return (
    <aside className="w-64 bg-[#EBF0F6] flex flex-col justify-between h-screen sticky top-0 shrink-0 select-none shadow-neu-extruded z-40">
      <div>
        {/* Brand Emblem Logo */}
        <div className="h-20 px-6 flex items-center gap-3 border-b border-slate-300/40">
          <div className="w-10 h-10 rounded-2xl bg-[#EBF0F6] shadow-neu-extruded flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-[#6366F1]" />
          </div>
          <div>
            <h1 className="font-extrabold text-base text-[#1E293B] tracking-tight">
              StockPulse <span className="gradient-text-indigo">AI</span>
            </h1>
            <p className="text-[10px] text-[#6366F1] font-bold tracking-wider uppercase">
              3D Clay Forecasting
            </p>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="p-4 space-y-2">
          <div className="px-4 py-1 text-[10px] font-extrabold text-[#64748B] tracking-wider uppercase">
            Main Navigation
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-full text-xs font-bold transition-all duration-300 ${
                    isActive
                      ? 'bg-[#EBF0F6] text-[#6366F1] shadow-neu-inset font-bold translate-x-1'
                      : 'text-[#64748B] hover:text-[#1E293B] hover:bg-[#EBF0F6] hover:shadow-neu-extruded-sm hover:-translate-y-0.5'
                  }`
                }
              >
                <Icon className={`w-4 h-4 ${item.highlight ? 'text-[#6366F1]' : ''}`} />
                <span>{item.label}</span>
                {item.highlight && (
                  <span className="ml-auto flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#6366F1] opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#6366F1]"></span>
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* System Status Panel */}
      <div className="p-4">
        <div className="bg-[#EBF0F6] rounded-3xl p-4 shadow-neu-inset text-xs space-y-2">
          <div className="flex items-center justify-between text-[#64748B]">
            <span className="flex items-center gap-1.5 text-[11px] font-bold text-[#1E293B]">
              <Layers className="w-3.5 h-3.5 text-[#0D9488]" />
              Engine Status
            </span>
            <span className="text-[10px] bg-[#0D9488]/15 text-[#0D9488] px-2.5 py-0.5 rounded-full font-bold shadow-neu-inset-sm">
              Online
            </span>
          </div>
          <p className="text-[11px] text-[#64748B] leading-snug font-medium">
            Supabase DB & Gemini LLM synchronized.
          </p>
        </div>
      </div>
    </aside>
  );
}
