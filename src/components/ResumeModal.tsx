import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Download, Mail, MapPin, Printer } from 'lucide-react';
import { PERSONAL_INFO, MOCK_EXPERIENCE, SKILL_CATEGORIES } from '../data/mockData';

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ResumeModal: React.FC<ResumeModalProps> = ({ isOpen, onClose }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/85 backdrop-blur-md"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 15 }}
            transition={{ duration: 0.3 }}
            className="relative w-full max-w-4xl max-h-[90vh] bg-[#0A0A0A] border border-white/10 shadow-2xl overflow-hidden flex flex-col z-10 my-auto"
          >
            {/* Header Actions */}
            <div className="px-6 py-4 border-b border-white/10 bg-[#111111] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="w-2 h-2 bg-[#0066FF]" />
                <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-zinc-300">
                  Curriculum Vitae // {PERSONAL_INFO.name}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-black border border-white/10 hover:border-white/30 text-[10px] uppercase tracking-wider font-mono text-zinc-300 transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-zinc-400" />
                  <span>Print</span>
                </button>

                <a
                  href="#download-cv"
                  onClick={(e) => {
                    e.preventDefault();
                    window.print();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-[#0066FF] hover:bg-blue-600 text-[10px] uppercase tracking-wider font-mono font-bold text-white transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </a>

                <button
                  type="button"
                  onClick={onClose}
                  className="p-1.5 text-zinc-400 hover:text-white hover:bg-white/10 transition-colors ml-2 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Printable & Scrollable Content */}
            <div className="p-6 sm:p-10 overflow-y-auto space-y-8 print:p-0 print:text-black">
              {/* Profile Intro */}
              <div className="border-b border-white/10 pb-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-3xl font-display font-black uppercase text-white tracking-tight">
                      {PERSONAL_INFO.name}
                    </h2>
                    <p className="text-[#0066FF] font-mono text-xs uppercase tracking-widest mt-1">
                      {PERSONAL_INFO.title} • {PERSONAL_INFO.roleSubtitle}
                    </p>
                  </div>
                  
                  <div className="text-xs space-y-1 font-mono text-zinc-400">
                    <div className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-[#0066FF]" />
                      <span>{PERSONAL_INFO.email}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#0066FF]" />
                      <span>{PERSONAL_INFO.location}</span>
                    </div>
                  </div>
                </div>

                <p className="mt-4 text-xs sm:text-sm text-zinc-300 font-light leading-relaxed">
                  Full-stack software developer with 1 year of experience delivering robust web applications, high-performance UI systems, and scalable cloud databases for high-growth businesses and global founders.
                </p>
              </div>

              {/* Experience Section */}
              <div className="space-y-4">
                <h3 className="text-xs font-mono uppercase tracking-[0.3em] text-[#0066FF]">
                  01 // Professional Experience
                </h3>
                <div className="space-y-4">
                  {MOCK_EXPERIENCE.map((exp) => (
                    <div
                      key={exp.id}
                      className="p-5 bg-[#111111] border border-white/10 space-y-2"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                        <div className="font-bold text-sm uppercase text-white">
                          {exp.role} — <span className="text-[#0066FF]">{exp.company}</span>
                        </div>
                        <div className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider">
                          {exp.period} | {exp.location}
                        </div>
                      </div>
                      <p className="text-xs text-zinc-300 font-light leading-relaxed">
                        {exp.description}
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {exp.technologies.map((t) => (
                          <span
                            key={t}
                            className="text-[9px] font-mono uppercase px-2 py-0.5 bg-black text-zinc-400 border border-white/10"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Technical Capabilities */}
              <div className="space-y-4">
                <h3 className="text-xs font-mono uppercase tracking-[0.3em] text-[#0066FF]">
                  02 // Technical Skills Matrix
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {SKILL_CATEGORIES.map((cat) => (
                    <div key={cat.title} className="p-4 bg-[#111111] border border-white/10">
                      <div className="text-xs uppercase font-bold text-white mb-2">
                        {cat.title}
                      </div>
                      <ul className="space-y-1 text-xs text-zinc-400 font-mono">
                        {cat.skills.map((s) => (
                          <li key={s.name} className="flex justify-between">
                            <span>{s.name}</span>
                            <span className="text-zinc-400">{s.level}%</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
