import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  getCurrentSession, 
  adminSignIn as apiSignIn, 
  adminSignOut as apiSignOut, 
  verifyAdminMembership,
  AuthUserSession 
} from '../services/api';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

interface AuthContextType {
  session: AuthUserSession | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  refreshSession: () => void;
}

const AuthContext = createContext<AuthContextType>({
  session: null,
  isAuthenticated: false,
  loading: true,
  login: async () => ({ success: false }),
  logout: async () => {},
  refreshSession: () => {},
});

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<AuthUserSession | null>(null);
  const [loading, setLoading] = useState(true);

  const checkSession = async () => {
    // 1. First check local session store
    const current = getCurrentSession();
    if (current) {
      setSession(current);
      setLoading(false);
      return;
    }

    // 2. If Supabase is configured, check live Supabase session
    if (isSupabaseConfigured) {
      try {
        const { data: sessionData, error } = await supabase.auth.getSession();
        if (!error && sessionData?.session?.user) {
          const user = sessionData.session.user;
          const { isAdmin, adminRecord } = await verifyAdminMembership(user.email || user.id);
          if (isAdmin) {
            const userSession: AuthUserSession = {
              user: {
                id: user.id,
                email: user.email || '',
                name: adminRecord?.name || user.user_metadata?.name || 'Admin',
                role: adminRecord?.role || user.user_metadata?.role || 'admin',
              },
              token: sessionData.session.access_token,
            };
            setSession(userSession);
          } else {
            // Not in admins table
            await supabase.auth.signOut();
            setSession(null);
          }
        }
      } catch (err) {
        console.warn('Supabase getSession verification error:', err);
      }
    }

    setLoading(false);
  };

  useEffect(() => {
    checkSession();

    // If Supabase is configured, subscribe to Supabase Auth state changes
    let authListenerSubscription: any = null;
    if (isSupabaseConfigured) {
      try {
        const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, supabaseSession) => {
          if (supabaseSession?.user) {
            const user = supabaseSession.user;
            const { isAdmin, adminRecord } = await verifyAdminMembership(user.email || user.id);
            if (isAdmin) {
              setSession({
                user: {
                  id: user.id,
                  email: user.email || '',
                  name: adminRecord?.name || user.user_metadata?.name || 'Admin',
                  role: adminRecord?.role || user.user_metadata?.role || 'admin',
                },
                token: supabaseSession.access_token,
              });
            } else {
              await supabase.auth.signOut();
              setSession(null);
            }
          } else {
            const local = getCurrentSession();
            setSession(local);
          }
          setLoading(false);
        });
        authListenerSubscription = authListener?.subscription;
      } catch (err) {
        console.warn('Auth state change subscription error:', err);
      }
    }

    const handleDataChange = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (!customEvent.detail || customEvent.detail.key === 'ashish_portfolio_auth_session_v1') {
        checkSession();
      }
    };

    window.addEventListener('supabase_data_changed', handleDataChange);
    window.addEventListener('storage', handleDataChange);

    return () => {
      if (authListenerSubscription?.unsubscribe) {
        authListenerSubscription.unsubscribe();
      }
      window.removeEventListener('supabase_data_changed', handleDataChange);
      window.removeEventListener('storage', handleDataChange);
    };
  }, []);

  const login = async (email: string, password?: string) => {
    setLoading(true);
    try {
      const res = await apiSignIn(email, password);
      if (res.success && res.session) {
        setSession(res.session);
        return { success: true };
      }
      return { success: false, error: res.error || 'Authentication failed' };
    } catch (err: any) {
      return { success: false, error: err.message || 'Login error occurred' };
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    await apiSignOut();
    setSession(null);
    setLoading(false);
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        isAuthenticated: Boolean(session && session.user),
        loading,
        login,
        logout,
        refreshSession: checkSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

