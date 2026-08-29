import React, { useState, useEffect } from 'react';
import { 
  Sliders, 
  Save, 
  Check, 
  AlertCircle, 
  Globe, 
  Mail, 
  Phone, 
  MapPin, 
  Sparkles,
  Facebook,
  Instagram,
  MessageCircle,
  Palette,
  Image as ImageIcon,
  Upload,
  RefreshCw,
  Eye,
  Type,
  User
} from 'lucide-react';
import { useSiteSettings } from '../../context/SiteSettingsContext';
import { SiteSettings, HeroBackgroundType } from '../../types';
import { uploadFileToStorage } from '../../services/api';

const ACCENT_PRESETS = [
  { name: 'Electric Blue', hex: '#0066FF' },
  { name: 'Emerald Green', hex: '#10B981' },
  { name: 'Violet Indigo', hex: '#8B5CF6' },
  { name: 'Cyber Pink', hex: '#EC4899' },
  { name: 'Sunset Amber', hex: '#F59E0B' },
  { name: 'Oceanic Cyan', hex: '#06B6D4' },
  { name: 'Crimson Red', hex: '#EF4444' },
];

const BACKGROUND_TYPES: { id: HeroBackgroundType; label: string; desc: string }[] = [
  { id: 'grid', label: 'Engineered Grid', desc: 'Precision blueprint grid with ambient glow' },
  { id: 'gradient', label: 'Atmospheric Mesh', desc: 'Deep cosmic aura with radial gradients' },
  { id: 'particles', label: 'Pulse Particles', desc: 'Subtle 2D reactive particle drift effect' },
  { id: 'image', label: 'Custom Hero Image', desc: 'Custom uploaded backdrop or brand graphic' },
  { id: 'solid', label: 'Minimal Slate', desc: 'Ultra-clean deep obsidian minimalist tone' },
];

const CARTOON_AVATAR_PRESETS = [
  {
    id: 'cartoon-1',
    name: '2D Dev with Beard (Default)',
    role: 'Full-Stack Craftsman',
    url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=AshishDeveloper&clothing=graphicShirt&clothesColor=262e33&skinColor=edb98a&hairColor=2c1b18&facialHairProbability=100&facialHair=beardLight&top=shortHairShortFlat&backgroundColor=0d1117'
  },
  {
    id: 'cartoon-2',
    name: '2D Tech Lead with Glasses',
    role: 'Lead Architect',
    url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alexander&clothing=hoodie&clothesColor=0066ff&accessoriesProbability=100&accessories=prescription02&skinColor=f8d25c&hairColor=2c1b18&top=shortHairTheCaesar&backgroundColor=090d16'
  },
  {
    id: 'cartoon-3',
    name: '2D Adventurer Dev',
    role: 'Modern Creator',
    url: 'https://api.dicebear.com/7.x/adventurer/svg?seed=AshishCartoon&skinColor=ecad80&backgroundColor=0f172a'
  },
  {
    id: 'cartoon-4',
    name: '2D Minimal Persona',
    role: 'Product Engineer',
    url: 'https://api.dicebear.com/7.x/personas/svg?seed=DevAshish&backgroundColor=0a0f1d'
  },
  {
    id: 'cartoon-5',
    name: '2D Tech Cap Developer',
    role: 'Frontend Specialist',
    url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Marcus&top=hat&clothing=collarAndSweater&skinColor=edb98a&hairColor=2c1b18&facialHairProbability=100&facialHair=beardMedium&backgroundColor=0d1117'
  },
  {
    id: 'cartoon-6',
    name: '2D Comic / Anime Tech',
    role: 'UI/UX Craftsman',
    url: 'https://api.dicebear.com/7.x/lorelei/svg?seed=AshishDev&backgroundColor=090e17'
  }
];

