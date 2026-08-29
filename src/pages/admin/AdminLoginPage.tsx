import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { ShieldCheck, Lock, Mail, ArrowRight, AlertCircle, Sparkles, Eye, EyeOff, KeyRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { isSupabaseConfigured } from '../../lib/supabaseClient';

export const AdminLoginPage: React.FC = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as any)?.from?.pathname || '/admin/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // If already logged in, redirect away from login
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const validateEmail = (val: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError('Please enter your administrator email address.');
      return;
    }

    if (!validateEmail(cleanEmail)) {
      setError('Please enter a valid email format (e.g. name@company.com).');
      return;
    }

    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      const res = await login(cleanEmail, password);
      if (res.success) {
        navigate(from, { replace: true });
      } else {
        setError(res.error || 'Invalid credentials or administrator access denied.');
      }
    } catch (err: any) {
      setError(err?.message || 'Authentication request failed. Please check network connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setEmail('admin@ashishshahi.com');
    setPassword('DemoSuperAdmin2026!');
    setError(null);
    setLoading(true);
    try {
      const res = await login('admin@ashishshahi.com', 'DemoSuperAdmin2026!');
      if (res.success) {
        navigate(from, { replace: true });
      } else {
        setError(res.error || 'Demo access initialization failed.');
      }
    } catch (err: any) {
      setError('Demo login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080808] flex items-center justify-center p-6 relative overflow-hidden">
      {/* Blueprint grid texture background */}
      <div 
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)`,
          backgroundSize: '40px 40px'
        }}
      />

      <div className="w-full max-w-md bg-[#111111] border border-white/10 p-8 sm:p-10 relative z-10 shadow-2xl">
        {/* Header */}
        <div className="mb-8 border-b border-white/10 pb-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 bg-[#0066FF]" />
            <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#0066FF]">
              Restricted Access
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-black uppercase text-white tracking-tight">
            Admin Portal
          </h1>
          <p className="text-xs text-zinc-400 font-mono mt-1">
            Authenticate to manage portfolio projects, services, CRM & business metrics.
          </p>
        </div>

        {error && (
          <div className="p-4 mb-6 bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <label className="block text-[10px] font-mono uppercase tracking-widest text-zinc-300 mb-2">
              Administrator Email
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@ashishshahi.com"
                className="w-full px-4 py-3 bg-black border border-white/10 text-xs text-white placeholder:text-zinc-600 focus:outline-hidden focus:border-[#0066FF] font-mono pr-10"
              />
              <Mail className="w-4 h-4 text-zinc-500 absolute right-3.5 top-3.5 pointer-events-none" />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-[10px] font-mono uppercase tracking-widest text-zinc-300">
                Password
              </label>
              <Link 
                to="/admin/forgot-password"
                className="text-[10px] font-mono text-zinc-400 hover:text-[#0066FF] transition-colors"
              >
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-3 bg-black border border-white/10 text-xs text-white placeholder:text-zinc-600 focus:outline-hidden focus:border-[#0066FF] font-mono pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-zinc-500 hover:text-zinc-300 p-0.5 cursor-pointer"
                title={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 px-6 text-[11px] font-mono font-bold uppercase tracking-[0.2em] bg-[#0066FF] text-white hover:bg-blue-600 transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shadow-lg shadow-blue-500/20"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Authenticating...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>Sign In to Console</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        {/* Demo Quick Access Helper */}
        <div className="mt-8 pt-6 border-t border-white/10">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase text-zinc-400 mb-3">
            <span>Instant Evaluation</span>
            <span className="text-[#0066FF] flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Quick Access
            </span>
          </div>

          <button
            type="button"
            onClick={handleDemoLogin}
            className="w-full py-2.5 px-4 bg-zinc-900 border border-white/10 text-xs font-mono text-zinc-300 hover:text-white hover:border-[#0066FF] transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5 text-[#0066FF]" />
            <span>One-Click Demo Admin Login</span>
          </button>
        </div>
      </div>
    </div>
  );
};

