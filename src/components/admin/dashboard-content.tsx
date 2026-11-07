import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getAdminReports } from "@/lib/data/admin-reports";
import AdminDashboard from "@/components/admin/admin-dashboard";

export default async function AdminDashboardContent() {
  // Pastikan komponen ini selalu dirender secara dinamis (bukan prerender statis).
  // connection() dari next/server menandai komponen sebagai dinamis di Next.js 15+.
  await connection();

  const supabase = await createServerSupabaseClient();

  if (!supabase) {
    redirect("/admin/login?error=config_missing");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const { data: adminProfile } = await supabase
    .from("admins")
    .select("nama, role")
    .eq("id", user.id)
    .maybeSingle();

  // Defense-in-depth: jika user tidak ada di tabel admins, keluarkan sesi
  // (seharusnya sudah dicegat middleware, ini lapisan kedua)
  if (!adminProfile) {
    await supabase.auth.signOut();
    redirect("/admin/login?error=not_admin");
  }

  const adminName = adminProfile.nama || user.email || "Admin Sarpras";

  // Ambil seluruh data laporan dari database Supabase (dengan demo fallback)
  const { reports, isDemo } = await getAdminReports();

  return (
    <main className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-10 flex-1 flex flex-col gap-6">
      {/* Sambutan Ringkas Admin */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2">
        <div>
          <h1 className="font-barlow text-2xl sm:text-3xl font-bold text-tinta leading-tight">
            Dashboard Sarpras
          </h1>
          <p className="text-xs sm:text-sm text-tinta-pudar mt-0.5">
            Selamat datang, <strong className="text-tinta font-semibold">{adminName}</strong>. Kelola dan pantau seluruh laporan civitas kampus.
          </p>
        </div>
      </div>

      {/* Dashboard Utama: Ringkasan Jumlah, Daftar Baris, dan Panel Detail */}
      <AdminDashboard initialReports={reports} isDemo={isDemo} />
    </main>
  );
}
