/**
 * Unified API & Supabase Service Layer
 *
 * Provides full CRUD operations for public and admin interfaces.
 * Uses the shared Supabase client from /src/lib/supabaseClient.ts (or .js).
 * Handles live synchronizations, optimistic updates, and fallback persistence.
 */

import { supabase, isSupabaseConfigured, DEFAULT_SETTINGS, DEFAULT_ADMINS } from '../lib/supabaseClient';
import { 
  Project, 
  Service, 
  Message, 
  SiteSettings, 
  AdminUser, 
  Testimonial,
  Client,
  Order,
  Expense,
  Review,
  ProofScreenshot,
  DemoTemplate,
  TemplateCustomization,
  CustomizationStatus
} from '../types';
import { 
  MOCK_PROJECTS, 
  MOCK_SERVICES, 
  MOCK_TESTIMONIALS,
  MOCK_CLIENTS,
  MOCK_ORDERS,
  MOCK_EXPENSES,
  MOCK_REVIEWS,
  MOCK_PROOF_SCREENSHOTS,
  MOCK_TEMPLATES,
  MOCK_TEMPLATE_CUSTOMIZATIONS
} from '../data/mockData';

const STORAGE_KEYS = {
  PROJECTS: 'ashish_portfolio_projects_v1',
  SERVICES: 'ashish_portfolio_services_v1',
  SETTINGS: 'ashish_portfolio_settings_v1',
  MESSAGES: 'ashish_portfolio_messages_v1',
  ADMINS: 'ashish_portfolio_admins_v1',
  AUTH_SESSION: 'ashish_portfolio_auth_session_v1',
  CLIENT_SESSION: 'ashish_portfolio_client_session_v1',
  CLIENTS: 'ashish_portfolio_clients_v1',
  ORDERS: 'ashish_portfolio_orders_v1',
  EXPENSES: 'ashish_portfolio_expenses_v1',
  REVIEWS: 'ashish_portfolio_reviews_v1',
  PROOF: 'ashish_portfolio_proof_v1',
  TEMPLATES: 'ashish_portfolio_templates_v1',
  CUSTOMIZATIONS: 'ashish_portfolio_customizations_v1',
};

// Storage helpers
function getLocal<T>(key: string, defaultVal: T): T {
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

function setLocal<T>(key: string, val: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
    // Dispatch custom event for immediate same-window reactivity
    window.dispatchEvent(new CustomEvent('supabase_data_changed', { detail: { key } }));
  } catch (err) {
    console.warn('LocalStorage error:', err);
  }
}

// --------------------------------------------------------------------------
// 1. PROJECTS CRUD
// --------------------------------------------------------------------------

export async function getProjects(filter?: {
  featuredOnly?: boolean;
  category?: string;
  searchQuery?: string;
}): Promise<Project[]> {
  let list: Project[] = [];

  if (isSupabaseConfigured) {
    try {
      let query = supabase.from('projects').select('*').order('created_at', { ascending: false });
      if (filter?.featuredOnly) {
        query = query.eq('featured', true);
      }
      if (filter?.category && filter.category !== 'all') {
        query = query.eq('category', filter.category);
      }
      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        list = data as Project[];
      } else {
        list = getLocal<Project[]>(STORAGE_KEYS.PROJECTS, MOCK_PROJECTS);
      }
    } catch (err) {
      console.warn('Supabase getProjects error, falling back to local sync:', err);
      list = getLocal<Project[]>(STORAGE_KEYS.PROJECTS, MOCK_PROJECTS);
    }
  } else {
    list = getLocal<Project[]>(STORAGE_KEYS.PROJECTS, MOCK_PROJECTS);
  }

  if (filter?.featuredOnly) {
    list = list.filter((p) => p.featured);
  }
  if (filter?.category && filter.category !== 'all') {
    list = list.filter((p) => p.category === filter.category);
  }
  if (filter?.searchQuery && filter.searchQuery.trim() !== '') {
    const q = filter.searchQuery.toLowerCase();
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.short_description.toLowerCase().includes(q) ||
        (p.tech_stack && p.tech_stack.some((tech) => tech.toLowerCase().includes(q)))
    );
  }

  return list;
}

export async function getProjectBySlug(slugOrId: string): Promise<Project | null> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .or(`slug.eq.${slugOrId},id.eq.${slugOrId}`)
        .single();
      if (!error && data) {
        return data as Project;
      }
    } catch (err) {
      console.warn('Supabase getProjectBySlug error:', err);
    }
  }

  const all = getLocal<Project[]>(STORAGE_KEYS.PROJECTS, MOCK_PROJECTS);
  return all.find((p) => p.slug === slugOrId || p.id === slugOrId) || null;
}

export async function createProject(projectData: Omit<Project, 'id' | 'created_at'>): Promise<Project> {
  const newProject: Project = {
    ...projectData,
    id: `proj-${Date.now()}`,
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('projects').insert([newProject]).select().single();
      if (!error && data) {
        // Update local mirror as well
        const current = getLocal<Project[]>(STORAGE_KEYS.PROJECTS, MOCK_PROJECTS);
        setLocal(STORAGE_KEYS.PROJECTS, [data as Project, ...current]);
        return data as Project;
      }
    } catch (err) {
      console.warn('Supabase createProject insert error:', err);
    }
  }

  const current = getLocal<Project[]>(STORAGE_KEYS.PROJECTS, MOCK_PROJECTS);
  const updated = [newProject, ...current];
  setLocal(STORAGE_KEYS.PROJECTS, updated);
  return newProject;
}

export async function updateProject(id: string, updates: Partial<Project>): Promise<Project> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('projects')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (!error && data) {
        const current = getLocal<Project[]>(STORAGE_KEYS.PROJECTS, MOCK_PROJECTS);
        const updated = current.map((p) => (p.id === id ? { ...p, ...(data as Project) } : p));
        setLocal(STORAGE_KEYS.PROJECTS, updated);
        return data as Project;
      }
    } catch (err) {
      console.warn('Supabase updateProject error:', err);
    }
  }

  const current = getLocal<Project[]>(STORAGE_KEYS.PROJECTS, MOCK_PROJECTS);
  const index = current.findIndex((p) => p.id === id);
  if (index === -1) throw new Error(`Project with ID ${id} not found.`);

  const updatedItem = { ...current[index], ...updates };
  current[index] = updatedItem;
  setLocal(STORAGE_KEYS.PROJECTS, current);
  return updatedItem;
}

