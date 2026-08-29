import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Lock, 
  Mail, 
  User, 
  ArrowRight, 
  AlertCircle, 
  CheckCircle2, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  Sparkles 
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { useAuth } from '../context/AuthContext';
import { resolveUserRedirect } from '../lib/authUtils';
import { clientSignIn } from '../services/api';
import { useSiteSettings } from '../context/SiteSettingsContext';

export const LoginPage: React.FC = () => {
  const { session, isAuthenticated, refreshSession } = useAuth();
  const { settings } = useSiteSettings();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const accent = settings.accent_color || '#0066FF';

  // If already logged in, automatically resolve and redirect
  useEffect(() => {
    document.title = `${mode === 'signin' ? 'Sign In' : 'Sign Up'} | Ashish Shahi Thakuree`;

    if (isAuthenticated && session?.user) {
      resolveUserRedirect(session.user.email || session.user.id).then((destination) => {
        navigate(destination, { replace: true });
      });
    }
  }, [isAuthenticated, session, mode, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError('Please enter your email address.');
      return;
    }

    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);

    try {
      if (mode === 'signup') {
        if (isSupabaseConfigured) {
          const { data, error: signUpErr } = await supabase.auth.signUp({
            email: cleanEmail,
            password: password,
            options: {
              data: {
                name: name.trim() || cleanEmail.split('@')[0],
              },
            },
          });

          if (signUpErr) {
            setError(signUpErr.message);
            setLoading(false);
            return;
          }

          if (data?.user) {
            // Check if confirmation email is required
            if (data.session) {
              const destination = await resolveUserRedirect(data.user.email || data.user.id);
              refreshSession();
              navigate(destination, { replace: true });
            } else {
              setSuccessMessage('Registration successful! Please check your email inbox to confirm your account.');
            }
          }
        } else {
          // Local demo environment registration
          await clientSignIn(cleanEmail, name);
          const destination = await resolveUserRedirect(cleanEmail);
          refreshSession();
          navigate(destination, { replace: true });
        }
      } else {
        // Sign In mode
        if (isSupabaseConfigured) {
          const { data, error: signInErr } = await supabase.auth.signInWithPassword({
            email: cleanEmail,
            password: password,
          });

          if (signInErr) {
            setError(signInErr.message);
            setLoading(false);
            return;
          }

          if (data?.user) {
            const destination = await resolveUserRedirect(data.user.email || data.user.id);
            refreshSession();
            navigate(destination, { replace: true });
          }
        } else {
          // Local demo sign in fallback
          await clientSignIn(cleanEmail, name);
          const destination = await resolveUserRedirect(cleanEmail);
          refreshSession();
          navigate(destination, { replace: true });
        }
      }
    } catch (err: any) {
      setError(err?.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOAuthSignIn = async (provider: 'google' | 'facebook' | 'twitter') => {
    setError(null);
    setOauthLoading(provider);

    if (isSupabaseConfigured) {
      try {
        const { error: oauthErr } = await supabase.auth.signInWithOAuth({
          provider,
          options: {
            redirectTo: `${window.location.origin}/login`,
          },
        });
        if (oauthErr) {
          setError(oauthErr.message);
          setOauthLoading(null);
        }
      } catch (err: any) {
        setError(err?.message || `Failed to initialize ${provider} login.`);
        setOauthLoading(null);
      }
    } else {
      // Mock OAuth in preview mode
      setTimeout(async () => {
        const mockEmail = `user_${provider}@example.com`;
        await clientSignIn(mockEmail, `${provider.toUpperCase()} User`);
        const destination = await resolveUserRedirect(mockEmail);
        refreshSession();
        navigate(destination, { replace: true });
      }, 700);
    }
  };

  const handleTikTokLogin = () => {
    // TODO: TikTok is not a native Supabase OAuth provider and requires a custom OAuth2
    // endpoint flow via Supabase Edge Functions or backend authorization server.
    setError('TikTok authentication requires custom OAuth2 integration and will be available in a future release.');
  };

  return (
    <div className="min-h-screen pt-28 pb-20 px-6 flex items-center justify-center relative overflow-hidden">
      {/* Background ambient glow */}
      <div 
        className="absolute w-[500px] h-[500px] rounded-full blur-[160px] opacity-10 pointer-events-none"
        style={{ backgroundColor: accent, top: '20%', left: '50%', transform: 'translate(-50%, -50%)' }}
      />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md bg-[#111111] border border-white/10 p-8 sm:p-10 relative z-10 shadow-2xl"
      >
        {/* Top Header */}
        <div className="mb-8 border-b border-white/10 pb-6 text-center sm:text-left">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: accent }} />
              <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-zinc-400">
                Authentication
              </span>
            </div>
            <Link
              to="/admin/login"
              className="text-[10px] font-mono uppercase text-zinc-500 hover:text-zinc-300 transition-colors flex items-center gap-1"
            >
              <ShieldCheck className="w-3 h-3" />
              <span>Admin Portal</span>
            </Link>
          </div>

          <h1 className="font-display font-black text-2xl sm:text-3xl uppercase text-white tracking-tight">
            {mode === 'signin' ? 'Welcome Back' : 'Create Account'}
          </h1>
          <p className="text-xs text-zinc-400 mt-1.5">
            {mode === 'signin'
              ? 'Sign in to access your client portal, custom templates, and project status.'
              : 'Sign up to customize templates and submit project requirements directly.'}
          </p>
        </div>

        {/* Tab Switcher: Sign In / Sign Up */}
        <div className="grid grid-cols-2 p-1 bg-black border border-white/10 mb-6">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError(null);
              setSuccessMessage(null);
            }}
            className={`py-2 text-xs font-mono uppercase tracking-wider transition-all ${
              mode === 'signin'
                ? 'bg-zinc-800 text-white font-bold shadow-xs'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError(null);
              setSuccessMessage(null);
            }}
            className={`py-2 text-xs font-mono uppercase tracking-wider transition-all ${
              mode === 'signup'
                ? 'bg-zinc-800 text-white font-bold shadow-xs'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Alert Notifications */}
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mb-6 p-3.5 bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{error}</span>
          </motion.div>
        )}

        {successMessage && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mb-6 p-3.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-start gap-2.5"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="leading-relaxed">{successMessage}</span>
          </motion.div>
        )}

        {/* Social Authentication Buttons */}
        <div className="space-y-2.5 mb-6">
          <div className="grid grid-cols-3 gap-2">
            {/* Google */}
            <button
              type="button"
              onClick={() => handleOAuthSignIn('google')}
              disabled={Boolean(oauthLoading)}
              className="flex items-center justify-center gap-2 py-2.5 px-3 bg-black border border-white/10 hover:border-white/30 text-zinc-300 hover:text-white text-xs font-mono transition-colors disabled:opacity-50"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Google</span>
            </button>

            {/* Facebook */}
            <button
              type="button"
              onClick={() => handleOAuthSignIn('facebook')}
              disabled={Boolean(oauthLoading)}
              className="flex items-center justify-center gap-2 py-2.5 px-3 bg-black border border-white/10 hover:border-white/30 text-zinc-300 hover:text-white text-xs font-mono transition-colors disabled:opacity-50"
            >
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
              <span>Facebook</span>
            </button>

            {/* Twitter / X */}
            <button
              type="button"
              onClick={() => handleOAuthSignIn('twitter')}
              disabled={Boolean(oauthLoading)}
              className="flex items-center justify-center gap-2 py-2.5 px-3 bg-black border border-white/10 hover:border-white/30 text-zinc-300 hover:text-white text-xs font-mono transition-colors disabled:opacity-50"
            >
              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              <span>X / Twitter</span>
            </button>
          </div>

          {/* Continue with TikTok (Placeholder with visible TODO) */}
          <button
            type="button"
            onClick={handleTikTokLogin}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-black border border-white/10 hover:border-white/30 text-zinc-300 hover:text-white text-xs font-mono transition-colors group"
          >
            <svg className="w-3.5 h-3.5 text-zinc-400 group-hover:text-cyan-400 transition-colors" fill="currentColor" viewBox="0 0 24 24">
              <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 3 15.69 6.34 6.34 0 0 0 9.34 22a6.34 6.34 0 0 0 6.34-6.31V9.2a8.38 8.38 0 0 0 3.91 1.25V7.05a4.78 4.78 0 0 1 0-.36z" />
            </svg>
            <span>Continue with TikTok</span>
          </button>
        </div>

        {/* Divider */}
        <div className="relative flex items-center justify-center mb-6">
          <div className="border-t border-white/10 w-full" />
          <span className="bg-[#111111] px-3 text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
            Or with email
          </span>
        </div>

        {/* Email/Password Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="block text-[10px] font-mono uppercase text-zinc-400 tracking-wider mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Jane Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 bg-black border border-white/10 text-white text-xs placeholder:text-zinc-600 focus:outline-hidden focus:border-[#0066FF] transition-colors"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-[10px] font-mono uppercase text-zinc-400 tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-10 pr-3.5 py-2.5 bg-black border border-white/10 text-white text-xs placeholder:text-zinc-600 focus:outline-hidden focus:border-[#0066FF] transition-colors"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-[10px] font-mono uppercase text-zinc-400 tracking-wider">
                Password
              </label>
              {mode === 'signin' && (
                <Link
                  to="/admin/forgot-password"
                  className="text-[10px] font-mono text-zinc-500 hover:text-zinc-300"
                >
                  Forgot?
                </Link>
              )}
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-10 pr-10 py-2.5 bg-black border border-white/10 text-white text-xs placeholder:text-zinc-600 focus:outline-hidden focus:border-[#0066FF] transition-colors font-mono"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
              >
                {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{ backgroundColor: accent }}
            className="w-full mt-2 py-3 px-4 text-white text-xs font-mono uppercase font-bold tracking-widest hover:opacity-90 active:scale-[0.99] transition-all flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>{mode === 'signin' ? 'Sign In to Portal' : 'Create Client Account'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </form>

        {/* Footer info note */}
        <div className="mt-8 pt-6 border-t border-white/10 text-center">
          <p className="text-[10px] text-zinc-500">
            Protected by Supabase Auth with Row Level Security (RLS).
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
