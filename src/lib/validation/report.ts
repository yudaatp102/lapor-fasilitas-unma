/**
 * Validasi dan sanitasi input pembuatan laporan fasilitas.
 * Sesuai aturan keamanan di AGENTS.md dan DESIGN.md.
 */

export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 Megabytes
export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
];

export const VALID_PRIORITAS = ["Sedang", "Tinggi", "Darurat"] as const;
export type PrioritasValue = (typeof VALID_PRIORITAS)[number];

/** Label tampilan → nilai backend */
export const URGENSI_OPTIONS: { label: string; value: PrioritasValue; desc: string }[] = [
  { label: "Normal",    value: "Sedang",  desc: "Dapat ditangani dalam jadwal rutin" },
  { label: "Penting",   value: "Tinggi",  desc: "Mengganggu kegiatan, butuh penanganan segera" },
  { label: "Mendesak",  value: "Darurat", desc: "Berbahaya atau melumpuhkan kegiatan sepenuhnya" },
];

export interface ReportInput {
  building_id: string;
  ruangan: string;      // teks bebas
  category_id: string;
  deskripsi: string;
  prioritas?: string;   // Sedang | Tinggi | Darurat
  judul?: string;
  nama_pelapor?: string;
  kontak?: string;
  honeypot?: string;
}

export interface FileValidationInput {
  name: string;
  size: number;
  type: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
  sanitized?: {
    building_id: string;
    ruangan: string;
    category_id: string;
    deskripsi: string;
    judul: string;
    prioritas: PrioritasValue;
    nama_pelapor: string | null;
    kontak: string | null;
  };
}

/**
 * Sanitasi string sederhana (mencegah XSS dan karakter kontrol berbahaya)
 */
export function sanitizeText(text: string): string {
  if (!text) return "";
  return text
    .trim()
    .replace(/<[^>]*>?/gm, "")                          // hapus tag HTML
    .replace(/[\u0000-\u0008\u000B-\u000C\u000E-\u001F]/g, ""); // hapus non-printable
}

/**
 * Validasi isian formulir laporan
 */
export function validateReportInput(
  input: ReportInput,
  file?: FileValidationInput | null
): ValidationResult {
  const errors: Record<string, string> = {};

  // 1. Cek Honeypot (harus kosong)
  if (input.honeypot && input.honeypot.trim().length > 0) {
    errors.honeypot = "Aktivitas bot terdeteksi.";
  }

  // 2. Cek Gedung
  const buildingId = sanitizeText(input.building_id || "");
  if (!buildingId) {
    errors.building_id = "Pilih gedung/fakultas lokasi fasilitas.";
  }

  // 3. Cek Ruangan (teks bebas)
  const ruangan = sanitizeText(input.ruangan || "");
  if (!ruangan) {
    errors.ruangan = "Isi nama atau nomor ruangan.";
  } else if (ruangan.length < 2) {
    errors.ruangan = "Nama ruangan terlalu singkat.";
  } else if (ruangan.length > 100) {
    errors.ruangan = "Nama ruangan terlalu panjang (maks. 100 karakter).";
  }

  // 4. Cek Kategori
  const categoryId = sanitizeText(input.category_id || "");
  if (!categoryId) {
    errors.category_id = "Pilih jenis kerusakan.";
  }

  // 5. Cek Deskripsi
  const deskripsi = sanitizeText(input.deskripsi || "");
  if (!deskripsi) {
    errors.deskripsi = "Deskripsi kerusakan wajib diisi.";
  } else if (deskripsi.length < 10) {
    errors.deskripsi = "Deskripsi terlalu singkat (minimal 10 karakter).";
  } else if (deskripsi.length > 2000) {
    errors.deskripsi = "Deskripsi terlalu panjang (maksimal 2000 karakter).";
  }

  // 6. Validasi Foto (Wajib)
  if (!file) {
    errors.foto = "Foto bukti kerusakan wajib dilampirkan.";
  } else {
    if (file.size > MAX_FILE_SIZE_BYTES) {
      errors.foto = "Foto terlalu besar (maks. 5 MB). Pilih foto yang lebih kecil.";
    }
    // Di mobile, file.type bisa kosong — fallback ke ekstensi file
    const fileExt = file.name.split(".").pop()?.toLowerCase() || "";
    const ALLOWED_EXTENSIONS = ["jpg", "jpeg", "png", "webp", "heic", "heif"];
    const typeOk = file.type
      ? ALLOWED_IMAGE_TYPES.includes(file.type.toLowerCase())
      : ALLOWED_EXTENSIONS.includes(fileExt);
    if (!typeOk) {
      errors.foto = "Tipe file tidak didukung. Harap unggah file gambar (JPG, PNG, WebP).";
    }
  }

  // 7. Prioritas (dari pelapor)
  const rawPrioritas = sanitizeText(input.prioritas || "");
  const prioritas: PrioritasValue = VALID_PRIORITAS.includes(rawPrioritas as PrioritasValue)
    ? (rawPrioritas as PrioritasValue)
    : "Sedang";

  // 8. Sanitasi isian opsional
  const namaPelapor = input.nama_pelapor
    ? sanitizeText(input.nama_pelapor).slice(0, 100)
    : null;
  const kontak = input.kontak ? sanitizeText(input.kontak).slice(0, 100) : null;

  // Judul: auto-generate dari kalimat pertama deskripsi jika tidak diisi
  let judul = input.judul ? sanitizeText(input.judul).slice(0, 150) : "";
  if (!judul && deskripsi) {
    const firstLine = deskripsi.split("\n")[0].trim();
    judul = firstLine.length > 80 ? `${firstLine.slice(0, 77)}...` : firstLine;
  }

  const isValid = Object.keys(errors).length === 0;

  return {
    isValid,
    errors,
    sanitized: isValid
      ? {
          building_id: buildingId,
          ruangan,
          category_id: categoryId,
          deskripsi,
          judul,
          prioritas,
          nama_pelapor: namaPelapor || null,
          kontak: kontak || null,
        }
      : undefined,
  };
}
