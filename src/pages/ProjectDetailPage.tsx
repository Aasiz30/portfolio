import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowLeft, 
  ExternalLink, 
  Github, 
  CheckCircle2, 
  Clock, 
  User, 
  Layers, 
  ChevronLeft, 
  ChevronRight, 
  Maximize2, 
  X,
  AlertCircle,
  Building,
  Zap
} from 'lucide-react';
import { Project } from '../types';
import { getProjectBySlug } from '../services/api';
import { MOCK_PROJECTS } from '../data/mockData';

export const ProjectDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeLightboxImg, setActiveLightboxImg] = useState<string | null>(null);

  useEffect(() => {
    async function loadProject() {
      if (!id) return;
      setLoading(true);
      try {
        const data = await getProjectBySlug(id);
        setProject(data);
        if (data) {
          document.title = `${data.title} | Case Study by Ashish Shahi Thakuree`;
        }
      } catch (err) {
        console.error('Failed to load project details:', err);
      } finally {
        setLoading(false);
      }
    }
    loadProject();
  }, [id]);

  // Compute previous and next project for navigation
  const currentIndex = MOCK_PROJECTS.findIndex((p) => p.slug === id || p.id === id);
  const prevProject = currentIndex > 0 ? MOCK_PROJECTS[currentIndex - 1] : MOCK_PROJECTS[MOCK_PROJECTS.length - 1];
  const nextProject = currentIndex < MOCK_PROJECTS.length - 1 ? MOCK_PROJECTS[currentIndex + 1] : MOCK_PROJECTS[0];

  if (loading) {
    return (
      <div className="min-h-screen pt-36 pb-20 max-w-5xl mx-auto px-6">
        <div className="space-y-8 animate-pulse">
          <div className="h-8 w-40 bg-zinc-800" />
          <div className="h-14 w-3/4 bg-zinc-800" />
          <div className="aspect-video w-full bg-zinc-900 border border-white/10" />
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-6 pt-32">
        <div className="text-center max-w-md p-8 bg-[#111111] border border-white/10">
          <AlertCircle className="w-10 h-10 text-[#0066FF] mx-auto mb-4" />
          <h2 className="text-2xl font-display font-bold uppercase text-white mb-2">
            Project Not Found
          </h2>
          <p className="text-xs text-zinc-400 mb-6 font-light">
            The requested project case study could not be located or may have been updated.
          </p>
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#0066FF] text-white text-[10px] uppercase tracking-[0.2em] font-mono font-bold hover:bg-blue-600 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Projects</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative pt-28 sm:pt-36 pb-24">
      <div className="max-w-5xl mx-auto px-6 sm:px-8 lg:px-12 space-y-14">
        
        {/* Back link & Category Badges */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.25em] text-zinc-400 hover:text-white transition-colors group"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#0066FF] group-hover:-translate-x-1 transition-transform" />
            <span>Back to All Projects</span>
          </Link>

          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider">
            {project.featured && (
              <span className="px-3 py-1 bg-blue-500/10 border border-blue-500/30 text-[#0066FF] font-bold">
                Featured Case Study
              </span>
            )}
            <span className="px-3 py-1 bg-white/[0.04] border border-white/10 text-zinc-400">
              {project.category || 'Web Application'}
            </span>
          </div>
        </div>

        {/* Title & Narrative Header */}
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <span className="h-[1px] w-12 bg-[#0066FF]" />
            <span className="text-[10px] uppercase tracking-[0.4em] text-zinc-400 font-mono">
              Case Study Archive
            </span>
          </div>

          <h1 className="font-display font-black text-4xl sm:text-6xl text-white uppercase tracking-tight leading-[0.95]">
            {project.title}
          </h1>

          <p className="text-sm sm:text-base text-zinc-400 font-light leading-relaxed max-w-4xl">
            {project.short_description}
          </p>

          {/* Project Meta Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-6 bg-[#111111] border border-white/10">
            <div>
              <div className="text-[9px] font-mono uppercase tracking-[0.25em] text-zinc-400 flex items-center gap-1.5 mb-1">
                <Building className="w-3 h-3 text-[#0066FF]" />
                <span>Client / Org</span>
              </div>
              <div className="text-xs font-semibold uppercase text-white font-mono">
                {project.client_name || 'Proprietary'}
              </div>
            </div>

            <div>
              <div className="text-[9px] font-mono uppercase tracking-[0.25em] text-zinc-400 flex items-center gap-1.5 mb-1">
                <User className="w-3 h-3 text-[#0066FF]" />
                <span>Role</span>
              </div>
              <div className="text-xs font-semibold uppercase text-white font-mono">
                {project.role || 'Full-Stack Developer'}
              </div>
            </div>

            <div>
              <div className="text-[9px] font-mono uppercase tracking-[0.25em] text-zinc-400 flex items-center gap-1.5 mb-1">
                <Clock className="w-3 h-3 text-[#0066FF]" />
                <span>Timeline</span>
              </div>
              <div className="text-xs font-semibold uppercase text-white font-mono">
                {project.timeline || 'Completed'}
              </div>
            </div>

            <div>
              <div className="text-[9px] font-mono uppercase tracking-[0.25em] text-zinc-400 flex items-center gap-1.5 mb-1">
                <Zap className="w-3 h-3 text-[#0066FF]" />
                <span>Status</span>
              </div>
              <div className="text-xs font-semibold uppercase text-[#0066FF] font-mono">
                Production Live
              </div>
            </div>
          </div>

          {/* Primary Action Buttons */}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            {project.live_url && (
              <a
                href={project.live_url}
                target="_blank"
                rel="noreferrer"
                className="bg-[#0066FF] text-white px-8 py-4 text-[11px] uppercase tracking-[0.2em] font-bold hover:bg-blue-600 transition-colors shadow-lg shadow-blue-500/20 flex items-center gap-2"
              >
                <span>Launch Live Project</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}

            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noreferrer"
                className="border border-white/20 text-white px-8 py-4 text-[11px] uppercase tracking-[0.2em] font-bold hover:bg-white hover:text-black transition-colors flex items-center gap-2"
              >
                <Github className="w-3.5 h-3.5 text-[#0066FF]" />
                <span>View Source Repository</span>
              </a>
            )}
          </div>
        </div>

        {/* Hero Cover Media */}
        <div className="relative bg-zinc-950 border border-white/10 aspect-16/9 overflow-hidden">
          <img
            src={project.cover_image_url}
            alt={project.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
        </div>

        {/* Key Metrics Strip */}
        {project.key_metrics && project.key_metrics.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {project.key_metrics.map((metric) => (
              <div
                key={metric.label}
                className="p-5 bg-[#111111] border border-white/10 text-center"
              >
                <div className="text-2xl sm:text-3xl font-display font-black text-[#0066FF]">
                  {metric.value}
                </div>
                <div className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 mt-1">
                  {metric.label}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Case Narrative: Overview, Challenge, Solution */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pt-4">
          {/* Main Case Content */}
          <div className="lg:col-span-8 space-y-10">
            {/* Overview */}
            <section className="space-y-3">
              <div className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#0066FF]">
                01 // PROJECT OVERVIEW
              </div>
              <h2 className="text-xl font-display font-bold uppercase text-white">
                Scope & Architecture
              </h2>
              <p className="text-zinc-300 font-light leading-relaxed text-sm">
                {project.full_description}
              </p>
            </section>

            {/* The Challenge */}
            {project.challenge && (
              <section className="p-7 bg-[#111111] border-l-2 border-l-red-500 border border-white/10 space-y-3">
                <div className="text-[10px] font-mono uppercase tracking-[0.3em] text-red-400">
                  02 // THE CHALLENGE
                </div>
                <h3 className="text-lg font-display font-bold uppercase text-white">
                  Technical Hurdle
                </h3>
                <p className="text-xs sm:text-sm text-zinc-300 font-light leading-relaxed">
                  {project.challenge}
                </p>
              </section>
            )}

            {/* The Solution */}
            {project.solution && (
              <section className="p-7 bg-[#111111] border-l-2 border-l-[#0066FF] border border-white/10 space-y-3">
                <div className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#0066FF]">
                  03 // THE SOLUTION
                </div>
                <h3 className="text-lg font-display font-bold uppercase text-white">
                  Architectural Implementation
                </h3>
                <p className="text-xs sm:text-sm text-zinc-300 font-light leading-relaxed">
                  {project.solution}
                </p>
              </section>
            )}

            {/* Technical Highlights */}
            {project.architecture_highlights && project.architecture_highlights.length > 0 && (
              <section className="space-y-4">
                <div className="text-[10px] font-mono uppercase tracking-[0.3em] text-zinc-400">
                  04 // DELIVERABLES
                </div>
                <h3 className="text-lg font-display font-bold uppercase text-white">
                  Key Technical Features
                </h3>
                <ul className="space-y-3">
                  {project.architecture_highlights.map((highlight, i) => (
                    <li key={i} className="flex items-start gap-3 text-xs sm:text-sm text-zinc-300 font-light leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-[#0066FF] shrink-0 mt-0.5" />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Image Gallery */}
            {project.gallery_urls && project.gallery_urls.length > 0 && (
              <section className="space-y-4 pt-4">
                <div className="text-[10px] font-mono uppercase tracking-[0.3em] text-zinc-400">
                  05 // GALLERY
                </div>
                <h3 className="text-lg font-display font-bold uppercase text-white">
                  Interface Screen Archive
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {project.gallery_urls.map((imgUrl, i) => (
                    <div
                      key={i}
                      onClick={() => setActiveLightboxImg(imgUrl)}
                      className="group relative bg-zinc-900 border border-white/10 aspect-video cursor-pointer hover:border-[#0066FF] transition-all overflow-hidden"
                    >
                      <img
                        src={imgUrl}
                        alt={`${project.title} screenshot ${i + 1}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <div className="p-2 bg-black text-white text-[10px] font-mono uppercase tracking-widest flex items-center gap-1.5 border border-white/20">
                          <Maximize2 className="w-3.5 h-3.5 text-[#0066FF]" />
                          <span>Expand</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <div className="p-6 bg-[#111111] border border-white/10 space-y-4">
              <h4 className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#0066FF] flex items-center gap-2">
                <Layers className="w-3.5 h-3.5" />
                <span>Technologies Used</span>
              </h4>

              <div className="flex flex-wrap gap-1.5">
                {project.tech_stack.map((tech) => (
                  <span
                    key={tech}
                    className="px-2.5 py-1 text-[10px] font-mono uppercase tracking-wider bg-white/[0.04] text-zinc-300 border border-white/10"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-6 bg-[#111111] border border-white/10 space-y-4">
              <h4 className="text-base font-display font-bold uppercase text-white">
                Need a similar build?
              </h4>
              <p className="text-xs text-zinc-400 font-light leading-relaxed">
                I can help architect and deploy a custom web solution tailored specifically to your company's scale and timeline.
              </p>
              <Link
                to={`/contact?service=${encodeURIComponent(project.title)}`}
                className="w-full inline-block text-center py-3.5 px-4 text-[10px] uppercase tracking-[0.2em] font-mono font-bold bg-[#0066FF] hover:bg-blue-600 text-white transition-colors"
              >
                Inquire About This Stack
              </Link>
            </div>
          </div>
        </div>

        {/* Previous / Next Project Navigation Bar */}
        <div className="border-t border-white/10 pt-10 flex items-center justify-between gap-4">
          <Link
            to={`/projects/${prevProject.slug || prevProject.id}`}
            className="p-4 bg-[#111111] border border-white/10 hover:border-[#0066FF] transition-all flex items-center gap-3 text-left max-w-xs group"
          >
            <ChevronLeft className="w-4 h-4 text-[#0066FF] group-hover:-translate-x-1 transition-transform" />
            <div>
              <div className="text-[9px] font-mono uppercase tracking-widest text-zinc-400">Previous Case</div>
              <div className="text-xs font-bold uppercase text-white truncate group-hover:text-[#0066FF]">
                {prevProject.title}
              </div>
            </div>
          </Link>

          <Link
            to={`/projects/${nextProject.slug || nextProject.id}`}
            className="p-4 bg-[#111111] border border-white/10 hover:border-[#0066FF] transition-all flex items-center gap-3 text-right max-w-xs group"
          >
            <div>
              <div className="text-[9px] font-mono uppercase tracking-widest text-zinc-400">Next Case</div>
              <div className="text-xs font-bold uppercase text-white truncate group-hover:text-[#0066FF]">
                {nextProject.title}
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#0066FF] group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {activeLightboxImg && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveLightboxImg(null)}
              className="fixed inset-0 bg-black/90 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative max-w-5xl max-h-[90vh] z-10 overflow-hidden border border-white/20 shadow-2xl bg-black"
            >
              <button
                onClick={() => setActiveLightboxImg(null)}
                className="absolute top-4 right-4 p-2 bg-black/80 text-white hover:text-[#0066FF] border border-white/20 transition-colors z-20"
              >
                <X className="w-5 h-5" />
              </button>
              <img
                src={activeLightboxImg}
                alt="Case study screenshot enlarged"
                referrerPolicy="no-referrer"
                className="max-h-[85vh] w-auto object-contain"
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
