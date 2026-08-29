import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Palette, 
  ExternalLink, 
  Eye, 
  Sparkles, 
  Search, 
  Sliders, 
  Monitor, 
  Smartphone, 
  Tablet, 
  X, 
  Check, 
  ArrowRight,
  Zap,
  Layers,
  ArrowUpRight
} from 'lucide-react';
import { getTemplates } from '../services/api';
import { DemoTemplate } from '../types';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { PageHeader } from '../components/PageHeader';

const TEMPLATE_CATEGORIES = [
  'All',
  'Fintech & Trading',
  'SaaS & Cloud Platforms',
  'Agency & Creative Studio',
  'E-Commerce & High-Conversion',
  'AI & Developer Tooling'
];

export const TemplatesPage: React.FC = () => {
  const { settings } = useSiteSettings();
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<DemoTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Live Preview Modal State
  const [previewTemplate, setPreviewTemplate] = useState<DemoTemplate | null>(null);
  const [deviceMode, setDeviceMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  const accent = settings.accent_color || '#0066FF';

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
    document.title = `Demo Templates & Starter Architectures | ${settings.name}`;
    loadData();

    const handleDataChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (!customEvent.detail || customEvent.detail.key === 'ashish_portfolio_templates_v1') {
        loadData();
      }
    };
    window.addEventListener('supabase_data_changed', handleDataChange);
    return () => window.removeEventListener('supabase_data_changed', handleDataChange);
  }, [settings.name]);

  const filteredTemplates = templates.filter(t => {
    const matchesCat = selectedCategory === 'All' || t.category === selectedCategory;
    const matchesSearch = !searchQuery.trim() || 
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.layout_style.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  const handleOpenCustomize = (tplId: string) => {
    navigate(`/account?template=${tplId}`);
  };

  return (
    <div className="pt-28 pb-24 min-h-screen">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 space-y-12">
        {/* Page Header */}
        <PageHeader
          eyebrow="Turnkey Software Blueprints"
          title="Demo Templates"
          subtitle="Battle-tested production foundations engineered for instant deployment, extreme speed, and bespoke customization."
        />

        {/* Filters and Search */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-[#111111] p-4 border border-white/10">
          {/* Category tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
            {TEMPLATE_CATEGORIES.map(cat => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 text-xs font-mono uppercase tracking-wider whitespace-nowrap transition-all border ${
                  selectedCategory === cat
                    ? 'bg-white text-black border-white font-bold'
                    : 'bg-black text-zinc-400 border-white/10 hover:text-white hover:border-white/30'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search design systems & stacks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-black border border-white/10 text-white text-xs font-mono focus:outline-hidden focus:border-white/40"
            />
          </div>
        </div>

        {/* Templates Grid */}
        {loading ? (
          <div className="py-24 text-center text-xs font-mono text-zinc-500 animate-pulse">
            Loading template showcase...
          </div>
        ) : filteredTemplates.length === 0 ? (
          <div className="p-16 text-center border border-dashed border-white/10 bg-[#0E0E0E]">
            <Palette className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
            <h3 className="text-sm font-bold uppercase text-white font-display">No Templates Matched</h3>
            <p className="text-xs font-mono text-zinc-500 mt-1">
              Try adjusting your category filter or search keywords.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredTemplates.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.06 }}
                className="bg-[#111111] border border-white/10 overflow-hidden flex flex-col group hover:border-white/30 transition-all duration-300"
              >
                {/* Thumbnail */}
                <div className="relative aspect-video bg-black overflow-hidden">
                  <img
                    src={item.preview_image_url}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />

                  {/* Overlays */}
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="px-2.5 py-0.5 text-[9px] font-mono uppercase bg-black/90 text-white border border-white/20">
                      {item.category}
                    </span>
                    {item.featured && (
                      <span
                        className="px-2 py-0.5 text-[9px] font-mono font-bold uppercase text-white shadow-md flex items-center gap-1"
                        style={{ backgroundColor: accent }}
                      >
                        <Sparkles className="w-2.5 h-2.5" /> Featured
                      </span>
                    )}
                  </div>

                  {item.price && (
                    <div className="absolute top-3 right-3 px-2.5 py-0.5 text-[10px] font-mono font-bold bg-white text-black">
                      {item.price}
                    </div>
                  )}

                  {/* Quick Action Overlay on hover */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 p-4">
                    <button
                      type="button"
                      onClick={() => setPreviewTemplate(item)}
                      className="px-3.5 py-2 bg-white text-black text-xs font-mono uppercase tracking-wider font-bold flex items-center gap-1.5 hover:bg-zinc-200 transition-colors shadow-lg cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> Live Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenCustomize(item.id)}
                      style={{ backgroundColor: accent }}
                      className="px-3.5 py-2 text-white text-xs font-mono uppercase tracking-wider font-bold flex items-center gap-1.5 hover:opacity-90 transition-opacity shadow-lg cursor-pointer"
                    >
                      <Sliders className="w-3.5 h-3.5" /> Customize
                    </button>
                  </div>
                </div>

                {/* Content Box */}
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400 mb-1.5">
                      <span>{item.layout_style}</span>
                      <div className="flex items-center gap-1">
                        {item.color_options.map(hex => (
                          <span
                            key={hex}
                            className="w-2.5 h-2.5 rounded-full border border-white/20"
                            style={{ backgroundColor: hex }}
                            title={hex}
                          />
                        ))}
                      </div>
                    </div>

                    <h3 className="font-display font-black uppercase text-white text-lg tracking-tight group-hover:text-blue-400 transition-colors">
                      {item.name}
                    </h3>

                    <p className="text-xs text-zinc-400 font-mono mt-2 line-clamp-3 leading-relaxed font-light">
                      {item.description}
                    </p>

                    {/* Tech stack tags */}
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {item.tags.map(t => (
                        <span key={t} className="text-[9px] font-mono px-2 py-0.5 bg-zinc-900 border border-white/10 text-zinc-300">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Card Bottom CTA */}
                  <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setPreviewTemplate(item)}
                      className="text-xs font-mono text-zinc-300 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> Preview Frame
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenCustomize(item.id)}
                      className="text-xs font-mono font-bold text-blue-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <span>Configure in Studio</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* LIVE PREVIEW IFRAME / MODAL */}
        <AnimatePresence>
          {previewTemplate && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col items-center justify-center p-2 sm:p-6"
              onClick={() => setPreviewTemplate(null)}
            >
              {/* Modal Container */}
              <div
                className="w-full max-w-6xl h-[92vh] bg-[#0E0E0E] border border-white/20 flex flex-col overflow-hidden shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Header Bar */}
                <div className="p-3 sm:p-4 border-b border-white/10 bg-[#111111] flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 bg-white text-black font-bold">
                      {previewTemplate.category}
                    </span>
                    <h3 className="text-sm font-display font-black uppercase text-white tracking-tight hidden sm:block">
                      {previewTemplate.name}
                    </h3>
                  </div>

                  {/* Device Toggles */}
                  <div className="flex items-center gap-1 bg-black p-1 border border-white/10">
                    <button
                      type="button"
                      onClick={() => setDeviceMode('desktop')}
                      className={`p-1.5 transition-colors ${deviceMode === 'desktop' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'}`}
                      title="Desktop Mode (100%)"
                    >
                      <Monitor className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeviceMode('tablet')}
                      className={`p-1.5 transition-colors ${deviceMode === 'tablet' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'}`}
                      title="Tablet Mode (768px)"
                    >
                      <Tablet className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeviceMode('mobile')}
                      className={`p-1.5 transition-colors ${deviceMode === 'mobile' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'}`}
                      title="Mobile Mode (375px)"
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <a
                      href={previewTemplate.demo_url}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-1.5 bg-zinc-900 border border-white/10 hover:border-white/30 text-white text-[11px] font-mono uppercase tracking-wider flex items-center gap-1.5"
                    >
                      <span>New Tab</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>

                    <button
                      type="button"
                      onClick={() => {
                        const id = previewTemplate.id;
                        setPreviewTemplate(null);
                        handleOpenCustomize(id);
                      }}
                      style={{ backgroundColor: accent }}
                      className="px-3.5 py-1.5 text-white text-[11px] font-mono uppercase tracking-wider font-bold flex items-center gap-1.5 hover:opacity-90 cursor-pointer shadow-lg"
                    >
                      <Sliders className="w-3 h-3" /> Customize
                    </button>

                    <button
                      type="button"
                      onClick={() => setPreviewTemplate(null)}
                      className="p-1.5 text-zinc-400 hover:text-white border border-white/10 hover:border-white/30"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* iFrame / Live Sandbox Area */}
                <div className="flex-1 bg-zinc-950 p-4 overflow-auto flex items-center justify-center">
                  <div
                    className="h-full bg-black border border-white/15 transition-all duration-300 shadow-2xl overflow-hidden relative"
                    style={{
                      width: deviceMode === 'desktop' ? '100%' : deviceMode === 'tablet' ? '768px' : '390px',
                      maxWidth: '100%'
                    }}
                  >
                    <iframe
                      src={previewTemplate.demo_url}
                      title={previewTemplate.name}
                      className="w-full h-full border-0 bg-black"
                      sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