export const AdminSettingsPage: React.FC = () => {
  const { settings, updateSettings, loading } = useSiteSettings();
  const [formData, setFormData] = useState<SiteSettings>(settings);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Site Settings | Admin Panel';
    if (settings) {
      setFormData(settings);
    }
  }, [settings]);

  const handleAvatarFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingAvatar(true);
    setError(null);
    try {
      const res = await uploadFileToStorage(file, 'avatars');
      if (res.success && res.url) {
        setFormData((prev) => ({
          ...prev,
          avatar_url: res.url,
        }));
      } else {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result) {
            setFormData((prev) => ({
              ...prev,
              avatar_url: event.target?.result as string,
            }));
          }
        };
        reader.readAsDataURL(file);
      }
    } catch (err: any) {
      setError(err?.message || 'Error uploading avatar');
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setError(null);
    try {
      const res = await uploadFileToStorage(file, 'theme');
      if (res.success && res.url) {
        setFormData((prev) => ({
          ...prev,
          hero_background_url: res.url,
          hero_background_type: 'image',
        }));
      } else {
        setError(res.error || 'Failed to upload background image');
      }
    } catch (err: any) {
      setError(err?.message || 'Error uploading image');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedSuccess(false);
    setIsSaving(true);

    try {
      await updateSettings(formData);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 4000);
    } catch (err: any) {
      setError(err.message || 'Failed to save settings to Supabase.');
    } finally {
      setIsSaving(false);
    }
  };

  const currentAccent = formData.accent_color || '#0066FF';

  return (
    <div className="space-y-8 max-w-4xl pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="h-[1px] w-8" style={{ backgroundColor: currentAccent }} />
            <span className="text-[10px] uppercase tracking-[0.4em] text-zinc-400 font-mono">
              Global Site Metadata & Theme
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-black uppercase text-white tracking-tight">
            Settings & Appearance
          </h1>
          <p className="text-xs text-zinc-400 font-mono mt-1">
            Updates immediately synchronize across the public Hero, Footer, Contact, and Portals.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSaving}
          style={{ backgroundColor: currentAccent }}
          className="px-6 py-3 hover:opacity-90 text-white text-xs font-mono uppercase tracking-wider font-bold transition-all flex items-center gap-2 cursor-pointer shadow-lg disabled:opacity-50"
        >
          {isSaving ? (
            <span>Saving...</span>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Save Changes</span>
            </>
          )}
        </button>
      </div>

      {savedSuccess && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono flex items-center gap-2 animate-fadeIn">
          <Check className="w-4 h-4 shrink-0" />
          <span>Site settings and appearance successfully updated and synchronized!</span>
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8 text-xs font-mono">
        {/* Section 0: Background & Theme Customization */}
        <div className="p-6 sm:p-8 bg-[#111111] border border-white/10 space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Palette className="w-4 h-4" style={{ color: currentAccent }} />
              <h3 className="font-display font-bold uppercase text-white text-sm">
                Appearance & Hero Background
              </h3>
            </div>
            <span className="text-[10px] text-zinc-500 uppercase">Live Public Sync</span>
          </div>

          {/* Accent Color Selection */}
          <div className="space-y-3">
            <label className="block text-[10px] uppercase text-zinc-400 tracking-wider">
              Primary Brand Accent Color
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
              {ACCENT_PRESETS.map((preset) => {
                const isSelected = currentAccent.toLowerCase() === preset.hex.toLowerCase();
                return (
                  <button
                    key={preset.hex}
                    type="button"
                    onClick={() => setFormData({ ...formData, accent_color: preset.hex })}
                    className={`flex flex-col items-center gap-1.5 p-2.5 border transition-all text-[10px] ${
                      isSelected
                        ? 'border-white bg-white/10 text-white font-bold'
                        : 'border-white/10 bg-black/60 text-zinc-400 hover:text-white hover:border-white/20'
                    }`}
                  >
                    <span
                      className="w-5 h-5 rounded-full border border-white/20 shadow-xs"
                      style={{ backgroundColor: preset.hex }}
                    />
                    <span className="truncate max-w-[70px]">{preset.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Custom Hex / Color Input */}
            <div className="flex items-center gap-3 pt-2">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-black border border-white/10">
                <input
                  type="color"
                  value={currentAccent}
                  onChange={(e) => setFormData({ ...formData, accent_color: e.target.value })}
                  className="w-6 h-6 rounded-none cursor-pointer bg-transparent border-0"
                />
                <input
                  type="text"
                  value={currentAccent}
                  onChange={(e) => setFormData({ ...formData, accent_color: e.target.value })}
                  className="w-24 uppercase font-mono text-white text-xs bg-transparent focus:outline-hidden"
                />
              </div>
              <span className="text-[10px] text-zinc-500">
                Custom HEX code applied to buttons, glows, metrics & borders
              </span>
            </div>
          </div>

          {/* Hero Background Style Selection */}
          <div className="space-y-3 pt-2">
            <label className="block text-[10px] uppercase text-zinc-400 tracking-wider">
              Hero Section Background Pattern / Atmosphere
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {BACKGROUND_TYPES.map((bg) => {
                const isSelected = (formData.hero_background_type || 'grid') === bg.id;
                return (
                  <button
                    key={bg.id}
                    type="button"
                    onClick={() => setFormData({ ...formData, hero_background_type: bg.id })}
                    className={`p-4 text-left border transition-all ${
                      isSelected
                        ? 'border-blue-500 bg-blue-500/10 text-white'
                        : 'border-white/10 bg-black/60 text-zinc-400 hover:text-white hover:border-white/20'
                    }`}
                    style={isSelected ? { borderColor: currentAccent } : {}}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-xs uppercase tracking-wider text-white">
                        {bg.label}
                      </span>
                      {isSelected && (
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: currentAccent }} />
                      )}
                    </div>
                    <p className="text-[10px] text-zinc-400 leading-relaxed">{bg.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Typography & Text Styling Controls */}
          <div className="space-y-4 pt-2 bg-black/40 p-5 border border-white/10">
            <div className="flex items-center gap-2 border-b border-white/10 pb-2.5">
              <Type className="w-4 h-4 text-zinc-300" style={{ color: currentAccent }} />
              <label className="text-xs uppercase font-bold text-white tracking-wider">
                Typography & Site-Wide Text Controls
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {/* Heading Font */}
              <div className="space-y-1.5">
                <label className="block text-[10px] uppercase text-zinc-400 tracking-wider">
                  Display / Heading Font
                </label>
                <select
                  value={formData.font_heading || 'Syne'}
                  onChange={(e) => setFormData({ ...formData, font_heading: e.target.value as any })}
                  className="w-full px-3 py-2 bg-black border border-white/10 text-white text-xs focus:outline-hidden focus:border-[#0066FF]"
                >
                  <option value="Syne">Syne (Architectural Bold)</option>
                  <option value="Space Grotesk">Space Grotesk (Tech Editorial)</option>
                  <option value="Cabinet Grotesk">Cabinet Grotesk (Modern Display)</option>
                  <option value="Inter">Inter (Clean Minimal)</option>
                  <option value="Playfair Display">Playfair Display (Editorial Serif)</option>
                </select>
              </div>

              {/* Body Font */}
              <div className="space-y-1.5">
                <label className="block text-[10px] uppercase text-zinc-400 tracking-wider">
                  Body / Sans Font
                </label>
                <select
                  value={formData.font_body || 'Inter'}
                  onChange={(e) => setFormData({ ...formData, font_body: e.target.value as any })}
                  className="w-full px-3 py-2 bg-black border border-white/10 text-white text-xs focus:outline-hidden focus:border-[#0066FF]"
                >
                  <option value="Inter">Inter</option>
                  <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                  <option value="Space Mono">Space Mono</option>
                  <option value="DM Sans">DM Sans</option>
                </select>
              </div>

              {/* Text Size Scale */}
              <div className="space-y-1.5">
                <label className="block text-[10px] uppercase text-zinc-400 tracking-wider">
                  Text Size Scale
                </label>
                <div className="grid grid-cols-3 gap-1">
                  {(['small', 'medium', 'large'] as const).map((scale) => {
                    const isScaleSelected = (formData.text_size_scale || 'medium') === scale;
                    return (
                      <button
                        key={scale}
                        type="button"
                        onClick={() => setFormData({ ...formData, text_size_scale: scale })}
                        className={`py-1.5 text-center text-[10px] uppercase font-mono border transition-all ${
                          isScaleSelected
                            ? 'bg-white text-black font-bold border-white'
                            : 'bg-black text-zinc-400 border-white/10 hover:text-white'
                        }`}
                      >
                        {scale}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Text Color Theme */}
              <div className="space-y-1.5">
                <label className="block text-[10px] uppercase text-zinc-400 tracking-wider">
                  Contrast Level
                </label>
                <select
                  value={formData.text_color_theme || 'classic'}
                  onChange={(e) => setFormData({ ...formData, text_color_theme: e.target.value as any })}
                  className="w-full px-3 py-2 bg-black border border-white/10 text-white text-xs focus:outline-hidden focus:border-[#0066FF]"
                >
                  <option value="classic">Standard Editorial (#F4F4F5)</option>
                  <option value="high_contrast">High Contrast Pure White (#FFFFFF)</option>
                  <option value="soft_zinc">Soft Zinc Muted (#E4E4E7)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Custom Hero Image Upload (shown if 'image' selected or always available) */}
          <div className="space-y-3 pt-2 bg-black/40 p-4 border border-white/10">
            <div className="flex items-center justify-between">
              <label className="block text-[10px] uppercase text-zinc-400 tracking-wider flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-zinc-400" />
                Custom Hero Background Image
              </label>
              {formData.hero_background_url && (
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, hero_background_url: '' })}
                  className="text-[10px] text-red-400 hover:text-red-300 underline cursor-pointer"
                >
                  Remove Image
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <div>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/... or upload below"
                  value={formData.hero_background_url || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      hero_background_url: e.target.value,
                      hero_background_type: 'image',
                    })
                  }
                  className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white text-xs focus:outline-hidden focus:border-[#0066FF] mb-2"
                />

                <label className="flex items-center justify-center gap-2 px-4 py-2 bg-zinc-900 border border-white/10 hover:border-white/30 text-zinc-300 text-xs font-mono uppercase tracking-wider cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isUploading ? 'Uploading Image...' : 'Upload Background Image'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileUpload}
                    disabled={isUploading}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Preview Thumbnail */}
              {formData.hero_background_url ? (
                <div className="relative h-24 rounded border border-white/10 overflow-hidden bg-black">
                  <img
                    src={formData.hero_background_url}
                    alt="Background Preview"
                    className="w-full h-full object-cover opacity-60"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-2">
                    <span className="text-[9px] font-mono text-zinc-300 truncate">
                      Active Image Backdrop
                    </span>
                  </div>
                </div>
              ) : (
                <div className="h-24 border border-dashed border-white/10 flex items-center justify-center text-[10px] text-zinc-500">
                  No custom image uploaded (using selected pattern)
                </div>
              )}
            </div>
          </div>

          {/* Mini Live Theme Preview Box */}
          <div className="p-4 border border-white/10 bg-black/80 rounded space-y-3">
            <div className="flex items-center justify-between text-[10px] uppercase text-zinc-400">
              <span className="flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5" style={{ color: currentAccent }} />
                Real-Time Component Preview
              </span>
              <span className="font-mono text-zinc-500">Public UI simulation</span>
            </div>

            <div
              className="p-6 border border-white/10 rounded relative overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-4 min-h-[140px]"
              style={{
                backgroundColor: formData.hero_background_type === 'solid' ? '#080808' : '#0d1117',
                backgroundImage:
                  formData.hero_background_type === 'image' && formData.hero_background_url
                    ? `linear-gradient(to bottom, rgba(13,17,23,0.85), rgba(8,8,8,0.95)), url(${formData.hero_background_url})`
                    : formData.hero_background_type === 'grid'
                    ? `radial-gradient(circle at 50% 50%, ${currentAccent}15 0%, transparent 60%), linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)`
                    : formData.hero_background_type === 'gradient'
                    ? `radial-gradient(circle at 20% 20%, ${currentAccent}30 0%, transparent 70%), radial-gradient(circle at 80% 80%, ${currentAccent}20 0%, transparent 70%)`
                    : 'none',
                backgroundSize: formData.hero_background_type === 'grid' ? 'auto, 24px 24px, 24px 24px' : 'cover',
              }}
            >
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: currentAccent }} />
                  <span className="text-[10px] uppercase tracking-widest text-zinc-300">
                    {formData.name || 'Ashish Shahi Thakuree'}
                  </span>
                </div>
                <div 
                  className="font-black text-base uppercase text-white tracking-wide"
                  style={{ fontFamily: formData.font_heading ? `"${formData.font_heading}", sans-serif` : undefined }}
                >
                  {formData.title || 'Full Stack Engineer'}
                </div>
              </div>

              <div className="flex items-center gap-2 relative z-10">
                <button
                  type="button"
                  style={{ backgroundColor: currentAccent }}
                  className="px-3.5 py-1.5 text-white text-[10px] font-mono font-bold uppercase tracking-wider shadow-md"
                >
                  Start Project
                </button>
                <div
                  className="px-3 py-1.5 border text-[10px] font-mono uppercase text-zinc-300"
                  style={{ borderColor: `${currentAccent}60` }}
                >
                  99% CSAT
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section 1: Personal Branding */}
        <div className="p-6 sm:p-8 bg-[#111111] border border-white/10 space-y-6">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <Globe className="w-4 h-4" style={{ color: currentAccent }} />
            <h3 className="font-display font-bold uppercase text-white text-sm">
              Identity & Hero Summary
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] uppercase text-zinc-400 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase text-zinc-400 mb-1.5">
                Professional Title
              </label>
              <input
                type="text"
                required
                value={formData.title || ''}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase text-zinc-400 mb-1.5">
              Role Subtitle & Bio
            </label>
            <textarea
              rows={2}
              value={formData.role_subtitle || ''}
              onChange={(e) => setFormData({ ...formData, role_subtitle: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF] resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] uppercase text-zinc-400 mb-1.5">
                Location / Headquarters
              </label>
              <input
                type="text"
                value={formData.location || ''}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase text-zinc-400 mb-1.5">
                Availability Status Tag
              </label>
              <input
                type="text"
                value={formData.availability_status || ''}
                onChange={(e) => setFormData({ ...formData, availability_status: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
              />
            </div>
          </div>

          {/* Profile Photo / Avatar Management */}
          <div className="pt-4 border-t border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-[#0066FF]" />
                <label className="block text-[11px] font-bold uppercase tracking-wider text-white font-mono">
                  Profile Avatar / Portrait (About Page)
                </label>
              </div>
              <span className="text-[10px] text-zinc-500 font-mono uppercase">
                Admin Exclusive Control
              </span>
            </div>

            <p className="text-[11px] text-zinc-400 font-sans leading-relaxed">
              Select a 2D cartoon avatar preset, upload your own avatar file, or enter a direct image URL. This avatar is displayed on the public About page.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start bg-black/50 border border-white/10 p-4">
              {/* Preview */}
              <div className="md:col-span-3 flex flex-col items-center">
                <div className="relative aspect-4/5 w-full max-w-[130px] bg-black border border-white/20 overflow-hidden shadow-lg">
                  <img
                    src={formData.avatar_url || 'https://api.dicebear.com/7.x/avataaars/svg?seed=AshishDeveloper&clothing=graphicShirt&clothesColor=262e33&skinColor=edb98a&hairColor=2c1b18&facialHairProbability=100&facialHair=beardLight&top=shortHairShortFlat&backgroundColor=0d1117'}
                    alt="Avatar preview"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                  <span className="absolute bottom-1.5 left-1.5 right-1.5 text-[8px] font-mono uppercase tracking-wider text-center text-zinc-300 bg-black/80 px-1 py-0.5 border border-white/10">
                    Live Preview
                  </span>
                </div>
                <span className="text-[9px] text-zinc-500 font-mono mt-1.5">
                  About Page Portrait
                </span>
              </div>

              {/* Controls */}
              <div className="md:col-span-9 space-y-4">
                {/* 2D Cartoon Presets */}
                <div>
                  <label className="block text-[10px] uppercase font-mono text-zinc-400 mb-2 flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3 text-[#0066FF]" />
                    <span>Choose 2D Cartoon Male Presets:</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {CARTOON_AVATAR_PRESETS.map((preset) => {
                      const isSelected = formData.avatar_url === preset.url;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => setFormData({ ...formData, avatar_url: preset.url })}
                          className={`p-2 bg-black border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                            isSelected
                              ? 'border-[#0066FF] ring-1 ring-[#0066FF] bg-[#0066FF]/10'
                              : 'border-white/10 hover:border-white/30'
                          }`}
                        >
                          <img
                            src={preset.url}
                            alt={preset.name}
                            referrerPolicy="no-referrer"
                            className="w-8 h-8 object-cover border border-white/10 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-[10px] font-bold text-white truncate">
                              {preset.name}
                            </div>
                            <div className="text-[8px] text-zinc-400 font-mono truncate">
                              {preset.role}
                            </div>
                          </div>
                          {isSelected && (
                            <Check className="w-3.5 h-3.5 text-[#0066FF] shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Upload & URL Row */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2 border-t border-white/10">
                  {/* File Upload Button */}
                  <div className="sm:col-span-5">
                    <label className="block text-[10px] uppercase font-mono text-zinc-400 mb-1">
                      Upload Custom Avatar File
                    </label>
                    <label className="flex items-center justify-center gap-2 px-3 py-2 bg-white/5 hover:bg-white/10 border border-dashed border-white/20 hover:border-[#0066FF] text-white text-xs font-mono uppercase tracking-wider cursor-pointer transition-colors">
                      {isUploadingAvatar ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#0066FF]" />
                          <span>Uploading...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-3.5 h-3.5 text-[#0066FF]" />
                          <span>Browse Image</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarFileUpload}
                        disabled={isUploadingAvatar}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {/* Direct Image URL */}
                  <div className="sm:col-span-7">
                    <label className="block text-[10px] uppercase font-mono text-zinc-400 mb-1">
                      Or Direct Image / SVG URL
                    </label>
                    <input
                      type="url"
                      value={formData.avatar_url || ''}
                      onChange={(e) => setFormData({ ...formData, avatar_url: e.target.value })}
                      placeholder="https://api.dicebear.com/7.x/avataaars/svg?..."
                      className="w-full px-3 py-2 bg-black border border-white/10 text-white text-xs font-mono focus:outline-hidden focus:border-[#0066FF]"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Contact & Social Channels */}
        <div className="p-6 sm:p-8 bg-[#111111] border border-white/10 space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4" style={{ color: currentAccent }} />
              <h3 className="font-display font-bold uppercase text-white text-sm">
                Direct Contact Channels (4 Global Endpoints)
              </h3>
            </div>
            <span className="text-[10px] text-zinc-500 uppercase">Synchronized in Footer & Contact Page</span>
          </div>

          <p className="text-[11px] text-zinc-400 font-sans leading-relaxed">
            Configure the 4 active direct contact channels used throughout the public website: WhatsApp (direct chat), Facebook, Instagram, and Email.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* 1. WhatsApp Number */}
            <div className="p-4 bg-black/60 border border-white/10 space-y-2">
              <div className="flex items-center gap-2 text-emerald-400">
                <MessageCircle className="w-3.5 h-3.5" />
                <label className="block text-[10px] font-bold uppercase tracking-wider">
                  1. WhatsApp Number (wa.me direct chat)
                </label>
              </div>
              <input
                type="text"
                value={formData.whatsapp_number || ''}
                onChange={(e) => setFormData({ ...formData, whatsapp_number: e.target.value })}
                placeholder="e.g. 9779800000000 or +977 980-0000000"
                className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white text-xs focus:outline-hidden focus:border-[#0066FF]"
              />
              <span className="text-[10px] text-zinc-500 block">
                Automatically opens a direct WhatsApp chat via <code className="text-emerald-400">https://wa.me/&lt;number&gt;</code> in a new tab.
              </span>
            </div>

            {/* 2. Facebook URL */}
            <div className="p-4 bg-black/60 border border-white/10 space-y-2">
              <div className="flex items-center gap-2 text-blue-400">
                <Facebook className="w-3.5 h-3.5" />
                <label className="block text-[10px] font-bold uppercase tracking-wider">
                  2. Facebook Profile / Page URL
                </label>
              </div>
              <input
                type="url"
                value={formData.facebook_url || ''}
                onChange={(e) => setFormData({ ...formData, facebook_url: e.target.value })}
                placeholder="https://facebook.com/yourprofile"
                className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white text-xs focus:outline-hidden focus:border-[#0066FF]"
              />
              <span className="text-[10px] text-zinc-500 block">
                Opens your Facebook profile or agency page in a new tab.
              </span>
            </div>

            {/* 3. Instagram URL */}
            <div className="p-4 bg-black/60 border border-white/10 space-y-2">
              <div className="flex items-center gap-2 text-pink-400">
                <Instagram className="w-3.5 h-3.5" />
                <label className="block text-[10px] font-bold uppercase tracking-wider">
                  3. Instagram Profile URL
                </label>
              </div>
              <input
                type="url"
                value={formData.instagram_url || ''}
                onChange={(e) => setFormData({ ...formData, instagram_url: e.target.value })}
                placeholder="https://instagram.com/yourprofile"
                className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white text-xs focus:outline-hidden focus:border-[#0066FF]"
              />
              <span className="text-[10px] text-zinc-500 block">
                Opens your Instagram profile directly in a new tab.
              </span>
            </div>

            {/* 4. Contact Email */}
            <div className="p-4 bg-black/60 border border-white/10 space-y-2">
              <div className="flex items-center gap-2 text-white">
                <Mail className="w-3.5 h-3.5" style={{ color: currentAccent }} />
                <label className="block text-[10px] font-bold uppercase tracking-wider">
                  4. Contact Email Address (mailto: link)
                </label>
              </div>
              <input
                type="email"
                required
                value={formData.contact_email || formData.email || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    contact_email: e.target.value,
                    email: e.target.value,
                  })
                }
                placeholder="yourname@domain.com"
                className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white text-xs focus:outline-hidden focus:border-[#0066FF]"
              />
              <span className="text-[10px] text-zinc-500 block">
                Launches the user's default mail client with <code className="text-blue-400">mailto:&lt;email&gt;</code> prefilled.
              </span>
            </div>
          </div>
        </div>

        {/* Section 3: Performance Metrics */}
        <div className="p-6 sm:p-8 bg-[#111111] border border-white/10 space-y-6">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <Sparkles className="w-4 h-4" style={{ color: currentAccent }} />
            <h3 className="font-display font-bold uppercase text-white text-sm">
              Hero & Stats Metrics
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[10px] uppercase text-zinc-400 mb-1.5">
                Experience Metric
              </label>
              <input
                type="text"
                value={formData.experience_years || ''}
                onChange={(e) => setFormData({ ...formData, experience_years: e.target.value })}
                placeholder="1"
                className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase text-zinc-400 mb-1.5">
                Projects Completed Metric
              </label>
              <input
                type="text"
                value={formData.projects_completed || ''}
                onChange={(e) => setFormData({ ...formData, projects_completed: e.target.value })}
                placeholder="1"
                className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase text-zinc-400 mb-1.5">
                Client Satisfaction Metric
              </label>
              <input
                type="text"
                value={formData.client_satisfaction || ''}
                onChange={(e) => setFormData({ ...formData, client_satisfaction: e.target.value })}
                placeholder="99%"
                className="w-full px-3.5 py-2.5 bg-black border border-white/10 text-white focus:outline-hidden focus:border-[#0066FF]"
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end">
          <button
            type="submit"
            disabled={isSaving}
            style={{ backgroundColor: currentAccent }}
            className="px-8 py-3.5 hover:opacity-90 text-white text-xs font-mono uppercase tracking-wider font-bold transition-all flex items-center gap-2 cursor-pointer shadow-lg"
          >
            <Save className="w-4 h-4" />
            <span>Save and Synchronize</span>
          </button>
        </div>
      </form>
    </div>
  );
};

