"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export interface AuthState {
  success: boolean;
  error?: string;
}

/**
 * Server Action untuk masuk akun admin sarpras menggunakan email dan kata sandi.
 */
export async function loginAdminAction(
  _prevState: AuthState | null,
  formData: FormData
): Promise<AuthState> {
  const email = (formData.get("email") as string || "").trim().toLowerCase();
  const password = formData.get("password") as string || "";

  if (!email || !password) {
    return {
      success: false,
      error: "Email dan kata sandi wajib diisi.",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      success: false,
      error: "Koneksi Supabase belum dikonfigurasi di file .env.local.",
    };
  }

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    if (error.message.includes("Invalid login credentials")) {
      return {
        success: false,
        error: "Email atau kata sandi salah. Silakan periksa kembali.",
      };
    }
    if (error.message.includes("Email not confirmed")) {
      return {
        success: false,
        error: "Akun email belum dikonfirmasi di Supabase Auth.",
      };
    }
    return {
      success: false,
      error: error.message || "Gagal masuk. Silakan coba kembali.",
    };
  }

  revalidatePath("/admin", "layout");
  return { success: true };
}

/**
 * Server Action untuk keluar (logout) dari sesi admin.
 */
export async function logoutAdminAction(): Promise<void> {
  const supabase = await createServerSupabaseClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  revalidatePath("/admin", "layout");
  redirect("/admin/login");
}

