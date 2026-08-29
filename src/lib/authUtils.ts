import { supabase, isSupabaseConfigured } from './supabaseClient';
import { verifyAdminMembership, getCurrentSession, getCurrentClientUser } from '../services/api';

/**
 * Shared redirect resolver required by Part 2:
 * After any successful login, check the user's id/email against the "admins" table:
 * - Exists in admins → redirect to /admin/dashboard
 * - Does not exist → redirect to /account (user panel)
 */
export async function resolveUserRedirect(userIdentifier?: string | null): Promise<string> {
  if (!userIdentifier) {
    // Check existing stored sessions
    const adminSession = getCurrentSession();
    if (adminSession) return '/admin/dashboard';

    const clientSession = getCurrentClientUser();
    if (clientSession) return '/account';

    return '/account';
  }

  try {
    const { isAdmin } = await verifyAdminMembership(userIdentifier);
    if (isAdmin) {
      return '/admin/dashboard';
    }
  } catch (err) {
    console.warn('Error resolving user redirect role:', err);
  }

  return '/account';
}
