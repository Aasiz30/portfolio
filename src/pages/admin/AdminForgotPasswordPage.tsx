import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, ArrowRight, CheckCircle2, AlertCircle, ShieldAlert } from 'lucide-react';
import { adminResetPasswordForEmail } from '../../services/api';

export const AdminForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError('Please enter your administrator email.');
      return;
    }

    setLoading(true);
    try {
      const res = await adminResetPasswordForEmail(cleanEmail);
      if (res.success) {
        setSubmitted(true);
      } else {
        setError(res.error || 'Failed to dispatch password recovery link.');
      }
    } catch (err: any) {
      setError('An error occurred. Please try again.');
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
          <Link 
            to="/admin/login" 
            className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest text-zinc-400 hover:text-white transition-colors mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Sign In</span>
          </Link>
          
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 bg-[#0066FF]" />
            <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#0066FF]">
              Account Recovery
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-black uppercase text-white tracking-tight">
            Reset Password
          </h1>
          <p className="text-xs text-zinc-400 font-mono mt-1">
            Enter your admin email to receive a secure password recovery link.
          </p>
        </div>

        {error && (
          <div className="p-4 mb-6 bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{error}</span>
          </div>
        )}

        {submitted ? (
          <div className="space-y-6">
            <div className="p-5 bg-blue-500/10 border border-blue-500/30 text-xs font-mono text-zinc-300 space-y-3">
              <div className="flex items-center gap-2 text-[#0066FF] font-bold uppercase tracking-wider">
                <CheckCircle2 className="w-4 h-4" />
                <span>Recovery Request Dispatched</span>
              </div>
              <p className="text-zinc-400 leading-relaxed">
                If <strong className="text-white">{email}</strong> is registered as an authorized administrator in our database, a secure reset link has been dispatched to your inbox.
              </p>
            </div>

            <Link
              to="/admin/login"
              className="w-full py-4 px-6 text-[11px] font-mono font-bold uppercase tracking-[0.2em] bg-zinc-800 text-white hover:bg-zinc-700 transition-colors flex items-center justify-center gap-2 text-center"
            >
              <span>Return to Sign In</span>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-widest text-zinc-300 mb-2">
                Administrator Email Address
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

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 px-6 text-[11px] font-mono font-bold uppercase tracking-[0.2em] bg-[#0066FF] text-white hover:bg-blue-600 transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shadow-lg shadow-blue-500/20"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Sending Reset Link...</span>
                </>
              ) : (
                <>
                  <span>Send Recovery Email</span>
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
