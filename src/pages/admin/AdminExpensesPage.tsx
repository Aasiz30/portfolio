import React, { useState, useEffect } from 'react';
import { 
  TrendingDown, 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  DollarSign, 
  Repeat, 
  Calendar, 
  AlertCircle, 
  X, 
  ChevronDown,
  Layers,
  Globe,
  Wrench,
  Megaphone,
  Server
} from 'lucide-react';
import { Expense, ExpenseCategory, BillingCycle } from '../../types';
import { getExpenses, createExpense, updateExpense, deleteExpense } from '../../services/api';

export const AdminExpensesPage: React.FC = () => {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [formData, setFormData] = useState({
    description: '',
    category: 'hosting' as ExpenseCategory,
    amount: '',
    is_recurring: false,
    billing_cycle: 'one-time' as BillingCycle,
    date: new Date().toISOString().split('T')[0],
  });
  const [saving, setSaving] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const loadExpenses = async () => {
    setLoading(true);
    try {
      const data = await getExpenses();
      setExpenses(data);
    } catch (err) {
      console.error('Error loading expenses:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = 'Expense Tracking | Admin Console';
    loadExpenses();
  }, []);

  const openCreateModal = () => {
    setEditingExpense(null);
    setFormData({
      description: '',
      category: 'hosting',
      amount: '',
      is_recurring: false,
      billing_cycle: 'one-time',
      date: new Date().toISOString().split('T')[0],
    });
    setIsModalOpen(true);
  };

  const openEditModal = (expense: Expense) => {
    setEditingExpense(expense);
    setFormData({
      description: expense.description,
      category: expense.category,
      amount: String(expense.amount),
      is_recurring: expense.is_recurring,
      billing_cycle: expense.billing_cycle,
      date: expense.date ? expense.date.split('T')[0] : new Date().toISOString().split('T')[0],
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.description || !formData.amount) return;

    const amountNum = parseFloat(formData.amount) || 0;
    const finalRecurring = formData.billing_cycle !== 'one-time';

    setSaving(true);
    try {
      if (editingExpense) {
        await updateExpense(editingExpense.id, {
          description: formData.description,
          category: formData.category,
          amount: amountNum,
          is_recurring: finalRecurring,
          billing_cycle: formData.billing_cycle,
          date: new Date(formData.date).toISOString(),
        });
      } else {
        await createExpense({
          description: formData.description,
          category: formData.category,
          amount: amountNum,
          is_recurring: finalRecurring,
          billing_cycle: formData.billing_cycle,
          date: new Date(formData.date).toISOString(),
        });
      }
      setIsModalOpen(false);
      loadExpenses();
    } catch (err) {
      console.error('Error saving expense:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteExpense(id);
      setDeleteConfirmId(null);
      loadExpenses();
    } catch (err) {
      console.error('Error deleting expense:', err);
    }
  };

  const filteredExpenses = expenses.filter((e) => {
    const matchesSearch = e.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || e.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const getCategoryBadge = (category: ExpenseCategory) => {
    switch (category) {
      case 'hosting':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-blue-500/10 text-[#0066FF] border border-blue-500/30 text-[10px] uppercase font-mono font-bold">
            <Server className="w-3 h-3" /> Hosting & Cloud
          </span>
        );
      case 'tools':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-purple-500/10 text-purple-400 border border-purple-500/30 text-[10px] uppercase font-mono font-bold">
            <Wrench className="w-3 h-3" /> Software & Tools
          </span>
        );
      case 'marketing':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-pink-500/10 text-pink-400 border border-pink-500/30 text-[10px] uppercase font-mono font-bold">
            <Megaphone className="w-3 h-3" /> Marketing & Ads
          </span>
        );
      case 'domain':
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 text-[10px] uppercase font-mono font-bold">
            <Globe className="w-3 h-3" /> Domains & DNS
          </span>
        );
      case 'other':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-zinc-700/30 text-zinc-400 border border-zinc-700 text-[10px] uppercase font-mono font-bold">
            <Layers className="w-3 h-3" /> General & Hardware
          </span>
        );
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 bg-[#EC4899]" />
            <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#EC4899]">
              Cost Accounting
            </span>
          </div>
          <h1 className="text-3xl font-display font-black uppercase text-white tracking-tight">
            Expense & Asset Ledger
          </h1>
          <p className="text-xs text-zinc-400 font-mono mt-1">
            Track infrastructure servers, software licenses, domain registries, and operating overhead.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="px-4 py-3 bg-[#0066FF] text-white text-xs font-mono uppercase tracking-wider font-bold hover:bg-blue-600 transition-colors flex items-center gap-2 cursor-pointer shadow-lg shadow-blue-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>Log Expense</span>
        </button>
      </div>

      {/* Filter & Search */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#111111] p-4 border border-white/10">
        <div className="sm:col-span-2 relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by expense description or vendor..."
            className="w-full pl-9 pr-4 py-2.5 bg-black border border-white/10 text-xs text-white placeholder:text-zinc-600 focus:outline-hidden focus:border-[#0066FF] font-mono"
          />
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-3 pointer-events-none" />
        </div>

        <div className="relative">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full px-4 py-2.5 bg-black border border-white/10 text-xs text-white focus:outline-hidden focus:border-[#0066FF] font-mono appearance-none pr-8 cursor-pointer"
          >
            <option value="all">All Expense Categories</option>
            <option value="hosting">Hosting & Cloud</option>
            <option value="tools">Software & Tools</option>
            <option value="marketing">Marketing & Ads</option>
            <option value="domain">Domain Assets</option>
            <option value="other">General & Hardware</option>
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-zinc-500 absolute right-3 top-3.5 pointer-events-none" />
        </div>
      </div>

      {/* Expenses Table */}
      <div className="bg-[#111111] border border-white/10 overflow-x-auto">
        <table className="w-full text-left border-collapse font-mono text-xs">
          <thead>
            <tr className="border-b border-white/10 bg-black/50 text-[10px] uppercase text-zinc-400">
              <th className="p-4">Expense Description</th>
              <th className="p-4">Category</th>
              <th className="p-4">Cost</th>
              <th className="p-4">Billing Cycle</th>
              <th className="p-4">Effective Date</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {loading ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-zinc-500">
                  Loading expense ledger...
                </td>
              </tr>
            ) : filteredExpenses.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-zinc-500">
                  No expense records found.
                </td>
              </tr>
            ) : (
              filteredExpenses.map((exp) => (
                <tr key={exp.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="p-4">
                    <div className="font-bold text-white text-sm">{exp.description}</div>
                  </td>
                  <td className="p-4">
                    {getCategoryBadge(exp.category)}
                  </td>
                  <td className="p-4">
                    <div className="text-rose-400 font-bold text-sm">
                      {formatCurrency(exp.amount)}
                    </div>
                  </td>
                  <td className="p-4">
                    {exp.is_recurring ? (
                      <span className="inline-flex items-center gap-1 text-sky-400 font-bold capitalize">
                        <Repeat className="w-3 h-3" />
                        {exp.billing_cycle}
                      </span>
                    ) : (
                      <span className="text-zinc-500 capitalize">One-Time</span>
                    )}
                  </td>
                  <td className="p-4 text-zinc-400 text-[11px]">
                    {new Date(exp.date).toLocaleDateString()}
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(exp)}
                        className="p-1.5 bg-zinc-900 hover:bg-blue-600 text-zinc-300 hover:text-white border border-white/10 transition-colors cursor-pointer"
                        title="Edit Expense"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(exp.id)}
                        className="p-1.5 bg-zinc-900 hover:bg-red-600 text-zinc-300 hover:text-white border border-white/10 transition-colors cursor-pointer"
                        title="Delete Expense"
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
                {editingExpense ? 'Edit Expense Record' : 'Log New Operational Cost'}
              </h2>
              <p className="text-xs text-zinc-400 font-mono mt-1">
                Enter expense details, recurring billing frequency, and category.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
              <div>
                <label className="block text-[10px] uppercase tracking-widest text-zinc-300 mb-1.5">
                  Expense Description *
                </label>
                <input
                  type="text"
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Vercel Pro & Supabase Database Compute Tier"
                  className="w-full px-3 py-2.5 bg-black border border-white/10 text-white placeholder:text-zinc-600 focus:outline-hidden focus:border-[#0066FF]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-zinc-300 mb-1.5">
                    Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as ExpenseCategory })}
                    className="w-full px-3 py-2.5 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                  >
                    <option value="hosting">Hosting & Cloud</option>
                    <option value="tools">Software & Tools</option>
                    <option value="marketing">Marketing & Ads</option>
                    <option value="domain">Domain Assets</option>
                    <option value="other">General & Hardware</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-zinc-300 mb-1.5">
                    Amount ($ USD) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    placeholder="65.00"
                    className="w-full px-3 py-2.5 bg-black border border-white/10 text-white placeholder:text-zinc-600 focus:outline-hidden focus:border-[#0066FF]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-zinc-300 mb-1.5">
                    Billing Cycle
                  </label>
                  <select
                    value={formData.billing_cycle}
                    onChange={(e) => {
                      const cycle = e.target.value as BillingCycle;
                      setFormData({
                        ...formData,
                        billing_cycle: cycle,
                        is_recurring: cycle !== 'one-time',
                      });
                    }}
                    className="w-full px-3 py-2.5 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                  >
                    <option value="one-time">One-Time Outlay</option>
                    <option value="monthly">Monthly Recurring</option>
                    <option value="yearly">Yearly Recurring</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-zinc-300 mb-1.5">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3 py-2.5 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                  />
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
                  {saving ? 'Saving...' : editingExpense ? 'Update Expense' : 'Log Expense'}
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
              Are you sure you want to delete this expense record? This action will adjust dashboard profit calculations.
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
                Delete Expense
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
