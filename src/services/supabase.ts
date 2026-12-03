import { createClient } from '@supabase/supabase-js';

// Supabase configuration
// Project URL: https://miyphgxyaqtqyyheugxr.supabase.co
export const SUPABASE_URL = 'https://miyphgxyaqtqyyheugxr.supabase.co';
export const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1peXBoZ3h5YXF0cXl5aGV1Z3hyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM4NzA2MDMsImV4cCI6MjEwOTQ0NjYwM30.J9awMRMdf4bp-VH8b5GoPKbyS6lGaL5zR6yAaAEGmhM';

// Single Supabase client instance for client & server usage
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false
  }
});

export interface SupabaseHealth {
  connected: boolean;
  servicesCount: number;
  packagesCount: number;
  enquiriesCount: number;
  error?: string;
}

export async function checkSupabaseHealth(): Promise<SupabaseHealth> {
  try {
    const [servicesRes, packagesRes, enquiriesRes] = await Promise.all([
      supabase.from('services').select('id', { count: 'exact', head: true }),
      supabase.from('internet_packages').select('id', { count: 'exact', head: true }),
      supabase.from('enquiries').select('id', { count: 'exact', head: true })
    ]);

    const hasError = servicesRes.error || packagesRes.error;
    if (hasError) {
      return {
        connected: false,
        servicesCount: 0,
        packagesCount: 0,
        enquiriesCount: 0,
        error: (servicesRes.error || packagesRes.error)?.message
      };
    }

    return {
      connected: true,
      servicesCount: servicesRes.count ?? 0,
      packagesCount: packagesRes.count ?? 0,
      enquiriesCount: enquiriesRes.count ?? 0
    };
  } catch (err: any) {
    return {
      connected: false,
      servicesCount: 0,
      packagesCount: 0,
      enquiriesCount: 0,
      error: err.message
    };
  }
}
