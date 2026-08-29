import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Image as ImageIcon, 
  Search, 
  ExternalLink, 
  Eye, 
  Layers, 
  X, 
  ChevronLeft, 
  ChevronRight,
  Sparkles,
  ShieldCheck,
  ArrowUpRight
} from 'lucide-react';
import { getProofScreenshots } from '../services/api';
import { ProofScreenshot } from '../types';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { PageHeader } from '../components/PageHeader';

const PROOF_CATEGORIES = [
  'All',
  'Live Web Application',
  'Dashboard & Analytics',
  'Mobile Responsive UI',
  'E-Commerce & Checkout',
  'Backend Architecture',
  'Client Milestone'
];

export const ProofPage: React.FC = () => {
  const { settings } = useSiteSettings();
  const [screenshots, setScreenshots] = useState<ProofScreenshot[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeLightboxIndex, setActiveLightboxIndex] = useState<number | null>(null);

  const accent = settings.accent_color || '#0066FF';

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await getProofScreenshots();
      setScreenshots(data);
    } catch (err) {
      console.error('Failed to load proof screenshots:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = `Proof & Visual Verification | ${settings.name}`;
    loadData();

    const handleDataChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (!customEvent.detail || customEvent.detail.key === 'ashish_portfolio_proof_v1') {
        loadData();
      }
    };
    window.addEventListener('supabase_data_changed', handleDataChange);
    return () => window.removeEventListener('supabase_data_changed', handleDataChange);
  }, [settings.name]);

  const filteredScreenshots = screenshots.filter(s => {
    const matchesCat = selectedCategory === 'All' || s.category === selectedCategory;
    const matchesSearch = !searchQuery.trim() || 
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.caption && s.caption.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (s.project_title && s.project_title.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  const activeItem = activeLightboxIndex !== null ? filteredScreenshots[activeLightboxIndex] : null;

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeLightboxIndex !== null) {
      setActiveLightboxIndex((activeLightboxIndex + 1) % filteredScreenshots.length);
    }
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeLightboxIndex !== null) {
      setActiveLightboxIndex(
        (activeLightboxIndex - 1 + filteredScreenshots.length) % filteredScreenshots.length
      );
    }
  };

  return (
    <div className="pt-28 pb-24 min-h-screen">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 space-y-12">
        {/* Page Header */}
        <PageHeader
          eyebrow="Visual Deliverables & Screenshots"
          title="Proof of Work"
          subtitle="Unedited captures and production snapshots validating architectural integrity, responsiveness, and aesthetic execution."
        />

        {/* Filter and Search Bar */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-[#111111] p-4 border border-white/10">
          {/* Categories */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
            {PROOF_CATEGORIES.map(cat => (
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
              placeholder="Search captures..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-black border border-white/10 text-white text-xs font-mono focus:outline-hidden focus:border-white/40"
            />
          </div>
        </div>

        {/* Gallery Grid */}
        {loading ? (
          <div className="py-24 text-center text-xs font-mono text-zinc-500 animate-pulse">
            Loading visual verification assets...
          </div>
        ) : filteredScreenshots.length === 0 ? (
          <div className="p-16 text-center border border-dashed border-white/10 bg-[#0E0E0E]">
            <ImageIcon className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
            <h3 className="text-sm font-bold uppercase text-white font-display">No Screenshots Matched</h3>
            <p className="text-xs font-mono text-zinc-500 mt-1">
              Try adjusting your category filter or search keywords.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredScreenshots.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="bg-[#111111] border border-white/10 overflow-hidden flex flex-col group hover:border-white/30 transition-all duration-300 cursor-pointer"
                onClick={() => setActiveLightboxIndex(index)}
              >
                {/* Image Frame */}
                <div className="relative aspect-video bg-black overflow-hidden">
                  <img
                    src={item.image_url}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-4">
                    <span className="text-[11px] font-mono text-white flex items-center gap-1.5 font-bold">
                      <Eye className="w-3.5 h-3.5" style={{ color: accent }} /> Click for Fullscreen
                    </span>
                    <span className="text-[10px] font-mono uppercase px-2 py-0.5 bg-black/90 text-zinc-300 border border-white/20">
                      {item.category}
                    </span>
                  </div>

                  {item.featured && (
                    <div
                      className="absolute top-3 left-3 px-2 py-0.5 text-[9px] font-mono font-bold uppercase text-white shadow-md flex items-center gap-1"
                      style={{ backgroundColor: accent }}
                    >
                      <Sparkles className="w-2.5 h-2.5" /> Featured
                    </div>
                  )}
                </div>

                {/* Card Details */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-[10px] font-mono uppercase text-zinc-500 tracking-wider">
                        {item.category}
                      </span>
                    </div>
                    <h3 className="font-display font-black uppercase text-white text-base tracking-tight leading-tight group-hover:text-blue-400 transition-colors line-clamp-1">
                      {item.title}
                    </h3>
                    {item.caption && (
                      <p className="text-xs text-zinc-400 font-mono mt-2 line-clamp-2 leading-relaxed font-light">
                        {item.caption}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                    {item.project_id ? (
                      <Link
                        to={`/projects/${item.project_id}`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-[11px] font-mono text-blue-400 hover:underline flex items-center gap-1"
                      >
                        <Layers className="w-3 h-3" />
                        <span className="truncate max-w-[180px]">{item.project_title || 'View Project'}</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </Link>
                    ) : (
                      <span className="text-[10px] font-mono text-zinc-500">
                        Verified Production Artifact
                      </span>
                    )}

                    <span className="text-[10px] font-mono text-zinc-600">
                      {new Date(item.uploaded_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* LIGHTBOX MODAL */}
        <AnimatePresence>
          {activeItem && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8"
              onClick={() => setActiveLightboxIndex(null)}
            >
              {/* Controls */}
              <button
                type="button"
                onClick={() => setActiveLightboxIndex(null)}
                className="absolute top-6 right-6 text-zinc-400 hover:text-white p-2.5 border border-white/10 bg-black/80 z-20 cursor-pointer"
                title="Close"
              >
                <X className="w-6 h-6" />
              </button>

              {filteredScreenshots.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 text-white p-3 border border-white/20 bg-black/80 hover:bg-white hover:text-black transition-colors z-20 cursor-pointer"
                    title="Previous"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>

                  <button
                    type="button"
                    onClick={handleNext}
                    className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 text-white p-3 border border-white/20 bg-black/80 hover:bg-white hover:text-black transition-colors z-20 cursor-pointer"
                    title="Next"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </>
              )}

              {/* Main Lightbox Box */}
              <div
                className="relative max-w-5xl w-full max-h-[88vh] flex flex-col bg-[#0E0E0E] border border-white/20 overflow-hidden shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="relative flex-1 bg-black flex items-center justify-center overflow-hidden p-2">
                  <img
                    src={activeItem.image_url}
                    alt={activeItem.title}
                    className="max-h-[65vh] w-auto object-contain mx-auto"
                  />
                </div>

                <div className="p-6 border-t border-white/10 bg-[#111111] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span
                        className="text-[10px] font-mono uppercase px-2.5 py-0.5 font-bold text-white"
                        style={{ backgroundColor: accent }}
                      >
                        {activeItem.category}
                      </span>
                      {activeItem.project_title && (
                        <span className="text-xs font-mono text-zinc-400">
                          • Project: <strong className="text-white">{activeItem.project_title}</strong>
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-display font-black uppercase text-white tracking-tight">
                      {activeItem.title}
                    </h3>
                    {activeItem.caption && (
                      <p className="text-xs font-mono text-zinc-400 mt-2 max-w-2xl leading-relaxed">
                        {activeItem.caption}
                      </p>
                    )}
                  </div>

                  {activeItem.project_id && (
                    <Link
                      to={`/projects/${activeItem.project_id}`}
                      className="px-5 py-2.5 text-white text-xs font-mono uppercase tracking-wider font-bold inline-flex items-center gap-2 whitespace-nowrap shadow-lg hover:opacity-90 transition-opacity"
                      style={{ backgroundColor: accent }}
                    >
                      <span>Explore Project</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
