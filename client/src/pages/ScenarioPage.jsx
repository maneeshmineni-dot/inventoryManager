import React, { useEffect, useState } from 'react';
import API from '../services/api';
import NeuCard from '../components/ui/NeuCard';
import NeuButton from '../components/ui/NeuButton';
import NeuBadge from '../components/ui/NeuBadge';
import NeuWell from '../components/ui/NeuWell';
import { 
  SlidersHorizontal, 
  Sparkles, 
  CheckCircle
} from 'lucide-react';

export default function ScenarioPage() {
  const [products, setProducts] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [scenarioType, setScenarioType] = useState('stockout_spike');
  const [spikePercentage, setSpikePercentage] = useState(50);
  const [slumpPercentage, setSlumpPercentage] = useState(30);
  const [delayDays, setDelayDays] = useState(14);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    API.get('/products').then(res => {
      setProducts(res.data.products);
      if (res.data.products.length > 0) {
        setSelectedProductId(res.data.products[0].id);
      }
    });
  }, []);

  const handleSimulate = async (e) => {
    e.preventDefault();
    if (!selectedProductId) return;
    setLoading(true);
    setResult(null);

    try {
      const res = await API.post('/scenarios/simulate', {
        product_id: selectedProductId,
        scenario_type: scenarioType,
        parameters: {
          spikePercentage: parseInt(spikePercentage),
          slumpPercentage: parseInt(slumpPercentage),
          delayDays: parseInt(delayDays),
          avgDailySales: 8
        }
      });
      setResult(res.data.analysis);
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to run scenario simulation.');
    } finally {
      setLoading(false);
    }
  };

  const currentProduct = products.find(p => p.id === selectedProductId);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-[#3D4852] tracking-tight flex items-center gap-2">
          <SlidersHorizontal className="w-6 h-6 text-[#8B84FF]" />
          Inventory Demand-Risk Scenario Simulator
        </h1>
        <p className="text-xs font-medium text-[#6B7280] mt-1">
          Stress-test inventory buffers against demand spikes, sales drops, seasonal peaks, and supply chain delays.
        </p>
      </div>

      {/* Control Form */}
      <NeuCard className="p-6 border-none space-y-4">
        <form onSubmit={handleSimulate} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#3D4852]">
                Target Product SKU
              </label>
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="w-full bg-[#E0E5EC] text-[#3D4852] text-xs font-semibold rounded-2xl px-4 py-3 shadow-neu-inset focus:outline-none focus:shadow-neu-inset-deep focus:ring-2 focus:ring-[#6C63FF]"
              >
                {products.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.sku} - {p.name} (Stock: {p.current_stock})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#3D4852]">
                Scenario Stress Type
              </label>
              <select
                value={scenarioType}
                onChange={(e) => setScenarioType(e.target.value)}
                className="w-full bg-[#E0E5EC] text-[#3D4852] text-xs font-semibold rounded-2xl px-4 py-3 shadow-neu-inset focus:outline-none focus:shadow-neu-inset-deep focus:ring-2 focus:ring-[#6C63FF]"
              >
                <option value="stockout_spike">🔥 Stockout Risk: Sudden Demand Spike (+%)</option>
                <option value="overstock_slump">📉 Overstock Risk: Market Demand Slump (-%)</option>
                <option value="seasonal_peak">🛍️ Seasonal Surge / Holiday Promotion</option>
                <option value="supplier_delay">⏳ Supply Chain Supplier Lead Time Delay</option>
              </select>
            </div>
          </div>

          {/* Dynamic Parameters Sliders */}
          <div className="p-4 bg-[#E0E5EC] shadow-neu-inset rounded-2xl space-y-3">
            {scenarioType === 'stockout_spike' && (
              <div>
                <div className="flex justify-between text-xs font-bold text-[#3D4852] mb-2">
                  <span>Demand Spike Percentage: <strong className="text-[#DD6B20]">+{spikePercentage}%</strong></span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="200"
                  step="5"
                  value={spikePercentage}
                  onChange={(e) => setSpikePercentage(e.target.value)}
                  className="w-full accent-[#6C63FF]"
                />
              </div>
            )}

            {scenarioType === 'overstock_slump' && (
              <div>
                <div className="flex justify-between text-xs font-bold text-[#3D4852] mb-2">
                  <span>Demand Sales Drop: <strong className="text-[#6C63FF]">-{slumpPercentage}%</strong></span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="80"
                  step="5"
                  value={slumpPercentage}
                  onChange={(e) => setSlumpPercentage(e.target.value)}
                  className="w-full accent-[#6C63FF]"
                />
              </div>
            )}

            {scenarioType === 'supplier_delay' && (
              <div>
                <div className="flex justify-between text-xs font-bold text-[#3D4852] mb-2">
                  <span>Supplier Delay (Days Added): <strong className="text-[#E53E3E]">+{delayDays} Days</strong></span>
                </div>
                <input
                  type="range"
                  min="3"
                  max="45"
                  step="1"
                  value={delayDays}
                  onChange={(e) => setDelayDays(e.target.value)}
                  className="w-full accent-[#E53E3E]"
                />
              </div>
            )}
          </div>

          <NeuButton
            type="submit"
            variant="primary"
            size="lg"
            disabled={loading}
            className="w-full"
          >
            {loading ? 'Simulating via Gemini LLM...' : 'Run Stress Scenario Simulation'}
            <Sparkles className="w-4 h-4" />
          </NeuButton>
        </form>
      </NeuCard>

      {/* Simulation Results Output */}
      {result && (
        <div className="space-y-6">
          {/* Executive Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <NeuCard className="p-5">
              <div className="text-xs font-bold text-[#6B7280] uppercase">Simulated Days to Stockout</div>
              <div className="text-3xl font-extrabold text-[#3D4852] mt-1">
                {result.simulated_days_to_stockout} <span className="text-xs text-[#6B7280] font-normal">days</span>
              </div>
              <div className="text-[11px] font-medium text-[#6B7280] mt-1">Stock level: {currentProduct?.current_stock}</div>
            </NeuCard>

            <NeuCard className="p-5">
              <div className="text-xs font-bold text-[#6B7280] uppercase">Financial Risk Exposure</div>
              <div className="text-3xl font-extrabold text-[#E53E3E] mt-1">
                ${(result.financial_exposure || 0).toLocaleString()}
              </div>
              <div className="text-[11px] font-medium text-[#6B7280] mt-1">Lost sales / holding risk</div>
            </NeuCard>

            <NeuCard className="p-5">
              <div className="text-xs font-bold text-[#6B7280] uppercase">Stress Test Rating</div>
              <div className="mt-2">
                <NeuBadge variant={
                  result.risk_rating === 'CRITICAL' ? 'danger' : 'warning'
                }>
                  {result.risk_rating}
                </NeuBadge>
              </div>
            </NeuCard>
          </div>

          {/* Gemini AI Detailed Impact & Mitigation Plan */}
          <NeuCard className="p-6 space-y-4 border-none">
            <h3 className="font-extrabold text-sm text-[#3D4852] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#6C63FF]" />
              {result.scenario_title}
            </h3>

            <p className="text-xs font-medium text-[#3D4852] leading-relaxed p-4 bg-[#E0E5EC] shadow-neu-inset rounded-2xl">
              {result.impact_summary}
            </p>

            <div>
              <h4 className="text-xs font-bold text-[#3D4852] uppercase tracking-wider mb-3">
                Recommended AI Mitigation Strategies
              </h4>
              <div className="space-y-2.5">
                {result.mitigation_strategies && result.mitigation_strategies.map((strat, idx) => (
                  <div key={idx} className="p-3.5 bg-[#E0E5EC] shadow-neu-inset rounded-2xl text-xs font-medium text-[#3D4852] flex items-start gap-3">
                    <CheckCircle className="w-4 h-4 text-[#38B2AC] shrink-0 mt-0.5" />
                    <span>{strat}</span>
                  </div>
                ))}
              </div>
            </div>
          </NeuCard>
        </div>
      )}
    </div>
  );
}
