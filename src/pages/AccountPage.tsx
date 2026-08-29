import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  Sparkles, 
  Sliders, 
  Palette, 
  Send, 
  Check, 
  AlertCircle, 
  Layers, 
  Eye, 
  Upload, 
  Save, 
  Clock, 
  CheckCircle2, 
  ExternalLink,
  ChevronRight,
  RefreshCw,
  X,
  FileText,
  Mail,
  Shield
} from 'lucide-react';
import { 
  getTemplates, 
  getTemplateCustomizations, 
  saveTemplateCustomization,
  uploadFileToStorage,
  clientSignIn,
  clientSignOut,
  getCurrentUser
} from '../services/api';
import { DemoTemplate, TemplateCustomization } from '../types';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { PageHeader } from '../components/PageHeader';

export const AccountPage: React.FC = () => {
  const { settings } = useSiteSettings();
  const [searchParams] = useSearchParams();
  const preselectedTemplateId = searchParams.get('template');

  const [templates, setTemplates] = useState<DemoTemplate[]>([]);
  const [userCustomizations, setUserCustomizations] = useState<TemplateCustomization[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Client Identity state
  const [clientEmail, setClientEmail] = useState('');
  const [clientName, setClientName] = useState('');
  const [isClientLoggedIn, setIsClientLoggedIn] = useState(false);

  // Active Customization State
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  const [customText, setCustomText] = useState('Next-Gen Decentralized Finance Hub');
  const [customTagline, setCustomTagline] = useState('Institutional-grade liquidity & low-latency execution.');
  const [customColor, setCustomColor] = useState('#0066FF');
  const [customImageUrl, setCustomImageUrl] = useState('');
  const [customNotes, setCustomNotes] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Tab State: 'customizer' | 'my_requests' | 'auth'
  const [activeTab, setActiveTab] = useState<'customizer' | 'my_requests'>('customizer');

  const accent = settings.accent_color || '#0066FF';

  const loadData = async () => {
    try {
      setLoading(true);
      const [tplData, customData] = await Promise.all([
        getTemplates(),
        getTemplateCustomizations()
      ]);
      setTemplates(tplData);
      
      // Load client session if saved
      const savedEmail = localStorage.getItem('ashish_client_email') || '';
      const savedName = localStorage.getItem('ashish_client_name') || '';
      if (savedEmail) {
        setClientEmail(savedEmail);
        setClientName(savedName);
        setIsClientLoggedIn(true);
      }

      if (customData.length > 0) {
        setUserCustomizations(customData);
      }

      // Preselect template if requested via query param
      if (preselectedTemplateId) {
        const found = tplData.find(t => t.id === preselectedTemplateId);
        if (found) {
          setSelectedTemplateId(found.id);
          if (found.color_options && found.color_options.length > 0) {
            setCustomColor(found.color_options[0]);
          }
        }
      } else if (tplData.length > 0 && !selectedTemplateId) {
        setSelectedTemplateId(tplData[0].id);
        if (tplData[0].color_options && tplData[0].color_options.length > 0) {
          setCustomColor(tplData[0].color_options[0]);
        }
      }
    } catch (err) {
      console.error('Failed to load user account data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    document.title = `Client Studio & Customization Hub | ${settings.name}`;
    loadData();

    const handleDataChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (!customEvent.detail || customEvent.detail.key === 'ashish_portfolio_customizations_v1') {
        getTemplateCustomizations().then(data => setUserCustomizations(data));
      }
    };
    window.addEventListener('supabase_data_changed', handleDataChange);
    return () => window.removeEventListener('supabase_data_changed', handleDataChange);
  }, [settings.name]);

  const activeTemplate = templates.find(t => t.id === selectedTemplateId) || templates[0];

  const handleClientLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientEmail.trim()) return;
    localStorage.setItem('ashish_client_email', clientEmail.trim());
    localStorage.setItem('ashish_client_name', clientName.trim() || 'Valued Client');
    setIsClientLoggedIn(true);
    setMessage({ type: 'success', text: `Welcome, ${clientName || clientEmail}! Your customization studio is ready.` });
  };

  const handleClientLogout = () => {
    localStorage.removeItem('ashish_client_email');
    localStorage.removeItem('ashish_client_name');
    setIsClientLoggedIn(false);
    setClientEmail('');
    setClientName('');
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const res = await uploadFileToStorage(file, 'client_assets');
      if (res.success && res.url) {
        setCustomImageUrl(res.url);
      } else {
        setMessage({ type: 'error', text: res.error || 'Failed to upload client asset.' });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.message || 'Upload error.' });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmitCustomization = async (status: 'draft' | 'submitted') => {
    if (!selectedTemplateId) {
      setMessage({ type: 'error', text: 'Please select a template to customize.' });
      return;
    }
    if (!clientEmail.trim()) {
      setMessage({ type: 'error', text: 'Please provide your email address so we can contact you with the build.' });
      return;
    }

    setIsSubmitting(true);
    setMessage(null);

    try {
      await saveTemplateCustomization({
        template_id: selectedTemplateId,
        user_email: clientEmail.trim(),
        user_name: clientName.trim() || 'Client',
        custom_color: customColor,
        custom_text: customText,
        custom_tagline: customTagline,
        custom_image_url: customImageUrl || undefined,
        custom_notes: customNotes || undefined,
        status: status
      });

      // Save client info locally
      localStorage.setItem('ashish_client_email', clientEmail.trim());
      localStorage.setItem('ashish_client_name', clientName.trim() || 'Client');
      setIsClientLoggedIn(true);

      const refreshed = await getTemplateCustomizations();
      setUserCustomizations(refreshed);

      if (status === 'submitted') {
        setMessage({ 
          type: 'success', 
          text: 'Proposal submitted! Ashish will review your customized build blueprint and reach out shortly.' 
        });
        setActiveTab('my_requests');
      } else {
        setMessage({ 
          type: 'success', 
          text: 'Customization configuration saved to your drafts.' 
        });
      }
    } catch (err: any) {
      setMessage({ type: 'error', text: err?.message || 'Failed to submit customization.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="pt-28 pb-24 min-h-screen relative overflow-hidden">
      <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 space-y-12">
        {/* Header */}
        <PageHeader
          eyebrow="Interactive Client Studio"
          title="Template Customization Hub"
          subtitle="Configure brand aesthetics, adjust live typography, upload logos, and submit tailored starter blueprints directly to Ashish."
        />

        {/* Global Notifications */}
        {message && (
          <div
            className={`p-4 border text-xs font-mono flex items-center justify-between animate-fadeIn ${
              message.type === 'success'
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                : 'bg-red-500/10 border-red-500/30 text-red-400'
            }`}
          >
            <div className="flex items-center gap-2">
              {message.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
              <span>{message.text}</span>
            </div>
            <button onClick={() => setMessage(null)} className="text-zinc-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Main Tab Bar & Client Auth Indicator */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-[#111111] p-3 sm:p-4 border border-white/10">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('customizer')}
              className={`px-4 py-2 text-xs font-mono uppercase tracking-wider font-bold transition-all flex items-center gap-2 border ${
                activeTab === 'customizer'
                  ? 'bg-white text-black border-white'
                  : 'bg-black text-zinc-400 border-white/10 hover:text-white hover:border-white/20'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              <span>Interactive Customizer</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('my_requests')}
              className={`px-4 py-2 text-xs font-mono uppercase tracking-wider font-bold transition-all flex items-center gap-2 border ${
                activeTab === 'my_requests'
                  ? 'bg-white text-black border-white'
                  : 'bg-black text-zinc-400 border-white/10 hover:text-white hover:border-white/20'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>My Submissions ({userCustomizations.length})</span>
            </button>
          </div>

          {/* Client Session Badge */}
          <div className="flex items-center gap-3 text-xs font-mono">
            {isClientLoggedIn ? (
              <div className="flex items-center gap-3 bg-black px-3 py-1.5 border border-white/10">
                <div className="flex items-center gap-1.5 text-zinc-300">
                  <User className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="font-bold text-white">{clientName || clientEmail}</span>
                </div>
                <button
                  type="button"
                  onClick={handleClientLogout}
                  className="text-[10px] text-zinc-500 hover:text-red-400 uppercase"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <span className="text-zinc-500 text-[11px]">
                Guest Mode • Specify email upon submission
              </span>
            )}
          </div>
        </div>

        {/* TAB 1: INTERACTIVE CUSTOMIZER */}
        {activeTab === 'customizer' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Column (5 Cols): Controls & Inputs */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-[#111111] border border-white/10 p-6 space-y-6">
                <div className="border-b border-white/10 pb-4">
                  <div className="flex items-center gap-2 text-[10px] font-mono uppercase text-blue-400 mb-1">
                    <Sparkles className="w-3.5 h-3.5" /> Step 1: Base Architecture
                  </div>
                  <h2 className="text-lg font-display font-black uppercase text-white tracking-tight">
                    Select Starter Template
                  </h2>
                </div>

                {/* Template Selector Dropdown */}
                <div>
                  <label className="block text-[10px] font-mono uppercase text-zinc-400 mb-2">
                    Template Blueprint
                  </label>
                  <select
                    value={selectedTemplateId}
                    onChange={(e) => {
                      setSelectedTemplateId(e.target.value);
                      const tpl = templates.find(t => t.id === e.target.value);
                      if (tpl && tpl.color_options?.length) {
                        setCustomColor(tpl.color_options[0]);
                      }
                    }}
                    className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white text-xs font-mono focus:outline-hidden focus:border-[#0066FF]"
                  >
                    {templates.map(tpl => (
                      <option key={tpl.id} value={tpl.id}>
                        {tpl.name} ({tpl.category}) - {tpl.price || 'Turnkey'}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Step 2: Accent Color & Palette */}
                <div className="border-t border-white/10 pt-4 space-y-3">
                  <div className="flex items-center gap-2 text-[10px] font-mono uppercase text-blue-400">
                    <Palette className="w-3.5 h-3.5" /> Step 2: Brand Accent & Theme
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[10px] font-mono uppercase text-zinc-400">
                      Preset Recommendations
                    </label>
                    <div className="flex items-center gap-2">
                      {(activeTemplate?.color_options || ['#0066FF', '#10B981', '#8B5CF6', '#F59E0B', '#EC4899']).map(hex => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => setCustomColor(hex)}
                          className={`w-8 h-8 rounded border transition-all cursor-pointer ${
                            customColor.toLowerCase() === hex.toLowerCase()
                              ? 'border-white scale-110 shadow-lg ring-2 ring-white/50'
                              : 'border-white/20 hover:scale-105'
                          }`}
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase text-zinc-400 mb-1">
                      Custom Hex Code
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={customColor.startsWith('#') && customColor.length === 7 ? customColor : '#0066FF'}
                        onChange={(e) => setCustomColor(e.target.value)}
                        className="w-9 h-9 p-0 bg-transparent border border-white/20 cursor-pointer rounded"
                      />
                      <input
                        type="text"
                        value={customColor}
                        onChange={(e) => setCustomColor(e.target.value)}
                        className="flex-1 px-3 py-2 bg-black border border-white/10 text-white text-xs font-mono uppercase"
                      />
                    </div>
                  </div>
                </div>

                {/* Step 3: Typography & Content Copy */}
                <div className="border-t border-white/10 pt-4 space-y-3">
                  <div className="flex items-center gap-2 text-[10px] font-mono uppercase text-blue-400">
                    <Sliders className="w-3.5 h-3.5" /> Step 3: Hero Copy & Tagline
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase text-zinc-400 mb-1">
                      Headline / Platform Name
                    </label>
                    <input
                      type="text"
                      value={customText}
                      onChange={(e) => setCustomText(e.target.value)}
                      placeholder="e.g. Apex Trading Engine"
                      className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white text-xs font-mono focus:outline-hidden focus:border-[#0066FF]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase text-zinc-400 mb-1">
                      Tagline / Narrative
                    </label>
                    <textarea
                      rows={2}
                      value={customTagline}
                      onChange={(e) => setCustomTagline(e.target.value)}
                      placeholder="e.g. Built for next-generation enterprise scale..."
                      className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white text-xs font-mono focus:outline-hidden focus:border-[#0066FF] resize-none"
                    />
                  </div>
                </div>

                {/* Step 4: Client Logo / Custom Image */}
                <div className="border-t border-white/10 pt-4 space-y-3">
                  <div className="flex items-center gap-2 text-[10px] font-mono uppercase text-blue-400">
                    <Upload className="w-3.5 h-3.5" /> Step 4: Brand Logo / Hero Image
                  </div>

                  <div className="space-y-2">
                    <label className="flex items-center justify-center gap-2 px-4 py-2.5 bg-black border border-dashed border-white/20 hover:border-white/40 text-zinc-300 text-xs font-mono uppercase tracking-wider cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isUploading ? 'Uploading...' : 'Upload Brand Logo / Image'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        disabled={isUploading}
                        className="hidden"
                      />
                    </label>

                    <input
                      type="url"
                      placeholder="Or paste image URL (https://...)"
                      value={customImageUrl}
                      onChange={(e) => setCustomImageUrl(e.target.value)}
                      className="w-full px-3.5 py-2 bg-black border border-white/10 text-white text-xs font-mono focus:outline-hidden"
                    />
                  </div>
                </div>

                {/* Step 5: Custom Architecture Notes & Contact Info */}
                <div className="border-t border-white/10 pt-4 space-y-4">
                  <div className="flex items-center gap-2 text-[10px] font-mono uppercase text-blue-400">
                    <Send className="w-3.5 h-3.5" /> Step 5: Contact & Custom Scope
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase text-zinc-400 mb-1">
                      Your Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white text-xs font-mono focus:outline-hidden focus:border-[#0066FF]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase text-zinc-400 mb-1">
                      Your Full Name / Company
                    </label>
                    <input
                      type="text"
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Alex Morgan / Stripe"
                      className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white text-xs font-mono focus:outline-hidden focus:border-[#0066FF]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase text-zinc-400 mb-1">
                      Custom Integrations & Requirements Notes
                    </label>
                    <textarea
                      rows={3}
                      value={customNotes}
                      onChange={(e) => setCustomNotes(e.target.value)}
                      placeholder="e.g. Need Stripe subscription billing, Supabase RBAC auth, and custom charting widgets..."
                      className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white text-xs font-mono focus:outline-hidden focus:border-[#0066FF] resize-none"
                    />
                  </div>

                  {/* Submission CTA Buttons */}
                  <div className="pt-2 flex flex-col sm:flex-row items-stretch gap-3">
                    <button
                      type="button"
                      onClick={() => handleSubmitCustomization('draft')}
                      disabled={isSubmitting}
                      className="flex-1 px-4 py-2.5 bg-black border border-white/20 hover:border-white/40 text-zinc-200 text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Draft</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSubmitCustomization('submitted')}
                      disabled={isSubmitting}
                      style={{ backgroundColor: customColor || accent }}
                      className="flex-1 px-5 py-2.5 hover:opacity-90 text-white text-xs font-mono uppercase tracking-wider font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-lg disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{isSubmitting ? 'Submitting...' : 'Submit to Ashish'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column (7 Cols): Live Dynamic Mockup Frame */}
            <div className="lg:col-span-7 space-y-4 lg:sticky lg:top-28">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: customColor }} />
                  <span className="text-xs font-mono uppercase tracking-wider text-zinc-300 font-bold">
                    Live Client Sandbox Preview
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono text-zinc-500 uppercase">
                    Layout: {activeTemplate?.layout_style || 'Dark High-Contrast'}
                  </span>
                </div>
              </div>

              {/* Dynamic Interactive Render Window */}
              <div className="bg-[#0D0D0D] border border-white/20 shadow-2xl overflow-hidden rounded">
                {/* Browser-like window header */}
                <div className="bg-[#18181B] px-4 py-3 border-b border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500/80 inline-block" />
                    <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80 inline-block" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 inline-block" />
                  </div>
                  <div className="px-3 py-0.5 bg-black/60 border border-white/10 text-[10px] font-mono text-zinc-400 truncate max-w-xs">
                    https://{activeTemplate?.name?.toLowerCase().replace(/\s+/g, '-') || 'demo'}.production.app
                  </div>
                  <span className="text-[9px] font-mono uppercase text-zinc-500">
                    Live Custom View
                  </span>
                </div>

                {/* Simulated Web App Hero with User Changes Injected */}
                <div className="relative p-6 sm:p-10 min-h-[440px] flex flex-col justify-between overflow-hidden bg-radial from-zinc-900 to-black">
                  {/* Atmospheric glow matching client's chosen customColor */}
                  <div
                    className="absolute -top-24 -right-24 w-72 h-72 rounded-full blur-[100px] opacity-25 pointer-events-none transition-colors duration-500"
                    style={{ backgroundColor: customColor }}
                  />

                  {/* Mock Navbar */}
                  <div className="flex items-center justify-between pb-6 border-b border-white/10 relative z-10">
                    <div className="flex items-center gap-2">
                      {customImageUrl ? (
                        <img src={customImageUrl} alt="Logo" className="w-7 h-7 object-contain rounded" />
                      ) : (
                        <div
                          className="w-7 h-7 rounded flex items-center justify-center text-white text-xs font-bold font-mono transition-colors"
                          style={{ backgroundColor: customColor }}
                        >
                          {(customText[0] || 'A').toUpperCase()}
                        </div>
                      )}
                      <span className="font-display font-black uppercase text-white tracking-tight text-sm">
                        {customText.split(' ')[0] || 'App'}
                      </span>
                    </div>

                    <div className="flex items-center gap-4 text-[10px] font-mono uppercase text-zinc-400">
                      <span>Features</span>
                      <span>Pricing</span>
                      <button
                        type="button"
                        className="px-2.5 py-1 text-white text-[10px] font-bold rounded transition-colors"
                        style={{ backgroundColor: customColor }}
                      >
                        Launch
                      </button>
                    </div>
                  </div>

                  {/* Mock Hero Content */}
                  <div className="py-8 relative z-10 space-y-4 max-w-lg">
                    <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-white/5 border border-white/10 rounded-full">
                      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: customColor }} />
                      <span className="text-[10px] font-mono text-zinc-300">
                        {activeTemplate?.category || 'Turnkey Solution'}
                      </span>
                    </div>

                    <h1 className="text-2xl sm:text-4xl font-display font-black uppercase text-white leading-tight tracking-tight">
                      {customText || 'Tailored Custom Build'}
                    </h1>

                    <p className="text-xs font-mono text-zinc-400 leading-relaxed">
                      {customTagline || 'High-performance application architecture crafted for extreme scale.'}
                    </p>

                    <div className="flex items-center gap-3 pt-2">
                      <button
                        type="button"
                        className="px-4 py-2 text-white text-xs font-mono uppercase tracking-wider font-bold transition-all shadow-lg"
                        style={{ backgroundColor: customColor }}
                      >
                        Get Started
                      </button>
                      <button
                        type="button"
                        className="px-4 py-2 bg-black border border-white/20 text-zinc-300 text-xs font-mono uppercase tracking-wider"
                      >
                        Documentation
                      </button>
                    </div>
                  </div>

                  {/* Mock Footer / Stats */}
                  <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/10 text-left relative z-10">
                    <div>
                      <div className="text-lg font-display font-black text-white">99.99%</div>
                      <div className="text-[9px] font-mono text-zinc-500 uppercase">Uptime Guarantee</div>
                    </div>
                    <div>
                      <div className="text-lg font-display font-black" style={{ color: customColor }}>&lt; 10ms</div>
                      <div className="text-[9px] font-mono text-zinc-500 uppercase">Edge Latency</div>
                    </div>
                    <div>
                      <div className="text-lg font-display font-black text-white">256-Bit</div>
                      <div className="text-[9px] font-mono text-zinc-500 uppercase">Encryption</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Template Quick Info Card */}
              {activeTemplate && (
                <div className="p-4 bg-[#111111] border border-white/10 text-xs font-mono flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img
                      src={activeTemplate.preview_image_url}
                      alt={activeTemplate.name}
                      className="w-12 h-12 object-cover border border-white/10"
                    />
                    <div>
                      <h4 className="text-white font-bold uppercase">{activeTemplate.name}</h4>
                      <p className="text-[10px] text-zinc-400">{activeTemplate.category} • {activeTemplate.price || 'Turnkey'}</p>
                    </div>
                  </div>

                  <a
                    href={activeTemplate.demo_url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 bg-zinc-900 border border-white/10 hover:border-white/30 text-white text-[10px] font-mono uppercase flex items-center gap-1"
                  >
                    <span>Full Demo</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: MY SUBMISSIONS & REQUESTS */}
        {activeTab === 'my_requests' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h3 className="text-lg font-display font-black uppercase text-white">
                  Your Customization Configurations & Inquiries
                </h3>
                <p className="text-xs font-mono text-zinc-400 mt-1">
                  Track the review and consultation progress of your submitted design specifications.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('customizer')}
                style={{ backgroundColor: accent }}
                className="px-4 py-2 text-white text-xs font-mono uppercase tracking-wider font-bold inline-flex items-center gap-1.5"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>New Customization</span>
              </button>
            </div>

            {userCustomizations.length === 0 ? (
              <div className="p-16 text-center border border-dashed border-white/10 bg-[#0E0E0E]">
                <Sparkles className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
                <h4 className="text-sm font-bold uppercase text-white font-display">No Customization Requests Yet</h4>
                <p className="text-xs font-mono text-zinc-500 mt-1 mb-4">
                  Select any demo template and adjust colors, copy, and logo in the Interactive Customizer.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('customizer')}
                  style={{ backgroundColor: accent }}
                  className="px-4 py-2 text-white text-xs font-mono uppercase tracking-wider font-bold inline-flex items-center gap-2"
                >
                  <span>Open Customizer Studio</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {userCustomizations.map(item => {
                  const tpl = templates.find(t => t.id === item.template_id);
                  return (
                    <div
                      key={item.id}
                      className="bg-[#111111] border border-white/10 p-6 flex flex-col justify-between space-y-4"
                    >
                      <div>
                        {/* Header */}
                        <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
                          <div>
                            <span className="text-[10px] font-mono uppercase text-blue-400 block mb-0.5">
                              {tpl?.name || item.template_id}
                            </span>
                            <h4 className="text-base font-display font-black uppercase text-white">
                              {item.custom_text}
                            </h4>
                          </div>

                          <span
                            className={`text-[10px] font-mono uppercase px-2.5 py-1 font-bold border ${
                              item.status === 'submitted'
                                ? 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                                : item.status === 'in_review'
                                ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30'
                                : item.status === 'completed'
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                : 'bg-zinc-800 text-zinc-400 border-zinc-700'
                            }`}
                          >
                            {item.status === 'submitted' ? 'Pending Review' : item.status === 'in_review' ? 'In Consultation' : item.status === 'completed' ? 'Completed' : 'Draft'}
                          </span>
                        </div>

                        {/* Specs */}
                        <div className="py-3 space-y-2 text-xs font-mono">
                          {item.custom_tagline && (
                            <p className="text-zinc-300 italic">"{item.custom_tagline}"</p>
                          )}

                          <div className="flex items-center gap-3 pt-1">
                            <span className="text-[10px] text-zinc-500 uppercase">Accent:</span>
                            <span
                              className="w-4 h-4 rounded-full border border-white/20 inline-block"
                              style={{ backgroundColor: item.custom_color }}
                            />
                            <span className="text-[10px] text-zinc-400">{item.custom_color}</span>
                          </div>

                          {item.custom_notes && (
                            <div className="pt-2">
                              <span className="text-[10px] text-zinc-500 uppercase block">Requirements Notes:</span>
                              <p className="text-zinc-400 bg-black/60 p-2.5 border border-white/10 mt-1">
                                {item.custom_notes}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Footer */}
                      <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs font-mono">
                        <span className="text-[10px] text-zinc-500">
                          {new Date(item.created_at).toLocaleDateString()}
                        </span>

                        <div className="flex items-center gap-2">
                          <Link
                            to="/contact"
                            className="text-[10px] text-blue-400 hover:underline flex items-center gap-1"
                          >
                            <Mail className="w-3 h-3" /> Discuss with Ashish
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