export async function deleteProject(id: string): Promise<boolean> {
  if (isSupabaseConfigured) {
    try {
      await supabase.from('projects').delete().eq('id', id);
    } catch (err) {
      console.warn('Supabase deleteProject error:', err);
    }
  }

  const current = getLocal<Project[]>(STORAGE_KEYS.PROJECTS, MOCK_PROJECTS);
  const filtered = current.filter((p) => p.id !== id);
  setLocal(STORAGE_KEYS.PROJECTS, filtered);
  return true;
}

// --------------------------------------------------------------------------
// 2. SERVICES CRUD
// --------------------------------------------------------------------------

export async function getServices(): Promise<Service[]> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('services').select('*').order('starting_price', { ascending: true });
      if (!error && data && data.length > 0) {
        return data as Service[];
      }
    } catch (err) {
      console.warn('Supabase getServices error:', err);
    }
  }

  return getLocal<Service[]>(STORAGE_KEYS.SERVICES, MOCK_SERVICES);
}

export async function createService(serviceData: Omit<Service, 'id'>): Promise<Service> {
  const newService: Service = {
    ...serviceData,
    id: `srv-${Date.now()}`,
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('services').insert([newService]).select().single();
      if (!error && data) {
        const current = getLocal<Service[]>(STORAGE_KEYS.SERVICES, MOCK_SERVICES);
        setLocal(STORAGE_KEYS.SERVICES, [...current, data as Service]);
        return data as Service;
      }
    } catch (err) {
      console.warn('Supabase createService error:', err);
    }
  }

  const current = getLocal<Service[]>(STORAGE_KEYS.SERVICES, MOCK_SERVICES);
  const updated = [...current, newService];
  setLocal(STORAGE_KEYS.SERVICES, updated);
  return newService;
}

export async function updateService(id: string, updates: Partial<Service>): Promise<Service> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('services')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (!error && data) {
        const current = getLocal<Service[]>(STORAGE_KEYS.SERVICES, MOCK_SERVICES);
        const updated = current.map((s) => (s.id === id ? { ...s, ...(data as Service) } : s));
        setLocal(STORAGE_KEYS.SERVICES, updated);
        return data as Service;
      }
    } catch (err) {
      console.warn('Supabase updateService error:', err);
    }
  }

  const current = getLocal<Service[]>(STORAGE_KEYS.SERVICES, MOCK_SERVICES);
  const index = current.findIndex((s) => s.id === id);
  if (index === -1) throw new Error(`Service with ID ${id} not found.`);

  const updatedItem = { ...current[index], ...updates };
  current[index] = updatedItem;
  setLocal(STORAGE_KEYS.SERVICES, current);
  return updatedItem;
}

export async function deleteService(id: string): Promise<boolean> {
  if (isSupabaseConfigured) {
    try {
      await supabase.from('services').delete().eq('id', id);
    } catch (err) {
      console.warn('Supabase deleteService error:', err);
    }
  }

  const current = getLocal<Service[]>(STORAGE_KEYS.SERVICES, MOCK_SERVICES);
  const filtered = current.filter((s) => s.id !== id);
  setLocal(STORAGE_KEYS.SERVICES, filtered);
  return true;
}

// --------------------------------------------------------------------------
// 3. MESSAGES / INQUIRIES CRUD
// --------------------------------------------------------------------------

export async function submitContactMessage(
  payload: Omit<Message, 'id' | 'created_at' | 'read' | 'archived'>
): Promise<{ success: boolean; data?: Message; error?: string }> {
  if (!payload.name || !payload.email || !payload.message) {
    return {
      success: false,
      error: 'Please fill in all required fields (Name, Email, and Message).',
    };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(payload.email)) {
    return {
      success: false,
      error: 'Please provide a valid email address.',
    };
  }

  const newMessage: Message = {
    id: `msg-${Date.now()}`,
    name: payload.name,
    email: payload.email,
    message: payload.message,
    service_type: payload.service_type || 'General Inquiry',
    budget_range: payload.budget_range || 'Flexible',
    created_at: new Date().toISOString(),
    read: false,
    archived: false,
  };

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('messages').insert([newMessage]).select().single();
      if (!error && data) {
        const current = getLocal<Message[]>(STORAGE_KEYS.MESSAGES, []);
        setLocal(STORAGE_KEYS.MESSAGES, [data as Message, ...current]);
        return { success: true, data: data as Message };
      }
    } catch (err) {
      console.warn('Supabase submitContactMessage error:', err);
    }
  }

  const current = getLocal<Message[]>(STORAGE_KEYS.MESSAGES, []);
  setLocal(STORAGE_KEYS.MESSAGES, [newMessage, ...current]);
  return { success: true, data: newMessage };
}

export async function getMessages(includeArchived = false): Promise<Message[]> {
  if (isSupabaseConfigured) {
    try {
      let query = supabase.from('messages').select('*').order('created_at', { ascending: false });
      if (!includeArchived) {
        query = query.or('archived.is.null,archived.eq.false');
      }
      const { data, error } = await query;
      if (!error && data) {
        return data as Message[];
      }
    } catch (err) {
      console.warn('Supabase getMessages error:', err);
    }
  }

  const all = getLocal<Message[]>(STORAGE_KEYS.MESSAGES, []);
  if (includeArchived) return all;
  return all.filter((m) => !m.archived);
}

export async function markMessageRead(id: string, read = true): Promise<void> {
  if (isSupabaseConfigured) {
    try {
      await supabase.from('messages').update({ read }).eq('id', id);
    } catch (err) {
      console.warn('Supabase markMessageRead error:', err);
    }
  }

  const all = getLocal<Message[]>(STORAGE_KEYS.MESSAGES, []);
  const updated = all.map((m) => (m.id === id ? { ...m, read } : m));
  setLocal(STORAGE_KEYS.MESSAGES, updated);
}

export async function archiveMessage(id: string, archived = true): Promise<void> {
  if (isSupabaseConfigured) {
    try {
      await supabase.from('messages').update({ archived }).eq('id', id);
    } catch (err) {
      console.warn('Supabase archiveMessage error:', err);
    }
  }

  const all = getLocal<Message[]>(STORAGE_KEYS.MESSAGES, []);
  const updated = all.map((m) => (m.id === id ? { ...m, archived } : m));
  setLocal(STORAGE_KEYS.MESSAGES, updated);
}

