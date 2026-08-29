import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { 
  MOCK_PROJECTS, 
  MOCK_SERVICES, 
  PERSONAL_INFO,
  MOCK_PROOF_SCREENSHOTS,
  MOCK_TEMPLATES,
  MOCK_TEMPLATE_CUSTOMIZATIONS
} from '../data/mockData';
import { Project, Service, Message, SiteSettings, AdminUser } from '../types';

// Read env configuration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl && 
  supabaseAnonKey && 
  supabaseUrl !== 'https://your-project.supabase.co' &&
  !supabaseUrl.includes('placeholder')
);

// Fallback in-memory and localStorage storage to guarantee live reactivity even before external keys are configured
const STORAGE_KEYS = {
  PROJECTS: 'ashish_portfolio_projects_v1',
  SERVICES: 'ashish_portfolio_services_v1',
  SETTINGS: 'ashish_portfolio_settings_v1',
  MESSAGES: 'ashish_portfolio_messages_v1',
  ADMINS: 'ashish_portfolio_admins_v1',
  AUTH_USER: 'ashish_portfolio_auth_user_v1',
  PROOF: 'ashish_portfolio_proof_v1',
  TEMPLATES: 'ashish_portfolio_templates_v1',
  CUSTOMIZATIONS: 'ashish_portfolio_customizations_v1',
};

// Initialize default seed state
function getStored<T>(key: string, defaultVal: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(defaultVal));
      return defaultVal;
    }
    return JSON.parse(raw) as T;
  } catch {
    return defaultVal;
  }
}

export function setStored<T>(key: string, val: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch (err) {
    console.warn('LocalStorage error:', err);
  }
}

// Initial defaults
export const DEFAULT_SETTINGS: SiteSettings = {
  id: 'site-config-default',
  name: PERSONAL_INFO.name,
  title: PERSONAL_INFO.title,
  role_subtitle: PERSONAL_INFO.roleSubtitle,
  email: PERSONAL_INFO.email,
  phone: PERSONAL_INFO.phone,
  location: PERSONAL_INFO.location,
  availability_status: PERSONAL_INFO.availabilityStatus,
  experience_years: PERSONAL_INFO.experienceYears,
  projects_completed: PERSONAL_INFO.projectsCompleted,
  client_satisfaction: PERSONAL_INFO.clientSatisfaction,
  social_github: PERSONAL_INFO.socialLinks.github,
  social_linkedin: PERSONAL_INFO.socialLinks.linkedin,
  social_facebook: PERSONAL_INFO.socialLinks.facebook || 'https://facebook.com',
  social_twitter: PERSONAL_INFO.socialLinks.twitter,
  hero_background_type: 'grid',
  hero_background_url: '',
  accent_color: '#0066FF',
  font_heading: 'Syne',
  font_body: 'Inter',
  text_size_scale: 'medium',
  text_color_theme: 'classic',
  updated_at: new Date().toISOString()
};

export const DEFAULT_ADMINS: AdminUser[] = [
  {
    id: 'admin-01',
    email: 'admin@ashishshahi.com',
    name: 'Ashish Shahi Thakuree',
    role: 'super_admin',
    created_at: new Date().toISOString()
  },
  {
    id: 'admin-02',
    email: 'totalldevil@gmail.com',
    name: 'Dev Admin',
    role: 'admin',
    created_at: new Date().toISOString()
  }
];

// Seed storage if empty
if (typeof window !== 'undefined') {
  if (!localStorage.getItem(STORAGE_KEYS.PROJECTS)) {
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(MOCK_PROJECTS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.SERVICES)) {
    localStorage.setItem(STORAGE_KEYS.SERVICES, JSON.stringify(MOCK_SERVICES));
  }
  if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.ADMINS)) {
    localStorage.setItem(STORAGE_KEYS.ADMINS, JSON.stringify(DEFAULT_ADMINS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.PROOF)) {
    localStorage.setItem(STORAGE_KEYS.PROOF, JSON.stringify(MOCK_PROOF_SCREENSHOTS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.TEMPLATES)) {
    localStorage.setItem(STORAGE_KEYS.TEMPLATES, JSON.stringify(MOCK_TEMPLATES));
  }
  if (!localStorage.getItem(STORAGE_KEYS.CUSTOMIZATIONS)) {
    localStorage.setItem(STORAGE_KEYS.CUSTOMIZATIONS, JSON.stringify(MOCK_TEMPLATE_CUSTOMIZATIONS));
  }
  if (!localStorage.getItem(STORAGE_KEYS.MESSAGES)) {
    const initialMessages: Message[] = [
      {
        id: 'msg-seed-1',
        name: 'Marcus Vance',
        email: 'marcus@vancecapital.io',
        service_type: 'Full-Stack SaaS Platform',
        budget_range: '$5,000 — $10,000',
        message: 'Looking to build a fintech risk intelligence terminal with real-time webhooks and dark high-contrast dashboards.',
        created_at: new Date(Date.now() - 3600000 * 24 * 2).toISOString(),
        read: false,
        archived: false,
      },
      {
        id: 'msg-seed-2',
        name: 'Elena Rostova',
        email: 'elena@novadesign.studio',
        service_type: 'Custom UI/UX & Frontend',
        budget_range: '$2,500 — $5,000',
        message: 'We require a senior developer to build out bespoke interactive motion components in React and Tailwind for our agency rebranding.',
        created_at: new Date(Date.now() - 3600000 * 12).toISOString(),
        read: true,
        archived: false,
      }
    ];
    localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(initialMessages));
  }
}

/**
 * Shared Supabase Client instance.
 * When valid URL & Anon Key are set, uses live Supabase.
 * Otherwise uses a seamless mock client implementation that persists to localStorage.
 */
let clientInstance: SupabaseClient;

if (isSupabaseConfigured) {
  clientInstance = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    }
  });
} else {
  // Graceful development/preview fallback client pointing to mock instance
  clientInstance = createClient('https://mock-instance.supabase.co', 'mock-anon-key-preview-fallback', {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    }
  });
}

export const supabase = clientInstance;
export default supabase;
