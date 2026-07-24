import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Sparkles, ArrowRight, AlertCircle } from 'lucide-react';
import NeuCard from '../components/ui/NeuCard';
import NeuButton from '../components/ui/NeuButton';
import NeuInput from '../components/ui/NeuInput';

export default function Login() {
  const [email, setEmail] = useState('planner@inventory.com');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      const msg = err.response?.data?.error || 
        (err.message === 'Network Error' || !err.response 
          ? 'Unable to connect to backend server. Please verify VITE_API_URL on Vercel and check Render backend status.' 
          : 'Login failed. Please check credentials.');
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#EBF0F6] flex items-center justify-center p-4">
      <NeuCard className="w-full max-w-md p-8 border-none">
        <div className="flex flex-col items-center text-center mb-8">
          {/* Concentric 3D Depth Logo Well */}
          <div className="bg-[#EBF0F6] rounded-full shadow-neu-inset-deep p-3 mb-4">
            <div className="bg-[#EBF0F6] rounded-full shadow-neu-extruded-sm p-2">
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#6366F1] to-[#8B5CF6] flex items-center justify-center shadow-neu-pill-glow">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          <h2 className="text-2xl font-extrabold text-[#1E293B] tracking-tight">
            Transform your <span className="gradient-text-indigo">inventory</span>
          </h2>
          <p className="text-xs font-semibold text-[#64748B] mt-1">Sign in to StockPulse AI 3D Clay Forecasting</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-[#EBF0F6] shadow-neu-inset rounded-2xl text-[#E11D48] text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-[#E11D48]" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <NeuInput
            label="Work Email"
            type="email"
            required
            pill
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="planner@inventory.com"
          />

          <NeuInput
            label="Password"
            type="password"
            required
            pill
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />

          <NeuButton
            type="submit"
            variant="primary"
            size="lg"
            disabled={submitting}
            className="w-full mt-2"
          >
            {submitting ? 'Authenticating...' : 'Sign In to Dashboard'}
            <ArrowRight className="w-4 h-4" />
          </NeuButton>
        </form>

        {/* Quick Demo Credentials */}
        <div className="mt-8 pt-6 border-t border-slate-300/50 space-y-3">
          <p className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">Demo Credentials:</p>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => { setEmail('planner@inventory.com'); setPassword('password123'); }}
              className="p-3 bg-[#EBF0F6] rounded-full shadow-neu-extruded hover:shadow-neu-extruded-hover text-left transition-all text-xs px-4"
            >
              <div className="font-extrabold text-[#1E293B]">Planner</div>
              <div className="text-[#64748B] text-[10px] font-semibold">planner@inventory.com</div>
            </button>

            <button
              onClick={() => { setEmail('approver@inventory.com'); setPassword('password123'); }}
              className="p-3 bg-[#EBF0F6] rounded-full shadow-neu-extruded hover:shadow-neu-extruded-hover text-left transition-all text-xs px-4"
            >
              <div className="font-extrabold text-[#1E293B]">Director</div>
              <div className="text-[#64748B] text-[10px] font-semibold">approver@inventory.com</div>
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-[#64748B] mt-6 font-bold">
          Don't have an account?{' '}
          <Link to="/register" className="text-[#6366F1] font-extrabold hover:underline">
            Register here
          </Link>
        </p>
      </NeuCard>
    </div>
  );
}
