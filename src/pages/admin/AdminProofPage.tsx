import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Image as ImageIcon, 
  Upload, 
  Plus, 
  Trash2, 
  Edit3, 
  ExternalLink, 
  Search, 
  Filter, 
  Check, 
  AlertCircle, 
  Eye, 
  Star, 
  X, 
  Layers,
  Sparkles
} from 'lucide-react';
import { 
  getProofScreenshots, 
  createProofScreenshot, 
  updateProofScreenshot, 
  deleteProofScreenshot,
  getProjects,
  uploadFileToStorage
} from '../../services/api';
import { ProofScreenshot, Project } from '../../types';
import { useSiteSettings } from '../../context/SiteSettingsContext';

const PROOF_CATEGORIES = [
  'All',
  'Live Web Application',
  'Dashboard & Analytics',
  'Mobile Responsive UI',
  'E-Commerce & Checkout',
  'Backend Architecture',
  'Client Milestone'
];

export const AdminProofPage: React.FC = () => {
  const { settings } = useSiteSettings();
  const [screenshots, setScreenshots] = useState<ProofScreenshot[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ProofScreenshot | null>(null);
  const [previewLightbox, setPreviewLightbox] = useState<ProofScreenshot | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Form fields
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState('Live Web Application');
  const [imageUrl, setImageUrl] = useState('');
  const [projectId, setProjectId] = useState<string>('');
  const [featured, setFeatured] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      const [proofData, projectsData] = await Promise.all([
        getProofScreenshots(),
        getProjects()
      ]);
      setScreenshots(proofData);
      setProjects(projectsData);
    } catch (err) {
      console.error('Failed to load proof data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = 'Proof of Work & Screenshots | Admin Panel';
    loadData();

    const handleDataChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (!customEvent.detail || customEvent.detail.key === 'ashish_portfolio_proof_v1') {
        loadData();
      }
    };
    window.addEventListener('supabase_data_changed', handleDataChange);
    return () => window.removeEventListener('supabase_data_changed', handleDataChange);
  }, []);

  const openCreateModal = () => {
    setEditingItem(null);
    setTitle('');
    setCaption('');
    setCategory('Live Web Application');
    setImageUrl('');
    setProjectId('');
    setFeatured(true);
    setIsModalOpen(true);
  };

  const openEditModal = (item: ProofScreenshot) => {
    setEditingItem(item);
    setTitle(item.title);
    setCaption(item.caption || '');
    setCategory(item.category);
    setImageUrl(item.image_url);
    setProjectId(item.project_id || '');
    setFeatured(item.featured);
    setIsModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const res = await uploadFileToStorage(file, 'screenshots');
      if (res.success && res.url) {
        setImageUrl(res.url);
        if (!title) {
          setTitle(file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '));
        }
      } else {
        setMessage({ type: 'error', text: res.error || 'Failed to upload screenshot' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.message || 'Error uploading file' });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !imageUrl) {
      setMessage({ type: 'error', text: 'Title and image are required.' });
      return;
    }

    setIsSubmitting(true);
    setMessage(null);

    const selectedProj = projects.find(p => p.id === projectId);

    try {
      if (editingItem) {
        await updateProofScreenshot(editingItem.id, {
          title,
          caption,
          category,
          image_url: imageUrl,
          project_id: projectId || undefined,
          project_title: selectedProj ? selectedProj.title : undefined,
          featured
        });
        setMessage({ type: 'success', text: 'Screenshot updated successfully!' });
      } else {
        await createProofScreenshot({
          title,
          caption,
          category,
          image_url: imageUrl,
          project_id: projectId || undefined,
          project_title: selectedProj ? selectedProj.title : undefined,
          featured
        });
        setMessage({ type: 'success', text: 'Proof screenshot published to public gallery!' });
      }
      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.message || 'Failed to save screenshot.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, itemTitle: string) => {
    if (window.confirm(`Are you sure you want to delete "${itemTitle}" from proof gallery?`)) {
      try {
        await deleteProofScreenshot(id);
        setMessage({ type: 'success', text: `Deleted "${itemTitle}"` });
        loadData();
      } catch (err) {
        console.error('Delete error:', err);
      }
    }
  };

  const toggleFeatured = async (item: ProofScreenshot) => {
    try {
      await updateProofScreenshot(item.id, { featured: !item.featured });
      loadData();
    } catch (err) {
      console.error('Toggle error:', err);
    }
  };

  const filteredScreenshots = screenshots.filter(s => {
    const matchesCat = selectedCategory === 'All' || s.category === selectedCategory;
    const matchesSearch = !searchQuery.trim() || 
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.caption && s.caption.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (s.project_title && s.project_title.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  const accent = settings.accent_color || '#0066FF';

  return (
    <div className="space-y-8 max-w-7xl pb-16">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="h-[1px] w-8" style={{ backgroundColor: accent }} />
            <span className="text-[10px] uppercase tracking-[0.4em] text-zinc-400 font-mono">
              Visual Deliverables & Verification
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-black uppercase text-white tracking-tight">
            Proof & Screenshots Gallery
          </h1>
          <p className="text-xs text-zinc-400 font-mono mt-1">
            Manage high-fidelity verified screenshots displayed in the public Proof gallery and project detail views.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/proof"
            target="_blank"
            className="px-4 py-2.5 bg-zinc-900 border border-white/10 hover:border-white/30 text-white text-xs font-mono uppercase tracking-wider flex items-center gap-2 transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>View Public Gallery</span>
          </Link>

          <button
            type="button"
            onClick={openCreateModal}
            style={{ backgroundColor: accent }}
            className="px-5 py-2.5 hover:opacity-90 text-white text-xs font-mono uppercase tracking-wider font-bold transition-all flex items-center gap-2 cursor-pointer shadow-lg"
          >
            <Plus className="w-4 h-4" />
            <span>Upload Screenshot</span>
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

      {/* Filters & Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 bg-[#111111] p-4 border border-white/10">
        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
          {PROOF_CATEGORIES.map(cat => (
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

        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search proof items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-black border border-white/10 text-white text-xs font-mono focus:outline-hidden focus:border-white/40"
          />
        </div>
      </div>

      {/* Gallery Grid */}
      {loading ? (
        <div className="py-20 text-center text-xs font-mono text-zinc-500 animate-pulse">
          Loading proof screenshot assets...
        </div>
      ) : filteredScreenshots.length === 0 ? (
        <div className="p-12 text-center border border-dashed border-white/10 bg-[#0E0E0E]">
          <ImageIcon className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
          <h3 className="text-sm font-bold uppercase text-white font-display">No Screenshots Found</h3>
          <p className="text-xs font-mono text-zinc-500 mt-1 mb-4">
            Upload verified proof of work screenshots to build immense credibility.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            style={{ backgroundColor: accent }}
            className="px-4 py-2 text-white text-xs font-mono uppercase tracking-wider font-bold inline-flex items-center gap-2"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload First Screenshot</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredScreenshots.map((item) => (
            <div
              key={item.id}
              className="bg-[#111111] border border-white/10 overflow-hidden flex flex-col group hover:border-white/30 transition-all duration-200"
            >
              {/* Thumbnail Container */}
              <div className="relative aspect-video bg-black overflow-hidden cursor-pointer" onClick={() => setPreviewLightbox(item)}>
                <img
                  src={item.image_url}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-3">
                  <span className="text-[10px] font-mono text-white flex items-center gap-1">
                    <Eye className="w-3 h-3" /> Click to Preview
                  </span>
                  <span className="text-[9px] font-mono uppercase px-2 py-0.5 bg-black/80 text-zinc-300 border border-white/20">
                    {item.category}
                  </span>
                </div>

                {/* Featured Badge */}
                {item.featured && (
                  <div
                    className="absolute top-2.5 left-2.5 px-2 py-0.5 text-[9px] font-mono font-bold uppercase text-white shadow-md flex items-center gap-1"
                    style={{ backgroundColor: accent }}
                  >
                    <Star className="w-2.5 h-2.5 fill-current" /> Featured
                  </div>
                )}
              </div>

              {/* Content Box */}
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display font-bold uppercase text-white text-sm tracking-tight leading-snug line-clamp-1">
                      {item.title}
                    </h3>
                  </div>

                  {item.caption && (
                    <p className="text-xs text-zinc-400 font-mono mt-1.5 line-clamp-2 leading-relaxed">
                      {item.caption}
                    </p>
                  )}

                  {item.project_title && (
                    <div className="mt-2.5 inline-flex items-center gap-1 text-[10px] font-mono text-blue-400 bg-blue-500/10 px-2 py-0.5 border border-blue-500/20">
                      <Layers className="w-3 h-3" /> Linked Project: {item.project_title}
                    </div>
                  )}
                </div>

                {/* Actions Footer */}
                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-mono">
                  <span className="text-[10px] text-zinc-500">
                    {new Date(item.uploaded_at).toLocaleDateString()}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => toggleFeatured(item)}
                      className={`p-1.5 border transition-colors ${
                        item.featured
                          ? 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10'
                          : 'text-zinc-500 border-white/10 hover:text-white'
                      }`}
                      title={item.featured ? 'Unfeature' : 'Feature on Home'}
                    >
                      <Star className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="p-1.5 text-zinc-400 hover:text-white border border-white/10 hover:border-white/30 transition-colors"
                      title="Edit Item"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(item.id, item.title)}
                      className="p-1.5 text-zinc-400 hover:text-red-400 hover:bg-red-500/10 border border-white/10 transition-colors"
                      title="Delete Item"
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
                {editingItem ? 'Edit Proof Screenshot' : 'Upload Proof Screenshot'}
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
              {/* Image Uploader & URL */}
              <div>
                <label className="block text-[10px] uppercase text-zinc-400 mb-1.5">
                  Screenshot Image *
                </label>

                <div className="space-y-3">
                  <label className="flex flex-col items-center justify-center border border-dashed border-white/20 hover:border-white/40 bg-black/60 p-6 cursor-pointer transition-colors text-center">
                    <Upload className="w-6 h-6 text-zinc-400 mb-2" />
                    <span className="text-xs font-bold text-white uppercase">
                      {isUploading ? 'Uploading Image to Supabase...' : 'Click to Upload or Drag File'}
                    </span>
                    <span className="text-[10px] text-zinc-500 mt-1">
                      Supports PNG, JPG, WebP (Uploaded directly to storage)
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      disabled={isUploading}
                      className="hidden"
                    />
                  </label>

                  <div>
                    <span className="text-[10px] text-zinc-500 block mb-1">Or direct Image URL:</span>
                    <input
                      type="url"
                      required
                      placeholder="https://..."
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                    />
                  </div>

                  {imageUrl && (
                    <div className="relative aspect-video rounded border border-white/10 overflow-hidden bg-black max-h-48">
                      <img src={imageUrl} alt="Preview" className="w-full h-full object-contain" />
                    </div>
                  )}
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-[10px] uppercase text-zinc-400 mb-1.5">
                  Screenshot Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Real-Time Trading Terminal Dashboard"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                />
              </div>

              {/* Category & Project Link */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase text-zinc-400 mb-1.5">
                    Deliverable Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                  >
                    {PROOF_CATEGORIES.filter(c => c !== 'All').map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase text-zinc-400 mb-1.5">
                    Link to Project (Optional)
                  </label>
                  <select
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                  >
                    <option value="">-- No Linked Project --</option>
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>{p.title}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Caption */}
              <div>
                <label className="block text-[10px] uppercase text-zinc-400 mb-1.5">
                  Detailed Caption / Architecture Note
                </label>
                <textarea
                  rows={3}
                  placeholder="Explain technical highlights, architecture decisions, or user flows shown in this screenshot..."
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF] resize-none"
                />
              </div>

              {/* Featured toggle */}
              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="featured-toggle"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="w-4 h-4 accent-[#0066FF]"
                />
                <label htmlFor="featured-toggle" className="text-xs text-zinc-300 cursor-pointer">
                  Feature prominently on public proof highlight reel & homepage
                </label>
              </div>

              {/* Actions */}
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
                  {isSubmitting ? 'Saving...' : editingItem ? 'Update Screenshot' : 'Publish to Gallery'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* LIGHTBOX PREVIEW MODAL */}
      {previewLightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col items-center justify-center p-4 sm:p-8"
          onClick={() => setPreviewLightbox(null)}
        >
          <button
            onClick={() => setPreviewLightbox(null)}
            className="absolute top-6 right-6 text-zinc-400 hover:text-white p-2 border border-white/10 bg-black/60 z-10"
          >
            <X className="w-6 h-6" />
          </button>

          <div
            className="relative max-w-5xl w-full max-h-[85vh] flex flex-col bg-[#0E0E0E] border border-white/20 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative flex-1 bg-black overflow-hidden flex items-center justify-center">
              <img
                src={previewLightbox.image_url}
                alt={previewLightbox.title}
                className="max-h-[65vh] w-auto object-contain mx-auto"
              />
            </div>

            <div className="p-5 border-t border-white/10 bg-[#111111] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 bg-white/10 text-zinc-300">
                    {previewLightbox.category}
                  </span>
                  {previewLightbox.project_title && (
                    <span className="text-[10px] font-mono text-blue-400">
                      • Linked: {previewLightbox.project_title}
                    </span>
                  )}
                </div>
                <h3 className="text-base font-display font-black uppercase text-white">
                  {previewLightbox.title}
                </h3>
                {previewLightbox.caption && (
                  <p className="text-xs font-mono text-zinc-400 mt-1 max-w-2xl">
                    {previewLightbox.caption}
                  </p>
                )}
              </div>

              {previewLightbox.project_id && (
                <Link
                  to={`/projects/${previewLightbox.project_id}`}
                  target="_blank"
                  className="px-4 py-2 bg-[#0066FF] text-white text-xs font-mono uppercase tracking-wider font-bold inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <span>Open Full Project</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