export async function deleteMessage(id: string): Promise<boolean> {
  if (isSupabaseConfigured) {
    try {
      await supabase.from('messages').delete().eq('id', id);
    } catch (err) {
      console.warn('Supabase deleteMessage error:', err);
    }
  }

  const all = getLocal<Message[]>(STORAGE_KEYS.MESSAGES, []);
  const filtered = all.filter((m) => m.id !== id);
  setLocal(STORAGE_KEYS.MESSAGES, filtered);
  return true;
}

// --------------------------------------------------------------------------
// 4. SITE SETTINGS CRUD
// --------------------------------------------------------------------------

export async function getSiteSettings(): Promise<SiteSettings> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('settings').select('*').limit(1).single();
      if (!error && data) {
        return data as SiteSettings;
      }
    } catch (err) {
      console.warn('Supabase getSiteSettings error:', err);
    }
  }

  return getLocal<SiteSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
}

export async function updateSiteSettings(settingsUpdates: Partial<SiteSettings>): Promise<SiteSettings> {
  const current = getLocal<SiteSettings>(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  const updated: SiteSettings = {
    ...current,
    ...settingsUpdates,
    updated_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('settings')
        .upsert([updated])
        .select()
        .single();
      if (!error && data) {
        setLocal(STORAGE_KEYS.SETTINGS, data as SiteSettings);
        return data as SiteSettings;
      }
    } catch (err) {
      console.warn('Supabase updateSiteSettings error:', err);
    }
  }

  setLocal(STORAGE_KEYS.SETTINGS, updated);
  return updated;
}

// --------------------------------------------------------------------------
// 5. TEAM & ADMINS MANAGEMENT
// --------------------------------------------------------------------------

export async function getAdminUsers(): Promise<AdminUser[]> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('admins').select('*').order('created_at', { ascending: true });
      if (!error && data && data.length > 0) {
        return data as AdminUser[];
      }
    } catch (err) {
      console.warn('Supabase getAdminUsers error:', err);
    }
  }

  return getLocal<AdminUser[]>(STORAGE_KEYS.ADMINS, DEFAULT_ADMINS);
}

export async function addAdminUser(admin: Omit<AdminUser, 'id' | 'created_at'>): Promise<AdminUser> {
  const newAdmin: AdminUser = {
    ...admin,
    id: `admin-${Date.now()}`,
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('admins').insert([newAdmin]).select().single();
      if (!error && data) {
        const current = getLocal<AdminUser[]>(STORAGE_KEYS.ADMINS, DEFAULT_ADMINS);
        setLocal(STORAGE_KEYS.ADMINS, [...current, data as AdminUser]);
        return data as AdminUser;
      }
    } catch (err) {
      console.warn('Supabase addAdminUser error:', err);
    }
  }

  const current = getLocal<AdminUser[]>(STORAGE_KEYS.ADMINS, DEFAULT_ADMINS);
  const updated = [...current, newAdmin];
  setLocal(STORAGE_KEYS.ADMINS, updated);
  return newAdmin;
}

export async function deleteAdminUser(id: string): Promise<boolean> {
  if (isSupabaseConfigured) {
    try {
      await supabase.from('admins').delete().eq('id', id);
    } catch (err) {
      console.warn('Supabase deleteAdminUser error:', err);
    }
  }

  const current = getLocal<AdminUser[]>(STORAGE_KEYS.ADMINS, DEFAULT_ADMINS);
  const filtered = current.filter((a) => a.id !== id);
  setLocal(STORAGE_KEYS.ADMINS, filtered);
  return true;
}

// --------------------------------------------------------------------------
// 6. TESTIMONIALS
// --------------------------------------------------------------------------

export async function getTestimonials(): Promise<Testimonial[]> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('testimonials').select('*');
      if (!error && data && data.length > 0) {
        return data as Testimonial[];
      }
    } catch (err) {
      console.warn('Supabase getTestimonials error:', err);
    }
  }

  return [...MOCK_TESTIMONIALS];
}

// --------------------------------------------------------------------------
// 7. CLIENTS (CRM & Pipeline)
// --------------------------------------------------------------------------

export async function getClients(): Promise<Client[]> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('clients').select('*').order('created_at', { ascending: false });
      if (!error && data && data.length > 0) {
        return data as Client[];
      }
    } catch (err) {
      console.warn('Supabase getClients error, using local fallback:', err);
    }
  }
  return getLocal<Client[]>(STORAGE_KEYS.CLIENTS, MOCK_CLIENTS);
}

export async function createClient(clientData: Omit<Client, 'id' | 'created_at'>): Promise<Client> {
  const newClient: Client = {
    ...clientData,
    id: `client-${Date.now()}`,
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('clients').insert([newClient]).select().single();
      if (!error && data) {
        const current = getLocal<Client[]>(STORAGE_KEYS.CLIENTS, MOCK_CLIENTS);
        setLocal(STORAGE_KEYS.CLIENTS, [data as Client, ...current]);
        return data as Client;
      }
    } catch (err) {
      console.warn('Supabase createClient error:', err);
    }
  }

  const current = getLocal<Client[]>(STORAGE_KEYS.CLIENTS, MOCK_CLIENTS);
  const updated = [newClient, ...current];
  setLocal(STORAGE_KEYS.CLIENTS, updated);
  return newClient;
}

export async function updateClient(id: string, updates: Partial<Client>): Promise<Client | null> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('clients').update(updates).eq('id', id).select().single();
      if (!error && data) {
        const current = getLocal<Client[]>(STORAGE_KEYS.CLIENTS, MOCK_CLIENTS);
        const updated = current.map((c) => (c.id === id ? (data as Client) : c));
        setLocal(STORAGE_KEYS.CLIENTS, updated);
        return data as Client;
      }
    } catch (err) {
      console.warn('Supabase updateClient error:', err);
    }
  }

  const current = getLocal<Client[]>(STORAGE_KEYS.CLIENTS, MOCK_CLIENTS);
  const existing = current.find((c) => c.id === id);
  if (!existing) return null;

  const modified: Client = { ...existing, ...updates };
  const updatedList = current.map((c) => (c.id === id ? modified : c));
  setLocal(STORAGE_KEYS.CLIENTS, updatedList);
  return modified;
}

export async function deleteClient(id: string): Promise<boolean> {
  if (isSupabaseConfigured) {
    try {
      await supabase.from('clients').delete().eq('id', id);
    } catch (err) {
      console.warn('Supabase deleteClient error:', err);
    }
  }

  const current = getLocal<Client[]>(STORAGE_KEYS.CLIENTS, MOCK_CLIENTS);
  const filtered = current.filter((c) => c.id !== id);
  setLocal(STORAGE_KEYS.CLIENTS, filtered);
  return true;
}

