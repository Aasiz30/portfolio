import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { SiteSettings } from '../types';
import { getSiteSettings, updateSiteSettings as apiUpdateSettings } from '../services/api';
import { DEFAULT_SETTINGS } from '../lib/supabaseClient';

interface SiteSettingsContextType {
  settings: SiteSettings;
  loading: boolean;
  refreshSettings: () => Promise<void>;
  updateSettings: (updates: Partial<SiteSettings>) => Promise<SiteSettings>;
}

const SiteSettingsContext = createContext<SiteSettingsContextType>({
  settings: DEFAULT_SETTINGS,
  loading: true,
  refreshSettings: async () => {},
  updateSettings: async () => DEFAULT_SETTINGS,
});

export const SiteSettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const fetchSettings = async () => {
    try {
      const data = await getSiteSettings();
      setSettings(data);
    } catch (err) {
      console.error('Error fetching site settings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();

    // Listen for cross-component / cross-storage change events
    const handleDataChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (!customEvent.detail || customEvent.detail.key === 'ashish_portfolio_settings_v1') {
        fetchSettings();
      }
    };

    window.addEventListener('supabase_data_changed', handleDataChange);
    window.addEventListener('storage', handleDataChange);
    return () => {
      window.removeEventListener('supabase_data_changed', handleDataChange);
      window.removeEventListener('storage', handleDataChange);
    };
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      const accent = settings.accent_color || '#0066FF';
      document.documentElement.style.setProperty('--accent-blue', accent);
      document.documentElement.style.setProperty('--accent-color', accent);

      // Dynamic Font Families
      if (settings.font_heading) {
        document.documentElement.style.setProperty('--font-heading', `"${settings.font_heading}", sans-serif`);
      }
      if (settings.font_body) {
        document.documentElement.style.setProperty('--font-body', `"${settings.font_body}", sans-serif`);
      }

      // Dynamic Text Scaling
      const scale = settings.text_size_scale || 'medium';
      if (scale === 'small') {
        document.documentElement.style.setProperty('--site-text-scale', '0.92');
      } else if (scale === 'large') {
        document.documentElement.style.setProperty('--site-text-scale', '1.08');
      } else {
        document.documentElement.style.setProperty('--site-text-scale', '1.0');
      }

      // Text Contrast theme
      if (settings.text_color_theme === 'high_contrast') {
        document.documentElement.classList.add('high-contrast-text');
        document.documentElement.classList.remove('soft-zinc-text');
      } else if (settings.text_color_theme === 'soft_zinc') {
        document.documentElement.classList.add('soft-zinc-text');
        document.documentElement.classList.remove('high-contrast-text');
      } else {
        document.documentElement.classList.remove('high-contrast-text', 'soft-zinc-text');
      }
    }
  }, [settings.accent_color, settings.font_heading, settings.font_body, settings.text_size_scale, settings.text_color_theme]);

  const handleUpdate = async (updates: Partial<SiteSettings>) => {
    const updated = await apiUpdateSettings(updates);
    setSettings(updated);
    return updated;
  };

  return (
    <SiteSettingsContext.Provider
      value={{
        settings,
        loading,
        refreshSettings: fetchSettings,
        updateSettings: handleUpdate,
      }}
    >
      {children}
    </SiteSettingsContext.Provider>
  );
};

export const useSiteSettings = () => useContext(SiteSettingsContext);
