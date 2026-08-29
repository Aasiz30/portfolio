export interface Project {
  id: string;
  title: string;
  slug: string;
  short_description: string;
  full_description: string;
  cover_image_url: string;
  gallery_urls: string[];
  tech_stack: string[];
  live_url: string;
  github_url: string;
  created_at: string;
  featured: boolean;
  // Enhanced case study metadata
  client_name?: string;
  role?: string;
  timeline?: string;
  category?: 'fullstack' | 'frontend' | 'ecommerce' | 'ai-app';
  challenge?: string;
  solution?: string;
  architecture_highlights?: string[];
  key_metrics?: { label: string; value: string }[];
}

export interface Service {
  id: string;
  title: string;
  description: string;
  icon: string;
  starting_price: number;
  deliverables: string[];
  timeline_estimate: string;
  popular?: boolean;
  created_at?: string;
}

export interface Message {
  id?: string;
  name: string;
  email: string;
  message: string;
  service_type?: string;
  budget_range?: string;
  created_at?: string;
  read?: boolean;
  archived?: boolean;
}

export type HeroBackgroundType = 'solid' | 'gradient' | 'image' | 'particles' | 'grid';

export interface SiteSettings {
  id: string;
  name: string;
  title: string;
  role_subtitle: string;
  email: string;
  contact_email: string;
  phone?: string;
  location: string;
  availability_status: string;
  experience_years: string;
  projects_completed: string;
  client_satisfaction: string;
  avatar_url?: string;
  // Exact 4 Direct Contact Channels
  whatsapp_number: string;
  facebook_url: string;
  instagram_url: string;
  // Appearance & Theme Customization
  hero_background_type?: HeroBackgroundType;
  hero_background_url?: string;
  accent_color?: string;
  font_heading?: 'Syne' | 'Space Grotesk' | 'Cabinet Grotesk' | 'Inter' | 'Playfair Display';
  font_body?: 'Inter' | 'Plus Jakarta Sans' | 'Space Mono' | 'DM Sans';
  text_size_scale?: 'small' | 'medium' | 'large';
  text_color_theme?: 'classic' | 'high_contrast' | 'soft_zinc';
  updated_at?: string;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: 'super_admin' | 'admin' | 'editor';
  created_at?: string;
  last_sign_in_at?: string;
}

export interface ExperienceItem {
  id: string;
  period: string;
  role: string;
  company: string;
  location: string;
  description: string;
  technologies: string[];
  highlight?: boolean;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  company: string;
  avatar_url: string;
  quote: string;
  project_title: string;
  rating: number;
}

export interface SkillCategory {
  title: string;
  description: string;
  skills: { name: string; level: number; iconName?: string; highlight?: boolean }[];
}

// --------------------------------------------------------------------------
// BUSINESS ANALYTICS & CRM TYPES
// --------------------------------------------------------------------------

export type ClientStatus = 'lead' | 'in_progress' | 'closed' | 'lost';
export type OrderStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';
export type ExpenseCategory = 'domain' | 'hosting' | 'tools' | 'marketing' | 'other';
export type BillingCycle = 'monthly' | 'yearly' | 'one-time';
export type ReviewSentiment = 'positive' | 'neutral' | 'negative';
export type SentimentType = ReviewSentiment;
export type DateRangeFilter = 'month' | '3months' | 'year' | 'all';

export interface Client {
  id: string;
  name: string;
  email: string;
  status: ClientStatus;
  source: string;
  created_at: string;
  closed_at?: string | null;
  company?: string;
  notes?: string;
}

export interface Order {
  id: string;
  client_id: string;
  client_name?: string;
  title: string;
  amount: number;
  status: OrderStatus;
  created_at: string;
  completed_at?: string | null;
  service_id?: string;
}

export interface Expense {
  id: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  is_recurring: boolean;
  billing_cycle: BillingCycle;
  date: string;
}

export interface Review {
  id: string;
  client_id?: string | null;
  client_name?: string;
  rating: number; // 1-5
  sentiment: ReviewSentiment; // auto-derived
  comment: string;
  created_at: string;
}

export interface TimeSeriesDataPoint {
  dateKey: string;
  label: string;
  revenue: number;
  expenses: number;
  netProfit: number;
}

export interface ExpenseCategoryPoint {
  category: ExpenseCategory;
  name: string;
  amount: number;
  percentage: number;
  color: string;
}

export interface SentimentDataPoint {
  name: string;
  sentiment: ReviewSentiment;
  count: number;
  percentage: number;
  color: string;
}

export interface PipelineDataPoint {
  status: ClientStatus;
  label: string;
  count: number;
  color: string;
}

export interface OrderStatusDataPoint {
  status: OrderStatus;
  label: string;
  count: number;
  color: string;
}

export interface AnalyticsSummary {
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  profitMarginPercent: number;
  isProfitPositive: boolean;
  closedClientsCount: number;
  pipelineClientsCount: number;
  totalClientsCount: number;
  conversionRatePercent: number;
  pendingOrdersCount: number;
  completedOrdersCount: number;
  totalOrdersCount: number;
  averageSatisfaction: number;
  totalReviewsCount: number;
  positiveReviewsPercent: number;
}

// --------------------------------------------------------------------------
// PROOF / SCREENSHOTS GALLERY TYPES
// --------------------------------------------------------------------------

export type ProofCategory = 'testimonial' | 'metrics' | 'live_site' | 'payment' | 'before_after' | string;

export interface ProofScreenshot {
  id: string;
  title: string;
  project_id?: string | null;
  project_title?: string;
  image_url: string;
  caption: string;
  category: string;
  client_name?: string;
  uploaded_at: string;
  featured: boolean;
}

// --------------------------------------------------------------------------
// DEMO TEMPLATES SHOWCASE TYPES
// --------------------------------------------------------------------------

export type TemplateCategory = 'business' | 'portfolio' | 'ecommerce' | 'saas' | 'blog' | string;

export interface DemoTemplate {
  id: string;
  name: string;
  category: string;
  preview_image_url: string;
  demo_url: string;
  live_preview_url?: string;
  description: string;
  layout_style: string;
  color_options: string[];
  color_scheme?: string;
  tags: string[];
  features?: string[];
  tech_stack?: string[];
  price?: string;
  featured: boolean;
  created_at?: string;
}

// --------------------------------------------------------------------------
// TEMPLATE CUSTOMIZATION (CLIENT PORTAL) TYPES
// --------------------------------------------------------------------------

export type CustomizationStatus = 'draft' | 'submitted' | 'in_review' | 'completed' | 'accepted';

export interface TemplateCustomization {
  id: string;
  user_id?: string;
  user_email: string;
  user_name?: string;
  template_id: string;
  template_name?: string;
  custom_color: string;
  custom_text: string;
  custom_tagline?: string;
  custom_image_url?: string;
  custom_notes?: string;
  status: CustomizationStatus;
  created_at: string;
  updated_at?: string;
}