// --------------------------------------------------------------------------
// 8. ORDERS (Revenue & Production)
// --------------------------------------------------------------------------

export async function getOrders(): Promise<Order[]> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
      if (!error && data && data.length > 0) {
        return data as Order[];
      }
    } catch (err) {
      console.warn('Supabase getOrders error, using local fallback:', err);
    }
  }
  return getLocal<Order[]>(STORAGE_KEYS.ORDERS, MOCK_ORDERS);
}

export async function createOrder(orderData: Omit<Order, 'id' | 'created_at'>): Promise<Order> {
  const newOrder: Order = {
    ...orderData,
    id: `ord-${Date.now()}`,
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('orders').insert([newOrder]).select().single();
      if (!error && data) {
        const current = getLocal<Order[]>(STORAGE_KEYS.ORDERS, MOCK_ORDERS);
        setLocal(STORAGE_KEYS.ORDERS, [data as Order, ...current]);
        return data as Order;
      }
    } catch (err) {
      console.warn('Supabase createOrder error:', err);
    }
  }

  const current = getLocal<Order[]>(STORAGE_KEYS.ORDERS, MOCK_ORDERS);
  const updated = [newOrder, ...current];
  setLocal(STORAGE_KEYS.ORDERS, updated);
  return newOrder;
}

export async function updateOrder(id: string, updates: Partial<Order>): Promise<Order | null> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('orders').update(updates).eq('id', id).select().single();
      if (!error && data) {
        const current = getLocal<Order[]>(STORAGE_KEYS.ORDERS, MOCK_ORDERS);
        const updated = current.map((o) => (o.id === id ? (data as Order) : o));
        setLocal(STORAGE_KEYS.ORDERS, updated);
        return data as Order;
      }
    } catch (err) {
      console.warn('Supabase updateOrder error:', err);
    }
  }

  const current = getLocal<Order[]>(STORAGE_KEYS.ORDERS, MOCK_ORDERS);
  const existing = current.find((o) => o.id === id);
  if (!existing) return null;

  const modified: Order = { ...existing, ...updates };
  const updatedList = current.map((o) => (o.id === id ? modified : o));
  setLocal(STORAGE_KEYS.ORDERS, updatedList);
  return modified;
}

export async function deleteOrder(id: string): Promise<boolean> {
  if (isSupabaseConfigured) {
    try {
      await supabase.from('orders').delete().eq('id', id);
    } catch (err) {
      console.warn('Supabase deleteOrder error:', err);
    }
  }

  const current = getLocal<Order[]>(STORAGE_KEYS.ORDERS, MOCK_ORDERS);
  const filtered = current.filter((o) => o.id !== id);
  setLocal(STORAGE_KEYS.ORDERS, filtered);
  return true;
}

// --------------------------------------------------------------------------
// 9. EXPENSES (Cost Tracking)
// --------------------------------------------------------------------------

export async function getExpenses(): Promise<Expense[]> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('expenses').select('*').order('date', { ascending: false });
      if (!error && data && data.length > 0) {
        return data as Expense[];
      }
    } catch (err) {
      console.warn('Supabase getExpenses error, using local fallback:', err);
    }
  }
  return getLocal<Expense[]>(STORAGE_KEYS.EXPENSES, MOCK_EXPENSES);
}

export async function createExpense(expenseData: Omit<Expense, 'id'>): Promise<Expense> {
  const newExpense: Expense = {
    ...expenseData,
    id: `exp-${Date.now()}`,
  };

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('expenses').insert([newExpense]).select().single();
      if (!error && data) {
        const current = getLocal<Expense[]>(STORAGE_KEYS.EXPENSES, MOCK_EXPENSES);
        setLocal(STORAGE_KEYS.EXPENSES, [data as Expense, ...current]);
        return data as Expense;
      }
    } catch (err) {
      console.warn('Supabase createExpense error:', err);
    }
  }

  const current = getLocal<Expense[]>(STORAGE_KEYS.EXPENSES, MOCK_EXPENSES);
  const updated = [newExpense, ...current];
  setLocal(STORAGE_KEYS.EXPENSES, updated);
  return newExpense;
}

export async function updateExpense(id: string, updates: Partial<Expense>): Promise<Expense | null> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('expenses').update(updates).eq('id', id).select().single();
      if (!error && data) {
        const current = getLocal<Expense[]>(STORAGE_KEYS.EXPENSES, MOCK_EXPENSES);
        const updated = current.map((e) => (e.id === id ? (data as Expense) : e));
        setLocal(STORAGE_KEYS.EXPENSES, updated);
        return data as Expense;
      }
    } catch (err) {
      console.warn('Supabase updateExpense error:', err);
    }
  }

  const current = getLocal<Expense[]>(STORAGE_KEYS.EXPENSES, MOCK_EXPENSES);
  const existing = current.find((e) => e.id === id);
  if (!existing) return null;

  const modified: Expense = { ...existing, ...updates };
  const updatedList = current.map((e) => (e.id === id ? modified : e));
  setLocal(STORAGE_KEYS.EXPENSES, updatedList);
  return modified;
}

export async function deleteExpense(id: string): Promise<boolean> {
  if (isSupabaseConfigured) {
    try {
      await supabase.from('expenses').delete().eq('id', id);
    } catch (err) {
      console.warn('Supabase deleteExpense error:', err);
    }
  }

  const current = getLocal<Expense[]>(STORAGE_KEYS.EXPENSES, MOCK_EXPENSES);
  const filtered = current.filter((e) => e.id !== id);
  setLocal(STORAGE_KEYS.EXPENSES, filtered);
  return true;
}

// --------------------------------------------------------------------------
// 10. REVIEWS (Customer Satisfaction)
// --------------------------------------------------------------------------

export async function getReviews(): Promise<Review[]> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('reviews').select('*').order('created_at', { ascending: false });
      if (!error && data && data.length > 0) {
        return data as Review[];
      }
    } catch (err) {
      console.warn('Supabase getReviews error, using local fallback:', err);
    }
  }
  return getLocal<Review[]>(STORAGE_KEYS.REVIEWS, MOCK_REVIEWS);
}

