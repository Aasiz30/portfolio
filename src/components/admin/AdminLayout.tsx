import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FolderGit2, 
  Layers, 
  MessageSquare, 
  Sliders, 
  Users, 
  LogOut, 
  ExternalLink, 
  Menu, 
  X, 
  Database,
  CheckCircle2,
  Briefcase,
  Receipt,
  TrendingDown,
  Star,
  Shield,
  Image as ImageIcon,
  Palette,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { isSupabaseConfigured } from '../../lib/supabaseClient';
import { getMessages, getTemplateCustomizations } from '../../services/api';

export const AdminLayout: React.FC = () => {
  const { session, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);

  const navItems = [
    { label: 'Analytics', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Clients (CRM)', path: '/admin/clients', icon: Briefcase },
    { label: 'Orders & Sales', path: '/admin/orders', icon: Receipt },
    { label: 'Expenses', path: '/admin/expenses', icon: TrendingDown },
    { label: 'Reviews', path: '/admin/reviews', icon: Star },
    { label: 'Proof of Work', path: '/admin/proof', icon: ImageIcon },
    { label: 'Demo Templates', path: '/admin/templates', icon: Palette },
    { 
      label: 'Template Requests', 
      path: '/admin/template-requests', 
      icon: Sparkles,
      badge: pendingRequestsCount > 0 ? pendingRequestsCount : undefined
    },
    { label: 'Projects', path: '/admin/projects', icon: FolderGit2 },
    { label: 'Services', path: '/admin/services', icon: Layers },
    { 
      label: 'Messages', 
      path: '/admin/messages', 
      icon: MessageSquare,
      badge: unreadCount > 0 ? unreadCount : undefined 
    },
    { label: 'Site Settings', path: '/admin/settings', icon: Sliders },
    { label: 'Team & Admins', path: '/admin/team', icon: Users },
    { label: 'Account', path: '/admin/account', icon: Shield },
  ];

  useEffect(() => {
    async function loadCounts() {
      try {
        const msgs = await getMessages(false);
        const unread = msgs.filter(m => !m.read).length;
        setUnreadCount(unread);

        const customizations = await getTemplateCustomizations({ status: 'submitted' });
        setPendingRequestsCount(customizations.length);
      } catch (err) {
        console.error('Failed to load notification counts:', err);
      }
    }
    loadCounts();

    const handleDataChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (
        !customEvent.detail || 
        customEvent.detail.key === 'ashish_portfolio_messages_v1' ||
        customEvent.detail.key === 'ashish_portfolio_customizations_v1'
      ) {
        loadCounts();
      }
    };

    window.addEventListener('supabase_data_changed', handleDataChange);
    return () => window.removeEventListener('supabase_data_changed', handleDataChange);
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#080808] text-white flex flex-col md:flex-row selection:bg-[#0066FF]/30">
      
      {/* Mobile Top Bar */}
      <div className="md:hidden flex-shrink-0 flex items-center justify-between p-4 bg-[#0E0E0E] border-b border-white/10 sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-[#0066FF]" />
          <span className="font-display font-black text-sm uppercase tracking-wider text-white">
            Admin Console
          </span>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 text-zinc-400 hover:text-white border border-white/10 bg-black"
          aria-label="Toggle Menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar Navigation - Fixed 100vh with independent internal scroll */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#0C0C0C] border-r border-white/10 flex flex-col h-full max-h-screen transition-transform duration-300 md:translate-x-0 md:static md:sticky md:top-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Fixed Header Section */}
        <div className="flex-shrink-0">
          {/* Logo & Brand */}
          <div className="p-5 border-b border-white/10 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 bg-[#0066FF]" />
                <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-[#0066FF]">
                  Control System
                </span>
              </div>
              <div className="font-display font-black text-lg uppercase tracking-tight text-white">
                Admin Panel
              </div>
            </div>
            {mobileMenuOpen && (
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="md:hidden text-zinc-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Supabase Status Pill */}
          <div className="px-5 py-2.5 border-b border-white/10 bg-black/40 flex items-center justify-between text-[10px] font-mono uppercase">
            <div className="flex items-center gap-2 text-zinc-400">
              <Database className="w-3.5 h-3.5 text-[#0066FF]" />
              <span>Storage</span>
            </div>
            {isSupabaseConfigured ? (
              <span className="flex items-center gap-1 text-emerald-400 font-bold">
                <CheckCircle2 className="w-3 h-3" /> Live Supabase
              </span>
            ) : (
              <span className="flex items-center gap-1 text-blue-400 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0066FF] animate-ping" /> Reactive Store
              </span>
            )}
          </div>
        </div>

        {/* Scrollable Navigation Items (Independent Scroll Area) */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-3 space-y-1 overscroll-contain">
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-3.5 py-2.5 text-xs font-mono uppercase tracking-wider transition-all border ${
                    isActive
                      ? 'bg-[#0066FF] text-white border-[#0066FF] font-bold shadow-lg shadow-blue-500/20'
                      : 'border-transparent text-zinc-400 hover:text-white hover:bg-white/[0.04] hover:border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-zinc-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge !== undefined && (
                    <span className="px-1.5 py-0.5 bg-red-500 text-white text-[9px] font-bold font-mono shrink-0">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Fixed Footer Actions */}
        <div className="flex-shrink-0 p-4 border-t border-white/10 space-y-3 bg-black/60">
          <Link
            to="/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between px-3 py-2 bg-zinc-900/90 border border-white/10 text-xs font-mono uppercase tracking-wider text-zinc-300 hover:text-white hover:border-[#0066FF] transition-all"
          >
            <span>View Public Site</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#0066FF]" />
          </Link>

          <div className="flex items-center justify-between pt-1">
            <div className="truncate pr-2">
              <div className="text-[11px] font-bold text-white truncate">
                {session?.user.name || 'Admin'}
              </div>
              <div className="text-[9px] font-mono text-zinc-500 truncate">
                {session?.user.email}
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="p-2 text-zinc-400 hover:text-red-400 hover:bg-red-500/10 border border-white/10 transition-colors cursor-pointer shrink-0"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Admin Content Container - Independent Scroll */}
      <main className="flex-1 h-full overflow-y-auto p-6 sm:p-10 lg:p-12 overscroll-contain">
        <Outlet />
      </main>
    </div>
  );
};

