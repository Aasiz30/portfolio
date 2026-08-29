import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Search, 
  Filter, 
  CheckCircle2, 
  Clock, 
  Check, 
  AlertCircle, 
  Mail, 
  User, 
  Palette, 
  Layers, 
  ExternalLink, 
  Trash2,
  X
} from 'lucide-react';
import { 
  getTemplateCustomizations, 
  updateCustomizationStatus, 
  deleteTemplateCustomization,
  getTemplates 
} from '../../services/api';
import { TemplateCustomization, DemoTemplate, CustomizationStatus } from '../../types';
import { useSiteSettings } from '../../context/SiteSettingsContext';

const STATUS_OPTIONS: { id: CustomizationStatus | 'all'; label: string }[] = [
  { id: 'all', label: 'All Requests' },
  { id: 'submitted', label: 'Pending Review' },
  { id: 'in_review', label: 'In Consultation' },
  { id: 'completed', label: 'Completed' },
  { id: 'draft', label: 'Client Drafts' }
];

export const AdminTemplateRequestsPage: React.FC = () => {
  const { settings } = useSiteSettings();
  const [customizations, setCustomizations] = useState<TemplateCustomization[]>([]);
  const [templates, setTemplates] = useState<DemoTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState<CustomizationStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDetail, setSelectedDetail] = useState<TemplateCustomization | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [customData, templatesData] = await Promise.all([
        getTemplateCustomizations(),
        getTemplates()
      ]);
      setCustomizations(customData);
      setTemplates(templatesData);
    } catch (err) {
      console.error('Failed to load customization requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = 'Template Requests | Admin Panel';
    loadData();

    const handleDataChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (!customEvent.detail || customEvent.detail.key === 'ashish_portfolio_customizations_v1') {
        loadData();
      }
    };
    window.addEventListener('supabase_data_changed', handleDataChange);
    return () => window.removeEventListener('supabase_data_changed', handleDataChange);
  }, []);

  const handleStatusChange = async (id: string, newStatus: CustomizationStatus) => {
    try {
      await updateCustomizationStatus(id, newStatus);
      loadData();
      if (selectedDetail && selectedDetail.id === id) {
        setSelectedDetail({ ...selectedDetail, status: newStatus });
      }
    } catch (err) {
      console.error('Status update error:', err);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Delete this template customization request?')) {
      try {
        await deleteTemplateCustomization(id);
        if (selectedDetail?.id === id) setSelectedDetail(null);
        loadData();
      } catch (err) {
        console.error('Delete error:', err);
      }
    }
  };

  const filtered = customizations.filter(c => {
    const matchesStatus = selectedStatus === 'all' || c.status === selectedStatus;
    const matchesSearch = !searchQuery.trim() || 
      (c.user_name && c.user_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (c.user_email && c.user_email.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (c.custom_text && c.custom_text.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (c.custom_notes && c.custom_notes.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  const accent = settings.accent_color || '#0066FF';

  return (
    <div className="space-y-8 max-w-7xl pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="h-[1px] w-8" style={{ backgroundColor: accent }} />
            <span className="text-[10px] uppercase tracking-[0.4em] text-zinc-400 font-mono">
              Inbound Client Inquiries & Configurations
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-black uppercase text-white tracking-tight">
            Template Customization Inquiries
          </h1>
          <p className="text-xs text-zinc-400 font-mono mt-1">
            Review client-customized template mockups, color choices, and notes submitted from the client account portal.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-[#111111] p-4 border border-white/10">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
          {STATUS_OPTIONS.map(opt => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSelectedStatus(opt.id)}
              className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider whitespace-nowrap transition-colors border ${
                selectedStatus === opt.id
                  ? 'bg-white text-black border-white font-bold'
                  : 'bg-black text-zinc-400 border-white/10 hover:text-white hover:border-white/20'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search inquiries by client..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-black border border-white/10 text-white text-xs font-mono focus:outline-hidden focus:border-white/40"
          />
        </div>
      </div>

      {/* Main Grid */}
      {loading ? (
        <div className="py-20 text-center text-xs font-mono text-zinc-500 animate-pulse">
          Loading client template requests...
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center border border-dashed border-white/10 bg-[#0E0E0E]">
          <Sparkles className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
          <h3 className="text-sm font-bold uppercase text-white font-display">No Customization Inquiries Found</h3>
          <p className="text-xs font-mono text-zinc-500 mt-1">
            When clients customize templates in the User Portal, their requests appear here for your review.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filtered.map(item => {
            const template = templates.find(t => t.id === item.template_id);
            return (
              <div
                key={item.id}
                className="bg-[#111111] border border-white/10 p-6 flex flex-col justify-between space-y-4 hover:border-white/25 transition-colors"
              >
                <div>
                  {/* Top Bar: Template name + status */}
                  <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
                    <div>
                      <span className="text-[10px] font-mono uppercase text-blue-400 block mb-0.5">
                        {template?.category || 'Template'} • {template?.name || item.template_id}
                      </span>
                      <h3 className="text-base font-display font-black uppercase text-white">
                        {item.custom_text || 'Custom Project Request'}
                      </h3>
                    </div>

                    <select
                      value={item.status}
                      onChange={(e) => handleStatusChange(item.id, e.target.value as CustomizationStatus)}
                      className={`text-[10px] font-mono uppercase px-2.5 py-1 font-bold border focus:outline-hidden ${
                        item.status === 'submitted'
                          ? 'bg-blue-500/20 text-blue-400 border-blue-500/40'
                          : item.status === 'in_review'
                          ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40'
                          : item.status === 'completed'
                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                          : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                      }`}
                    >
                      <option value="submitted">Pending Review</option>
                      <option value="in_review">In Consultation</option>
                      <option value="completed">Completed</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>

                  {/* Client Info */}
                  <div className="grid grid-cols-2 gap-3 py-3 text-xs font-mono text-zinc-400 border-b border-white/10">
                    <div className="flex items-center gap-1.5 truncate">
                      <User className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                      <span className="truncate text-white font-medium">{item.user_name || 'Client'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 truncate">
                      <Mail className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                      <a href={`mailto:${item.user_email}`} className="truncate text-blue-400 hover:underline">
                        {item.user_email}
                      </a>
                    </div>
                  </div>

                  {/* Customization Details Preview */}
                  <div className="py-3 space-y-2 text-xs font-mono">
                    {item.custom_tagline && (
                      <div>
                        <span className="text-[10px] text-zinc-500 uppercase block">Tagline / Subtext:</span>
                        <p className="text-zinc-300 italic">"{item.custom_tagline}"</p>
                      </div>
                    )}

                    <div className="flex items-center gap-4 pt-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] text-zinc-500 uppercase">Custom Accent:</span>
                        <span
                          className="w-4 h-4 rounded-full border border-white/20 inline-block"
                          style={{ backgroundColor: item.custom_color }}
                          title={item.custom_color}
                        />
                        <span className="text-[10px] text-zinc-300">{item.custom_color}</span>
                      </div>

                      {item.custom_image_url && (
                        <div className="flex items-center gap-1 text-[10px] text-blue-400">
                          <Palette className="w-3 h-3" /> Custom Logo/Image Attached
                        </div>
                      )}
                    </div>

                    {item.custom_notes && (
                      <div className="pt-2">
                        <span className="text-[10px] text-zinc-500 uppercase block">Client Notes & Specs:</span>
                        <p className="text-zinc-300 bg-black/60 p-2.5 border border-white/10 mt-1 leading-relaxed">
                          {item.custom_notes}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-mono">
                  <span className="text-[10px] text-zinc-500">
                    Received: {new Date(item.created_at).toLocaleString()}
                  </span>

                  <div className="flex items-center gap-2">
                    <a
                      href={`mailto:${item.user_email}?subject=Your Customization Request: ${template?.name || 'Project'}&body=Hi ${item.user_name || 'there'},\n\nI reviewed your template customization configuration for ${template?.name || 'the project'}. Let's schedule a kickoff!`}
                      className="px-3 py-1.5 bg-[#0066FF] text-white text-[10px] font-mono uppercase font-bold flex items-center gap-1 hover:bg-blue-600 transition-colors"
                    >
                      <Mail className="w-3 h-3" /> Reply by Email
                    </a>

                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 border border-white/10 transition-colors"
                      title="Delete Request"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
