import React from 'react';
import { Link } from 'react-router-dom';
import { Github, Facebook, Twitter, Mail, ArrowUp } from 'lucide-react';
import { useSiteSettings } from '../context/SiteSettingsContext';

export const Footer: React.FC = () => {
  const { settings } = useSiteSettings();
  const accent = settings.accent_color || '#0066FF';

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navLinks = [
    { label: 'Home', path: '/' },
    { label: 'About', path: '/about' },
    { label: 'Projects', path: '/projects' },
    { label: 'Services', path: '/services' },
    { label: 'Proof', path: '/proof' },
    { label: 'Templates', path: '/templates' },
    { label: 'Studio', path: '/account' },
    { label: 'Contact', path: '/contact' },
  ];

  return (
    <footer id="main-footer" className="relative border-t border-white/10 bg-[#0A0A0A] pt-16 pb-12 overflow-hidden">
      {/* Top Accent Line */}
      <div className="absolute top-0 left-0 w-32 h-[2px]" style={{ backgroundColor: accent }} />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-14 border-b border-white/10">
          {/* Col 1: Bio & Branding */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex flex-col">
              <span className="font-display font-bold text-2xl tracking-tighter uppercase text-white">
                Ashish <span className="text-zinc-600">/</span> Shahi
              </span>
              <span className="text-[10px] uppercase tracking-[0.3em] font-mono" style={{ color: accent }}>
                {settings.title}
              </span>
            </div>

            <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed max-w-sm font-light">
              {settings.role_subtitle}. Architecting digital products with precision, performance, and editorial craft.
            </p>

            <div className="pt-2 flex items-center gap-3">
              <a
                href={settings.social_github || 'https://github.com'}
                target="_blank"
                rel="noreferrer"
                className="p-2.5 bg-zinc-900 border border-white/10 text-zinc-400 hover:text-white transition-all text-xs font-mono uppercase"
                aria-label="GitHub Profile"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href={settings.social_facebook || 'https://facebook.com'}
                target="_blank"
                rel="noreferrer"
                className="p-2.5 bg-zinc-900 border border-white/10 text-zinc-400 hover:text-white transition-all text-xs font-mono uppercase"
                aria-label="Facebook Profile"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href={settings.social_twitter || 'https://twitter.com'}
                target="_blank"
                rel="noreferrer"
                className="p-2.5 bg-zinc-900 border border-white/10 text-zinc-400 hover:text-white transition-all text-xs font-mono uppercase"
                aria-label="Twitter Profile"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href={`mailto:${settings.email}`}
                className="p-2.5 bg-zinc-900 border border-white/10 text-zinc-400 hover:text-white transition-all"
                aria-label="Email Contact"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Col 2: Navigation Links */}
          <div className="md:col-span-3 space-y-4">
            <h4 className="text-[10px] font-mono uppercase tracking-[0.3em] text-zinc-400">
              Navigation Index
            </h4>
            <ul className="space-y-2.5 text-xs uppercase tracking-[0.2em] font-medium">
              {navLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.path}
                    className="text-zinc-400 hover:text-white hover:pl-1 transition-all inline-block"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Location & Availability Summary */}
          <div className="md:col-span-4 space-y-4">
            <h4 className="text-[10px] font-mono uppercase tracking-[0.3em] text-zinc-400">
              Location & Availability
            </h4>
            <div className="p-4 bg-zinc-900/60 border border-white/10 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-400 uppercase tracking-wider text-[10px]">Headquarters</span>
                <span className="text-white font-medium">{settings.location}</span>
              </div>
              <div className="flex items-center justify-between text-xs border-t border-white/10 pt-2.5">
                <span className="text-zinc-400 uppercase tracking-wider text-[10px]">Status</span>
                <span className="font-mono text-[11px] uppercase tracking-wider font-semibold" style={{ color: accent }}>
                  {settings.availability_status}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] uppercase tracking-[0.25em] text-zinc-400 font-mono">
          <div>
            © {new Date().getFullYear()} {settings.name}. All Rights Reserved.
          </div>

          <div className="flex items-center gap-6">
            <span className="text-zinc-400">Based in Kathmandu, Nepal</span>
            <button
              onClick={scrollToTop}
              className="flex items-center gap-1 text-zinc-400 hover:text-white transition-colors cursor-pointer"
              aria-label="Scroll to top"
            >
              <span>Back To Top</span>
              <ArrowUp className="w-3.5 h-3.5" style={{ color: accent }} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
