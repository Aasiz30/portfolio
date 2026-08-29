import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Palette, 
  Plus, 
  Trash2, 
  Edit3, 
  ExternalLink, 
  Search, 
  Eye, 
  Star, 
  X, 
  Check, 
  AlertCircle, 
  Upload,
  Layers,
  Sparkles,
  LayoutTemplate
} from 'lucide-react';
import { 
  getTemplates, 
  createTemplate, 
  updateTemplate, 
  deleteTemplate,
  uploadFileToStorage
} from '../../services/api';
import { DemoTemplate } from '../../types';
import { useSiteSettings } from '../../context/SiteSettingsContext';

const TEMPLATE_CATEGORIES = [
  'All',
  'Fintech & Trading',
  'SaaS & Cloud Platforms',
  'Agency & Creative Studio',
  'E-Commerce & High-Conversion',
  'AI & Developer Tooling'
];

export const AdminTemplatesPage: React.FC = () => {
  const { settings } = useSiteSettings();
  const [templates, setTemplates] = useState<DemoTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<DemoTemplate | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Form fields
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Fintech & Trading');
  const [previewImageUrl, setPreviewImageUrl] = useState('');
  const [demoUrl, setDemoUrl] = useState('');
  const [layoutStyle, setLayoutStyle] = useState('Dark High-Contrast');
  const [colorOptionsInput, setColorOptionsInput] = useState('#0066FF, #10B981, #8B5CF6');
  const [tagsInput, setTagsInput] = useState('React, Tailwind, Supabase');
  const [price, setPrice] = useState('$799 Base');
  const [featured, setFeatured] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await getTemplates();
      setTemplates(data);
    } catch (err) {
      console.error('Failed to load templates:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = 'Demo Templates Showcase | Admin Panel';
    loadData();

    const handleDataChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (!customEvent.detail || customEvent.detail.key === 'ashish_portfolio_templates_v1') {
        loadData();
      }
    };
    window.addEventListener('supabase_data_changed', handleDataChange);
    return () => window.removeEventListener('supabase_data_changed', handleDataChange);
  }, []);

  const openCreateModal = () => {
    setEditingItem(null);
    setName('');
    setDescription('');
    setCategory('Fintech & Trading');
    setPreviewImageUrl('');
    setDemoUrl('https://example.com');
    setLayoutStyle('Dark High-Contrast');
    setColorOptionsInput('#0066FF, #10B981, #8B5CF6');
    setTagsInput('React, Tailwind, Supabase, Charts');
    setPrice('$799 Base');
    setFeatured(true);
    setIsModalOpen(true);
  };

  const openEditModal = (item: DemoTemplate) => {
    setEditingItem(item);
    setName(item.name);
    setDescription(item.description);
    setCategory(item.category);
    setPreviewImageUrl(item.preview_image_url);
    setDemoUrl(item.demo_url);
    setLayoutStyle(item.layout_style);
    setColorOptionsInput(item.color_options.join(', '));
    setTagsInput(item.tags.join(', '));
    setPrice(item.price || '$799 Base');
    setFeatured(item.featured);
    setIsModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const res = await uploadFileToStorage(file, 'templates');
      if (res.success && res.url) {
        setPreviewImageUrl(res.url);
      } else {
        setMessage({ type: 'error', text: res.error || 'Failed to upload template preview image' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.message || 'Error uploading file' });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !previewImageUrl || !demoUrl) {
      setMessage({ type: 'error', text: 'Name, Preview Image, and Demo URL are required.' });
      return;
    }

    setIsSubmitting(true);
    setMessage(null);

    const colors = colorOptionsInput
      .split(',')
      .map(s => s.trim())
      .filter(s => s.startsWith('#') || s.length > 2);

    const tags = tagsInput
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    try {
      if (editingItem) {
        await updateTemplate(editingItem.id, {
          name,
          description,
          category,
          preview_image_url: previewImageUrl,
          demo_url: demoUrl,
          layout_style: layoutStyle,
          color_options: colors.length > 0 ? colors : ['#0066FF', '#10B981'],
          tags: tags.length > 0 ? tags : ['React', 'Tailwind'],
          price,
          featured
        });
        setMessage({ type: 'success', text: 'Template updated successfully!' });
      } else {
        await createTemplate({
          name,
          description,
          category,
          preview_image_url: previewImageUrl,
          demo_url: demoUrl,
          layout_style: layoutStyle,
          color_options: colors.length > 0 ? colors : ['#0066FF', '#10B981'],
          tags: tags.length > 0 ? tags : ['React', 'Tailwind'],
          price,
          featured
        });
        setMessage({ type: 'success', text: 'New demo template added to showcase catalog!' });
      }
      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.message || 'Failed to save template.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, itemTitle: string) => {
    if (window.confirm(`Are you sure you want to delete template "${itemTitle}"?`)) {
      try {
        await deleteTemplate(id);
        setMessage({ type: 'success', text: `Deleted "${itemTitle}"` });
        loadData();
      } catch (err) {
        console.error('Delete error:', err);
      }
    }
  };

  const filteredTemplates = templates.filter(t => {
    const matchesCat = selectedCategory === 'All' || t.category === selectedCategory;
    const matchesSearch = !searchQuery.trim() || 
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.layout_style.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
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
              Ready-to-Deploy Blueprints
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-black uppercase text-white tracking-tight">
            Demo Templates Showcase
          </h1>
          <p className="text-xs text-zinc-400 font-mono mt-1">
            Manage interactive design architectures that clients can preview live and customize in the client portal.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/templates"
            target="_blank"
            className="px-4 py-2.5 bg-zinc-900 border border-white/10 hover:border-white/30 text-white text-xs font-mono uppercase tracking-wider flex items-center gap-2 transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>View Public Showcase</span>
          </Link>

          <button
            type="button"
            onClick={openCreateModal}
            style={{ backgroundColor: accent }}
            className="px-5 py-2.5 hover:opacity-90 text-white text-xs font-mono uppercase tracking-wider font-bold transition-all flex items-center gap-2 cursor-pointer shadow-lg"
          >
            <Plus className="w-4 h-4" />
            <span>Add Template</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {message && (
        <div
          className={`p-4 border text-xs font-mono flex items-center justify-between animate-fadeIn ${
            message.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
              : 'bg-red-500/10 border-red-500/30 text-red-400'
          }`}
        >
          <div className="flex items-center gap-2">
            {message.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            <span>{message.text}</span>
          </div>
          <button onClick={() => setMessage(null)} className="text-zinc-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Category Pills & Search */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-[#111111] p-4 border border-white/10">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
          {TEMPLATE_CATEGORIES.map(cat => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider whitespace-nowrap transition-colors border ${
                selectedCategory === cat
                  ? 'bg-white text-black border-white font-bold'
                  : 'bg-black text-zinc-400 border-white/10 hover:text-white hover:border-white/20'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-black border border-white/10 text-white text-xs font-mono focus:outline-hidden focus:border-white/40"
          />
        </div>
      </div>

      {/* Templates Grid */}
      {loading ? (
        <div className="py-20 text-center text-xs font-mono text-zinc-500 animate-pulse">
          Loading templates catalog...
        </div>
      ) : filteredTemplates.length === 0 ? (
        <div className="p-12 text-center border border-dashed border-white/10 bg-[#0E0E0E]">
          <LayoutTemplate className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
          <h3 className="text-sm font-bold uppercase text-white font-display">No Templates Found</h3>
          <p className="text-xs font-mono text-zinc-500 mt-1 mb-4">
            Add demo templates to showcase your turnkey starter platforms.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            style={{ backgroundColor: accent }}
            className="px-4 py-2 text-white text-xs font-mono uppercase tracking-wider font-bold inline-flex items-center gap-2"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create First Template</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemplates.map((item) => (
            <div
              key={item.id}
              className="bg-[#111111] border border-white/10 overflow-hidden flex flex-col group hover:border-white/30 transition-all duration-200"
            >
              {/* Thumbnail Container */}
              <div className="relative aspect-video bg-black overflow-hidden">
                <img
                  src={item.preview_image_url}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />

                <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                  <span className="px-2 py-0.5 text-[9px] font-mono uppercase bg-black/80 text-zinc-300 border border-white/20">
                    {item.category}
                  </span>
                  {item.featured && (
                    <span
                      className="px-2 py-0.5 text-[9px] font-mono font-bold uppercase text-white shadow-md flex items-center gap-1"
                      style={{ backgroundColor: accent }}
                    >
                      <Star className="w-2.5 h-2.5 fill-current" /> Featured
                    </span>
                  )}
                </div>

                {item.price && (
                  <div className="absolute top-2.5 right-2.5 px-2 py-0.5 text-[10px] font-mono font-bold bg-white text-black">
                    {item.price}
                  </div>
                )}
              </div>

              {/* Body */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-mono uppercase text-zinc-400">
                      Style: {item.layout_style}
                    </span>
                  </div>

                  <h3 className="font-display font-bold uppercase text-white text-base tracking-tight leading-snug">
                    {item.name}
                  </h3>

                  <p className="text-xs text-zinc-400 font-mono mt-1.5 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>

                  {/* Swatches */}
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-[9px] font-mono text-zinc-500 uppercase">Accents:</span>
                    <div className="flex items-center gap-1">
                      {item.color_options.map((hex) => (
                        <span
                          key={hex}
                          className="w-3.5 h-3.5 rounded-full border border-white/20"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-mono">
                  <a
                    href={item.demo_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] text-blue-400 hover:underline flex items-center gap-1"
                  >
                    <span>Test Demo</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="p-1.5 text-zinc-400 hover:text-white border border-white/10 hover:border-white/30 transition-colors"
                      title="Edit Template"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(item.id, item.name)}
                      className="p-1.5 text-zinc-400 hover:text-red-400 hover:bg-red-500/10 border border-white/10 transition-colors"
                      title="Delete Template"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#111111] border border-white/20 w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="text-lg font-display font-black uppercase text-white tracking-tight">
                {editingItem ? 'Edit Demo Template' : 'Add New Demo Template'}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-zinc-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-mono">
              <div>
                <label className="block text-[10px] uppercase text-zinc-400 mb-1.5">
                  Template Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Apex HyperScale SaaS"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase text-zinc-400 mb-1.5">
                  Summary & Core Capabilities *
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Describe key features, architectural patterns, and ideal client use cases..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF] resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase text-zinc-400 mb-1.5">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                  >
                    {TEMPLATE_CATEGORIES.filter(c => c !== 'All').map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase text-zinc-400 mb-1.5">
                    Layout & Aesthetic Style
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Dark Cyberpunk, Minimalist Mono"
                    value={layoutStyle}
                    onChange={(e) => setLayoutStyle(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                  />
                </div>
              </div>

              {/* Preview Image */}
              <div>
                <label className="block text-[10px] uppercase text-zinc-400 mb-1.5">
                  Preview Image URL / Upload *
                </label>
                <div className="space-y-2">
                  <input
                    type="url"
                    required
                    placeholder="https://images.unsplash.com/..."
                    value={previewImageUrl}
                    onChange={(e) => setPreviewImageUrl(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                  />

                  <label className="flex items-center justify-center gap-2 px-4 py-2 bg-zinc-900 border border-white/10 hover:border-white/30 text-zinc-300 text-xs font-mono uppercase tracking-wider cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isUploading ? 'Uploading Image...' : 'Upload Preview Image File'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      disabled={isUploading}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Demo URL & Pricing */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase text-zinc-400 mb-1.5">
                    Live Demo URL (for iFrame & new tab) *
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="https://..."
                    value={demoUrl}
                    onChange={(e) => setDemoUrl(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase text-zinc-400 mb-1.5">
                    Starting Price / Tier
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. $799 Base, $1,499 Turnkey"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                  />
                </div>
              </div>

              {/* Color Presets & Tags */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase text-zinc-400 mb-1.5">
                    Color Presets (comma-separated hex)
                  </label>
                  <input
                    type="text"
                    placeholder="#0066FF, #10B981, #8B5CF6"
                    value={colorOptionsInput}
                    onChange={(e) => setColorOptionsInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase text-zinc-400 mb-1.5">
                    Tech Stack Tags (comma-separated)
                  </label>
                  <input
                    type="text"
                    placeholder="React, Next.js, Tailwind, Supabase"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                  />
                </div>
              </div>

              {/* Featured checkbox */}
              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="tpl-featured"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="w-4 h-4 accent-[#0066FF]"
                />
                <label htmlFor="tpl-featured" className="text-xs text-zinc-300 cursor-pointer">
                  Feature prominently on public template showcase hero
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 bg-black border border-white/10 text-zinc-300 hover:text-white text-xs font-mono uppercase tracking-wider cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{ backgroundColor: accent }}
                  className="px-6 py-2.5 hover:opacity-90 text-white text-xs font-mono uppercase tracking-wider font-bold transition-all flex items-center gap-2 cursor-pointer shadow-lg disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : editingItem ? 'Update Template' : 'Add to Catalog'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
