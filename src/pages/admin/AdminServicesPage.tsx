import React, { useState, useEffect } from 'react';
import { 
  Layers, 
  Plus, 
  Edit3, 
  Trash2, 
  Star, 
  Check, 
  X, 
  AlertCircle,
  Sparkles,
  DollarSign,
  Clock
} from 'lucide-react';
import { Service } from '../../types';
import { getServices, createService, updateService, deleteService } from '../../services/api';

export const AdminServicesPage: React.FC = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    icon: 'Layers',
    starting_price: 2500,
    deliverables_input: '',
    timeline_estimate: '2-4 Weeks',
    popular: false,
  });

  const loadServices = async () => {
    try {
      setLoading(true);
      const data = await getServices();
      setServices(data);
    } catch (err) {
      console.error('Failed to load services:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = 'Services Manager | Admin Panel';
    loadServices();

    const handleDataChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (!customEvent.detail || customEvent.detail.key === 'ashish_portfolio_services_v1') {
        loadServices();
      }
    };
    window.addEventListener('supabase_data_changed', handleDataChange);
    return () => window.removeEventListener('supabase_data_changed', handleDataChange);
  }, []);

  const openAddModal = () => {
    setEditingService(null);
    setFormData({
      title: '',
      description: '',
      icon: 'Layers',
      starting_price: 3000,
      deliverables_input: 'Custom Architecture, Responsive UI, Database Migration, Security Audit',
      timeline_estimate: '2-3 Weeks',
      popular: false,
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (service: Service) => {
    setEditingService(service);
    setFormData({
      title: service.title,
      description: service.description,
      icon: service.icon || 'Layers',
      starting_price: service.starting_price,
      deliverables_input: service.deliverables.join(', '),
      timeline_estimate: service.timeline_estimate,
      popular: service.popular || false,
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.title.trim() || !formData.description.trim()) {
      setFormError('Title and description are required.');
      return;
    }

    const deliverables = formData.deliverables_input
      .split(',')
      .map((d) => d.trim())
      .filter(Boolean);

    setIsSubmitting(true);
    try {
      if (editingService) {
        const updated = await updateService(editingService.id, {
          title: formData.title,
          description: formData.description,
          icon: formData.icon,
          starting_price: Number(formData.starting_price) || 0,
          deliverables: deliverables.length ? deliverables : ['Standard Deliverable'],
          timeline_estimate: formData.timeline_estimate,
          popular: formData.popular,
        });
        setServices((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      } else {
        const created = await createService({
          title: formData.title,
          description: formData.description,
          icon: formData.icon,
          starting_price: Number(formData.starting_price) || 0,
          deliverables: deliverables.length ? deliverables : ['Standard Deliverable'],
          timeline_estimate: formData.timeline_estimate,
          popular: formData.popular,
        });
        setServices((prev) => [...prev, created]);
      }
      setIsModalOpen(false);
    } catch (err: any) {
      setFormError(err.message || 'Failed to save service.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTogglePopular = async (service: Service) => {
    try {
      const updated = await updateService(service.id, { popular: !service.popular });
      setServices((prev) => prev.map((s) => (s.id === service.id ? updated : s)));
    } catch (err) {
      console.error('Failed to toggle popular flag:', err);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteService(id);
      setServices((prev) => prev.filter((s) => s.id !== id));
      setDeletingId(null);
    } catch (err) {
      console.error('Failed to delete service:', err);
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
              Offerings & Pricing
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-black uppercase text-white tracking-tight">
            Services Manager
          </h1>
          <p className="text-xs text-zinc-400 font-mono mt-1">
            Configure client tiers, starting rates, deliverables, and estimated turnaround.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="px-5 py-3 bg-[#0066FF] hover:bg-blue-600 text-white text-xs font-mono uppercase tracking-wider font-bold transition-colors flex items-center gap-2 cursor-pointer shadow-lg shadow-blue-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Service</span>
        </button>
      </div>

      {/* Services Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-48 bg-[#111111] border border-white/10 animate-pulse" />
          ))}
        </div>
      ) : services.length === 0 ? (
        <div className="p-12 bg-[#111111] border border-white/10 text-center text-xs font-mono text-zinc-400">
          No services defined. Click "Add New Service" to create one.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {services.map((srv) => (
            <div
              key={srv.id}
              className={`p-6 bg-[#111111] border transition-all space-y-4 ${
                srv.popular ? 'border-[#0066FF]' : 'border-white/10'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display font-bold text-lg uppercase text-white">
                      {srv.title}
                    </span>
                    {srv.popular && (
                      <span className="px-2 py-0.5 bg-[#0066FF] text-white text-[9px] font-mono uppercase font-bold">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-xs font-mono text-zinc-400 mt-1">
                    <span className="text-[#0066FF] font-bold">
                      Starting at ${srv.starting_price.toLocaleString()}
                    </span>
                    <span>•</span>
                    <span>{srv.timeline_estimate}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleTogglePopular(srv)}
                    className={`p-2 border transition-colors cursor-pointer ${
                      srv.popular
                        ? 'border-[#0066FF] bg-blue-500/20 text-[#0066FF]'
                        : 'border-white/10 text-zinc-600 hover:text-white'
                    }`}
                    title={srv.popular ? 'Popular highlight active' : 'Mark as popular'}
                  >
                    <Star className="w-3.5 h-3.5 fill-current" />
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditModal(srv)}
                    className="p-2 bg-black border border-white/10 text-zinc-400 hover:text-white hover:border-[#0066FF] transition-colors cursor-pointer"
                    title="Edit Service"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeletingId(srv.id)}
                    className="p-2 bg-black border border-white/10 text-zinc-400 hover:text-red-400 hover:border-red-500/50 transition-colors cursor-pointer"
                    title="Delete Service"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <p className="text-xs text-zinc-300 font-light leading-relaxed">
                {srv.description}
              </p>

              <div className="space-y-1.5 pt-2 border-t border-white/10">
                <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400">
                  Included Deliverables ({srv.deliverables.length}):
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {srv.deliverables.map((del, i) => (
                    <span
                      key={i}
                      className="px-2 py-1 bg-black border border-white/10 text-[10px] font-mono text-zinc-300"
                    >
                      ✓ {del}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xs">
          <div className="w-full max-w-md p-6 bg-[#111111] border border-red-500/40 space-y-4">
            <h3 className="text-lg font-display font-bold uppercase text-white">
              Confirm Service Deletion
            </h3>
            <p className="text-xs text-zinc-300 font-mono">
              Are you sure you want to delete this service? It will no longer appear on the public /services page.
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
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-black/85 backdrop-blur-xs">
          <div className="relative w-full max-w-xl bg-[#0F0F0F] border border-white/10 p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#0066FF]">
                  {editingService ? 'Update Service Tier' : 'New Service Tier'}
                </span>
                <h2 className="text-xl font-display font-bold uppercase text-white">
                  {editingService ? 'Edit Service' : 'Create Service'}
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

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs font-mono">
              <div>
                <label className="block text-[10px] uppercase text-zinc-400 mb-1">
                  Service Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Full-Stack Web App Development"
                  className="w-full px-3 py-2 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase text-zinc-400 mb-1">
                    Starting Price (USD) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.starting_price}
                    onChange={(e) => setFormData({ ...formData, starting_price: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-zinc-400 mb-1">
                    Timeline Estimate
                  </label>
                  <input
                    type="text"
                    value={formData.timeline_estimate}
                    onChange={(e) => setFormData({ ...formData, timeline_estimate: e.target.value })}
                    placeholder="e.g. 2-4 Weeks"
                    className="w-full px-3 py-2 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase text-zinc-400 mb-1">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Comprehensive summary of what client receives..."
                  className="w-full px-3 py-2 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF] resize-none"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase text-zinc-400 mb-1">
                  Deliverables (comma separated)
                </label>
                <textarea
                  rows={2}
                  value={formData.deliverables_input}
                  onChange={(e) => setFormData({ ...formData, deliverables_input: e.target.value })}
                  placeholder="Architecture Design, TypeScript Implementation, Supabase Integration, Testing"
                  className="w-full px-3 py-2 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF] resize-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="srv-popular"
                  checked={formData.popular}
                  onChange={(e) => setFormData({ ...formData, popular: e.target.checked })}
                  className="w-4 h-4 accent-[#0066FF]"
                />
                <label htmlFor="srv-popular" className="text-white cursor-pointer select-none">
                  Highlight as "Popular / Recommended"
                </label>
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
                  disabled={isSubmitting}
                  className="px-6 py-2.5 bg-[#0066FF] text-white hover:bg-blue-600 font-bold uppercase flex items-center gap-2"
                >
                  {isSubmitting ? 'Saving...' : <><Check className="w-4 h-4" /> Save Service</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
