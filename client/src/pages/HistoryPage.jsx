import React, { useEffect, useState } from 'react';
import API from '../services/api';
import NeuCard from '../components/ui/NeuCard';
import NeuButton from '../components/ui/NeuButton';
import NeuBadge from '../components/ui/NeuBadge';
import { 
  History, 
  Search, 
  Download, 
  Trash2
} from 'lucide-react';

export default function HistoryPage() {
  const [forecasts, setForecasts] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [fRes, pRes] = await Promise.all([
        API.get('/forecasts'),
        API.get('/forecasts/proposals/all')
      ]);
      setForecasts(fRes.data.forecasts);
      setProposals(pRes.data.proposals);
    } catch (err) {
      console.error('Failed to fetch history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteForecast = async (id) => {
    if (!window.confirm('Are you sure you want to delete this saved forecast?')) return;
    try {
      await API.delete(`/forecasts/${id}`);
      fetchData();
    } catch (err) {
      alert('Failed to delete forecast');
    }
  };

  const exportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ forecasts, proposals }, null, 2));
    const a = document.createElement('a');
    a.href = dataStr;
    a.download = `forecast_audit_archive_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
  };

  const filteredForecasts = forecasts.filter(f => {
    const matchesSearch = !search || f.product_sku?.toLowerCase().includes(search.toLowerCase()) || f.product_name?.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = !statusFilter || f.risk_level === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#3D4852] tracking-tight flex items-center gap-2">
            <History className="w-6 h-6 text-[#6C63FF]" />
            Forecast History & Replenishment Audit Archive
          </h1>
          <p className="text-xs font-medium text-[#6B7280] mt-1">
            Search, filter, export, and archive saved demand forecasts, approval actions, and replenishment outcomes.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <NeuButton onClick={exportJSON} variant="secondary" size="md">
            <Download className="w-4 h-4" />
            Export Audit JSON
          </NeuButton>
        </div>
      </div>

      {/* Search & Filter */}
      <NeuCard className="p-4 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280]" />
          <input
            type="text"
            placeholder="Filter by SKU or product name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#E0E5EC] text-[#3D4852] placeholder-[#6B7280] text-xs font-medium rounded-2xl pl-11 pr-4 py-2.5 shadow-neu-inset focus:outline-none focus:shadow-neu-inset-deep focus:ring-2 focus:ring-[#6C63FF]"
          />
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-[#E0E5EC] text-[#3D4852] text-xs font-semibold rounded-2xl px-4 py-2.5 shadow-neu-inset focus:outline-none focus:shadow-neu-inset-deep"
          >
            <option value="">All Risk Levels</option>
            <option value="critical">Critical Risk</option>
            <option value="high">High Risk</option>
            <option value="medium">Medium Risk</option>
            <option value="low">Low Risk</option>
          </select>
        </div>
      </NeuCard>

      {/* Saved Forecasts Table */}
      <NeuCard className="overflow-hidden p-2">
        <div className="p-4 border-b border-slate-300/60 font-extrabold text-sm text-[#3D4852]">
          Saved AI Demand Forecasts ({filteredForecasts.length})
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[#6B7280] uppercase text-[10px] tracking-wider border-b border-slate-300/60 font-bold">
              <tr>
                <th className="p-4">SKU / Product</th>
                <th className="p-4">Horizon</th>
                <th className="p-4">Projected Demand</th>
                <th className="p-4">Predicted Stockout</th>
                <th className="p-4">Risk Level</th>
                <th className="p-4">AI Confidence</th>
                <th className="p-4">Created Date</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-300/40 text-[#3D4852] font-medium">
              {loading ? (
                <tr>
                  <td colSpan="8" className="p-8 text-center text-[#6B7280] font-bold">Loading forecast archive...</td>
                </tr>
              ) : filteredForecasts.length === 0 ? (
                <tr>
                  <td colSpan="8" className="p-8 text-center text-[#6B7280] font-bold">No saved forecasts found.</td>
                </tr>
              ) : (
                filteredForecasts.map((f) => (
                  <tr key={f.id} className="hover:bg-[#D5DCED]/40 transition-colors">
                    <td className="p-4">
                      <div className="font-extrabold text-[#3D4852]">{f.product_sku}</div>
                      <div className="text-[#6B7280] text-[11px] font-medium truncate max-w-xs">{f.product_name}</div>
                    </td>
                    <td className="p-4 text-[#3D4852] font-bold">{f.time_period_days} Days</td>
                    <td className="p-4 font-extrabold text-[#6C63FF]">{f.forecasted_demand} units</td>
                    <td className="p-4 text-[#3D4852] font-medium">{f.predicted_stockout_date || 'N/A'}</td>
                    <td className="p-4">
                      <NeuBadge variant={
                        f.risk_level === 'critical' ? 'danger' :
                        f.risk_level === 'high' ? 'warning' :
                        'success'
                      }>
                        {f.risk_level}
                      </NeuBadge>
                    </td>
                    <td className="p-4 text-[#38B2AC] font-extrabold">{f.confidence_score || 91}%</td>
                    <td className="p-4 text-[#6B7280]">{new Date(f.created_at).toLocaleDateString()}</td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleDeleteForecast(f.id)}
                        className="p-2 bg-[#E0E5EC] text-[#E53E3E] rounded-xl shadow-neu-extruded hover:shadow-neu-extruded-hover transition-all"
                        title="Delete Forecast"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </NeuCard>

      {/* Replenishment Proposals Audit Trail Table */}
      <NeuCard className="overflow-hidden p-2">
        <div className="p-4 border-b border-slate-300/60 font-extrabold text-sm text-[#3D4852]">
          Replenishment Decision Audit Trail ({proposals.length})
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-[#6B7280] uppercase text-[10px] tracking-wider border-b border-slate-300/60 font-bold">
              <tr>
                <th className="p-4">Purchase Order #</th>
                <th className="p-4">Product SKU</th>
                <th className="p-4">Order Quantity</th>
                <th className="p-4">Recommended Order Date</th>
                <th className="p-4">Decision Status</th>
                <th className="p-4">Approver Notes</th>
                <th className="p-4">Last Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-300/40 text-[#3D4852] font-medium">
              {proposals.map((pr) => (
                <tr key={pr.id} className="hover:bg-[#D5DCED]/40 transition-colors">
                  <td className="p-4 font-bold text-[#6C63FF]">{pr.purchase_order_no}</td>
                  <td className="p-4 font-bold text-[#3D4852]">{pr.product_sku}</td>
                  <td className="p-4 font-extrabold text-[#3D4852]">{pr.suggested_quantity} units</td>
                  <td className="p-4 text-[#6B7280]">{pr.recommended_order_date}</td>
                  <td className="p-4">
                    <NeuBadge variant={
                      pr.status === 'approved' ? 'success' :
                      pr.status === 'rejected' ? 'danger' :
                      'warning'
                    }>
                      {pr.status}
                    </NeuBadge>
                  </td>
                  <td className="p-4 text-[#6B7280] max-w-xs truncate">{pr.approver_notes || 'Automated AI proposal'}</td>
                  <td className="p-4 text-[#6B7280]">{new Date(pr.updated_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </NeuCard>
    </div>
  );
}
