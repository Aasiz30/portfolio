import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Mail, ArrowUp } from 'lucide-react';
import { useSiteSettings } from '../context/SiteSettingsContext';

// Helper to format WhatsApp direct wa.me chat link
const formatWhatsAppUrl = (phoneOrNumber?: string): string => {
  if (!phoneOrNumber) return 'https://wa.me/9779800000000';
  if (phoneOrNumber.startsWith('http://') || phoneOrNumber.startsWith('https://')) {
    return phoneOrNumber;
  }
  const cleanNumber = phoneOrNumber.replace(/[^0-9]/g, '');
  return `https://wa.me/${cleanNumber}`;
};

export const Footer: React.FC = () => {
  const { settings } = useSiteSettings();
  const accent = settings.accent_color || '#0066FF';
  const email = settings.contact_email || settings.email || 'ashish.thakuree.dev@gmail.com';
  const whatsAppUrl = formatWhatsAppUrl(settings.whatsapp_number);
  const facebookUrl = settings.facebook_url || 'https://facebook.com';
  const instagramUrl = settings.instagram_url || 'https://instagram.com';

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

            {/* Direct Contact & Social Channels (Strictly WhatsApp, Facebook, Instagram, Email) */}
            <div className="pt-2 flex items-center gap-2.5">
              {/* 1. WhatsApp */}
              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 bg-zinc-900 border border-white/10 text-zinc-400 hover:text-emerald-400 hover:border-emerald-500/40 transition-all text-xs font-mono uppercase"
                aria-label="Direct WhatsApp Chat"
                title="Chat on WhatsApp"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.301-.15-1.781-.878-2.057-.978-.276-.1-.477-.15-.678.15-.2.301-.778.978-.953 1.179-.176.2-.351.226-.652.075-.301-.15-1.272-.469-2.423-1.496-.896-.799-1.501-1.786-1.677-2.087-.176-.301-.019-.464.132-.614.136-.135.301-.351.452-.527.15-.176.2-.301.301-.502.101-.2.05-.376-.025-.526-.075-.15-.678-1.634-.928-2.238-.244-.588-.492-.508-.678-.517-.176-.008-.377-.01-.578-.01s-.527.075-.803.376c-.276.301-1.054 1.03-1.054 2.512 0 1.482 1.079 2.914 1.23 3.115.15.2 2.122 3.24 5.14 4.544.718.311 1.279.496 1.716.635.721.23 1.377.197 1.896.12.578-.087 1.781-.728 2.032-1.431.251-.703.251-1.305.176-1.431-.076-.126-.277-.201-.578-.351zM12.04 2C6.516 2 2.028 6.486 2.028 12c0 1.98.577 3.824 1.573 5.378L2 22l4.781-1.543A9.957 9.957 0 0 0 12.04 22c5.524 0 10.012-4.486 10.012-10S17.564 2 12.04 2z"/>
                </svg>
              </a>

              {/* 2. Facebook */}
              <a
                href={facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 bg-zinc-900 border border-white/10 text-zinc-400 hover:text-blue-400 hover:border-blue-500/40 transition-all text-xs font-mono uppercase"
                aria-label="Facebook Page"
                title="Facebook Page"
              >
                <Facebook className="w-4 h-4" />
              </a>

              {/* 3. Instagram */}
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 bg-zinc-900 border border-white/10 text-zinc-400 hover:text-pink-400 hover:border-pink-500/40 transition-all text-xs font-mono uppercase"
                aria-label="Instagram Profile"
                title="Instagram Profile"
              >
                <Instagram className="w-4 h-4" />
              </a>

              {/* 4. Email */}
              <a
                href={`mailto:${email}?subject=Inquiry%20from%20Portfolio%20Website`}
                className="p-2.5 bg-zinc-900 border border-white/10 text-zinc-400 hover:text-white hover:border-white/40 transition-all"
                aria-label="Send Direct Email"
                title="Send Email"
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
