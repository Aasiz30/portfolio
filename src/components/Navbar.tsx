import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Menu, 
  X, 
  ArrowUpRight, 
  Sparkles, 
  Code2, 
  Briefcase, 
  User, 
  Mail, 
  Layers, 
  LogIn, 
  LogOut, 
  ShieldCheck, 
  ChevronDown,
  Sliders
} from 'lucide-react';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const { settings } = useSiteSettings();
  const { session, isAuthenticated, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile drawer and dropdown on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
  }, [location.pathname]);

  // Click outside to close user dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const accent = settings.accent_color || '#0066FF';

  const navLinks = [
    { name: 'Home', path: '/', icon: Code2 },
    { name: 'About', path: '/about', icon: User },
    { name: 'Projects', path: '/projects', icon: Briefcase },
    { name: 'Services', path: '/services', icon: Layers },
    { name: 'Templates', path: '/templates', icon: Briefcase },
    { name: 'Contact', path: '/contact', icon: Mail },
  ];

  const handleSignOut = async () => {
    await logout();
    setUserDropdownOpen(false);
    navigate('/');
  };

  const isAdmin = session?.user?.role === 'admin' || session?.user?.role === 'super_admin' || session?.user?.role === 'editor';

  return (
    <>
      <header
        id="main-navbar"
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-[#0A0A0A]/90 backdrop-blur-xl border-b border-white/10 shadow-2xl py-4'
            : 'bg-transparent py-6 sm:py-8'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="flex items-center justify-between">
            {/* Logo / Editorial Personal Brand */}
            <Link
              to="/"
              id="nav-logo"
              className="group flex flex-col focus:outline-hidden"
              aria-label="Ashish Shahi Thakuree - Home"
            >
              <span className="text-lg sm:text-xl font-bold tracking-tighter uppercase font-display text-white group-hover:text-zinc-300 transition-colors">
                Ashish <span className="text-zinc-500 font-normal">/</span> Shahi
              </span>
              <span className="text-[10px] uppercase tracking-[0.3em] font-mono font-medium" style={{ color: accent }}>
                Portfolio ©2024
              </span>
            </Link>

            {/* Desktop Editorial Navigation Links */}
            <nav className="hidden md:flex items-center gap-7 lg:gap-9 text-[11px] uppercase tracking-[0.2em] font-medium text-zinc-400">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.path || 
                  (link.path !== '/' && location.pathname.startsWith(link.path));

                return (
                  <NavLink
                    key={link.name}
                    to={link.path}
                    id={`nav-link-${link.name.toLowerCase()}`}
                    className={`relative py-1 transition-colors duration-200 ${
                      isActive
                        ? 'text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <span>{link.name}</span>
                    {isActive && (
                      <motion.div
                        layoutId="activeEditorialLine"
                        className="absolute bottom-0 left-0 right-0 h-[2px]"
                        style={{ backgroundColor: accent }}
                        transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                      />
                    )}
                  </NavLink>
                );
              })}
            </nav>

            {/* Right Action: Auth / User Dropdown & Get In Touch CTA */}
            <div className="flex items-center gap-3.5">
              {/* Authenticated User Dropdown or Login Button */}
              {isAuthenticated && session?.user ? (
                <div className="relative" ref={dropdownRef}>
                  <button
                    type="button"
                    onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                    className="flex items-center gap-2 p-1.5 pl-2.5 pr-2 bg-zinc-900 border border-white/10 hover:border-white/30 text-white text-xs transition-colors rounded-none focus:outline-hidden"
                  >
                    <div
                      className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white uppercase"
                      style={{ backgroundColor: accent }}
                    >
                      {session.user.name?.[0] || session.user.email?.[0] || 'U'}
                    </div>
                    <span className="hidden lg:inline text-[11px] font-mono text-zinc-300 max-w-[110px] truncate">
                      {session.user.name || session.user.email.split('@')[0]}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
                  </button>

                  <AnimatePresence>
                    {userDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-2 w-56 bg-[#111111] border border-white/10 shadow-2xl p-2 z-50 text-xs font-mono"
                      >
                        <div className="px-3 py-2 border-b border-white/10 mb-1">
                          <div className="text-[10px] text-zinc-500 uppercase tracking-wider">Signed in as</div>
                          <div className="text-white font-medium truncate">{session.user.email}</div>
                          {isAdmin && (
                            <span className="inline-block mt-1 text-[9px] px-1.5 py-0.5 bg-blue-500/20 text-blue-400 border border-blue-500/30">
                              Admin • {session.user.role}
                            </span>
                          )}
                        </div>

                        <Link
                          to="/account"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 text-zinc-300 hover:text-white hover:bg-white/5 transition-colors"
                        >
                          <Sliders className="w-3.5 h-3.5 text-zinc-400" />
                          <span>Customizer Studio</span>
                        </Link>

                        {isAdmin && (
                          <Link
                            to="/admin/dashboard"
                            onClick={() => setUserDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 text-zinc-300 hover:text-white hover:bg-white/5 transition-colors"
                          >
                            <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                            <span>Admin Console</span>
                          </Link>
                        )}

                        <button
                          type="button"
                          onClick={handleSignOut}
                          className="w-full flex items-center gap-2.5 px-3 py-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors text-left mt-1 border-t border-white/10"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link
                  to="/login"
                  id="nav-login-btn"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-zinc-900 border border-white/10 hover:border-white/30 text-zinc-300 hover:text-white text-[11px] uppercase tracking-[0.15em] font-mono transition-colors"
                >
                  <LogIn className="w-3 h-3" />
                  <span>Login</span>
                </Link>
              )}

              <Link
                to="/contact"
                id="nav-cta-contact"
                style={{ backgroundColor: accent }}
                className="hidden sm:inline-flex items-center gap-2 text-white px-5 py-2.5 text-[11px] uppercase tracking-[0.2em] font-bold hover:opacity-90 transition-all duration-200 shadow-lg active:scale-95"
              >
                <span>Get In Touch</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>

              {/* Mobile Hamburger Button */}
              <button
                type="button"
                id="mobile-menu-toggle"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 bg-zinc-900 border border-white/10 text-zinc-300 hover:text-white transition-colors focus:outline-hidden"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Slide-in Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/85 backdrop-blur-md z-40 md:hidden"
            />

            {/* Slide Drawer */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              className="fixed top-0 right-0 bottom-0 w-4/5 max-w-sm bg-[#0A0A0A] border-l border-white/10 z-50 p-8 flex flex-col justify-between shadow-2xl md:hidden overflow-y-auto"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-white/10">
                  <div className="flex flex-col">
                    <span className="text-lg font-bold tracking-tighter uppercase font-display text-white">
                      Ashish / Shahi
                    </span>
                    <span className="text-[10px] uppercase tracking-[0.3em] font-mono" style={{ color: accent }}>
                      Portfolio ©2024
                    </span>
                  </div>
                  <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-900 border border-white/10 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="py-6 space-y-2">
                  {navLinks.map((link) => {
                    const Icon = link.icon;
                    const isActive = location.pathname === link.path || 
                      (link.path !== '/' && location.pathname.startsWith(link.path));

                    return (
                      <NavLink
                        key={link.name}
                        to={link.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center gap-3.5 px-4 py-3 text-xs uppercase tracking-[0.2em] font-medium transition-all ${
                          isActive
                            ? 'bg-white/10 text-white border-l-2'
                            : 'text-zinc-400 hover:text-white hover:bg-white/[0.03]'
                        }`}
                        style={isActive ? { borderColor: accent } : {}}
                      >
                        <Icon className="w-4 h-4 text-zinc-400" />
                        <span>{link.name}</span>
                      </NavLink>
                    );
                  })}

                  {/* Mobile Account / Studio link */}
                  {isAuthenticated ? (
                    <NavLink
                      to="/account"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3.5 px-4 py-3 text-xs uppercase tracking-[0.2em] font-medium text-zinc-300 hover:text-white"
                    >
                      <Sliders className="w-4 h-4" style={{ color: accent }} />
                      <span>Customizer Studio</span>
                    </NavLink>
                  ) : (
                    <NavLink
                      to="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3.5 px-4 py-3 text-xs uppercase tracking-[0.2em] font-medium text-zinc-300 hover:text-white"
                    >
                      <LogIn className="w-4 h-4" style={{ color: accent }} />
                      <span>Sign In / Sign Up</span>
                    </NavLink>
                  )}
                </div>
              </div>

              <div className="pt-6 border-t border-white/10 space-y-4">
                {isAuthenticated && (
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="w-full flex items-center justify-center gap-2 py-2.5 bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono uppercase"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                )}

                <Link
                  to="/contact"
                  onClick={() => setMobileMenuOpen(false)}
                  style={{ backgroundColor: accent }}
                  className="w-full flex items-center justify-center gap-2 py-3.5 text-white text-[11px] uppercase tracking-[0.2em] font-bold hover:opacity-90 transition-opacity"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Start a Project</span>
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};


