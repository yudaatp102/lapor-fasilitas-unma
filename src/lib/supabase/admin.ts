import { createClient } from "@supabase/supabase-js";

/**
 * Supabase client dengan hak akses Service Role (hanya dieksekusi di server).
 * Digunakan untuk aksi publik yang terlindungi RLS seperti pengiriman laporan baru.
 */
export function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return null;
  }

  return createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

