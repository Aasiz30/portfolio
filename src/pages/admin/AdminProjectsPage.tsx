import React, { useState, useEffect } from 'react';
import { 
  FolderGit2, 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  Star, 
  ExternalLink, 
  X, 
  Check, 
  AlertCircle,
  Eye
} from 'lucide-react';
import { Project } from '../../types';
import { getProjects, createProject, updateProject, deleteProject } from '../../services/api';
import { Link } from 'react-router-dom';

export const AdminProjectsPage: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form Fields
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    category: 'fullstack' as 'fullstack' | 'frontend' | 'ecommerce' | 'ai-app',
    short_description: '',
    full_description: '',
    cover_image_url: '',
    tech_stack_input: '',
    live_url: '',
    github_url: '',
    featured: false,
    client_name: '',
    role: '',
    timeline: '',
    challenge: '',
    solution: '',
  });

  const loadProjects = async () => {
    try {
      setLoading(true);
      const data = await getProjects();
      setProjects(data);
    } catch (err) {
      console.error('Failed to load projects:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = 'Projects Manager | Admin Panel';
    loadProjects();

    const handleDataChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (!customEvent.detail || customEvent.detail.key === 'ashish_portfolio_projects_v1') {
        loadProjects();
      }
    };
    window.addEventListener('supabase_data_changed', handleDataChange);
    return () => window.removeEventListener('supabase_data_changed', handleDataChange);
  }, []);

  const openAddModal = () => {
    setEditingProject(null);
    setFormData({
      title: '',
      slug: '',
      category: 'fullstack',
      short_description: '',
      full_description: '',
      cover_image_url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1600&auto=format&fit=crop',
      tech_stack_input: 'TypeScript, React, Tailwind CSS, Supabase',
      live_url: 'https://example.com',
      github_url: 'https://github.com/ashishshahit',
      featured: false,
      client_name: 'Proprietary / Client Project',
      role: 'Lead Full-Stack Architect',
      timeline: '4 Weeks',
      challenge: 'Architecting high-frequency data synchronizations with low latency.',
      solution: 'Built reactive frontend pipelines and resilient database caching layers.',
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (proj: Project) => {
    setEditingProject(proj);
    setFormData({
      title: proj.title,
      slug: proj.slug,
      category: proj.category || 'fullstack',
      short_description: proj.short_description,
      full_description: proj.full_description,
      cover_image_url: proj.cover_image_url,
      tech_stack_input: proj.tech_stack.join(', '),
      live_url: proj.live_url || '',
      github_url: proj.github_url || '',
      featured: proj.featured || false,
      client_name: proj.client_name || '',
      role: proj.role || '',
      timeline: proj.timeline || '',
      challenge: proj.challenge || '',
      solution: proj.solution || '',
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!formData.title.trim()) {
      setFormError('Please enter a project title.');
      return;
    }

    const generatedSlug = formData.slug.trim() 
      ? formData.slug.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') 
      : formData.title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');

    const stack = formData.tech_stack_input
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    setIsSubmitting(true);
    try {
      if (editingProject) {
        // Update existing project
        const updated = await updateProject(editingProject.id, {
          title: formData.title,
          slug: generatedSlug,
          category: formData.category,
          short_description: formData.short_description,
          full_description: formData.full_description,
          cover_image_url: formData.cover_image_url,
          tech_stack: stack.length ? stack : ['TypeScript', 'React'],
          live_url: formData.live_url,
          github_url: formData.github_url,
          featured: formData.featured,
          client_name: formData.client_name,
          role: formData.role,
          timeline: formData.timeline,
          challenge: formData.challenge,
          solution: formData.solution,
        });

        setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      } else {
        // Create new project
        const created = await createProject({
          title: formData.title,
          slug: generatedSlug,
          category: formData.category,
          short_description: formData.short_description,
          full_description: formData.full_description,
          cover_image_url: formData.cover_image_url,
          gallery_urls: [formData.cover_image_url],
          tech_stack: stack.length ? stack : ['TypeScript', 'React'],
          live_url: formData.live_url,
          github_url: formData.github_url,
          featured: formData.featured,
          client_name: formData.client_name,
          role: formData.role,
          timeline: formData.timeline,
          challenge: formData.challenge,
          solution: formData.solution,
        });

        setProjects((prev) => [created, ...prev]);
      }
      setIsModalOpen(false);
    } catch (err: any) {
      setFormError(err.message || 'Failed to save project. Please check fields.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleFeatured = async (proj: Project) => {
    try {
      const updated = await updateProject(proj.id, { featured: !proj.featured });
      setProjects((prev) => prev.map((p) => (p.id === proj.id ? updated : p)));
    } catch (err) {
      console.error('Failed to toggle featured flag:', err);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteProject(id);
      setProjects((prev) => prev.filter((p) => p.id !== id));
      setDeletingId(null);
    } catch (err) {
      console.error('Failed to delete project:', err);
    }
  };

  const filteredProjects = projects.filter((p) => {
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.short_description.toLowerCase().includes(q) ||
      p.tech_stack.some((t) => t.toLowerCase().includes(q));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="h-[1px] w-8 bg-[#0066FF]" />
            <span className="text-[10px] uppercase tracking-[0.4em] text-zinc-400 font-mono">
              Database Sync
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-black uppercase text-white tracking-tight">
            Projects Manager
          </h1>
          <p className="text-xs text-zinc-400 font-mono mt-1">
            Create, modify, and publish case studies live to the public portfolio.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="px-5 py-3 bg-[#0066FF] hover:bg-blue-600 text-white text-xs font-mono uppercase tracking-wider font-bold transition-colors flex items-center gap-2 cursor-pointer shadow-lg shadow-blue-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Project</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects or tech..."
            className="w-full pl-10 pr-4 py-2.5 bg-[#111111] border border-white/10 text-xs text-white placeholder:text-zinc-500 focus:outline-hidden focus:border-[#0066FF] font-mono"
          />
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3" />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {['all', 'fullstack', 'frontend', 'ecommerce', 'ai-app'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider border transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#0066FF] text-white border-[#0066FF] font-bold'
                  : 'bg-black text-zinc-400 border-white/10 hover:border-white/30'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Projects Table / Grid */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-[#111111] border border-white/10 animate-pulse" />
          ))}
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="p-12 bg-[#111111] border border-white/10 text-center text-xs font-mono text-zinc-400">
          No projects found matching your criteria.
        </div>
      ) : (
        <div className="bg-[#111111] border border-white/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-black/60 border-b border-white/10 text-[10px] uppercase tracking-widest text-zinc-400">
                <tr>
                  <th className="p-4">Project</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Tech Stack</th>
                  <th className="p-4 text-center">Featured</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredProjects.map((proj) => (
                  <tr key={proj.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={proj.cover_image_url}
                          alt={proj.title}
                          className="w-12 h-9 object-cover border border-white/10 shrink-0"
                        />
                        <div>
                          <div className="font-bold text-white uppercase text-xs">
                            {proj.title}
                          </div>
                          <div className="text-[10px] text-zinc-400">
                            /{proj.slug}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="p-4">
                      <span className="px-2 py-0.5 bg-black border border-white/10 text-[10px] uppercase text-zinc-300">
                        {proj.category || 'fullstack'}
                      </span>
                    </td>

                    <td className="p-4">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {proj.tech_stack.slice(0, 3).map((t) => (
                          <span key={t} className="text-[9px] px-1.5 py-0.5 bg-black text-zinc-400 border border-white/10">
                            {t}
                          </span>
                        ))}
                        {proj.tech_stack.length > 3 && (
                          <span className="text-[9px] text-zinc-400">
                            +{proj.tech_stack.length - 3}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="p-4 text-center">
                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(proj)}
                        className={`p-1.5 border transition-colors cursor-pointer ${
                          proj.featured
                            ? 'border-[#0066FF] bg-blue-500/20 text-[#0066FF]'
                            : 'border-white/10 text-zinc-600 hover:text-white'
                        }`}
                        title={proj.featured ? 'Featured on homepage' : 'Mark as featured'}
                      >
                        <Star className="w-4 h-4 fill-current" />
                      </button>
                    </td>

                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/projects/${proj.slug || proj.id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2 bg-black border border-white/10 text-zinc-400 hover:text-white hover:border-[#0066FF] transition-colors"
                          title="View Live Case Study"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Link>

                        <button
                          type="button"
                          onClick={() => openEditModal(proj)}
                          className="p-2 bg-black border border-white/10 text-zinc-400 hover:text-white hover:border-[#0066FF] transition-colors cursor-pointer"
                          title="Edit Project"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeletingId(proj.id)}
                          className="p-2 bg-black border border-white/10 text-zinc-400 hover:text-red-400 hover:border-red-500/50 transition-colors cursor-pointer"
                          title="Delete Project"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xs">
          <div className="w-full max-w-md p-6 bg-[#111111] border border-red-500/40 space-y-4">
            <h3 className="text-lg font-display font-bold uppercase text-white">
              Confirm Deletion
            </h3>
            <p className="text-xs text-zinc-300 font-mono">
              Are you sure you want to delete this project? This will remove it from the Supabase database and public portfolio instantly.
            </p>
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => setDeletingId(null)}
                className="px-4 py-2 bg-black border border-white/10 text-xs font-mono uppercase text-zinc-300 hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deletingId)}
                className="px-4 py-2 bg-red-600 text-white text-xs font-mono uppercase font-bold hover:bg-red-700 cursor-pointer"
              >
                Delete Project
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Project Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto bg-black/85 backdrop-blur-xs">
          <div className="relative w-full max-w-2xl bg-[#0F0F0F] border border-white/10 p-6 sm:p-8 max-h-[90vh] overflow-y-auto space-y-6 my-auto shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#0066FF]">
                  {editingProject ? 'Modify Entity' : 'Create Entity'}
                </span>
                <h2 className="text-xl font-display font-bold uppercase text-white">
                  {editingProject ? 'Edit Project' : 'New Case Study'}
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
              {/* Title & Slug */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase text-zinc-400 mb-1">
                    Project Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. Apex Analytics Engine"
                    className="w-full px-3 py-2 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-zinc-400 mb-1">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="e.g. apex-analytics-engine"
                    className="w-full px-3 py-2 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                  />
                </div>
              </div>

              {/* Category & Featured */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase text-zinc-400 mb-1">
                    Archetype Category
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as any })}
                    className="w-full px-3 py-2 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                  >
                    <option value="fullstack">Full-Stack SaaS</option>
                    <option value="frontend">Frontend & UI/UX</option>
                    <option value="ecommerce">Headless E-Commerce</option>
                    <option value="ai-app">AI Application</option>
                  </select>
                </div>

                <div className="flex items-center gap-3 pt-6">
                  <label className="flex items-center gap-2 text-white cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={formData.featured}
                      onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                      className="w-4 h-4 accent-[#0066FF]"
                    />
                    <span className="text-[10px] uppercase tracking-wider">Feature on Homepage</span>
                  </label>
                </div>
              </div>

              {/* Short Description */}
              <div>
                <label className="block text-[10px] uppercase text-zinc-400 mb-1">
                  Short Description
                </label>
                <input
                  type="text"
                  required
                  value={formData.short_description}
                  onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
                  placeholder="One-sentence executive summary..."
                  className="w-full px-3 py-2 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                />
              </div>

              {/* Full Description / Overview */}
              <div>
                <label className="block text-[10px] uppercase text-zinc-400 mb-1">
                  Full Description
                </label>
                <textarea
                  rows={3}
                  value={formData.full_description}
                  onChange={(e) => setFormData({ ...formData, full_description: e.target.value })}
                  placeholder="Detailed architectural breakdown and project scope..."
                  className="w-full px-3 py-2 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF] resize-none"
                />
              </div>

              {/* Tech Stack & Cover Image */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase text-zinc-400 mb-1">
                    Tech Stack (comma separated)
                  </label>
                  <input
                    type="text"
                    value={formData.tech_stack_input}
                    onChange={(e) => setFormData({ ...formData, tech_stack_input: e.target.value })}
                    placeholder="React, TypeScript, Node.js, Supabase"
                    className="w-full px-3 py-2 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-zinc-400 mb-1">
                    Cover Image URL
                  </label>
                  <input
                    type="url"
                    value={formData.cover_image_url}
                    onChange={(e) => setFormData({ ...formData, cover_image_url: e.target.value })}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-3 py-2 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                  />
                </div>
              </div>

              {/* Links */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase text-zinc-400 mb-1">
                    Live Demo URL
                  </label>
                  <input
                    type="url"
                    value={formData.live_url}
                    onChange={(e) => setFormData({ ...formData, live_url: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-3 py-2 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-zinc-400 mb-1">
                    GitHub Repo URL
                  </label>
                  <input
                    type="url"
                    value={formData.github_url}
                    onChange={(e) => setFormData({ ...formData, github_url: e.target.value })}
                    placeholder="https://github.com/..."
                    className="w-full px-3 py-2 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                  />
                </div>
              </div>

              {/* Client & Role */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[10px] uppercase text-zinc-400 mb-1">
                    Client Name
                  </label>
                  <input
                    type="text"
                    value={formData.client_name}
                    onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                    placeholder="e.g. Apex Corp"
                    className="w-full px-3 py-2 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-zinc-400 mb-1">
                    Role
                  </label>
                  <input
                    type="text"
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    placeholder="e.g. Full-Stack Lead"
                    className="w-full px-3 py-2 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-zinc-400 mb-1">
                    Timeline
                  </label>
                  <input
                    type="text"
                    value={formData.timeline}
                    onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
                    placeholder="e.g. 5 Weeks"
                    className="w-full px-3 py-2 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
                  />
                </div>
              </div>

              {/* Challenge & Solution */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase text-zinc-400 mb-1">
                    Engineering Challenge
                  </label>
                  <textarea
                    rows={2}
                    value={formData.challenge}
                    onChange={(e) => setFormData({ ...formData, challenge: e.target.value })}
                    className="w-full px-3 py-2 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF] resize-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase text-zinc-400 mb-1">
                    Delivered Solution
                  </label>
                  <textarea
                    rows={2}
                    value={formData.solution}
                    onChange={(e) => setFormData({ ...formData, solution: e.target.value })}
                    className="w-full px-3 py-2 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF] resize-none"
                  />
                </div>
              </div>

              {/* Actions */}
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
                  {isSubmitting ? (
                    <span>Syncing...</span>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>{editingProject ? 'Update Project' : 'Publish Project'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
