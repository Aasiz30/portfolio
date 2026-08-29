import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ExternalLink, Github, ArrowRight } from 'lucide-react';
import { Project } from '../types';

interface ProjectCardProps {
  project: Project;
  index?: number;
  priority?: boolean;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project, index = 0, priority = false }) => {
  const indexFormatted = String(index + 1).padStart(2, '0');

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, delay: index * 0.08 }}
      className="group relative bg-[#111111] border border-white/10 hover:border-[#0066FF]/60 transition-all duration-300 flex flex-col justify-between"
    >
      <div>
        {/* Editorial Top Bar with Index and Category */}
        <div className="px-5 py-3 border-b border-white/10 flex items-center justify-between bg-zinc-950/70 text-[10px] uppercase tracking-[0.25em] font-mono text-zinc-400">
          <span>{indexFormatted} // {project.category}</span>
          {project.featured && (
            <span className="text-[#0066FF] font-semibold">Featured</span>
          )}
        </div>

        {/* Cover Image Container */}
        <div className="relative aspect-16/10 overflow-hidden bg-zinc-900 border-b border-white/10">
          <img
            src={project.cover_image_url}
            alt={project.title}
            loading={priority ? 'eager' : 'lazy'}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out brightness-[0.82] group-hover:brightness-100"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />

          {/* Direct Quick External Actions */}
          <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
            {project.live_url && (
              <a
                href={project.live_url}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="p-2 bg-black/80 border border-white/20 text-zinc-300 hover:text-white hover:border-[#0066FF] transition-colors"
                title="Live Preview"
                aria-label={`Open live site for ${project.title}`}
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="p-2 bg-black/80 border border-white/20 text-zinc-300 hover:text-white hover:border-[#0066FF] transition-colors"
                title="GitHub Repo"
                aria-label={`View GitHub source for ${project.title}`}
              >
                <Github className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6">
          {/* Tech Stack Tags */}
          <div className="flex flex-wrap gap-1.5 mb-3.5">
            {project.tech_stack.slice(0, 3).map((tech) => (
              <span
                key={tech}
                className="text-[9px] uppercase tracking-widest text-[#0066FF] bg-blue-500/10 px-2 py-0.5 border border-blue-500/20 font-mono"
              >
                {tech}
              </span>
            ))}
            {project.tech_stack.length > 3 && (
              <span className="text-[9px] uppercase tracking-widest text-zinc-400 bg-white/[0.03] px-2 py-0.5 border border-white/10 font-mono">
                +{project.tech_stack.length - 3}
              </span>
            )}
          </div>

          <h3 className="font-display font-bold text-xl uppercase text-white group-hover:text-[#0066FF] transition-colors tracking-tight line-clamp-1 mb-2">
            {project.title}
          </h3>

          <p className="text-xs text-zinc-400 font-light leading-relaxed line-clamp-2">
            {project.short_description}
          </p>
        </div>
      </div>

      {/* Editorial Card Footer */}
      <div className="px-6 py-4 border-t border-white/10 bg-zinc-950/40 flex items-center justify-between">
        <span className="text-[10px] uppercase tracking-[0.2em] font-mono text-zinc-400">
          Case Study
        </span>
        <Link
          to={`/projects/${project.id}`}
          className="text-xs uppercase tracking-[0.2em] font-bold text-white group-hover:text-[#0066FF] flex items-center gap-1.5 transition-colors"
        >
          <span>Read More</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#0066FF] group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>
    </motion.div>
  );
};
