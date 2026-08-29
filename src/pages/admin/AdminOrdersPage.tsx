import React, { useState, useEffect } from 'react';
import { 
  Receipt, 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  DollarSign, 
  Building, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  X, 
  ChevronDown 
} from 'lucide-react';
import { Order, OrderStatus, Client } from '../../types';
import { getOrders, createOrder, updateOrder, deleteOrder, getClients } from '../../services/api';

export const AdminOrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    client_id: '',
    client_name: '',
    amount: '',
    status: 'pending' as OrderStatus,
  });
  const [saving, setSaving] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [ordData, clientData] = await Promise.all([getOrders(), getClients()]);
      setOrders(ordData);
      setClients(clientData);
    } catch (err) {
      console.error('Error loading orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = 'Orders & Revenue | Admin Console';
    loadData();
  }, []);

  const openCreateModal = () => {
    setEditingOrder(null);
    setFormData({
      title: '',
      client_id: clients[0]?.id || '',
      client_name: clients[0]?.name || '',
      amount: '',
      status: 'pending',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (order: Order) => {
    setEditingOrder(order);
    setFormData({
      title: order.title,
      client_id: order.client_id || '',
      client_name: order.client_name || '',
      amount: String(order.amount),
      status: order.status,
    });
    setIsModalOpen(true);
  };

  const handleClientSelect = (clientId: string) => {
    const selected = clients.find((c) => c.id === clientId);
    setFormData({
      ...formData,
      client_id: clientId,
      client_name: selected ? `${selected.name}${selected.company ? ` (${selected.company})` : ''}` : '',
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.amount) return;

    const amountNum = parseFloat(formData.amount) || 0;
    setSaving(true);
    try {
      if (editingOrder) {
        await updateOrder(editingOrder.id, {
          title: formData.title,
          client_id: formData.client_id,
          client_name: formData.client_name,
          amount: amountNum,
          status: formData.status,
          completed_at: formData.status === 'completed' ? (editingOrder.completed_at || new Date().toISOString()) : null,
        });
      } else {
        await createOrder({
          title: formData.title,
          client_id: formData.client_id,
          client_name: formData.client_name,
          amount: amountNum,
          status: formData.status,
          completed_at: formData.status === 'completed' ? new Date().toISOString() : null,
        });
      }
      setIsModalOpen(false);
      loadData();
    } catch (err) {
      console.error('Error saving order:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteOrder(id);
      setDeleteConfirmId(null);
      loadData();
    } catch (err) {
      console.error('Error deleting order:', err);
    }
  };

  const filteredOrders = orders.filter((o) => {
    const matchesSearch = 
      o.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (o.client_name && o.client_name.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesStatus = statusFilter === 'all' || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'completed':
        return <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] uppercase font-mono font-bold">Completed / Paid</span>;
      case 'in_progress':
        return <span className="px-2 py-0.5 bg-blue-500/10 text-[#0066FF] border border-blue-500/30 text-[10px] uppercase font-mono font-bold">In Production</span>;
      case 'pending':
        return <span className="px-2 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/30 text-[10px] uppercase font-mono font-bold">Pending Review</span>;
      case 'cancelled':
        return <span className="px-2 py-0.5 bg-zinc-700/30 text-zinc-400 border border-zinc-700 text-[10px] uppercase font-mono font-bold">Cancelled</span>;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 bg-[#0066FF]" />
            <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#0066FF]">
              Revenue & Contracts
            </span>
          </div>
          <h1 className="text-3xl font-display font-black uppercase text-white tracking-tight">
            Orders & Production
          </h1>
          <p className="text-xs text-zinc-400 font-mono mt-1">
            Track software milestones, project contracts, and payment settlements.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="px-4 py-3 bg-[#0066FF] text-white text-xs font-mono uppercase tracking-wider font-bold hover:bg-blue-600 transition-colors flex items-center gap-2 cursor-pointer shadow-lg shadow-blue-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>New Order / Contract</span>
        </button>
      </div>

      {/* Filter & Search */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#111111] p-4 border border-white/10">
        <div className="sm:col-span-2 relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by order title or client name..."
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
            <option value="all">All Order Statuses</option>
            <option value="completed">Completed / Paid</option>
            <option value="in_progress">In Production</option>
            <option value="pending">Pending</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-zinc-500 absolute right-3 top-3.5 pointer-events-none" />
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-[#111111] border border-white/10 overflow-x-auto">
        <table className="w-full text-left border-collapse font-mono text-xs">
          <thead>
            <tr className="border-b border-white/10 bg-black/50 text-[10px] uppercase text-zinc-400">
              <th className="p-4">Order / Deliverable</th>
              <th className="p-4">Client</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Status</th>
              <th className="p-4">Creation Date</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-zinc-500">
                  Loading orders...
                </td>
              </tr>
            ) : filteredOrders.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-zinc-500">
                  No orders found.
                </td>
              </tr>
            ) : (
              filteredOrders.map((ord) => (
                <tr key={ord.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="p-4">
                    <div className="font-bold text-white text-sm">{ord.title}</div>
                    <div className="text-[10px] text-zinc-500 mt-0.5">ID: {ord.id}</div>
                  </td>
                  <td className="p-4">
                    <div className="text-zinc-300 font-medium">{ord.client_name || 'Direct Order'}</div>
                  </td>
                  <td className="p-4">
                    <div className="text-emerald-400 font-bold text-sm">
                      {formatCurrency(ord.amount)}
                    </div>
                  </td>
                  <td className="p-4">
                    {getStatusBadge(ord.status)}
                  </td>
                  <td className="p-4 text-zinc-400 text-[11px]">
                    {new Date(ord.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(ord)}
                        className="p-1.5 bg-zinc-900 hover:bg-blue-600 text-zinc-300 hover:text-white border border-white/10 transition-colors cursor-pointer"
                        title="Edit Order"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(ord.id)}
                        className="p-1.5 bg-zinc-900 hover:bg-red-600 text-zinc-300 hover:text-white border border-white/10 transition-colors cursor-pointer"
                        title="Delete Order"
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
                {editingOrder ? 'Edit Order Details' : 'Create New Contract Order'}
              </h2>
              <p className="text-xs text-zinc-400 font-mono mt-1">
                Configure contract title, client affiliation, and valuation amount.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-zinc-300 mb-1.5">
                  Order / Project Deliverable Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Apex Wealth Analytics Platform Build"
                  className="w-full px-3 py-2.5 bg-black border border-white/10 text-white placeholder:text-zinc-600 focus:outline-hidden focus:border-[#0066FF]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-widest text-zinc-300 mb-1.5">
                  Associated Client
                </label>
                <select
                  value={formData.client_id}
                  onChange={(e) => handleClientSelect(e.target.value)}
                  className="w-full px-3 py-2.5 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                >
                  <option value="">-- Direct / Unaffiliated --</option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} {c.company ? `(${c.company})` : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-zinc-300 mb-1.5">
                    Contract Amount ($ USD) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    placeholder="8500"
                    className="w-full px-3 py-2.5 bg-black border border-white/10 text-white placeholder:text-zinc-600 focus:outline-hidden focus:border-[#0066FF]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-zinc-300 mb-1.5">
                    Order Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as OrderStatus })}
                    className="w-full px-3 py-2.5 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                  >
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Production</option>
                    <option value="completed">Completed / Paid</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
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
                  {saving ? 'Saving...' : editingOrder ? 'Update Order' : 'Create Order'}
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
              Are you sure you want to delete this order? This action will adjust dashboard revenue calculations.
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
                Delete Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
