import { createAdminClient } from "@/lib/supabase/admin";
import { ReportPhoto, ReportUpdate } from "@/lib/data/reports";

export interface AdminReportItem {
  id: string;
  kode_lacak: string;
  judul: string;
  deskripsi: string;
  nama_pelapor?: string | null;
  kontak?: string | null;
  prioritas: "Rendah" | "Sedang" | "Tinggi" | "Darurat";
  status: "Dikirim" | "Diverifikasi" | "Dikerjakan" | "Selesai" | "Ditolak";
  petugas?: string | null;
  alasan_penolakan?: string | null;
  created_at: string;
  resolved_at?: string | null;
  room: {
    id: string;
    kode: string;
    nama: string;
    lantai: number;
    gedung_nama: string;
  };
  category: {
    id: string;
    nama: string;
  };
  photos: ReportPhoto[];
  updates: ReportUpdate[];
}

export const DEMO_ADMIN_REPORTS: AdminReportItem[] = [
  {
    id: "rep-001",
    kode_lacak: "UNMA-7K4Q2",
    judul: "AC mengeluarkan suara dengung keras dan tidak dingin",
    deskripsi:
      "AC di dinding sebelah kiri dekat jendela berbunyi dengung keras sejak kemarin dan ruangan tetap terasa panas saat perkuliahan berlangsung.",
    nama_pelapor: "Ahmad Fauzi",
    kontak: "081234567890",
    prioritas: "Tinggi",
    status: "Dikerjakan",
    petugas: "Pak Dadang (Teknisi Sarpras)",
    alasan_penolakan: null,
    created_at: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
    resolved_at: null,
    room: {
      id: "room-b-204",
      kode: "B-2.04",
      nama: "Ruang Kuliah B204",
      lantai: 2,
      gedung_nama: "Gedung B (Fakultas Teknik)",
    },
    category: {
      id: "cat-ac",
      nama: "AC",
    },
    photos: [
      {
        id: "p-01",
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
        catatan: "Laporan diverifikasi oleh Admin Sarpras. Menugaskan teknisi AC ke lokasi.",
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
  },
  {
    id: "rep-002",
    kode_lacak: "UNMA-9X8Z3",
    judul: "Kran wastafel toilet lantai 1 patah dan air meluap",
    deskripsi:
      "Kran air di wastafel toilet pria lantai 1 patah saat diputar, air terus mengalir dan membasahi lantai lorong depan toilet.",
    nama_pelapor: "Siti Rahma",
    kontak: "siti.rahma@mahasiswa.unma.ac.id",
    prioritas: "Darurat",
    status: "Dikirim",
    petugas: null,
    alasan_penolakan: null,
    created_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    resolved_at: null,
    room: {
      id: "room-a-101",
      kode: "A-1.01",
      nama: "Toilet Pria Lantai 1",
      lantai: 1,
      gedung_nama: "Gedung A (FKIP)",
    },
    category: {
      id: "cat-air",
      nama: "Air",
    },
    photos: [
      {
        id: "p-02",
        tipe: "laporan",
        storage_path: "demo/kran-bocor.jpg",
        url: "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=600&q=80",
      },
    ],
    updates: [
      {
        id: "up-21",
        status: "Dikirim",
        catatan: "Laporan baru masuk menunggu verifikasi admin.",
        created_at: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
      },
    ],
  },
  {
    id: "rep-003",
    kode_lacak: "UNMA-3M2K9",
    judul: "Lampu proyektor ruang kuliah padam saat presentasi",
    deskripsi:
      "Proyektor gantung tiba-tiba berkedip merah lalu mati total. Dosen dan mahasiswa tidak bisa melanjutkan kuliah multimedia.",
    nama_pelapor: "Dr. Hendra, M.T.",
    kontak: "hendra@unma.ac.id",
    prioritas: "Tinggi",
    status: "Diverifikasi",
    petugas: "Tim Multimedia Sarpras",
    alasan_penolakan: null,
    created_at: new Date(Date.now() - 14 * 3600 * 1000).toISOString(),
    resolved_at: null,
    room: {
      id: "room-b-301",
      kode: "B-3.01",
      nama: "Lab Jaringan & Robotika",
      lantai: 3,
      gedung_nama: "Gedung B (Fakultas Teknik)",
    },
    category: {
      id: "cat-jaringan",
      nama: "Jaringan",
    },
    photos: [
      {
        id: "p-03",
        tipe: "laporan",
        storage_path: "demo/proyektor.jpg",
        url: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=600&q=80",
      },
    ],
    updates: [
      {
        id: "up-31",
        status: "Dikirim",
        catatan: "Laporan masuk dari dosen.",
        created_at: new Date(Date.now() - 14 * 3600 * 1000).toISOString(),
      },
      {
        id: "up-32",
        status: "Diverifikasi",
        catatan: "Laporan diverifikasi. Penggantian unit lampu proyektor cadangan telah disiapkan.",
        petugas: "Tim Multimedia Sarpras",
        created_at: new Date(Date.now() - 10 * 3600 * 1000).toISOString(),
      },
    ],
  },
  {
    id: "rep-004",
    kode_lacak: "UNMA-5P7R1",
    judul: "Stop kontak meja dosen pecah dan korsleting",
    deskripsi:
      "Stop kontak di meja depan ruang rapat rektorat terbakar kecil dan hangus. Arus listrik di deretan meja ikut terputus.",
    nama_pelapor: "Staff BAA",
    kontak: "085678901234",
    prioritas: "Sedang",
    status: "Selesai",
    petugas: "Pak Rudi (Teknisi Listrik)",
    alasan_penolakan: null,
    created_at: new Date(Date.now() - 72 * 3600 * 1000).toISOString(),
    resolved_at: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    room: {
      id: "room-rek-201",
      kode: "REK-2.01",
      nama: "Ruang Rapat Rektorat",
      lantai: 2,
      gedung_nama: "Gedung Rektorat",
    },
    category: {
      id: "cat-listrik",
      nama: "Listrik",
    },
    photos: [
      {
        id: "p-04a",
        tipe: "laporan",
        storage_path: "demo/stopkontak-rusak.jpg",
        url: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=600&q=80",
      },
      {
        id: "p-04b",
        tipe: "bukti_perbaikan",
        storage_path: "demo/stopkontak-selesai.jpg",
        url: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=600&q=80",
      },
    ],
    updates: [
      {
        id: "up-41",
        status: "Dikirim",
        catatan: "Laporan stop kontak rusak masuk.",
        created_at: new Date(Date.now() - 72 * 3600 * 1000).toISOString(),
      },
      {
        id: "up-42",
        status: "Diverifikasi",
        catatan: "Laporan diverifikasi, ditugaskan ke Pak Rudi.",
        petugas: "Pak Rudi (Teknisi Listrik)",
        created_at: new Date(Date.now() - 48 * 3600 * 1000).toISOString(),
      },
      {
        id: "up-43",
        status: "Dikerjakan",
        catatan: "Penggantian modul stop kontak Panasonic baru dan pengujian MCB.",
        petugas: "Pak Rudi (Teknisi Listrik)",
        created_at: new Date(Date.now() - 30 * 3600 * 1000).toISOString(),
      },
      {
        id: "up-44",
        status: "Selesai",
        catatan: "Instalasi selesai dan tegangan listrik normal kembali.",
        petugas: "Pak Rudi (Teknisi Listrik)",
        created_at: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
      },
    ],
  },
  {
    id: "rep-005",
    kode_lacak: "UNMA-8H4L2",
    judul: "Minta dipasangkan dispenser air di ruang seminar",
    deskripsi:
      "Mohon disediakan dispenser galon air minum untuk persiapan kegiatan seminar nasional mahasiswa.",
    nama_pelapor: "Panitia Seminar",
    kontak: "089912345678",
    prioritas: "Rendah",
    status: "Ditolak",
    petugas: null,
    alasan_penolakan:
      "Permintaan pengadaan perabot baru harus diajukan melalui proposal surat resmi fakultas ke Bagian Umum, bukan melalui sistem pelaporan kerusakan fasilitas.",
    created_at: new Date(Date.now() - 50 * 3600 * 1000).toISOString(),
    resolved_at: null,
    room: {
      id: "room-c-201",
      kode: "C-2.01",
      nama: "Ruang Seminar FEB",
      lantai: 2,
      gedung_nama: "Gedung C (FEB)",
    },
    category: {
      id: "cat-perabot",
      nama: "Perabot",
    },
    photos: [
      {
        id: "p-05",
        tipe: "laporan",
        storage_path: "demo/ruang-seminar.jpg",
        url: "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=600&q=80",
      },
    ],
    updates: [
      {
        id: "up-51",
        status: "Dikirim",
        catatan: "Laporan masuk ke antrean.",
        created_at: new Date(Date.now() - 50 * 3600 * 1000).toISOString(),
      },
      {
        id: "up-52",
        status: "Ditolak",
        catatan: "Ditolak karena tidak sesuai prosedur perbaikan fasilitas.",
        created_at: new Date(Date.now() - 40 * 3600 * 1000).toISOString(),
      },
    ],
  },
];

export async function getAdminReports(): Promise<{ reports: AdminReportItem[]; isDemo: boolean }> {
  const supabase = createAdminClient();
  const isDev = process.env.NODE_ENV === "development";

  if (supabase) {
    try {
      const { data: reports, error } = await supabase
        .from("reports")
        .select(`
          id,
          kode_lacak,
          ruangan,
          judul,
          deskripsi,
          nama_pelapor,
          kontak,
          prioritas,
          status,
          petugas,
          alasan_penolakan,
          created_at,
          resolved_at,
          building:buildings(id, kode, nama),
          room:rooms(id, kode, nama, lantai, building:buildings(nama)),
          category:categories(id, nama),
          photos:report_photos(id, tipe, storage_path),
          updates:report_updates(id, status, catatan, petugas, created_at)
        `)
        .order("created_at", { ascending: false });

      if (!error && reports && reports.length > 0) {
        return {
          isDemo: false,
          reports: reports.map((r) => {
          const roomData = r.room as unknown as {
            id: string;
            kode: string;
            nama: string;
            lantai: number;
            building?: { nama: string };
          } | null;

          const buildingData = r.building as unknown as {
            id: string;
            kode: string;
            nama: string;
          } | null;

          const catData = r.category as unknown as {
            id: string;
            nama: string;
          };

          const photosWithUrl: ReportPhoto[] = ((r.photos as unknown as Array<{ id: string; tipe: "laporan" | "bukti_perbaikan"; storage_path: string }>) || []).map((p) => {
            const { data } = supabase.storage
              .from("report-photos")
              .getPublicUrl(p.storage_path);
            return {
              id: p.id,
              tipe: p.tipe,
              storage_path: p.storage_path,
              url: data?.publicUrl || "",
            };
          });

          const updatesData = ((r.updates as unknown as ReportUpdate[]) || []).sort(
            (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
          );

          // Kode tampilan badge (ruangan teks bebas atau kode ruangan relasi)
          const displayKode = roomData?.kode || (r.ruangan ? r.ruangan.slice(0, 8) : "FAS");
          const displayGedung = buildingData?.nama || roomData?.building?.nama || "Gedung Kampus";
          const displayRuang = r.ruangan || roomData?.nama || "Ruangan Fasilitas";

          return {
            id: r.id,
            kode_lacak: r.kode_lacak,
            judul: r.judul,
            deskripsi: r.deskripsi,
            nama_pelapor: r.nama_pelapor,
            kontak: r.kontak,
            prioritas: r.prioritas as AdminReportItem["prioritas"],
            status: r.status as AdminReportItem["status"],
            petugas: r.petugas,
            alasan_penolakan: r.alasan_penolakan,
            created_at: r.created_at,
            resolved_at: r.resolved_at,
            room: {
              id: roomData?.id || "r-custom",
              kode: displayKode,
              nama: displayRuang,
              lantai: roomData?.lantai || 1,
              gedung_nama: displayGedung,
            },
            category: {
              id: catData?.id || "cat-unknown",
              nama: catData?.nama || "Umum",
            },
            photos: photosWithUrl,
            updates: updatesData,
          };
        }),
        };
      }

      // DB berhasil terhubung tapi tidak ada laporan
      if (!error) {
        return { reports: [], isDemo: false };
      }
    } catch (err) {
      console.warn("Gagal memuat laporan admin dari Supabase:", err);
    }
  }

  // Fallback demo: hanya aktif saat development
  if (isDev) {
    return { reports: DEMO_ADMIN_REPORTS, isDemo: true };
  }

  // Production: kembalikan daftar kosong (jangan bocorkan data fiktif)
  return { reports: [], isDemo: false };
}

