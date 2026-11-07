"use server";

import { headers } from "next/headers";
import { generateTrackingCode } from "@/lib/tracking-code";
import { validateReportInput } from "@/lib/validation/report";
import { checkRateLimit } from "@/lib/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";

export interface CreateReportState {
  success: boolean;
  trackingCode?: string;
  kontak?: string | null;
  error?: string;
  errors?: Record<string, string>;
}

export async function createReportAction(
  _prevState: CreateReportState | null,
  formData: FormData
): Promise<CreateReportState> {
  try {
    // 1. Ekstrak IP untuk Rate Limiting
    const headerList = await headers();
    const forwardedFor = headerList.get("x-forwarded-for");
    const realIp = headerList.get("x-real-ip");
    const clientIp = forwardedFor
      ? forwardedFor.split(",")[0].trim()
      : realIp || "127.0.0.1";

    // 2. Rate Limit
    const rateLimitCheck = checkRateLimit(clientIp);
    if (!rateLimitCheck.success) {
      return {
        success: false,
        error: rateLimitCheck.message || "Batas pengiriman tercapai. Coba beberapa saat lagi.",
      };
    }

    // 3. Ekstrak Isian Form
    const building_id    = formData.get("building_id") as string;
    const ruangan        = formData.get("ruangan") as string;
    const category_id    = formData.get("category_id") as string;
    const prioritas      = formData.get("prioritas") as string;
    const deskripsi      = formData.get("deskripsi") as string;
    const nama_pelapor   = formData.get("nama_pelapor") as string | undefined;
    const kontak         = formData.get("kontak") as string | undefined;
    const honeypot       = formData.get("hp_token") as string | undefined;
    const foto           = formData.get("foto") as File | null;

    // 4. Validasi & Sanitasi
    const fileMeta =
      foto && foto.size > 0
        ? { name: foto.name, size: foto.size, type: foto.type }
        : null;

    const validation = validateReportInput(
      { building_id, ruangan, category_id, prioritas, deskripsi, nama_pelapor, kontak, honeypot },
      fileMeta
    );

    // Honeypot: simulasikan sukses palsu untuk bot
    if (validation.errors.honeypot) {
      return { success: true, trackingCode: generateTrackingCode() };
    }

    if (!validation.isValid || !validation.sanitized) {
      return {
        success: false,
        errors: validation.errors,
        error: "Harap periksa kembali isian formulir yang ditandai merah.",
      };
    }

    const { sanitized } = validation;

    // 5. Buat Kode Lacak Acak
    let trackingCode = generateTrackingCode();

    // 6. Supabase Client
    const supabase = createAdminClient();

    if (!supabase) {
      console.warn("Supabase belum dikonfigurasi. Mode simulasi pengiriman.");
      return { success: true, trackingCode, kontak: sanitized.kontak };
    }

    // Pastikan kode lacak unik
    let isUnique = false;
    let attempts = 0;
    while (!isUnique && attempts < 5) {
      const { data: existing } = await supabase
        .from("reports")
        .select("id")
        .eq("kode_lacak", trackingCode)
        .maybeSingle();

      if (!existing) {
        isUnique = true;
      } else {
        trackingCode = generateTrackingCode();
        attempts++;
      }
    }

    // 7. Upload Foto
    let storagePath = "";
    if (foto && foto.size > 0) {
      const arrayBuffer = await foto.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const fileExt = foto.name.split(".").pop()?.toLowerCase() || "jpg";
      const sanitizedFileName = foto.name.replace(/[^a-zA-Z0-9.-]/g, "_");
      storagePath = `reports/${trackingCode}/${Date.now()}-${sanitizedFileName}`;

      const { error: uploadError } = await supabase.storage
        .from("report-photos")
        .upload(storagePath, buffer, {
          contentType: foto.type || `image/${fileExt}`,
          upsert: false,
        });

      if (uploadError) {
        console.error("Gagal upload foto:", uploadError);
        return {
          success: false,
          error: "Gagal mengunggah foto laporan. Silakan coba kembali.",
        };
      }
    }

    // 8. Simpan ke tabel reports
    // Catatan: kolom ruangan disimpan langsung sebagai teks.
    // Jika skema masih pakai room_id FK, simpan ke kolom ruangan_manual atau
    // ubah skema sesuai migrasi terbaru.
    const { data: report, error: reportError } = await supabase
      .from("reports")
      .insert({
        kode_lacak:   trackingCode,
        ruangan:      sanitized.ruangan,   // teks bebas
        building_id:  sanitized.building_id,
        category_id:  sanitized.category_id,
        judul:        sanitized.judul,
        deskripsi:    sanitized.deskripsi,
        nama_pelapor: sanitized.nama_pelapor,
        kontak:       sanitized.kontak,
        prioritas:    sanitized.prioritas,
        status:       "Dikirim",
      })
      .select("id")
      .single();

    if (reportError || !report) {
      console.error("Gagal menyimpan laporan:", reportError);
      return {
        success: false,
        error: "Terjadi kesalahan saat menyimpan laporan. Silakan coba kembali.",
      };
    }

    // 9. Simpan foto ke report_photos
    if (storagePath) {
      await supabase.from("report_photos").insert({
        report_id:    report.id,
        tipe:         "laporan",
        storage_path: storagePath,
      });
    }

    // 10. Catat tahap awal di report_updates
    await supabase.from("report_updates").insert({
      report_id: report.id,
      status:    "Dikirim",
      catatan:   "Laporan berhasil diterima dan menunggu verifikasi admin sarpras.",
    });

    return { success: true, trackingCode, kontak: sanitized.kontak };
  } catch (err) {
    console.error("Kesalahan tak terduga:", err);
    return {
      success: false,
      error: "Terjadi kesalahan pada server. Silakan coba lagi.",
    };
  }
}
