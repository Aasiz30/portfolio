import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  Plus, 
  Search, 
  Filter, 
  Edit2, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  X, 
  AlertCircle, 
  Mail, 
  Building, 
  ExternalLink,
  ChevronDown
} from 'lucide-react';
import { Client, ClientStatus } from '../../types';
import { getClients, createClient, updateClient, deleteClient } from '../../services/api';

export const AdminClientsPage: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    status: 'lead' as ClientStatus,
    source: 'website',
    notes: '',
  });
  const [saving, setSaving] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const loadClients = async () => {
    setLoading(true);
    try {
      const data = await getClients();
      setClients(data);
    } catch (err) {
      console.error('Error loading clients:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = 'Clients & CRM | Admin Console';
    loadClients();
  }, []);

  const openCreateModal = () => {
    setEditingClient(null);
    setFormData({
      name: '',
      email: '',
      company: '',
      status: 'lead',
      source: 'website',
      notes: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (client: Client) => {
    setEditingClient(client);
    setFormData({
      name: client.name,
      email: client.email,
      company: client.company || '',
      status: client.status,
      source: client.source || 'website',
      notes: client.notes || '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) return;

    setSaving(true);
    try {
      if (editingClient) {
        await updateClient(editingClient.id, {
          ...formData,
          closed_at: formData.status === 'closed' ? editingClient.closed_at || new Date().toISOString() : null,
        });
      } else {
        await createClient({
          ...formData,
          closed_at: formData.status === 'closed' ? new Date().toISOString() : null,
        });
      }
      setIsModalOpen(false);
      loadClients();
    } catch (err) {
      console.error('Error saving client:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteClient(id);
      setDeleteConfirmId(null);
      loadClients();
    } catch (err) {
      console.error('Error deleting client:', err);
    }
  };

  const filteredClients = clients.filter((c) => {
    const matchesSearch = 
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.company && c.company.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: ClientStatus) => {
    switch (status) {
      case 'lead':
        return <span className="px-2 py-0.5 bg-sky-500/10 text-sky-400 border border-sky-500/30 text-[10px] uppercase font-mono font-bold">Inbound Lead</span>;
      case 'in_progress':
        return <span className="px-2 py-0.5 bg-blue-500/10 text-[#0066FF] border border-blue-500/30 text-[10px] uppercase font-mono font-bold">In Progress</span>;
      case 'closed':
        return <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] uppercase font-mono font-bold">Won / Closed</span>;
      case 'lost':
        return <span className="px-2 py-0.5 bg-zinc-700/30 text-zinc-400 border border-zinc-700 text-[10px] uppercase font-mono font-bold">Lost / Inactive</span>;
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 bg-[#0066FF]" />
            <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#0066FF]">
              CRM & Accounts
            </span>
          </div>
          <h1 className="text-3xl font-display font-black uppercase text-white tracking-tight">
            Client Directory
          </h1>
          <p className="text-xs text-zinc-400 font-mono mt-1">
            Manage enterprise leads, discovery workflows, and active client relationships.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="px-4 py-3 bg-[#0066FF] text-white text-xs font-mono uppercase tracking-wider font-bold hover:bg-blue-600 transition-colors flex items-center gap-2 cursor-pointer shadow-lg shadow-blue-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Client</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#111111] p-4 border border-white/10">
        <div className="sm:col-span-2 relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by client name, email, or company..."
            className="w-full pl-9 pr-4 py-2.5 bg-black border border-white/10 text-xs text-white placeholder:text-zinc-600 focus:outline-hidden focus:border-[#0066FF] font-mono"
          />
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-3 pointer-events-none" />
        </div>

        <div className="relative">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-4 py-2.5 bg-black border border-white/10 text-xs text-white focus:outline-hidden focus:border-[#0066FF] font-mono appearance-none pr-8 cursor-pointer"
          >
            <option value="all">All Pipeline Stages</option>
            <option value="lead">Inbound Leads</option>
            <option value="in_progress">In Progress</option>
            <option value="closed">Won & Closed</option>
            <option value="lost">Lost / Inactive</option>
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-zinc-500 absolute right-3 top-3.5 pointer-events-none" />
        </div>
      </div>

      {/* Clients Table */}
      <div className="bg-[#111111] border border-white/10 overflow-x-auto">
        <table className="w-full text-left border-collapse font-mono text-xs">
          <thead>
            <tr className="border-b border-white/10 bg-black/50 text-[10px] uppercase text-zinc-400">
              <th className="p-4">Client / Company</th>
              <th className="p-4">Contact</th>
              <th className="p-4">Pipeline Status</th>
              <th className="p-4">Source</th>
              <th className="p-4">Created Date</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-zinc-500">
                  Loading client directory...
                </td>
              </tr>
            ) : filteredClients.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-zinc-500">
                  No clients found matching the query.
                </td>
              </tr>
            ) : (
              filteredClients.map((client) => (
                <tr key={client.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="p-4">
                    <div className="font-bold text-white text-sm">{client.name}</div>
                    {client.company && (
                      <div className="text-zinc-400 text-[11px] flex items-center gap-1 mt-0.5">
                        <Building className="w-3 h-3 text-[#0066FF]" />
                        <span>{client.company}</span>
                      </div>
                    )}
                  </td>
                  <td className="p-4">
                    <a 
                      href={`mailto:${client.email}`}
                      className="text-zinc-300 hover:text-[#0066FF] flex items-center gap-1.5 transition-colors"
                    >
                      <Mail className="w-3.5 h-3.5 text-zinc-500" />
                      <span>{client.email}</span>
                    </a>
                  </td>
                  <td className="p-4">
                    {getStatusBadge(client.status)}
                  </td>
                  <td className="p-4 text-zinc-400 capitalize">
                    {client.source || 'Website'}
                  </td>
                  <td className="p-4 text-zinc-400 text-[11px]">
                    {new Date(client.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(client)}
                        className="p-1.5 bg-zinc-900 hover:bg-blue-600 text-zinc-300 hover:text-white border border-white/10 transition-colors cursor-pointer"
                        title="Edit Client"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(client.id)}
                        className="p-1.5 bg-zinc-900 hover:bg-red-600 text-zinc-300 hover:text-white border border-white/10 transition-colors cursor-pointer"
                        title="Delete Client"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#111111] border border-white/20 p-6 sm:p-8 w-full max-w-lg shadow-2xl relative">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute right-4 top-4 text-zinc-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-6 border-b border-white/10 pb-4">
              <h2 className="text-xl font-display font-black uppercase text-white">
                {editingClient ? 'Edit Client Record' : 'Add New Client'}
              </h2>
              <p className="text-xs text-zinc-400 font-mono mt-1">
                Fill in the client's information and pipeline state.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-zinc-300 mb-1.5">
                  Client Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Marcus Lindqvist"
                  className="w-full px-3 py-2.5 bg-black border border-white/10 text-white placeholder:text-zinc-600 focus:outline-hidden focus:border-[#0066FF]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest text-zinc-300 mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="marcus@apexwealth.com"
                  className="w-full px-3 py-2.5 bg-black border border-white/10 text-white placeholder:text-zinc-600 focus:outline-hidden focus:border-[#0066FF]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest text-zinc-300 mb-1.5">
                  Company / Organization
                </label>
                <input
                  type="text"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  placeholder="Apex Wealth Partners"
                  className="w-full px-3 py-2.5 bg-black border border-white/10 text-white placeholder:text-zinc-600 focus:outline-hidden focus:border-[#0066FF]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-zinc-300 mb-1.5">
                    Pipeline Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as ClientStatus })}
                    className="w-full px-3 py-2.5 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                  >
                    <option value="lead">Inbound Lead</option>
                    <option value="in_progress">In Progress</option>
                    <option value="closed">Won / Closed</option>
                    <option value="lost">Lost / Inactive</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-zinc-300 mb-1.5">
                    Lead Source
                  </label>
                  <select
                    value={formData.source}
                    onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                    className="w-full px-3 py-2.5 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                  >
                    <option value="website">Website Inbound</option>
                    <option value="referral">Client Referral</option>
                    <option value="social">X / LinkedIn</option>
                    <option value="direct">Direct Outreach</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest text-zinc-300 mb-1.5">
                  Private Account Notes
                </label>
                <textarea
                  rows={3}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Key project goals, tech requirements, or contract details..."
                  className="w-full px-3 py-2 bg-black border border-white/10 text-white placeholder:text-zinc-600 focus:outline-hidden focus:border-[#0066FF]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 bg-zinc-900 border border-white/10 text-zinc-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 bg-[#0066FF] hover:bg-blue-600 text-white font-bold uppercase tracking-wider"
                >
                  {saving ? 'Saving...' : editingClient ? 'Update Client' : 'Create Client'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#111111] border border-red-500/30 p-6 max-w-sm w-full space-y-4">
            <div className="flex items-center gap-2 text-red-400 font-bold font-mono text-sm uppercase">
              <AlertCircle className="w-4 h-4" />
              <span>Confirm Deletion</span>
            </div>
            <p className="text-xs text-zinc-300 font-mono">
              Are you sure you want to delete this client record? This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                className="px-3 py-2 bg-zinc-900 border border-white/10 text-xs font-mono text-zinc-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deleteConfirmId)}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-xs font-mono font-bold uppercase text-white"
              >
                Delete Client
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
