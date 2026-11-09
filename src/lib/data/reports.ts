import { createAdminClient } from "@/lib/supabase/admin";
import { sanitizeTrackingCode } from "@/lib/tracking-code";

export interface ReportPhoto {
  id: string;
  tipe: "laporan" | "bukti_perbaikan";
  storage_path: string;
  url: string;
}

export interface ReportUpdate {
  id: string;
  status: "Dikirim" | "Diverifikasi" | "Dikerjakan" | "Selesai" | "Ditolak";
  catatan?: string | null;
  petugas?: string | null;
  created_at: string;
}

export interface ReportDetail {
  id: string;
  kode_lacak: string;
  judul: string;
  deskripsi: string;
  prioritas: "Rendah" | "Sedang" | "Tinggi" | "Darurat";
  status: "Dikirim" | "Diverifikasi" | "Dikerjakan" | "Selesai" | "Ditolak";
  petugas?: string | null;
  alasan_penolakan?: string | null;
  created_at: string;
  resolved_at?: string | null;
  room: {
    kode: string;
    nama: string;
    lantai: number | null;
    gedung_nama: string;
  };
  category: {
    nama: string;
  };
  photos: ReportPhoto[];
  updates: ReportUpdate[];
}

/**
 * Mendapatkan detail laporan publik berdasarkan kode lacak yang cocok persis.
 * ATURAN KEAMANAN & PRIVASI: Tidak pernah menyertakan nama_pelapor atau kontak!
 */
export async function getReportByTrackingCode(
  rawCode: string
): Promise<ReportDetail | null> {
  const kodeLacak = sanitizeTrackingCode(rawCode);
  if (!kodeLacak) return null;

  const supabase = createAdminClient();

  if (supabase) {
    try {
      const { data: report, error } = await supabase
        .from("reports")
        .select(`
          id,
          kode_lacak,
          ruangan,
          judul,
          deskripsi,
          prioritas,
          status,
          petugas,
          alasan_penolakan,
          created_at,
          resolved_at,
          building:buildings(id, kode, nama),
          room:rooms(kode, nama, lantai, building:buildings(nama)),
          category:categories(nama),
          photos:report_photos(id, tipe, storage_path),
          updates:report_updates(id, status, catatan, petugas, created_at)
        `)
        .eq("kode_lacak", kodeLacak)
        .maybeSingle();

      if (!error && report) {
        // Buat URL publik untuk foto dari Supabase Storage
        const photosWithUrl: ReportPhoto[] = ((report.photos as unknown as Array<{ id: string; tipe: "laporan" | "bukti_perbaikan"; storage_path: string }>) || []).map(
          (p) => {
            const { data } = supabase.storage
              .from("report-photos")
              .getPublicUrl(p.storage_path);
            return {
              id: p.id,
              tipe: p.tipe,
              storage_path: p.storage_path,
              url: data?.publicUrl || "",
            };
          }
        );

        // Ambil data relasi ruangan dan kategori
        const roomData = report.room as unknown as {
          kode: string;
          nama: string;
          lantai: number;
          building?: { nama: string };
        } | null;

        const buildingData = report.building as unknown as {
          kode: string;
          nama: string;
        } | null;

        const categoryData = report.category as unknown as {
          nama: string;
        };

        const updatesData = ((report.updates as unknown as ReportUpdate[]) || []).sort(
          (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );

        const displayKode = roomData?.kode || (report.ruangan ? report.ruangan.slice(0, 8) : "FAS");
        const displayGedung = buildingData?.nama || roomData?.building?.nama || "Gedung Kampus";
        const displayRuang = report.ruangan || roomData?.nama || "Ruangan Fasilitas";

        return {
          id: report.id,
          kode_lacak: report.kode_lacak,
          judul: report.judul,
          deskripsi: report.deskripsi,
          prioritas: report.prioritas as ReportDetail["prioritas"],
          status: report.status as ReportDetail["status"],
          petugas: report.petugas,
          alasan_penolakan: report.alasan_penolakan,
          created_at: report.created_at,
          resolved_at: report.resolved_at,
          room: {
            kode: displayKode,
            nama: displayRuang,
            lantai: roomData?.lantai ?? null,
            gedung_nama: displayGedung,
          },
          category: {
            nama: categoryData?.nama || "Umum",
          },
          photos: photosWithUrl,
          updates: updatesData,
        };
      }
    } catch (err) {
      console.warn("Gagal mengambil data dari Supabase:", err);
    }
  }

  // Fallback data demo untuk pengujian lokal saat Supabase belum terhubung
  // Hanya aktif saat development — di production, kembalikan null
  if (process.env.NODE_ENV === "development" && kodeLacak === "UNMA-7K4Q2") {
    return {
      id: "demo-report-1",
      kode_lacak: "UNMA-7K4Q2",
      judul: "AC mengeluarkan suara dengung dan tidak dingin",
      deskripsi:
        "AC di dinding sebelah kiri dekat jendela berbunyi dengung keras sejak kemarin dan ruangan tetap terasa panas.",
      prioritas: "Tinggi",
      status: "Dikerjakan",
      petugas: "Pak Dadang (Teknisi Sarpras)",
      alasan_penolakan: null,
      created_at: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
      resolved_at: null,
      room: {
        kode: "B-2.04",
        nama: "Ruang Kuliah B204",
        lantai: 2,
        gedung_nama: "Gedung B (Fakultas Teknik)",
      },
      category: {
        nama: "AC",
      },
      photos: [
        {
          id: "photo-demo-1",
          tipe: "laporan",
          storage_path: "demo/ac-rusak.jpg",
          url: "https://images.unsplash.com/photo-1621905251918-48416bd8575a?auto=format&fit=crop&w=600&q=80",
        },
      ],
      updates: [
        {
          id: "up-1",
          status: "Dikirim",
          catatan: "Laporan berhasil diterima oleh sistem.",
          created_at: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
        },
        {
          id: "up-2",
          status: "Diverifikasi",
          catatan: "Laporan diverifikasi oleh Admin Sarpras. Teknisi AC dijadwalkan ke lokasi.",
          petugas: "Pak Dadang (Teknisi Sarpras)",
          created_at: new Date(Date.now() - 20 * 3600 * 1000).toISOString(),
        },
        {
          id: "up-3",
          status: "Dikerjakan",
          catatan: "Pemeriksaan kompresor dan pengisian freon sedang dilakukan di ruang B-2.04.",
          petugas: "Pak Dadang (Teknisi Sarpras)",
          created_at: new Date(Date.now() - 4 * 3600 * 1000).toISOString(),
        },
      ],
    };
  }

  return null;
}

