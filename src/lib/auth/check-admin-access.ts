/**
 * Helper untuk memeriksa akses admin.
 * Dipisahkan dari middleware/server-component agar mudah diuji.
 *
 * Urutan verifikasi:
 *   1. Apakah ada sesi aktif? → jika tidak, kembalikan "unauthorized"
 *   2. Apakah user terdaftar di tabel admins? → jika tidak, kembalikan "not_admin"
 *   3. Semua OK → kembalikan "ok" beserta nama admin
 */

export type AdminAccessResult =
  | { type: "unauthorized" }
  | { type: "not_admin" }
  | { type: "ok"; adminName: string };

/** Subset antarmuka Supabase client yang dibutuhkan fungsi ini. */
export interface SupabaseClientLike {
  auth: {
    getUser(): Promise<{
      data: { user: { id: string; email?: string | null } | null };
      error: unknown;
    }>;
  };
  from(table: string): {
    select(columns: string): {
      eq(
        column: string,
        value: string
      ): {
        maybeSingle(): Promise<{
          data: { nama?: string | null } | null;
          error: unknown;
        }>;
      };
    };
  };
}

/**
 * Memeriksa apakah permintaan berasal dari admin yang valid.
 *
 * @param supabase - Supabase client yang sudah memiliki konteks cookie sesi.
 * @returns AdminAccessResult
 */
export async function checkAdminAccess(
  supabase: SupabaseClientLike
): Promise<AdminAccessResult> {
  // Langkah 1: Verifikasi sesi
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { type: "unauthorized" };
  }

  // Langkah 2: Verifikasi keanggotaan tabel admins
  const { data: adminRow } = await supabase
    .from("admins")
    .select("nama")
    .eq("id", user.id)
    .maybeSingle();

  if (!adminRow) {
    return { type: "not_admin" };
  }

  return {
    type: "ok",
    adminName: adminRow.nama || user.email || "Admin Sarpras",
  };
}

