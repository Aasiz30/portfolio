import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, FolderGit2, RefreshCw } from 'lucide-react';
import { Project } from '../types';
import { getProjects } from '../services/api';
import { ProjectCard } from '../components/ProjectCard';
import { PageHeader } from '../components/PageHeader';

export const ProjectsPage: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    document.title = `Projects & Case Studies | Ashish Shahi Thakuree`;
    
    async function loadProjects() {
      setLoading(true);
      try {
        const data = await getProjects();
        setProjects(data);
      } catch (err) {
        console.error('Failed to load projects:', err);
      } finally {
        setLoading(false);
      }
    }
    loadProjects();

    const handleDataChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (!customEvent.detail || customEvent.detail.key === 'ashish_portfolio_projects_v1') {
        getProjects().then(setProjects);
      }
    };
    window.addEventListener('supabase_data_changed', handleDataChange);
    return () => window.removeEventListener('supabase_data_changed', handleDataChange);
  }, []);

  const categories = [
    { id: 'all', label: 'All Works' },
    { id: 'fullstack', label: 'Full-Stack' },
    { id: 'frontend', label: 'Frontend / UI' },
    { id: 'ecommerce', label: 'E-Commerce' },
    { id: 'ai-app', label: 'AI & Web3' },
  ];

  // Client-side instant filtering
  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesCategory =
        selectedCategory === 'all' ||
        project.category === selectedCategory ||
        (selectedCategory === 'ai-app' && (project.category === 'ai-app' || project.tech_stack.includes('Gemini API') || project.tech_stack.includes('Ethers.js')));

      const matchesSearch =
        searchQuery.trim() === '' ||
        project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.short_description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.tech_stack.some((tech) => tech.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchesCategory && matchesSearch;
    });
  }, [projects, selectedCategory, searchQuery]);

  return (
    <div className="relative pb-24">
      <PageHeader
        badge="Archive & Works"
        title="Engineered with care,"
        accentTitle="proven in production."
        subtitle="Explore case studies covering enterprise fintech dashboards, headless luxury commerce platforms, AI orchestrators, and responsive digital products."
      />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 space-y-8">
        
        {/* Controls: Search and Filter Tabs */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 p-4 bg-[#111111] border border-white/10">
          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 text-[10px] uppercase tracking-[0.2em] font-mono font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-[#0066FF] text-white'
                    : 'text-zinc-400 hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative min-w-[280px]">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by tech, keyword, title..."
              className="w-full pl-9 pr-4 py-2.5 bg-black border border-white/10 text-xs text-white placeholder:text-zinc-400 focus:outline-hidden focus:border-[#0066FF] font-mono uppercase tracking-wider transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="text-[10px] font-mono uppercase text-zinc-400 hover:text-white absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Project Results Counter */}
        <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-widest text-zinc-400 px-1 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 bg-[#0066FF]" />
            <span>Showing {filteredProjects.length} {filteredProjects.length === 1 ? 'project' : 'projects'}</span>
          </div>
          {searchQuery && (
            <span>Query: "{searchQuery}"</span>
          )}
        </div>

        {/* Projects Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="bg-[#111111] border border-white/10 p-6 animate-pulse h-96" />
            ))}
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="text-center py-20 bg-[#111111] border border-white/10 p-8 space-y-4">
            <div className="text-xs font-mono uppercase tracking-widest text-[#0066FF]">
              No Projects Matched
            </div>
            <h3 className="font-display font-bold text-xl uppercase text-white">
              No results found for your search criteria
            </h3>
            <p className="text-xs text-zinc-400 max-w-md mx-auto font-light">
              Try adjusting your search terms or clearing the current filter category.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
              className="mt-4 bg-[#0066FF] text-white px-6 py-2.5 text-[10px] uppercase tracking-[0.2em] font-mono font-bold hover:bg-blue-600 transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <AnimatePresence>
              {filteredProjects.map((project, idx) => (
                <ProjectCard key={project.id} project={project} index={idx} />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
};
