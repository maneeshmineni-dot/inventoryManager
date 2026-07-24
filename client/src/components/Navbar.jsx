import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Sparkles, LogOut, Search, Warehouse, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import NeuBadge from './ui/NeuBadge';

export default function Navbar({ searchTerm, setSearchTerm }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="h-20 bg-[#EBF0F6] px-6 flex items-center justify-between sticky top-0 z-30 shadow-neu-extruded-sm">
      {/* Search Pill Input */}
      <div className="flex items-center gap-4 flex-1 max-w-xl">
        <div className="relative w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
          <input
            type="text"
            placeholder="Search products, SKUs, forecasts, or order records..."
            value={searchTerm || ''}
            onChange={(e) => setSearchTerm && setSearchTerm(e.target.value)}
            className="w-full bg-[#EBF0F6] text-[#1E293B] placeholder-[#64748B] rounded-full pl-11 pr-4 py-2.5 text-xs font-medium shadow-neu-inset transition-all duration-300 focus:outline-none focus:shadow-neu-inset-deep focus:ring-2 focus:ring-[#6366F1] focus:ring-offset-2 focus:ring-offset-[#EBF0F6]"
          />
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* Gemini Engine Active Status Badge */}
        <div className="hidden md:flex items-center gap-2 px-5 py-2 rounded-full bg-[#EBF0F6] shadow-neu-inset-sm text-[#6366F1] text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5 text-[#6366F1] animate-pulse" />
          <span>Gemini 3.5 Flash</span>
        </div>

        {/* Location Badge */}
        <div className="hidden lg:flex items-center gap-2 text-xs font-bold text-[#64748B] bg-[#EBF0F6] px-5 py-2 rounded-full shadow-neu-inset-sm">
          <Warehouse className="w-3.5 h-3.5 text-[#6366F1]" />
          <span>{user?.location || 'Main Warehouse'}</span>
        </div>

        {/* User Profile Action Pill */}
        {user && (
          <div className="flex items-center gap-3 pl-2 border-l border-slate-300/60">
            <button
              onClick={() => navigate('/profile')}
              className="flex items-center gap-3 p-1.5 pr-4 rounded-full bg-[#EBF0F6] shadow-neu-extruded hover:shadow-neu-extruded-hover hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-neu-inset transition-all duration-300"
            >
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#6366F1] to-[#8B5CF6] flex items-center justify-center font-extrabold text-white text-xs shadow-md">
                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="hidden sm:block text-left">
                <div className="text-xs font-bold text-[#1E293B] flex items-center gap-1">
                  {user.name}
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0D9488]" />
                </div>
                <div className="text-[10px] font-semibold text-[#64748B] capitalize">{user.role} Planner</div>
              </div>
            </button>

            <button
              onClick={logout}
              title="Log Out"
              className="p-3 bg-[#EBF0F6] text-[#64748B] hover:text-[#E11D48] rounded-full shadow-neu-extruded hover:shadow-neu-extruded-hover hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-neu-inset transition-all duration-300"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
