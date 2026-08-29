import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  FileDown, 
  MapPin, 
  Mail, 
  Briefcase, 
  Terminal, 
  Code2
} from 'lucide-react';
import { MOCK_EXPERIENCE, SKILL_CATEGORIES } from '../data/seed';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { PageHeader } from '../components/PageHeader';
import { ResumeModal } from '../components/ResumeModal';
import { Link } from 'react-router-dom';

export const AboutPage: React.FC = () => {
  const { settings } = useSiteSettings();
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);

  // Default 2D cartoon male developer avatar
  const currentAvatar = settings.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=AshishDeveloper&clothing=graphicShirt&clothesColor=262e33&skinColor=edb98a&hairColor=2c1b18&facialHairProbability=100&facialHair=beardLight&top=shortHairShortFlat&backgroundColor=0d1117';

  useEffect(() => {
    document.title = `About ${settings.name} | Background & Engineering Philosophy`;
  }, [settings.name]);

  const coreValues = [
    {
      title: "Performance Is a Core Feature",
      desc: "Speed is never an afterthought. Every byte shipped, every database index chosen, and every animation frame rendered is engineered for zero perceptible latency."
    },
    {
      title: "Design-Code Parity",
      desc: "Great software emerges when engineering honors visual aesthetics. I bring Figma designs to life with pixel-exact fidelity and smooth kinetic states."
    },
    {
      title: "Pragmatic Architecture",
      desc: "No over-engineering for the sake of complexity. I choose battle-tested tools (TypeScript, React, PostgreSQL/Supabase) that scale reliably without friction."
    },
    {
      title: "Radical Transparency",
      desc: "Client partnerships thrive on clear communication. Regular milestone demos, transparent asynchronous updates, and clean documentation come standard."
    }
  ];

  return (
    <div className="relative pb-24">
      {/* Editorial Header */}
      <PageHeader
        badge="Profile & Methodology"
        title="Engineering with precision,"
        accentTitle="obsessed with craft."
        subtitle={`${settings.title} with experience transforming ambitious product concepts into high-converting digital realities.`}
      />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 space-y-24">
        
        {/* 1. BIO & PORTRAIT SECTION */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Portrait Column */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md">
              <div className="relative bg-[#111111] border border-white/10 p-4 shadow-2xl group">
                
                <div className="relative aspect-4/5 overflow-hidden bg-zinc-950 border border-white/10 flex items-center justify-center">
                  <img
                    src={currentAvatar}
                    alt={settings.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-all duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80 pointer-events-none" />
                  
                  {/* Floating Bio Label */}
                  <div className="absolute bottom-4 left-4 right-4 p-4 bg-black/80 backdrop-blur-md border border-white/10">
                    <div className="font-display font-bold uppercase tracking-tight text-white text-base flex items-center justify-between">
                      <span>{settings.name}</span>
                      <span className="text-[9px] font-mono font-normal uppercase text-[#0066FF] bg-[#0066FF]/10 px-1.5 py-0.5 border border-[#0066FF]/20">
                        Lead Engineer
                      </span>
                    </div>
                    <div className="text-[11px] text-[#0066FF] font-mono flex items-center gap-1.5 mt-1 uppercase tracking-wider">
                      <MapPin className="w-3.5 h-3.5" />
                      <span>{settings.location}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-zinc-400 font-mono uppercase tracking-wider">
                  <span>EXP: {settings.experience_years || '1'} Year</span>
                  <span className="text-[#0066FF]">{settings.projects_completed || '1'} Shipped Platform</span>
                </div>
              </div>
            </div>
          </div>

          {/* Narrative Content Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center gap-4">
              <span className="h-[1px] w-8 bg-[#0066FF]" />
              <span className="text-[10px] uppercase tracking-[0.4em] text-zinc-400 font-mono">
                {settings.title}
              </span>
            </div>

            <h2 className="font-display font-black text-2xl sm:text-4xl text-white uppercase tracking-tight leading-tight">
              Building at the intersection of aesthetic beauty and resilient engineering.
            </h2>

            <div className="space-y-4 text-zinc-300 text-sm sm:text-base font-light leading-relaxed">
              <p>
                I am a full-stack engineer and digital architect based in {settings.location}, collaborating with high-growth startups, boutique design studios, and visionary founders across North America, Europe, and Asia-Pacific.
              </p>
              <p>
                My background spans the entire digital product cycle: from crafting clean Figma design tokens and implementing responsive dark UI components with Tailwind CSS, to architecting low-latency server APIs, managing relational schemas in PostgreSQL/Supabase, and automating CI/CD deployments.
              </p>
              <p>
                Whether partnering as an embedded lead frontend architect for an upcoming product launch or engineering an end-to-end full-stack web application from scratch, I focus relentlessly on code quality, velocity, and business outcomes.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="pt-4 flex flex-wrap items-center gap-4">
              <button
                type="button"
                id="btn-download-resume"
                onClick={() => setIsResumeModalOpen(true)}
                className="bg-[#0066FF] text-white px-8 py-4 text-[11px] uppercase tracking-[0.2em] font-bold hover:bg-blue-600 transition-colors shadow-lg shadow-blue-500/20 flex items-center gap-2 cursor-pointer"
              >
                <FileDown className="w-4 h-4" />
                <span>View & Download Resume</span>
              </button>

              <Link
                to="/contact"
                className="border border-white/20 text-white px-8 py-4 text-[11px] uppercase tracking-[0.2em] font-bold hover:bg-white hover:text-black transition-colors flex items-center gap-2"
              >
                <Mail className="w-4 h-4 text-[#0066FF]" />
                <span>Get in Touch</span>
              </Link>
            </div>
          </div>
        </section>

        {/* 2. CAREER TIMELINE */}
        <section className="border-t border-white/10 pt-16">
          <div className="max-w-3xl mb-12">
            <div className="flex items-center gap-4 mb-3">
              <span className="h-[1px] w-8 bg-[#0066FF]" />
              <span className="text-[10px] uppercase tracking-[0.4em] text-zinc-400 font-mono">
                Career Archive
              </span>
            </div>
            <h2 className="font-display font-black text-3xl sm:text-4xl text-white uppercase tracking-tight">
              Experience & Milestones
            </h2>
          </div>

          <div className="space-y-8 relative before:absolute before:inset-0 before:left-4 before:w-[1px] before:bg-white/10 md:before:left-1/2 md:before:-translate-x-1/2">
            {MOCK_EXPERIENCE.map((exp, idx) => {
              const isEven = idx % 2 === 0;
              return (
                <div
                  key={exp.id}
                  className={`relative flex flex-col md:flex-row items-start ${
                    isEven ? 'md:flex-row-reverse' : ''
                  }`}
                >
                  {/* Timeline Node */}
                  <div className="absolute left-4 -translate-x-1/2 md:left-1/2 top-5 w-3 h-3 bg-[#0066FF] border-2 border-black z-10" />

                  {/* Content Box */}
                  <div className="w-full md:w-[46%] pl-10 md:pl-0">
                    <div className="p-7 bg-[#111111] border border-white/10 hover:border-[#0066FF] transition-all">
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="text-[10px] font-mono uppercase tracking-widest text-[#0066FF] bg-blue-500/10 px-2.5 py-1 border border-blue-500/20">
                          {exp.period}
                        </span>
                        <span className="text-[10px] text-zinc-400 font-mono uppercase tracking-wider">{exp.location}</span>
                      </div>

                      <h3 className="text-lg font-display font-bold uppercase text-white">
                        {exp.role}
                      </h3>
                      <div className="text-xs font-mono text-[#0066FF] mb-3 uppercase tracking-wider">
                        {exp.company}
                      </div>

                      <p className="text-xs text-zinc-400 font-light leading-relaxed mb-4">
                        {exp.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5">
                        {exp.technologies.map((t) => (
                          <span
                            key={t}
                            className="text-[9px] font-mono uppercase tracking-widest px-2 py-0.5 bg-white/[0.03] text-zinc-300 border border-white/10"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 3. CORE PRINCIPLES */}
        <section className="border-t border-white/10 pt-16">
          <div className="mb-14 max-w-2xl">
            <div className="flex items-center gap-4 mb-3">
              <span className="h-[1px] w-8 bg-[#0066FF]" />
              <span className="text-[10px] uppercase tracking-[0.4em] text-zinc-400 font-mono">
                Principles
              </span>
            </div>
            <h2 className="font-display font-black text-3xl sm:text-4xl text-white uppercase tracking-tight">
              Engineering Values
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            {coreValues.map((val, i) => (
              <div
                key={val.title}
                className="p-8 bg-[#111111] border border-white/10 hover:border-[#0066FF] transition-all"
              >
                <div className="text-[10px] font-mono text-[#0066FF] mb-3 uppercase tracking-[0.3em]">
                  0{i + 1} // PRINCIPLE
                </div>
                <h3 className="font-display font-bold text-xl uppercase text-white mb-3">
                  {val.title}
                </h3>
                <p className="text-xs sm:text-sm text-zinc-400 font-light leading-relaxed">
                  {val.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. TECHNICAL SKILLS BREAKDOWN */}
        <section className="border-t border-white/10 pt-16">
          <div className="mb-12 max-w-2xl">
            <div className="flex items-center gap-4 mb-3">
              <span className="h-[1px] w-8 bg-[#0066FF]" />
              <span className="text-[10px] uppercase tracking-[0.4em] text-zinc-400 font-mono">
                Capabilities
              </span>
            </div>
            <h2 className="font-display font-black text-3xl sm:text-4xl text-white uppercase tracking-tight">
              Skills & Technical Mastery
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {SKILL_CATEGORIES.map((category) => (
              <div
                key={category.title}
                className="p-8 bg-[#111111] border border-white/10 flex flex-col justify-between"
              >
                <div>
                  <h3 className="font-display font-bold text-lg uppercase text-white mb-1">
                    {category.title}
                  </h3>
                  <p className="text-xs text-zinc-400 mb-6 font-light">{category.description}</p>

                  <div className="space-y-4">
                    {category.skills.map((skill) => (
                      <div key={skill.name}>
                        <div className="flex justify-between text-xs font-mono mb-1.5">
                          <span className={skill.highlight ? 'text-white font-bold' : 'text-zinc-400'}>
                            {skill.name}
                          </span>
                          <span className="text-[#0066FF] font-semibold">{skill.level}%</span>
                        </div>
                        <div className="w-full h-1 bg-zinc-800">
                          <div
                            className={`h-full ${skill.highlight ? 'bg-[#0066FF]' : 'bg-zinc-600'}`}
                            style={{ width: `${skill.level}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

      </div>

      {/* Resume Modal */}
      <ResumeModal
        isOpen={isResumeModalOpen}
        onClose={() => setIsResumeModalOpen(false)}
      />
    </div>
  );
};
