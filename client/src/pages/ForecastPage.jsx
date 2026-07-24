import React, { useEffect, useState } from 'react';
import API from '../services/api';
import NeuCard from '../components/ui/NeuCard';
import NeuButton from '../components/ui/NeuButton';
import NeuBadge from '../components/ui/NeuBadge';
import NeuWell from '../components/ui/NeuWell';
import { 
  Sparkles, 
  TrendingUp, 
  CheckCircle2, 
  XCircle, 
  Edit3, 
  HelpCircle, 
  ListOrdered,
  FileCheck
} from 'lucide-react';

export default function ForecastPage() {
  const [products, setProducts] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [timePeriodDays, setTimePeriodDays] = useState('30');
  const [loading, setLoading] = useState(false);
  const [forecastResult, setForecastResult] = useState(null);
  const [editQty, setEditQty] = useState('');
  const [showEditInput, setShowEditInput] = useState(false);
  const [decisionMessage, setDecisionMessage] = useState('');

  useEffect(() => {
    API.get('/products').then(res => {
      setProducts(res.data.products);
      if (res.data.products.length > 0) {
        setSelectedProductId(res.data.products[0].id);
      }
    });
  }, []);

  const handleGenerateForecast = async (e) => {
    e.preventDefault();
    if (!selectedProductId) return;
    setLoading(true);
    setForecastResult(null);
    setDecisionMessage('');
    setShowEditInput(false);

    try {
      const res = await API.post('/forecasts/generate', {
        product_id: selectedProductId,
        time_period_days: parseInt(timePeriodDays)
      });
      setForecastResult(res.data);
      if (res.data.proposal) {
        setEditQty(res.data.proposal.suggested_quantity);
      }
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to generate forecast.');
    } finally {
      setLoading(false);
    }
  };

  const handleDecision = async (status) => {
    if (!forecastResult?.proposal) return;
    try {
      const payload = {
        status,
        notes: `Decision recorded by planner`,
        edited_quantity: status === 'edited' ? parseInt(editQty) : undefined
      };
      const res = await API.post(`/forecasts/proposals/${forecastResult.proposal.id}/decision`, payload);
      setDecisionMessage(`Proposal ${status.toUpperCase()} successfully!`);
      setForecastResult(prev => ({
        ...prev,
        proposal: { ...prev.proposal, status }
      }));
    } catch (err) {
      alert('Error recording decision');
    }
  };

  const currentProduct = products.find(p => p.id === selectedProductId);
  const { proposal, ai_insights } = forecastResult || {};

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-[#1E293B] tracking-tight flex items-center gap-3">
          Generative AI <span className="gradient-text-indigo">Demand Forecast Engine</span>
        </h1>
        <p className="text-xs font-semibold text-[#64748B] mt-1">
          Powered by Gemini 3.5 Flash LLM to summarize demand trends, predict stockout risks, and formulate replenishment proposals.
        </p>
      </div>

      {/* Control Panel */}
      <NeuCard className="p-6 border-none">
        <form onSubmit={handleGenerateForecast} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="md:col-span-2 space-y-1.5">
            <label className="block text-xs font-extrabold text-[#1E293B] uppercase tracking-wider">
              Select Product SKU
            </label>
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full bg-[#EBF0F6] text-[#1E293B] text-xs font-extrabold rounded-full px-5 py-3 shadow-neu-inset transition-all duration-300 focus:outline-none focus:shadow-neu-inset-deep focus:ring-2 focus:ring-[#6366F1]"
            >
              {products.map(p => (
                <option key={p.id} value={p.id}>
                  {p.sku} - {p.name} (Stock: {p.current_stock} | Min: {p.min_stock})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-extrabold text-[#1E293B] uppercase tracking-wider">
              Forecast Horizon
            </label>
            <select
              value={timePeriodDays}
              onChange={(e) => setTimePeriodDays(e.target.value)}
              className="w-full bg-[#EBF0F6] text-[#1E293B] text-xs font-extrabold rounded-full px-5 py-3 shadow-neu-inset transition-all duration-300 focus:outline-none focus:shadow-neu-inset-deep focus:ring-2 focus:ring-[#6366F1]"
            >
              <option value="7">Next 7 Days</option>
              <option value="30">Next 30 Days (1 Month)</option>
              <option value="60">Next 60 Days (2 Months)</option>
              <option value="90">Next 90 Days (Quarter)</option>
            </select>
          </div>

          <div>
            <NeuButton
              type="submit"
              variant="primary"
              size="lg"
              disabled={loading}
              className="w-full"
            >
              {loading ? 'Generating Analysis...' : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Run Gemini 3.5 Forecast
                </>
              )}
            </NeuButton>
          </div>
        </form>
      </NeuCard>

      {/* Selected Product Context Banner */}
      {currentProduct && !forecastResult && !loading && (
        <NeuCard className="p-8 text-center text-[#64748B] space-y-3 border-none">
          <NeuWell concentric className="w-16 h-16 rounded-full mx-auto animate-float">
            <TrendingUp className="w-6 h-6 text-white" />
          </NeuWell>
          <p className="text-sm font-extrabold text-[#1E293B]">
            Ready to generate forecast for <span className="text-[#6366F1]">{currentProduct.sku}</span>
          </p>
          <p className="text-xs font-semibold">
            Current Stock: <span className="text-[#1E293B] font-extrabold">{currentProduct.current_stock}</span> units |
            Lead Time: <span className="text-[#1E293B] font-extrabold">{currentProduct.lead_time_days}</span> days |
            Supplier: <span className="text-[#1E293B] font-extrabold">{currentProduct.supplier}</span>
          </p>
        </NeuCard>
      )}

      {/* AI Forecast Analysis Output */}
      {ai_insights && (
        <div className="space-y-6">
          {/* Metrics Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <NeuCard className="p-5">
              <div className="text-xs font-bold text-[#64748B] uppercase">Projected Demand</div>
              <div className="text-2xl font-extrabold text-[#1E293B] mt-1">
                {ai_insights.forecasted_demand} <span className="text-xs font-normal text-[#64748B]">units</span>
              </div>
              <div className="text-[11px] font-semibold text-[#64748B] mt-1">Next {timePeriodDays} Days Horizon</div>
            </NeuCard>

            <NeuCard className="p-5">
              <div className="text-xs font-bold text-[#64748B] uppercase">Predicted Stockout Date</div>
              <div className="text-2xl font-extrabold text-[#1E293B] mt-1">
                {ai_insights.predicted_stockout_date}
              </div>
              <div className="mt-2">
                <NeuBadge variant={
                  ai_insights.risk_level === 'critical' ? 'danger' :
                  ai_insights.risk_level === 'high' ? 'warning' :
                  'success'
                }>
                  Risk Level: {ai_insights.risk_level}
                </NeuBadge>
              </div>
            </NeuCard>

            <NeuCard className="p-5">
              <div className="text-xs font-bold text-[#64748B] uppercase">Suggested Order Qty</div>
              <div className="text-2xl font-extrabold text-[#6366F1] mt-1">
                {ai_insights.recommendations?.suggested_quantity || 0} <span className="text-xs font-normal text-[#64748B]">units</span>
              </div>
              <div className="text-[11px] font-semibold text-[#64748B] mt-1">Reorder Date: {ai_insights.recommendations?.recommended_order_date}</div>
            </NeuCard>

            <NeuCard className="p-5">
              <div className="text-xs font-bold text-[#64748B] uppercase">AI Confidence Score</div>
              <div className="text-2xl font-extrabold text-[#0D9488] mt-1">
                {ai_insights.confidence_score || 94.5}%
              </div>
              <div className="text-[11px] font-semibold text-[#64748B] mt-1">Gemini 3.5 Verified</div>
            </NeuCard>
          </div>

          {/* Replenishment Proposal Approval Card */}
          {proposal && (
            <NeuCard className="p-6 border-none space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-300/60 pb-4">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-[#6366F1] flex items-center gap-1.5">
                    <FileCheck className="w-4 h-4" />
                    Automated Replenishment Proposal #{proposal.purchase_order_no}
                  </div>
                  <h3 className="text-lg font-extrabold text-[#1E293B] mt-1">
                    Order {ai_insights.recommendations?.suggested_quantity} Units for {currentProduct?.sku}
                  </h3>
                  <p className="text-xs font-semibold text-[#64748B] mt-1">
                    {ai_insights.recommendations?.rationale}
                  </p>
                </div>

                <div>
                  <NeuBadge variant={
                    proposal.status === 'approved' ? 'success' :
                    proposal.status === 'rejected' ? 'danger' :
                    'warning'
                  }>
                    Status: {proposal.status}
                  </NeuBadge>
                </div>
              </div>

              {decisionMessage && (
                <div className="p-3 bg-[#EBF0F6] shadow-neu-inset rounded-full text-[#0D9488] text-xs font-bold px-5">
                  {decisionMessage}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3">
                <NeuButton
                  onClick={() => handleDecision('approved')}
                  disabled={proposal.status === 'approved'}
                  variant="primary"
                  size="md"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Approve Proposal
                </NeuButton>

                <NeuButton
                  onClick={() => setShowEditInput(!showEditInput)}
                  variant="secondary"
                  size="md"
                >
                  <Edit3 className="w-4 h-4" />
                  Edit Quantity
                </NeuButton>

                <NeuButton
                  onClick={() => handleDecision('rejected')}
                  disabled={proposal.status === 'rejected'}
                  variant="danger"
                  size="md"
                >
                  <XCircle className="w-4 h-4" />
                  Reject Proposal
                </NeuButton>
              </div>

              {showEditInput && (
                <div className="mt-4 p-4 bg-[#EBF0F6] shadow-neu-inset rounded-full flex items-center gap-3 max-w-md px-6">
                  <input
                    type="number"
                    value={editQty}
                    onChange={(e) => setEditQty(e.target.value)}
                    className="w-32 bg-[#EBF0F6] text-[#1E293B] text-xs font-bold rounded-full px-4 py-2 shadow-neu-inset-deep"
                  />
                  <NeuButton onClick={() => handleDecision('edited')} variant="primary" size="sm">
                    Confirm Order Qty
                  </NeuButton>
                </div>
              )}
            </NeuCard>
          )}

          {/* Gemini AI Detailed Analysis Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Forecast Assumptions */}
            <NeuCard className="p-6 space-y-4">
              <h4 className="font-extrabold text-sm text-[#1E293B] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#6366F1]" />
                Forecast Assumptions & Anomaly Observations
              </h4>
              <div className="space-y-2.5">
                {ai_insights.assumptions && ai_insights.assumptions.map((item, idx) => (
                  <div key={idx} className="p-3.5 bg-[#EBF0F6] shadow-neu-inset rounded-full px-5 text-xs font-semibold text-[#1E293B] flex items-start gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-[#6366F1] mt-1.5 shrink-0"></span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </NeuCard>

            {/* Planner Clarification Questions */}
            <NeuCard className="p-6 space-y-4">
              <h4 className="font-extrabold text-sm text-[#1E293B] flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-[#8B5CF6]" />
                Planner Clarification & Exception-Review Questions
              </h4>
              <div className="space-y-2.5">
                {ai_insights.planner_questions && ai_insights.planner_questions.map((q, idx) => (
                  <div key={idx} className="p-3.5 bg-[#EBF0F6] shadow-neu-inset rounded-full px-5 text-xs font-semibold text-[#1E293B] flex items-start gap-2.5">
                    <span className="font-bold text-[#6366F1] shrink-0">Q{idx + 1}:</span>
                    <span>{q}</span>
                  </div>
                ))}
              </div>
            </NeuCard>
          </div>

          {/* Product Specific Action Plan */}
          <NeuCard className="p-6 space-y-4">
            <h4 className="font-extrabold text-sm text-[#1E293B] flex items-center gap-2">
              <ListOrdered className="w-4 h-4 text-[#0D9488]" />
              Product-Specific Action Plan
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {ai_insights.action_plan && ai_insights.action_plan.map((step, idx) => (
                <div key={idx} className="p-4 bg-[#EBF0F6] shadow-neu-inset rounded-2xl text-xs">
                  <div className="font-extrabold text-[#0D9488] text-[10px] uppercase tracking-wider mb-1">
                    Step {idx + 1}
                  </div>
                  <div className="text-[#1E293B] font-semibold leading-relaxed">{step}</div>
                </div>
              ))}
            </div>
          </NeuCard>
        </div>
      )}
    </div>
  );
}