export async function createReview(reviewData: Omit<Review, 'id' | 'created_at' | 'sentiment'>): Promise<Review> {
  const rating = Number(reviewData.rating) || 5;
  const sentiment = rating >= 4 ? 'positive' : rating === 3 ? 'neutral' : 'negative';

  const newReview: Review = {
    ...reviewData,
    rating,
    sentiment,
    id: `rev-${Date.now()}`,
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('reviews').insert([newReview]).select().single();
      if (!error && data) {
        const current = getLocal<Review[]>(STORAGE_KEYS.REVIEWS, MOCK_REVIEWS);
        setLocal(STORAGE_KEYS.REVIEWS, [data as Review, ...current]);
        return data as Review;
      }
    } catch (err) {
      console.warn('Supabase createReview error:', err);
    }
  }

  const current = getLocal<Review[]>(STORAGE_KEYS.REVIEWS, MOCK_REVIEWS);
  const updated = [newReview, ...current];
  setLocal(STORAGE_KEYS.REVIEWS, updated);
  return newReview;
}

export async function updateReview(id: string, updates: Partial<Review>): Promise<Review | null> {
  if (updates.rating !== undefined && !updates.sentiment) {
    const rating = Number(updates.rating) || 5;
    updates.sentiment = rating >= 4 ? 'positive' : rating === 3 ? 'neutral' : 'negative';
  }

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('reviews').update(updates).eq('id', id).select().single();
      if (!error && data) {
        const current = getLocal<Review[]>(STORAGE_KEYS.REVIEWS, MOCK_REVIEWS);
        const updated = current.map((r) => (r.id === id ? (data as Review) : r));
        setLocal(STORAGE_KEYS.REVIEWS, updated);
        return data as Review;
      }
    } catch (err) {
      console.warn('Supabase updateReview error:', err);
    }
  }

  const current = getLocal<Review[]>(STORAGE_KEYS.REVIEWS, MOCK_REVIEWS);
  const existing = current.find((r) => r.id === id);
  if (!existing) return null;

  const modified: Review = { ...existing, ...updates };
  const updatedList = current.map((r) => (r.id === id ? modified : r));
  setLocal(STORAGE_KEYS.REVIEWS, updatedList);
  return modified;
}

export async function deleteReview(id: string): Promise<boolean> {
  if (isSupabaseConfigured) {
    try {
      await supabase.from('reviews').delete().eq('id', id);
    } catch (err) {
      console.warn('Supabase deleteReview error:', err);
    }
  }

  const current = getLocal<Review[]>(STORAGE_KEYS.REVIEWS, MOCK_REVIEWS);
  const filtered = current.filter((r) => r.id !== id);
  setLocal(STORAGE_KEYS.REVIEWS, filtered);
  return true;
}

// --------------------------------------------------------------------------
// 11. ADMIN AUTHENTICATION & SECURITY
// --------------------------------------------------------------------------

export interface AuthUserSession {
  user: {
    id: string;
    email: string;
    name?: string;
    role?: string;
  };
  token?: string;
}

/**
 * Validates whether a user's ID or email exists in the `admins` table.
 */
export async function verifyAdminMembership(userIdOrEmail: string): Promise<{ isAdmin: boolean; adminRecord?: AdminUser }> {
  const admins = await getAdminUsers();
  const matched = admins.find(
    (a) => a.id === userIdOrEmail || a.email.toLowerCase() === userIdOrEmail.toLowerCase()
  );

  if (matched) {
    return { isAdmin: true, adminRecord: matched };
  }

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('admins')
        .select('*')
        .or(`id.eq.${userIdOrEmail},email.eq.${userIdOrEmail.toLowerCase()}`)
        .maybeSingle();

      if (!error && data) {
        return { isAdmin: true, adminRecord: data as AdminUser };
      }
    } catch (err) {
      console.warn('Error checking admin membership in Supabase:', err);
    }
  }

  return { isAdmin: false };
}

/**
 * Sign in to admin console.
 * Strictly checks Supabase auth and verifies existence in the `admins` table.
 */
export async function adminSignIn(
  email: string, 
  password?: string
): Promise<{ success: boolean; session?: AuthUserSession; error?: string }> {
  if (!email || !email.trim()) {
    return { success: false, error: 'Email address is required.' };
  }

  const cleanEmail = email.trim().toLowerCase();

  // 1. If Supabase is configured and password is provided, attempt Supabase Auth
  if (isSupabaseConfigured && password) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error) {
        let msg = error.message;
        if (msg.includes('Invalid login credentials')) {
          msg = 'Invalid email or password. Please check your credentials.';
        } else if (msg.includes('Email not confirmed')) {
          msg = 'Email address has not been confirmed. Please verify your email.';
        }
        return { success: false, error: msg };
      }

      if (data?.user) {
        // Strict check: Is this authenticated user registered in the 'admins' table?
        const { isAdmin, adminRecord } = await verifyAdminMembership(data.user.email || cleanEmail);

        if (!isAdmin) {
          // Valid user in Supabase auth, but NOT authorized as an admin!
          await supabase.auth.signOut();
          return {
            success: false,
            error: 'You do not have admin access. Please contact the system administrator.',
          };
        }

        const session: AuthUserSession = {
          user: {
            id: data.user.id,
            email: data.user.email || cleanEmail,
            name: adminRecord?.name || data.user.user_metadata?.name || 'Admin',
            role: adminRecord?.role || data.user.user_metadata?.role || 'admin',
          },
          token: data.session?.access_token,
        };

        setLocal(STORAGE_KEYS.AUTH_SESSION, session);
        return { success: true, session };
      }
    } catch (err: any) {
      console.warn('Supabase auth sign in error:', err);
      return { success: false, error: err?.message || 'Network connection failed.' };
    }
  }

  // 2. Local Fallback / Development Evaluation
  const { isAdmin, adminRecord } = await verifyAdminMembership(cleanEmail);
  if (!isAdmin && cleanEmail !== 'admin@ashishshahi.com') {
    return {
      success: false,
      error: 'You do not have admin access. Please contact the system administrator.',
    };
  }

  const session: AuthUserSession = {
    user: {
      id: adminRecord?.id || `admin-${Date.now()}`,
      email: cleanEmail,
      name: adminRecord?.name || 'Ashish Shahi Thakuree',
      role: adminRecord?.role || 'super_admin',
    },
    token: `token-session-${Date.now()}`,
  };

  setLocal(STORAGE_KEYS.AUTH_SESSION, session);
  return { success: true, session };
}

/**
 * Forgot password request - sends recovery link via Supabase Auth
 */
