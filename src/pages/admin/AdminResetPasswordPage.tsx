import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, ArrowRight, AlertCircle, CheckCircle2, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { adminUpdatePassword } from '../../services/api';

export const AdminResetPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError('Password must be at least 6 characters in length.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Password confirmation does not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await adminUpdatePassword(password);
      if (res.success) {
        setSuccess(true);
      } else {
        setError(res.error || 'Failed to update admin password.');
      }
    } catch (err: any) {
      setError('Password update failed. The reset token may be expired.');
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
              Security Management
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-black uppercase text-white tracking-tight">
            New Credentials
          </h1>
          <p className="text-xs text-zinc-400 font-mono mt-1">
            Specify a strong password for your administrator account.
          </p>
        </div>

        {error && (
          <div className="p-4 mb-6 bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{error}</span>
          </div>
        )}

        {success ? (
          <div className="space-y-6">
            <div className="p-5 bg-blue-500/10 border border-blue-500/30 text-xs font-mono text-zinc-300 space-y-3">
              <div className="flex items-center gap-2 text-[#0066FF] font-bold uppercase tracking-wider">
                <CheckCircle2 className="w-4 h-4" />
                <span>Password Successfully Updated</span>
              </div>
              <p className="text-zinc-400 leading-relaxed">
                Your new administrator password is now active. You can proceed to the dashboard.
              </p>
            </div>

            <button
              onClick={() => navigate('/admin/dashboard')}
              className="w-full py-4 px-6 text-[11px] font-mono font-bold uppercase tracking-[0.2em] bg-[#0066FF] text-white hover:bg-blue-600 transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-blue-500/20"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Go to Admin Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-widest text-zinc-300 mb-2">
                New Password (min. 6 characters)
              </label>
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

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-widest text-zinc-300 mb-2">
                Confirm New Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full px-4 py-3 bg-black border border-white/10 text-xs text-white placeholder:text-zinc-600 focus:outline-hidden focus:border-[#0066FF] font-mono pr-10"
                />
                <Lock className="w-4 h-4 text-zinc-500 absolute right-3.5 top-3.5 pointer-events-none" />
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
                  <span>Updating Password...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Update Password</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
