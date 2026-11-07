"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export type ReportStatus = "Dikirim" | "Diverifikasi" | "Dikerjakan" | "Selesai" | "Ditolak";
export type ReportPriority = "Rendah" | "Sedang" | "Tinggi" | "Darurat";

const ALLOWED_TRANSITIONS: Record<ReportStatus, ReportStatus[]> = {
  Dikirim: ["Diverifikasi", "Ditolak"],
  Diverifikasi: ["Dikerjakan", "Ditolak"],
  Dikerjakan: ["Selesai", "Ditolak"],
  Selesai: [],
  Ditolak: [],
};

export interface UpdateReportState {
  success: boolean;
  error?: string;
}

export async function updateReportStatusAction(
  _prevState: UpdateReportState | null,
  formData: FormData
): Promise<UpdateReportState> {
  try {
    // 1. Verifikasi hak akses admin melalui sesi cookie server
    const serverSupabase = await createServerSupabaseClient();
    if (!serverSupabase) {
      return { success: false, error: "Koneksi autentikasi belum dikonfigurasi." };
    }

    const {
      data: { user },
    } = await serverSupabase.auth.getUser();

    if (!user) {
      return { success: false, error: "Sesi login telah berakhir. Silakan login kembali." };
    }

    const { data: adminProfile } = await serverSupabase
      .from("admins")
      .select("nama, role")
      .eq("id", user.id)
      .maybeSingle();

    if (!adminProfile) {
      return { success: false, error: "Akses ditolak. Akun tidak memiliki peran admin sarpras." };
    }

    const reportId = formData.get("report_id") as string;
    const currentStatus = formData.get("current_status") as ReportStatus;
    const newStatus = formData.get("new_status") as ReportStatus;
    const petugas = (formData.get("petugas") as string | null)?.trim() || null;
    const prioritas = (formData.get("prioritas") as ReportPriority | null) || null;
    const catatan = (formData.get("catatan") as string | null)?.trim() || null;
    const alasanPenolakan = (formData.get("alasan_penolakan") as string | null)?.trim() || null;
    const fotoBukti = formData.get("foto_bukti") as File | null;

    if (!reportId) {
      return { success: false, error: "ID laporan tidak valid." };
    }

    // 2. Validasi transisi status
    if (newStatus && newStatus !== currentStatus) {
      const allowed = ALLOWED_TRANSITIONS[currentStatus] || [];
      if (!allowed.includes(newStatus)) {
        return {
          success: false,
          error: `Transisi status tidak diizinkan dari "${currentStatus}" ke "${newStatus}".`,
        };
      }

      // Jika Ditolak, alasan wajib diisi
      if (newStatus === "Ditolak" && !alasanPenolakan) {
        return {
          success: false,
          error: "Alasan penolakan wajib diisi jika laporan ditolak.",
        };
      }
    }

    const supabase = createAdminClient();
    if (!supabase) {
      return { success: false, error: "Koneksi database admin belum siap." };
    }

    // 3. Upload foto bukti perbaikan jika ada (khusus status Selesai)
    let buktiStoragePath = "";
    if (fotoBukti && fotoBukti.size > 0) {
      const arrayBuffer = await fotoBukti.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const fileExt = fotoBukti.name.split(".").pop()?.toLowerCase() || "jpg";
      const sanitizedFileName = fotoBukti.name.replace(/[^a-zA-Z0-9.-]/g, "_");
      buktiStoragePath = `repair-proofs/${reportId}/${Date.now()}-${sanitizedFileName}`;

      const { error: uploadError } = await supabase.storage
        .from("report-photos")
        .upload(buktiStoragePath, buffer, {
          contentType: fotoBukti.type || `image/${fileExt}`,
          upsert: false,
        });

      if (uploadError) {
        console.error("Gagal unggah foto bukti perbaikan:", uploadError);
        return {
          success: false,
          error: "Gagal mengunggah foto bukti perbaikan.",
        };
      }
    }

    // 4. Update data laporan di tabel reports
    const updatePayload: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (newStatus && newStatus !== currentStatus) {
      updatePayload.status = newStatus;
      if (newStatus === "Selesai") {
        updatePayload.resolved_at = new Date().toISOString();
      }
      if (newStatus === "Ditolak") {
        updatePayload.alasan_penolakan = alasanPenolakan;
      }
    }

    if (petugas !== null) {
      updatePayload.petugas = petugas;
    }

    if (prioritas) {
      updatePayload.prioritas = prioritas;
    }

    const { error: updateError } = await supabase
      .from("reports")
      .update(updatePayload)
      .eq("id", reportId);

    if (updateError) {
      console.error("Gagal memperbarui laporan:", updateError);
      return { success: false, error: "Gagal menyimpan perubahan laporan ke database." };
    }

    // 5. Tambahkan riwayat status baru jika status berubah atau ada catatan
    if ((newStatus && newStatus !== currentStatus) || catatan) {
      await supabase.from("report_updates").insert({
        report_id: reportId,
        status: newStatus || currentStatus,
        catatan: catatan || (newStatus === "Ditolak" ? alasanPenolakan : `Status diperbarui menjadi ${newStatus || currentStatus}.`),
        petugas: petugas,
      });
    }

    // 6. Simpan referensi foto bukti perbaikan jika diunggah
    if (buktiStoragePath) {
      await supabase.from("report_photos").insert({
        report_id: reportId,
        tipe: "bukti_perbaikan",
        storage_path: buktiStoragePath,
      });
    }

    // Revalidasi cache halaman admin dan lacak publik
    revalidatePath("/admin");
    revalidatePath("/lacak");

    return { success: true };
  } catch (err) {
    console.error("Kesalahan updateReportStatusAction:", err);
    return { success: false, error: "Terjadi kesalahan internal pada server." };
  }
}