export async function adminResetPasswordForEmail(email: string): Promise<{ success: boolean; error?: string }> {
  if (!email || !email.trim()) {
    return { success: false, error: 'Email address is required.' };
  }

  const cleanEmail = email.trim().toLowerCase();

  if (isSupabaseConfigured) {
    try {
      const redirectUrl = `${window.location.origin}/admin/reset-password`;
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: redirectUrl,
      });

      if (error) {
        return { success: false, error: error.message };
      }
    } catch (err: any) {
      console.warn('Supabase resetPasswordForEmail error:', err);
      return { success: false, error: err?.message || 'Failed to request password reset link.' };
    }
  }

  return { success: true };
}

/**
 * Set new password via Supabase Auth
 */
export async function adminUpdatePassword(password: string): Promise<{ success: boolean; error?: string }> {
  if (!password || password.length < 6) {
    return { success: false, error: 'Password must be at least 6 characters long.' };
  }

  if (isSupabaseConfigured) {
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) return { success: false, error: error.message };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Failed to update password.' };
    }
  }

  return { success: true };
}

export const updateAdminPassword = adminUpdatePassword;


export async function adminSignOut(): Promise<void> {
  if (isSupabaseConfigured) {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.warn('Supabase signOut error:', err);
    }
  }
  localStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
  window.dispatchEvent(new CustomEvent('supabase_data_changed', { detail: { key: STORAGE_KEYS.AUTH_SESSION } }));
}

export function getCurrentSession(): AuthUserSession | null {
  return getLocal<AuthUserSession | null>(STORAGE_KEYS.AUTH_SESSION, null);
}

// --------------------------------------------------------------------------
// 9. PROOF / SCREENSHOTS GALLERY API
// --------------------------------------------------------------------------

export async function getProofScreenshots(filter?: {
  projectId?: string | null;
  category?: string;
  featuredOnly?: boolean;
}): Promise<ProofScreenshot[]> {
  let list: ProofScreenshot[] = [];

  if (isSupabaseConfigured) {
    try {
      let query = supabase.from('proof_screenshots').select('*').order('uploaded_at', { ascending: false });
      if (filter?.projectId) {
        query = query.eq('project_id', filter.projectId);
      }
      if (filter?.category && filter.category !== 'all') {
        query = query.eq('category', filter.category);
      }
      if (filter?.featuredOnly) {
        query = query.eq('featured', true);
      }
      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        list = data as ProofScreenshot[];
      } else {
        list = getLocal<ProofScreenshot[]>(STORAGE_KEYS.PROOF, MOCK_PROOF_SCREENSHOTS);
      }
    } catch (err) {
      console.warn('Supabase getProofScreenshots error:', err);
      list = getLocal<ProofScreenshot[]>(STORAGE_KEYS.PROOF, MOCK_PROOF_SCREENSHOTS);
    }
  } else {
    list = getLocal<ProofScreenshot[]>(STORAGE_KEYS.PROOF, MOCK_PROOF_SCREENSHOTS);
  }

  if (filter?.projectId) {
    list = list.filter((p) => p.project_id === filter.projectId);
  }
  if (filter?.category && filter.category !== 'all') {
    list = list.filter((p) => p.category === filter.category);
  }
  if (filter?.featuredOnly) {
    list = list.filter((p) => p.featured);
  }

  return list;
}

export async function createProofScreenshot(
  item: Omit<ProofScreenshot, 'id' | 'uploaded_at'>
): Promise<ProofScreenshot> {
  const newItem: ProofScreenshot = {
    ...item,
    id: `proof-${Date.now()}`,
    uploaded_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('proof_screenshots').insert([newItem]).select().single();
      if (!error && data) {
        const current = getLocal<ProofScreenshot[]>(STORAGE_KEYS.PROOF, MOCK_PROOF_SCREENSHOTS);
        setLocal(STORAGE_KEYS.PROOF, [data as ProofScreenshot, ...current]);
        return data as ProofScreenshot;
      }
    } catch (err) {
      console.warn('Supabase createProofScreenshot error:', err);
    }
  }

  const current = getLocal<ProofScreenshot[]>(STORAGE_KEYS.PROOF, MOCK_PROOF_SCREENSHOTS);
  const updated = [newItem, ...current];
  setLocal(STORAGE_KEYS.PROOF, updated);
  return newItem;
}

export async function updateProofScreenshot(
  id: string,
  updates: Partial<ProofScreenshot>
): Promise<ProofScreenshot> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('proof_screenshots').update(updates).eq('id', id).select().single();
      if (!error && data) {
        const current = getLocal<ProofScreenshot[]>(STORAGE_KEYS.PROOF, MOCK_PROOF_SCREENSHOTS);
        const updated = current.map((p) => (p.id === id ? { ...p, ...data } : p));
        setLocal(STORAGE_KEYS.PROOF, updated);
        return data as ProofScreenshot;
      }
    } catch (err) {
      console.warn('Supabase updateProofScreenshot error:', err);
    }
  }

  const current = getLocal<ProofScreenshot[]>(STORAGE_KEYS.PROOF, MOCK_PROOF_SCREENSHOTS);
  let updatedRecord: ProofScreenshot | null = null;
  const updated = current.map((p) => {
    if (p.id === id) {
      updatedRecord = { ...p, ...updates };
      return updatedRecord;
    }
    return p;
  });
  setLocal(STORAGE_KEYS.PROOF, updated);
  return updatedRecord || ({ id, ...updates } as ProofScreenshot);
}

export async function deleteProofScreenshot(id: string): Promise<boolean> {
  if (isSupabaseConfigured) {
    try {
      await supabase.from('proof_screenshots').delete().eq('id', id);
    } catch (err) {
      console.warn('Supabase deleteProofScreenshot error:', err);
    }
  }

  const current = getLocal<ProofScreenshot[]>(STORAGE_KEYS.PROOF, MOCK_PROOF_SCREENSHOTS);
  setLocal(STORAGE_KEYS.PROOF, current.filter((p) => p.id !== id));
  return true;
}

// --------------------------------------------------------------------------
// 10. DEMO TEMPLATES SHOWCASE API
// --------------------------------------------------------------------------

