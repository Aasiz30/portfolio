import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Plus, 
  Trash2, 
  ShieldCheck, 
  Mail, 
  Clock, 
  X, 
  Check, 
  AlertCircle,
  Shield
} from 'lucide-react';
import { AdminUser } from '../../types';
import { getAdminUsers, addAdminUser, deleteAdminUser } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export const AdminTeamPage: React.FC = () => {
  const { session } = useAuth();
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'admin' as 'super_admin' | 'admin' | 'editor',
  });

  const loadAdmins = async () => {
    try {
      setLoading(true);
      const data = await getAdminUsers();
      setAdmins(data);
    } catch (err) {
      console.error('Failed to load admins:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = 'Team & Admins | Admin Panel';
    loadAdmins();

    const handleDataChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (!customEvent.detail || customEvent.detail.key === 'ashish_portfolio_admins_v1') {
        loadAdmins();
      }
    };
    window.addEventListener('supabase_data_changed', handleDataChange);
    return () => window.removeEventListener('supabase_data_changed', handleDataChange);
  }, []);

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.name.trim() || !formData.email.trim()) {
      setFormError('Please provide both name and email.');
      return;
    }

    try {
      const created = await addAdminUser({
        name: formData.name,
        email: formData.email,
        role: formData.role,
      });
      setAdmins((prev) => [...prev, created]);
      setIsModalOpen(false);
      setFormData({ name: '', email: '', role: 'admin' });
    } catch (err: any) {
      setFormError(err.message || 'Failed to add administrator.');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteAdminUser(id);
      setAdmins((prev) => prev.filter((a) => a.id !== id));
      setDeletingId(null);
    } catch (err) {
      console.error('Failed to delete admin:', err);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="h-[1px] w-8 bg-[#0066FF]" />
            <span className="text-[10px] uppercase tracking-[0.4em] text-zinc-400 font-mono">
              Access Governance
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-black uppercase text-white tracking-tight">
            Team & Administrators
          </h1>
          <p className="text-xs text-zinc-400 font-mono mt-1">
            Manage authenticated users with authorization to update portfolio resources.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormData({ name: '', email: '', role: 'admin' });
            setFormError(null);
            setIsModalOpen(true);
          }}
          className="px-5 py-3 bg-[#0066FF] hover:bg-blue-600 text-white text-xs font-mono uppercase tracking-wider font-bold transition-colors flex items-center gap-2 cursor-pointer shadow-lg shadow-blue-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>Invite Admin</span>
        </button>
      </div>

      {/* Admin List */}
      <div className="bg-[#111111] border border-white/10 overflow-hidden">
        <div className="p-4 border-b border-white/10 flex items-center justify-between bg-black/40 text-xs font-mono">
          <span className="uppercase text-zinc-400">Authorized Accounts ({admins.length})</span>
          <span className="text-[10px] text-[#0066FF] uppercase">RBAC Active</span>
        </div>

        <div className="divide-y divide-white/5">
          {admins.map((adm) => {
            const isCurrentUser = session?.user.email?.toLowerCase() === adm.email.toLowerCase();
            return (
              <div
                key={adm.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-black border border-white/10 flex items-center justify-center text-white font-bold font-display uppercase shrink-0">
                    {adm.name.slice(0, 2)}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-white uppercase">{adm.name}</span>
                      {isCurrentUser && (
                        <span className="px-1.5 py-0.5 bg-[#0066FF] text-white text-[8px] font-mono uppercase font-bold">
                          You
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-zinc-400 font-mono flex items-center gap-2 mt-0.5">
                      <Mail className="w-3 h-3 text-zinc-500" />
                      <span>{adm.email}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs font-mono">
                  <span className={`px-2.5 py-1 text-[10px] uppercase font-bold border ${
                    adm.role === 'super_admin'
                      ? 'border-[#0066FF] text-[#0066FF] bg-blue-500/10'
                      : 'border-white/10 text-zinc-300 bg-black'
                  }`}>
                    {adm.role === 'super_admin' ? 'Super Admin' : adm.role === 'admin' ? 'Administrator' : 'Editor'}
                  </span>

                  {!isCurrentUser && (
                    <button
                      type="button"
                      onClick={() => setDeletingId(adm.id)}
                      className="p-2 text-zinc-400 hover:text-red-400 hover:bg-red-500/10 border border-white/10 transition-colors cursor-pointer"
                      title="Revoke Admin Access"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Delete Confirmation */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xs">
          <div className="w-full max-w-md p-6 bg-[#111111] border border-red-500/40 space-y-4">
            <h3 className="text-lg font-display font-bold uppercase text-white">
              Revoke Authorization
            </h3>
            <p className="text-xs text-zinc-300 font-mono">
              Are you sure you want to remove this user from the administrator directory?
            </p>
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => setDeletingId(null)}
                className="px-4 py-2 bg-black border border-white/10 text-xs font-mono uppercase text-zinc-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deletingId)}
                className="px-4 py-2 bg-red-600 text-white text-xs font-mono uppercase font-bold hover:bg-red-700"
              >
                Revoke Access
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Admin Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xs">
          <div className="relative w-full max-w-md bg-[#0F0F0F] border border-white/10 p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#0066FF]">
                  Privileged Member
                </span>
                <h2 className="text-xl font-display font-bold uppercase text-white">
                  Add Administrator
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-zinc-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleAddAdmin} className="space-y-4 text-xs font-mono">
              <div>
                <label className="block text-[10px] uppercase text-zinc-400 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Elena Rostova"
                  className="w-full px-3 py-2 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase text-zinc-400 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="elena@example.com"
                  className="w-full px-3 py-2 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase text-zinc-400 mb-1">
                  Role & Permissions
                </label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
                  className="w-full px-3 py-2 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                >
                  <option value="admin">Administrator (Full Access)</option>
                  <option value="super_admin">Super Admin (Master)</option>
                  <option value="editor">Editor (Projects & Services)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 bg-black border border-white/10 text-zinc-300 hover:text-white uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#0066FF] text-white hover:bg-blue-600 font-bold uppercase flex items-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  <span>Grant Access</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
