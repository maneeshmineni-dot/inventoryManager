import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../services/api';
import NeuCard from '../components/ui/NeuCard';
import NeuBadge from '../components/ui/NeuBadge';
import NeuWell from '../components/ui/NeuWell';
import { ShieldCheck, Warehouse, Mail, Activity, Sparkles, Database } from 'lucide-react';

export default function ProfilePage() {
  const { user } = useAuth();
  const [profileData, setProfileData] = useState(null);

  useEffect(() => {
    API.get('/auth/me')
      .then(res => {
        setProfileData(res.data);
      })
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold text-[#3D4852] tracking-tight flex items-center gap-2">
          User Profile & Location Access
        </h1>
        <p className="text-xs font-medium text-[#6B7280] mt-1">
          Manage inventory planner credentials, assigned fulfillment centers, and view personal decision logs.
        </p>
      </div>

      {/* User Profile Card */}
      <NeuCard className="p-8 border-none space-y-6">
        <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-slate-300/60">
          <NeuWell deep className="w-24 h-24 rounded-3xl shrink-0">
            <span className="font-extrabold text-4xl text-[#6C63FF]">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </span>
          </NeuWell>

          <div className="text-center sm:text-left space-y-2">
            <h2 className="text-xl font-extrabold text-[#3D4852] flex items-center gap-2 justify-center sm:justify-start">
              {user?.name}
              <ShieldCheck className="w-5 h-5 text-[#38B2AC]" />
            </h2>
            <div className="text-xs font-medium text-[#6B7280] flex items-center gap-2 justify-center sm:justify-start">
              <Mail className="w-4 h-4 text-[#6C63FF]" />
              <span>{user?.email}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2 pt-2 justify-center sm:justify-start">
              <NeuBadge variant="accent">Role: {user?.role}</NeuBadge>
              <NeuBadge variant="neutral">
                <Warehouse className="w-3 h-3 text-[#6C63FF] mr-1" />
                {user?.location || 'Central Fulfillment Center'}
              </NeuBadge>
            </div>
          </div>
        </div>

        {/* System Architecture Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 bg-[#E0E5EC] shadow-neu-inset rounded-2xl space-y-1">
            <div className="text-[#6B7280] font-bold uppercase tracking-wider flex items-center gap-1.5 text-[10px]">
              <Database className="w-4 h-4 text-[#38B2AC]" />
              Database Engine Base
            </div>
            <div className="text-[#3D4852] font-extrabold text-sm">Supabase PostgreSQL</div>
            <div className="text-[11px] text-[#6B7280] font-medium">Authenticated REST API Driver</div>
          </div>

          <div className="p-4 bg-[#E0E5EC] shadow-neu-inset rounded-2xl space-y-1">
            <div className="text-[#6B7280] font-bold uppercase tracking-wider flex items-center gap-1.5 text-[10px]">
              <Sparkles className="w-4 h-4 text-[#6C63FF]" />
              Generative AI Provider
            </div>
            <div className="text-[#3D4852] font-extrabold text-sm">Google Gemini 3.5 Flash API</div>
            <div className="text-[11px] text-[#6B7280] font-medium">Backend Env Vars Secured</div>
          </div>
        </div>

        {/* User Activity Audit Logs */}
        <div className="space-y-3 pt-4 border-t border-slate-300/60">
          <h3 className="font-extrabold text-sm text-[#3D4852] flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#6C63FF]" />
            Planner Activity & Audit Trail
          </h3>

          <div className="space-y-2.5">
            {profileData?.activity_logs && profileData.activity_logs.length > 0 ? (
              profileData.activity_logs.map((log) => (
                <div key={log.id} className="p-3.5 bg-[#E0E5EC] shadow-neu-inset rounded-2xl text-xs font-medium text-[#3D4852] flex items-center justify-between">
                  <div>
                    <span className="font-bold text-[#6C63FF]">{log.action}</span>
                    <span className="text-[#6B7280] ml-2">[{log.entity_type}]</span>
                  </div>
                  <span className="text-[#6B7280] text-[11px] font-semibold">{new Date(log.created_at).toLocaleString()}</span>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-[#6B7280] text-xs font-medium">
                No recent activity recorded for this user session.
              </div>
            )}
          </div>
        </div>
      </NeuCard>
    </div>
  );
}
