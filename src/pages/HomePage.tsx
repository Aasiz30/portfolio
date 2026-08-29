import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  ArrowRight, 
  Code2, 
  Layers, 
  ShieldCheck, 
  ExternalLink, 
  Star, 
  ArrowUpRight,
  Zap,
  Globe,
  Briefcase,
  ChevronRight
} from 'lucide-react';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { Project, Testimonial } from '../types';
import { getProjects, getTestimonials } from '../services/api';
import { ProjectCard } from '../components/ProjectCard';

export const HomePage: React.FC = () => {
  const { settings } = useSiteSettings();
  const [featuredProjects, setFeaturedProjects] = useState<Project[]>([]);
  const [totalProjectsCount, setTotalProjectsCount] = useState(6);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeHeroIndex, setActiveHeroIndex] = useState(0);

  const loadHomeData = async () => {
    try {
      const [projectsData, allProjects, testData] = await Promise.all([
        getProjects({ featuredOnly: true }),
        getProjects(),
        getTestimonials()
      ]);
      setFeaturedProjects(projectsData.length > 0 ? projectsData : allProjects.slice(0, 3));
      setTotalProjectsCount(allProjects.length);
      setTestimonials(testData);
    } catch (err) {
      console.error('Failed to load home page data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = `${settings.name} | ${settings.title}`;
    loadHomeData();

    const handleDataChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (!customEvent.detail || customEvent.detail.key === 'ashish_portfolio_projects_v1') {
        loadHomeData();
      }
    };
    window.addEventListener('supabase_data_changed', handleDataChange);
    return () => window.removeEventListener('supabase_data_changed', handleDataChange);
  }, [settings.name, settings.title]);

  const marqueeSkills = [
    'React 19', 'TypeScript', 'Tailwind CSS', 'Next.js', 'Node.js', 
    'Supabase', 'PostgreSQL', 'Framer Motion', 'GraphQL', 'REST APIs', 
    'Docker', 'Figma', 'WebSockets', 'Stripe', 'Headless Shopify'
  ];

  const currentHeroProject = featuredProjects[activeHeroIndex] || {
    id: 'zenith-alpha',
    title: 'Zenith Alpha',
    category: 'Fintech',
    short_description: 'A comprehensive trading dashboard with real-time data visualization and secure Supabase integration.',
    cover_image_url: 'https://images.unsplash.com/photo-1642543492481-44e81e3914a7?q=80&w=1200&auto=format&fit=crop'
  };

  const nextHeroProject = featuredProjects[(activeHeroIndex + 1) % (featuredProjects.length || 1)];

  return (
    <div className="relative pt-24 sm:pt-28 pb-20 overflow-hidden">
      
      {/* 1. EDITORIAL SPLIT HERO SECTION */}
      <section className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 pt-8 pb-16 sm:pb-24">
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-stretch">
          
          {/* Left 8-Columns: Monumental Headline & Narrative */}
          <div className="lg:col-span-8 flex flex-col justify-center lg:pr-8">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="mb-6 flex items-center gap-4"
            >
              <span className="h-[1px] w-12 bg-[#0066FF]" />
              <span className="text-[10px] uppercase tracking-[0.4em] text-zinc-400 font-mono font-medium">
                {settings.title}
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-5xl sm:text-7xl lg:text-[92px] leading-[0.88] font-black uppercase tracking-tighter mb-8 font-display text-white"
            >
              Ashish<br />
              <span className="text-zinc-700">Shahi</span><br />
              Thakuree
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-base sm:text-lg text-zinc-400 max-w-xl font-light leading-relaxed mb-10"
            >
              {settings.role_subtitle || 'Architecting digital experiences with precision and purpose. Specialized in high-performance web applications using React, Node, and Supabase.'}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-wrap gap-4 sm:gap-6"
            >
              <Link
                to="/projects"
                id="hero-cta-projects"
                className="bg-[#0066FF] text-white px-8 sm:px-10 py-4 sm:py-5 text-[11px] uppercase tracking-[0.2em] font-bold hover:bg-blue-600 transition-colors shadow-lg shadow-blue-500/20"
              >
                View Projects
              </Link>
              <Link
                to="/contact"
                id="hero-cta-contact"
                className="border border-white/20 text-white px-8 sm:px-10 py-4 sm:py-5 text-[11px] uppercase tracking-[0.2em] font-bold hover:bg-white hover:text-black transition-colors"
              >
                Get In Touch
              </Link>
            </motion.div>

            {/* Metrics Ticker */}
            <div className="mt-14 pt-8 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-6 text-left">
              <div>
                <div className="text-2xl sm:text-3xl font-display font-black text-white">{settings.experience_years || '1'}</div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 mt-1">Year Building</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-display font-black text-[#0066FF]">{settings.projects_completed || totalProjectsCount}</div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 mt-1">Shipped App</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-display font-black text-white">{settings.client_satisfaction || '99%'}</div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 mt-1">Satisfaction</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-display font-black text-[#0066FF]">&lt;50ms</div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-zinc-400 mt-1">Avg Latency</div>
              </div>
            </div>
          </div>

          {/* Right 4-Columns: Editorial Featured Work Showcase */}
          <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-white/10 pt-8 lg:pt-0 lg:pl-10 flex flex-col justify-between">
            <div>
              <div className="flex items-baseline justify-between mb-6 pb-2 border-b border-white/10">
                <h3 className="text-[10px] uppercase tracking-[0.3em] text-zinc-400 font-mono">
                  Featured Work
                </h3>
                <span className="text-[11px] text-zinc-400 font-mono italic">
                  0{activeHeroIndex + 1} / 0{Math.max(featuredProjects.length, 1)}
                </span>
              </div>

              {/* Active Hero Project Card */}
              <div className="group relative mb-6">
                <div className="bg-zinc-900 aspect-4/5 w-full mb-4 relative overflow-hidden border border-white/10">
                  <img
                    src={currentHeroProject.cover_image_url}
                    alt={currentHeroProject.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out brightness-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
                  
                  <div className="absolute bottom-6 left-6 right-6">
                    <span className="text-[9px] uppercase tracking-widest text-[#0066FF] bg-blue-500/10 px-2 py-1 mb-2 inline-block border border-blue-500/20 font-mono">
                      {currentHeroProject.category}
                    </span>
                    <h4 className="text-xl sm:text-2xl font-display font-bold uppercase text-white tracking-tight">
                      {currentHeroProject.title}
                    </h4>
                  </div>
                </div>

                <p className="text-xs text-zinc-400 font-light leading-relaxed">
                  {currentHeroProject.short_description}
                </p>

                <div className="mt-3">
                  <Link
                    to={`/projects/${currentHeroProject.id}`}
                    className="text-xs uppercase tracking-[0.2em] font-bold text-[#0066FF] hover:text-white flex items-center gap-1.5 transition-colors"
                  >
                    <span>View Case Study</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Next Project & Ticks */}
            <div className="flex flex-col gap-4 pt-4 border-t border-white/10">
              {nextHeroProject && (
                <button
                  type="button"
                  onClick={() => setActiveHeroIndex((prev) => (prev + 1) % (featuredProjects.length || 1))}
                  className="flex justify-between items-end text-left group cursor-pointer"
                >
                  <span className="text-[10px] uppercase tracking-widest text-zinc-400 group-hover:text-zinc-200">
                    Next Project
                  </span>
                  <span className="text-xs uppercase tracking-wider font-semibold text-white group-hover:text-[#0066FF] flex items-center gap-1">
                    {nextHeroProject.title}
                    <ChevronRight className="w-3.5 h-3.5 text-[#0066FF]" />
                  </span>
                </button>
              )}

              {/* Progress Ticks */}
              <div className="flex gap-2.5 mt-2">
                {featuredProjects.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveHeroIndex(i)}
                    className={`h-[2px] transition-all cursor-pointer ${
                      activeHeroIndex === i ? 'w-8 bg-white' : 'w-8 bg-white/20 hover:bg-white/40'
                    }`}
                    aria-label={`View project slide ${i + 1}`}
                  />
                ))}
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* 2. TECH STACK TICKER */}
      <section className="py-6 border-y border-white/10 bg-[#0c0c0c] overflow-hidden relative">
        <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.3em] text-zinc-400 justify-center mb-3">
          <span>Core Engineering Stack & Integrations</span>
        </div>

        <div className="flex space-x-6 overflow-hidden whitespace-nowrap mask-[linear-gradient(to_right,transparent,white_15%,white_85%,transparent)]">
          <div className="flex space-x-6 animate-[marquee_25s_linear_infinite]">
            {[...marqueeSkills, ...marqueeSkills].map((skill, index) => (
              <span
                key={`${skill}-${index}`}
                className="inline-flex items-center gap-2 px-4 py-1.5 bg-zinc-900 border border-white/10 text-xs font-mono uppercase tracking-wider text-zinc-300 hover:text-white hover:border-[#0066FF] transition-colors"
              >
                <span className="w-1.5 h-1.5 bg-[#0066FF]" />
                {skill}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 3. FEATURED PROJECTS CATALOG */}
      <section className="py-24 max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 relative">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 pb-4 border-b border-white/10">
          <div>
            <div className="flex items-center gap-4 mb-2">
              <span className="h-[1px] w-8 bg-[#0066FF]" />
              <span className="text-[10px] uppercase tracking-[0.4em] text-zinc-400 font-mono">
                Selected Archive
              </span>
            </div>
            <h2 className="font-display font-black text-3xl sm:text-4xl text-white uppercase tracking-tight">
              Featured Case Studies
            </h2>
          </div>

          <Link
            to="/projects"
            className="text-xs uppercase tracking-[0.2em] font-bold text-white hover:text-[#0066FF] flex items-center gap-2 border border-white/20 hover:border-[#0066FF] px-6 py-3 transition-colors self-start md:self-auto"
          >
            <span>View All Projects ({totalProjectsCount})</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#0066FF]" />
          </Link>
        </div>

        {/* Projects Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-zinc-900/50 border border-white/10 p-6 animate-pulse h-96" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredProjects.map((project, idx) => (
              <ProjectCard key={project.id} project={project} index={idx} priority={idx === 0} />
            ))}
          </div>
        )}
      </section>

      {/* 4. THREE EDITORIAL PILLARS */}
      <section className="py-20 bg-[#0c0c0c] border-t border-white/10 relative">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="mb-14 max-w-2xl">
            <div className="flex items-center gap-4 mb-3">
              <span className="h-[1px] w-8 bg-[#0066FF]" />
              <span className="text-[10px] uppercase tracking-[0.4em] text-zinc-400 font-mono">
                Methodology
              </span>
            </div>
            <h2 className="font-display font-black text-3xl sm:text-4xl text-white uppercase tracking-tight">
              Crafted for Speed, Reliability & Precision
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 bg-[#111111] border border-white/10 hover:border-[#0066FF] transition-all">
              <div className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#0066FF] mb-4">
                01 // ARCHITECTURE
              </div>
              <h3 className="font-display font-bold text-xl uppercase text-white mb-3">
                Modern Full-Stack Systems
              </h3>
              <p className="text-xs sm:text-sm text-zinc-400 font-light leading-relaxed">
                Strongly-typed React/TypeScript interfaces coupled with Node/PostgreSQL backends. Built for scalability, testability, and future maintainability.
              </p>
            </div>

            <div className="p-8 bg-[#111111] border border-white/10 hover:border-[#0066FF] transition-all">
              <div className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#0066FF] mb-4">
                02 // DESIGN
              </div>
              <h3 className="font-display font-bold text-xl uppercase text-white mb-3">
                Bespoke Design Systems
              </h3>
              <p className="text-xs sm:text-sm text-zinc-400 font-light leading-relaxed">
                Tailored editorial aesthetics, high-contrast typography, and fluid responsive layouts that make products instantly memorable.
              </p>
            </div>

            <div className="p-8 bg-[#111111] border border-white/10 hover:border-[#0066FF] transition-all">
              <div className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#0066FF] mb-4">
                03 // VELOCITY
              </div>
              <h3 className="font-display font-bold text-xl uppercase text-white mb-3">
                Sub-Second Core Web Vitals
              </h3>
              <p className="text-xs sm:text-sm text-zinc-400 font-light leading-relaxed">
                95+ Lighthouse benchmark guarantee. Asset optimizations, zero layout shift, semantic markup, and rapid edge-cached loading.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. CLIENT ENDORSEMENTS */}
      <section className="py-24 max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="mb-14 max-w-2xl">
          <div className="flex items-center gap-4 mb-3">
            <span className="h-[1px] w-8 bg-[#0066FF]" />
            <span className="text-[10px] uppercase tracking-[0.4em] text-zinc-400 font-mono">
              Client Feedback
            </span>
          </div>
          <h2 className="font-display font-black text-3xl sm:text-4xl text-white uppercase tracking-tight">
            Trusted by Product Leaders
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((test, idx) => (
            <div
              key={test.id}
              className="p-8 bg-[#111111] border border-white/10 flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">
                  Review // 0{idx + 1}
                </div>
                <p className="text-xs sm:text-sm text-zinc-300 font-light leading-relaxed italic">
                  "{test.quote}"
                </p>
              </div>

              <div className="pt-6 mt-6 border-t border-white/10 flex items-center gap-3">
                <img
                  src={test.avatar_url}
                  alt={test.name}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 object-cover border border-white/20"
                />
                <div>
                  <div className="text-xs uppercase font-bold text-white tracking-wider">{test.name}</div>
                  <div className="text-[11px] font-mono text-zinc-400">
                    {test.role}, <span className="text-[#0066FF]">{test.company}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. BOTTOM EDITORIAL CALL TO ACTION */}
      <section className="py-12 max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="relative bg-[#111111] border border-white/10 p-10 sm:p-16 text-center">
          <div className="absolute top-0 left-0 w-24 h-[2px] bg-[#0066FF]" />
          
          <div className="max-w-2xl mx-auto space-y-6">
            <span className="text-[10px] font-mono uppercase tracking-[0.4em] text-[#0066FF]">
              Start Collaboration
            </span>
            <h2 className="font-display font-black text-3xl sm:text-5xl text-white uppercase tracking-tighter">
              Ready to Architect Your Next Product?
            </h2>
            <p className="text-sm text-zinc-400 font-light leading-relaxed max-w-xl mx-auto">
              Accepting select client bookings for full SaaS systems, web applications, and technical consulting.
            </p>
            <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
              <Link
                to="/contact"
                className="bg-[#0066FF] text-white px-10 py-4 text-[11px] uppercase tracking-[0.2em] font-bold hover:bg-blue-600 transition-colors shadow-lg shadow-blue-500/20"
              >
                Initiate Project
              </Link>
              <Link
                to="/services"
                className="border border-white/20 text-white px-10 py-4 text-[11px] uppercase tracking-[0.2em] font-bold hover:bg-white hover:text-black transition-colors"
              >
                Review Pricing & Tiers
              </Link>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};