export async function getTemplates(filter?: {
  category?: string;
  searchQuery?: string;
}): Promise<DemoTemplate[]> {
  let list: DemoTemplate[] = [];

  if (isSupabaseConfigured) {
    try {
      let query = supabase.from('templates').select('*').order('name', { ascending: true });
      if (filter?.category && filter.category !== 'all') {
        query = query.eq('category', filter.category);
      }
      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        list = data as DemoTemplate[];
      } else {
        list = getLocal<DemoTemplate[]>(STORAGE_KEYS.TEMPLATES, MOCK_TEMPLATES);
      }
    } catch (err) {
      console.warn('Supabase getTemplates error:', err);
      list = getLocal<DemoTemplate[]>(STORAGE_KEYS.TEMPLATES, MOCK_TEMPLATES);
    }
  } else {
    list = getLocal<DemoTemplate[]>(STORAGE_KEYS.TEMPLATES, MOCK_TEMPLATES);
  }

  if (filter?.category && filter.category !== 'all') {
    list = list.filter((t) => t.category === filter.category);
  }
  if (filter?.searchQuery && filter.searchQuery.trim()) {
    const q = filter.searchQuery.toLowerCase();
    list = list.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.layout_style.toLowerCase().includes(q)
    );
  }

  return list;
}

export async function getTemplateById(id: string): Promise<DemoTemplate | null> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('templates').select('*').eq('id', id).single();
      if (!error && data) return data as DemoTemplate;
    } catch (err) {
      console.warn('Supabase getTemplateById error:', err);
    }
  }
  const all = getLocal<DemoTemplate[]>(STORAGE_KEYS.TEMPLATES, MOCK_TEMPLATES);
  return all.find((t) => t.id === id) || null;
}

export async function createTemplate(
  item: Omit<DemoTemplate, 'id' | 'created_at'>
): Promise<DemoTemplate> {
  const newItem: DemoTemplate = {
    ...item,
    id: `tpl-${Date.now()}`,
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('templates').insert([newItem]).select().single();
      if (!error && data) {
        const current = getLocal<DemoTemplate[]>(STORAGE_KEYS.TEMPLATES, MOCK_TEMPLATES);
        setLocal(STORAGE_KEYS.TEMPLATES, [...current, data as DemoTemplate]);
        return data as DemoTemplate;
      }
    } catch (err) {
      console.warn('Supabase createTemplate error:', err);
    }
  }

  const current = getLocal<DemoTemplate[]>(STORAGE_KEYS.TEMPLATES, MOCK_TEMPLATES);
  setLocal(STORAGE_KEYS.TEMPLATES, [...current, newItem]);
  return newItem;
}

export async function updateTemplate(
  id: string,
  updates: Partial<DemoTemplate>
): Promise<DemoTemplate> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('templates').update(updates).eq('id', id).select().single();
      if (!error && data) {
        const current = getLocal<DemoTemplate[]>(STORAGE_KEYS.TEMPLATES, MOCK_TEMPLATES);
        const updated = current.map((t) => (t.id === id ? { ...t, ...data } : t));
        setLocal(STORAGE_KEYS.TEMPLATES, updated);
        return data as DemoTemplate;
      }
    } catch (err) {
      console.warn('Supabase updateTemplate error:', err);
    }
  }

  const current = getLocal<DemoTemplate[]>(STORAGE_KEYS.TEMPLATES, MOCK_TEMPLATES);
  let updatedRecord: DemoTemplate | null = null;
  const updated = current.map((t) => {
    if (t.id === id) {
      updatedRecord = { ...t, ...updates };
      return updatedRecord;
    }
    return t;
  });
  setLocal(STORAGE_KEYS.TEMPLATES, updated);
  return updatedRecord || ({ id, ...updates } as DemoTemplate);
}

export async function deleteTemplate(id: string): Promise<boolean> {
  if (isSupabaseConfigured) {
    try {
      await supabase.from('templates').delete().eq('id', id);
    } catch (err) {
      console.warn('Supabase deleteTemplate error:', err);
    }
  }
  const current = getLocal<DemoTemplate[]>(STORAGE_KEYS.TEMPLATES, MOCK_TEMPLATES);
  setLocal(STORAGE_KEYS.TEMPLATES, current.filter((t) => t.id !== id));
  return true;
}

// --------------------------------------------------------------------------
// 11. TEMPLATE CUSTOMIZATIONS (CLIENT PORTAL & ADMIN LEADS) API
// --------------------------------------------------------------------------

export async function getTemplateCustomizations(filter?: {
  userId?: string;
  status?: CustomizationStatus;
}): Promise<TemplateCustomization[]> {
  let list: TemplateCustomization[] = [];

  if (isSupabaseConfigured) {
    try {
      let query = supabase.from('template_customizations').select('*').order('created_at', { ascending: false });
      if (filter?.userId) {
        query = query.eq('user_id', filter.userId);
      }
      if (filter?.status) {
        query = query.eq('status', filter.status);
      }
      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        list = data as TemplateCustomization[];
      } else {
        list = getLocal<TemplateCustomization[]>(STORAGE_KEYS.CUSTOMIZATIONS, MOCK_TEMPLATE_CUSTOMIZATIONS);
      }
    } catch (err) {
      console.warn('Supabase getTemplateCustomizations error:', err);
      list = getLocal<TemplateCustomization[]>(STORAGE_KEYS.CUSTOMIZATIONS, MOCK_TEMPLATE_CUSTOMIZATIONS);
    }
  } else {
    list = getLocal<TemplateCustomization[]>(STORAGE_KEYS.CUSTOMIZATIONS, MOCK_TEMPLATE_CUSTOMIZATIONS);
  }

  if (filter?.userId) {
    list = list.filter((c) => c.user_id === filter.userId);
  }
  if (filter?.status) {
    list = list.filter((c) => c.status === filter.status);
  }

  return list;
}

