import React, { useEffect, useState } from 'react';
import API from '../services/api';
import KPICard from '../components/KPICard';
import NeuCard from '../components/ui/NeuCard';
import NeuButton from '../components/ui/NeuButton';
import NeuBadge from '../components/ui/NeuBadge';
import NeuWell from '../components/ui/NeuWell';
import { 
  Package, 
  AlertTriangle, 
  DollarSign, 
  Sparkles, 
  RefreshCw,
  Clock,
  ChevronRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell
} from 'recharts';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await API.get('/dashboard/stats');
      setStats(res.data);
    } catch (err) {
      console.error('Failed to load dashboard metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <NeuWell concentric className="w-20 h-20 animate-bounce">
            <RefreshCw className="w-8 h-8 text-white animate-spin" />
          </NeuWell>
          <p className="text-xs font-extrabold text-[#64748B]">Synthesizing live inventory metrics & AI forecasts...</p>
        </div>
      </div>
    );
  }

  const { summary, recent_movements, pending_proposals, ai_executive_summary } = stats || {};

  // Data for Recharts Bar Chart matching target design
  const stockHealthData = [
    { name: 'Healthy Stock', count: summary?.healthy_count || 0, color: '#0D9488' },
    { name: 'Reorder Point', count: summary?.reorder_needed_count || 0, color: '#D97706' },
    { name: 'Critical Low', count: summary?.low_stock_count || 0, color: '#E11D48' },
    { name: 'Overstocked', count: summary?.overstocked_count || 0, color: '#6366F1' }
  ];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header with Gradient Headline */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-[#1E293B] tracking-tight flex items-center gap-3">
            Transform your <span className="gradient-text-indigo">inventory operations</span>
            <NeuBadge variant="accent">Live Real-Time</NeuBadge>
          </h1>
          <p className="text-xs font-semibold text-[#64748B] mt-1">
            Monitor stock levels, evaluate demand drivers, and review AI replenishment recommendations.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <NeuButton onClick={fetchStats} variant="secondary" size="md">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </NeuButton>
          <NeuButton onClick={() => navigate('/forecast')} variant="primary" size="md">
            <Sparkles className="w-4 h-4" />
            Run Gemini AI Forecast
          </NeuButton>
        </div>
      </div>

      {/* KPI Grid with Concentric 3D Depth Rings */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard
          title="Total SKUs Managed"
          value={summary?.total_skus || 0}
          subtext="Active inventory catalog"
          icon={Package}
          color="indigo"
          badge="Healthy replenishment status"
        />
        <KPICard
          title="Critical Low Stock"
          value={summary?.low_stock_count || 0}
          subtext="Items below minimum threshold"
          icon={AlertTriangle}
          color="rose"
          badge="Stockout risk alert"
        />
        <KPICard
          title="Total Stock Value"
          value={`$${(summary?.total_valuation || 0).toLocaleString()}`}
          subtext="Holding inventory valuation"
          icon={DollarSign}
          color="emerald"
          badge="Unit cost basis"
        />
        <KPICard
          title="Pending Approvals"
          value={summary?.pending_proposals_count || 0}
          subtext="Replenishment orders awaiting signoff"
          icon={Clock}
          color="purple"
          badge="Requires action"
        />
      </div>

      {/* Gemini Executive AI Summary Card */}
      {ai_executive_summary && (
        <NeuCard className="p-6 border-none relative overflow-hidden">
          <div className="flex items-center gap-2 text-[#6366F1] text-xs font-extrabold uppercase tracking-wider mb-2">
            <Sparkles className="w-4 h-4 animate-pulse" />
            <span>Gemini AI Executive Inventory Insights</span>
          </div>

          <p className="text-sm font-semibold text-[#1E293B] leading-relaxed">
            {ai_executive_summary.executive_takeaway}
          </p>

          {ai_executive_summary.urgent_actions && ai_executive_summary.urgent_actions.length > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-300/60">
              <div className="text-xs font-extrabold text-[#E11D48] mb-3 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                Urgent Reorder Recommendations:
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {ai_executive_summary.urgent_actions.map((act, idx) => (
                  <div key={idx} className="p-3.5 rounded-full bg-[#EBF0F6] shadow-neu-inset flex items-center justify-between px-5">
                    <div>
                      <span className="font-extrabold text-[#1E293B]">{act.sku}</span> - <span className="text-[#64748B] font-semibold">{act.name}</span>
                      <div className="text-[11px] text-[#64748B] mt-0.5 font-semibold">
                        Current Stock: <span className="text-[#E11D48] font-bold">{act.current_stock}</span> (Min: {act.min_stock})
                      </div>
                    </div>
                    <NeuButton
                      onClick={() => navigate('/forecast')}
                      variant="primary"
                      size="sm"
                      className="shrink-0"
                    >
                      Forecast
                    </NeuButton>
                  </div>
                ))}
              </div>
            </div>
          )}
        </NeuCard>
      )}

      {/* Middle Section: Chart & Pending Proposals */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recharts Stock Breakdown */}
        <NeuCard className="lg:col-span-2 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-sm text-[#1E293B]">
              Inventory Position Breakdown
            </h3>
            <span className="text-xs font-bold text-[#64748B]">SKU Count by Stock Status</span>
          </div>

          <div className="h-64 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stockHealthData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#EBF0F6', borderColor: 'transparent', borderRadius: '16px', color: '#1E293B', boxShadow: 'inset 4px 4px 8px rgba(166,180,200,0.6), inset -4px -4px 8px rgba(255,255,255,0.85)' }}
                  itemStyle={{ color: '#6366F1', fontWeight: 'bold' }}
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]} barSize={44}>
                  {stockHealthData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </NeuCard>

        {/* Pending Proposals */}
        <NeuCard className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-sm text-[#1E293B]">Pending Replenishments</h3>
            <button
              onClick={() => navigate('/history')}
              className="text-xs font-extrabold text-[#6366F1] hover:underline flex items-center gap-1"
            >
              View All <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {pending_proposals && pending_proposals.length > 0 ? (
              pending_proposals.map((prop) => (
                <div key={prop.id} className="p-4 bg-[#EBF0F6] shadow-neu-inset rounded-2xl space-y-1 text-xs">
                  <div className="flex items-center justify-between font-extrabold text-[#1E293B]">
                    <span>{prop.product_sku}</span>
                    <span className="text-[#D97706] font-extrabold">Qty: {prop.suggested_quantity}</span>
                  </div>
                  <div className="text-[#64748B] text-[11px] font-semibold truncate">{prop.product_name}</div>
                  <div className="flex items-center justify-between text-[10px] text-[#64748B] pt-1.5 border-t border-slate-300/40">
                    <span>Order Date: {prop.recommended_order_date}</span>
                    <span className="text-[#6366F1] font-extrabold">{prop.purchase_order_no}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-[#64748B] text-xs font-bold">
                No pending replenishment proposals.
              </div>
            )}
          </div>
        </NeuCard>
      </div>

      {/* Recent Stock Movement Audit Log */}
      <NeuCard className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-sm text-[#1E293B]">Recent Stock Movements & Sales Audit Log</h3>
          <button
            onClick={() => navigate('/products')}
            className="text-xs font-extrabold text-[#6366F1] hover:underline flex items-center gap-1"
          >
            Manage Catalog <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[#64748B] uppercase text-[10px] tracking-wider border-b border-slate-300/60 font-extrabold">
              <tr>
                <th className="p-3.5">Product / SKU</th>
                <th className="p-3.5">Movement Type</th>
                <th className="p-3.5">Quantity</th>
                <th className="p-3.5">Date</th>
                <th className="p-3.5">Promotion / Event</th>
                <th className="p-3.5">Location</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-300/40 text-[#1E293B] font-semibold">
              {recent_movements && recent_movements.map((m) => (
                <tr key={m.id} className="hover:bg-[#DCE3ED]/40 transition-colors">
                  <td className="p-3.5 font-extrabold text-[#1E293B]">
                    {m.product_sku} <span className="font-medium text-[#64748B]">({m.product_name})</span>
                  </td>
                  <td className="p-3.5">
                    <NeuBadge variant={m.type === 'sale' ? 'accent' : m.type === 'restock' ? 'success' : 'neutral'}>
                      {m.type}
                    </NeuBadge>
                  </td>
                  <td className="p-3.5 font-extrabold text-[#1E293B]">{m.quantity} units</td>
                  <td className="p-3.5 text-[#64748B]">{m.date}</td>
                  <td className="p-3.5">
                    {m.promotion_active ? (
                      <span className="text-[#D97706] font-extrabold flex items-center gap-1">
                        🔥 {m.seasonal_event || 'Promotion Active'}
                      </span>
                    ) : (
                      <span className="text-[#64748B]">Regular</span>
                    )}
                  </td>
                  <td className="p-3.5 text-[#64748B]">{m.location}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </NeuCard>
    </div>
  );
}
