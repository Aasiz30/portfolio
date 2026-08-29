import React, { useState } from 'react';
import { 
  UserCheck, 
  Key, 
  ShieldCheck, 
  Database, 
  Check, 
  AlertCircle,
  Terminal,
  Lock
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { isSupabaseConfigured } from '../../lib/supabaseClient';
import { updateAdminPassword } from '../../services/api';

export const AdminAccountPage: React.FC = () => {
  const { session } = useAuth();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (newPassword.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setIsUpdating(true);
    try {
      const res = await updateAdminPassword(newPassword);
      if (res.success) {
        setSuccessMsg('Security credentials updated successfully.');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setErrorMsg(res.error || 'Failed to update credentials.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error updating password.');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="h-[1px] w-8 bg-[#0066FF]" />
            <span className="text-[10px] uppercase tracking-[0.4em] text-zinc-400 font-mono">
              Session Profile
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-black uppercase text-white tracking-tight">
            Account & Security
          </h1>
          <p className="text-xs text-zinc-400 font-mono mt-1">
            Manage authenticated session credentials and review backend integration parameters.
          </p>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Profile Card */}
        <div className="p-6 sm:p-8 bg-[#111111] border border-white/10 space-y-6">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <UserCheck className="w-4 h-4 text-[#0066FF]" />
            <h3 className="font-display font-bold uppercase text-white text-sm">
              Active Admin Identity
            </h3>
          </div>

          <div className="space-y-4 text-xs font-mono">
            <div>
              <span className="text-[10px] uppercase text-zinc-400 block mb-1">
                Name
              </span>
              <div className="p-3 bg-black border border-white/10 text-white font-bold">
                {session?.user.name || 'Ashish Shahi Thakuree'}
              </div>
            </div>

            <div>
              <span className="text-[10px] uppercase text-zinc-400 block mb-1">
                Authenticated Email
              </span>
              <div className="p-3 bg-black border border-white/10 text-white">
                {session?.user.email}
              </div>
            </div>

            <div>
              <span className="text-[10px] uppercase text-zinc-400 block mb-1">
                Authorization Level
              </span>
              <div className="p-3 bg-black border border-[#0066FF] text-[#0066FF] font-bold uppercase">
                {session?.user.role || 'Super Admin'} (Full CRUD Access)
              </div>
            </div>
          </div>
        </div>

        {/* Password Update Form */}
        <div className="p-6 sm:p-8 bg-[#111111] border border-white/10 space-y-6">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <Key className="w-4 h-4 text-[#0066FF]" />
            <h3 className="font-display font-bold uppercase text-white text-sm">
              Update Password
            </h3>
          </div>

          <form onSubmit={handlePasswordUpdate} className="space-y-4 text-xs font-mono">
            <div>
              <label className="block text-[10px] uppercase text-zinc-400 mb-1">
                New Password
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-3 py-2 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase text-zinc-400 mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-3 py-2 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
              />
            </div>

            <button
              type="submit"
              disabled={isUpdating}
              className="w-full py-3 bg-[#0066FF] hover:bg-blue-600 text-white font-bold uppercase transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-blue-500/20 disabled:opacity-50"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{isUpdating ? 'Updating...' : 'Update Password'}</span>
            </button>
          </form>
        </div>
      </div>

      {/* Integration Diagnostics */}
      <div className="p-6 sm:p-8 bg-[#111111] border border-white/10 space-y-4 text-xs font-mono">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-[#0066FF]" />
            <h3 className="font-display font-bold uppercase text-white text-sm">
              Runtime Configuration Diagnostics
            </h3>
          </div>
          <span className={`px-2 py-0.5 text-[9px] uppercase font-bold ${
            isSupabaseConfigured ? 'bg-emerald-500/20 text-emerald-400' : 'bg-blue-500/20 text-[#0066FF]'
          }`}>
            {isSupabaseConfigured ? 'Direct Supabase Mode' : 'Integrated Sync Mode'}
          </span>
        </div>

        <div className="space-y-2 text-zinc-400">
          <div className="flex justify-between py-1 border-b border-white/5">
            <span>Supabase URL Var:</span>
            <span className="text-white font-mono">
              {import.meta.env.VITE_SUPABASE_URL ? 'Configured in Environment' : 'Fallback local store mirror'}
            </span>
          </div>
          <div className="flex justify-between py-1 border-b border-white/5">
            <span>Anon Key Var:</span>
            <span className="text-white font-mono">
              {import.meta.env.VITE_SUPABASE_ANON_KEY ? 'Configured in Environment' : 'Fallback local store mirror'}
            </span>
          </div>
          <div className="flex justify-between py-1">
            <span>Connected Tables:</span>
            <span className="text-[#0066FF]">projects, services, settings, messages, admins</span>
          </div>
        </div>
      </div>
    </div>
  );
};