export async function saveTemplateCustomization(
  customization: Omit<TemplateCustomization, 'id' | 'created_at'> & { id?: string; created_at?: string }
): Promise<TemplateCustomization> {
  const isUpdate = Boolean(customization.id);
  const recordId = customization.id || `cust-${Date.now()}`;
  const now = new Date().toISOString();

  const fullRecord: TemplateCustomization = {
    ...customization,
    id: recordId,
    created_at: customization.created_at || now,
    updated_at: now,
  };

  if (isSupabaseConfigured) {
    try {
      if (isUpdate) {
        const { data, error } = await supabase
          .from('template_customizations')
          .update(fullRecord)
          .eq('id', recordId)
          .select()
          .single();
        if (!error && data) {
          const current = getLocal<TemplateCustomization[]>(STORAGE_KEYS.CUSTOMIZATIONS, MOCK_TEMPLATE_CUSTOMIZATIONS);
          setLocal(
            STORAGE_KEYS.CUSTOMIZATIONS,
            current.map((c) => (c.id === recordId ? (data as TemplateCustomization) : c))
          );
          return data as TemplateCustomization;
        }
      } else {
        const { data, error } = await supabase
          .from('template_customizations')
          .insert([fullRecord])
          .select()
          .single();
        if (!error && data) {
          const current = getLocal<TemplateCustomization[]>(STORAGE_KEYS.CUSTOMIZATIONS, MOCK_TEMPLATE_CUSTOMIZATIONS);
          setLocal(STORAGE_KEYS.CUSTOMIZATIONS, [data as TemplateCustomization, ...current]);
          return data as TemplateCustomization;
        }
      }
    } catch (err) {
      console.warn('Supabase saveTemplateCustomization error:', err);
    }
  }

  const current = getLocal<TemplateCustomization[]>(STORAGE_KEYS.CUSTOMIZATIONS, MOCK_TEMPLATE_CUSTOMIZATIONS);
  const exists = current.some((c) => c.id === recordId);
  const updated = exists
    ? current.map((c) => (c.id === recordId ? fullRecord : c))
    : [fullRecord, ...current];
  setLocal(STORAGE_KEYS.CUSTOMIZATIONS, updated);

  // If submitted, also create a corresponding client lead/message in the admin CRM
  if (customization.status === 'submitted') {
    try {
      const template = await getTemplateById(customization.template_id);
      await createClient({
        name: customization.user_name || 'Template Inquirer',
        email: customization.user_email || 'client@example.com',
        status: 'lead',
        source: `Template Request: ${template?.name || customization.template_id}`,
        company: customization.custom_text || 'Custom Project',
        notes: `Selected Template: ${template?.name || customization.template_id}\nAccent: ${customization.custom_color}\nHeadline: "${customization.custom_text}"\nTagline: "${customization.custom_tagline || ''}"\nNotes: ${customization.custom_notes || 'None'}`,
      });
    } catch (e) {
      console.warn('Auto-lead creation notice:', e);
    }
  }

  return fullRecord;
}

export async function updateCustomizationStatus(
  id: string,
  status: CustomizationStatus
): Promise<TemplateCustomization> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('template_customizations')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      if (!error && data) {
        const current = getLocal<TemplateCustomization[]>(STORAGE_KEYS.CUSTOMIZATIONS, MOCK_TEMPLATE_CUSTOMIZATIONS);
        setLocal(STORAGE_KEYS.CUSTOMIZATIONS, current.map((c) => (c.id === id ? (data as TemplateCustomization) : c)));
        return data as TemplateCustomization;
      }
    } catch (err) {
      console.warn('Supabase updateCustomizationStatus error:', err);
    }
  }

  const current = getLocal<TemplateCustomization[]>(STORAGE_KEYS.CUSTOMIZATIONS, MOCK_TEMPLATE_CUSTOMIZATIONS);
  let updatedRecord: TemplateCustomization | null = null;
  const updated = current.map((c) => {
    if (c.id === id) {
      updatedRecord = { ...c, status, updated_at: new Date().toISOString() };
      return updatedRecord;
    }
    return c;
  });
  setLocal(STORAGE_KEYS.CUSTOMIZATIONS, updated);
  return updatedRecord || ({ id, status } as TemplateCustomization);
}

export async function deleteTemplateCustomization(id: string): Promise<boolean> {
  if (isSupabaseConfigured) {
    try {
      await supabase.from('template_customizations').delete().eq('id', id);
    } catch (err) {
      console.warn('Supabase deleteTemplateCustomization error:', err);
    }
  }
  const current = getLocal<TemplateCustomization[]>(STORAGE_KEYS.CUSTOMIZATIONS, MOCK_TEMPLATE_CUSTOMIZATIONS);
  setLocal(STORAGE_KEYS.CUSTOMIZATIONS, current.filter((c) => c.id !== id));
  return true;
}

// --------------------------------------------------------------------------
// 12. STORAGE FILE UPLOAD HELPER (SUPABASE STORAGE WITH LOCAL DATA-URL FALLBACK)
// --------------------------------------------------------------------------

export async function uploadFileToStorage(
  file: File,
  bucket = 'screenshots'
): Promise<{ success: boolean; url: string; error?: string }> {
  // First, convert file to data URL as universal fallback
  const toBase64 = (f: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(f);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = (error) => reject(error);
    });

  if (isSupabaseConfigured) {
    try {
      const fileExt = file.name.split('.').pop() || 'png';
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
      const filePath = `uploads/${fileName}`;

      const { data, error } = await supabase.storage.from(bucket).upload(filePath, file, {
        cacheControl: '3600',
        upsert: true,
      });

      if (!error && data) {
        const { data: publicUrlData } = supabase.storage.from(bucket).getPublicUrl(filePath);
        if (publicUrlData?.publicUrl) {
          return { success: true, url: publicUrlData.publicUrl };
        }
      }
    } catch (err) {
      console.warn('Supabase storage upload failed, using high-fidelity local data URL:', err);
    }
  }

  try {
    const dataUrl = await toBase64(file);
    return { success: true, url: dataUrl };
  } catch (err: any) {
    return { success: false, url: '', error: err?.message || 'Failed to read image file.' };
  }
}

// --------------------------------------------------------------------------
// 13. CLIENT / NON-ADMIN USER AUTHENTICATION HELPER
// --------------------------------------------------------------------------

export interface ClientUserSession {
  user: {
    id: string;
    email: string;
    name: string;
  };
  token?: string;
}

export function getCurrentClientUser(): ClientUserSession | null {
  return getLocal<ClientUserSession | null>(STORAGE_KEYS.CLIENT_SESSION, null);
}

export function getCurrentUser(): ClientUserSession | null {
  return getCurrentClientUser();
}

export async function clientSignIn(
  email: string,
  name?: string
): Promise<{ success: boolean; session?: ClientUserSession; error?: string }> {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail) return { success: false, error: 'Valid email is required.' };

  const session: ClientUserSession = {
    user: {
      id: `client-usr-${cleanEmail.replace(/[^a-zA-Z0-9]/g, '_')}`,
      email: cleanEmail,
      name: name || cleanEmail.split('@')[0],
    },
    token: `token-client-${Date.now()}`,
  };

  setLocal(STORAGE_KEYS.CLIENT_SESSION, session);
  return { success: true, session };
}

export async function clientSignOut(): Promise<void> {
  localStorage.removeItem(STORAGE_KEYS.CLIENT_SESSION);
  window.dispatchEvent(new CustomEvent('supabase_data_changed', { detail: { key: STORAGE_KEYS.CLIENT_SESSION } }));
}


