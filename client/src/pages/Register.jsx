import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Sparkles, ArrowRight, AlertCircle } from 'lucide-react';
import NeuCard from '../components/ui/NeuCard';
import NeuButton from '../components/ui/NeuButton';
import NeuInput from '../components/ui/NeuInput';

export default function Register() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'planner',
    location: 'Central Fulfillment Center'
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(formData);
      navigate('/');
    } catch (err) {
      const msg = err.response?.data?.error || 
        (err.message === 'Network Error' || !err.response 
          ? 'Unable to connect to backend server. Please verify VITE_API_URL on Vercel and check Render backend status.' 
          : 'Registration failed.');
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#EBF0F6] flex items-center justify-center p-4">
      <NeuCard className="w-full max-w-md p-8 border-none">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="bg-[#EBF0F6] rounded-full shadow-neu-inset-deep p-3 mb-4">
            <div className="bg-[#EBF0F6] rounded-full shadow-neu-extruded-sm p-2">
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-[#6366F1] to-[#8B5CF6] flex items-center justify-center shadow-neu-pill-glow">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          <h2 className="text-2xl font-extrabold text-[#1E293B] tracking-tight">
            Create <span className="gradient-text-indigo">Manager Account</span>
          </h2>
          <p className="text-xs font-semibold text-[#64748B] mt-1">Get started with StockPulse AI 3D Clay Assistant</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-[#EBF0F6] shadow-neu-inset rounded-2xl text-[#E11D48] text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-[#E11D48]" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <NeuInput
            label="Full Name"
            type="text"
            required
            pill
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Eleanor Vance"
          />

          <NeuInput
            label="Email Address"
            type="email"
            required
            pill
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="eleanor@company.com"
          />

          <NeuInput
            label="Password"
            type="password"
            required
            pill
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            placeholder="Minimum 6 characters"
          />

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#1E293B]">Role</label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full bg-[#EBF0F6] text-[#1E293B] text-xs font-bold rounded-full px-4 py-3 shadow-neu-inset transition-all focus:outline-none focus:shadow-neu-inset-deep focus:ring-2 focus:ring-[#6366F1]"
              >
                <option value="planner">Planner</option>
                <option value="approver">Approver</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#1E293B]">Warehouse</label>
              <select
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full bg-[#EBF0F6] text-[#1E293B] text-xs font-bold rounded-full px-4 py-3 shadow-neu-inset transition-all focus:outline-none focus:shadow-neu-inset-deep focus:ring-2 focus:ring-[#6366F1]"
              >
                <option value="Central Fulfillment Center">Central Warehouse</option>
                <option value="West Coast Logistics">West Coast</option>
                <option value="East Coast Distribution">East Coast</option>
              </select>
            </div>
          </div>

          <NeuButton
            type="submit"
            variant="primary"
            size="lg"
            disabled={submitting}
            className="w-full mt-4"
          >
            {submitting ? 'Creating Profile...' : 'Complete Registration'}
            <ArrowRight className="w-4 h-4" />
          </NeuButton>
        </form>

        <p className="text-center text-xs text-[#64748B] mt-6 font-bold">
          Already registered?{' '}
          <Link to="/login" className="text-[#6366F1] font-extrabold hover:underline">
            Sign In here
          </Link>
        </p>
      </NeuCard>
    </div>
  );
}
