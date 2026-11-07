export interface Building {
  id: string;
  kode: string;
  nama: string;
}

/** Room tidak lagi dipakai di form (input teks bebas), hanya tersisa untuk kompatibilitas data lama */
export interface Room {
  id: string;
  building_id: string;
  kode: string;
  nama: string;
  lantai: number;
}

export interface Category {
  id: string;
  nama: string;
  deskripsi: string;
}

/** Daftar gedung/fakultas Universitas Majalengka */
export const FALLBACK_BUILDINGS: Building[] = [
  { id: "bld-rek",    kode: "REK",   nama: "Rektorat" },
  { id: "bld-ft",     kode: "FT",    nama: "FT – Fakultas Teknik" },
  { id: "bld-fkip",   kode: "FKIP",  nama: "FKIP – Fakultas Keguruan dan Ilmu Pendidikan" },
  { id: "bld-feb",    kode: "FEB",   nama: "FEB – Fakultas Ekonomi dan Bisnis" },
  { id: "bld-fai",    kode: "FAI",   nama: "FAI – Fakultas Agama Islam" },
  { id: "bld-fisip",  kode: "FISIP", nama: "FISIP – Fakultas Ilmu Sosial dan Ilmu Politik" },
  { id: "bld-fh",     kode: "FH",    nama: "FH – Fakultas Hukum" },
  { id: "bld-faperta",kode: "FAPERTA",nama: "FAPERTA – Fakultas Pertanian" },
  { id: "bld-pasca",  kode: "PASCA", nama: "Pascasarjana" },
];

export const FALLBACK_ROOMS: Room[] = []; // Tidak dipakai — ruangan diisi teks bebas

export const FALLBACK_CATEGORIES: Category[] = [
  { id: "cat-listrik",  nama: "Listrik",  deskripsi: "Lampu, saklar, stop kontak, MCB panel, korsleting" },
  { id: "cat-ac",       nama: "AC",       deskripsi: "Pendingin ruangan mati, tidak dingin, bocor air, berisik" },
  { id: "cat-air",      nama: "Air",      deskripsi: "Kran bocor, wastafel tersumbat, kloset toilet, pipa" },
  { id: "cat-jaringan", nama: "Jaringan", deskripsi: "WiFi UNMA, kabel LAN, router, proyektor multimedia" },
  { id: "cat-bangunan", nama: "Bangunan", deskripsi: "Pintu rusak, jendela pecah, plafon bocor, keramik" },
  { id: "cat-perabot",  nama: "Perabot",  deskripsi: "Kursi kuliah, meja dosen, papan tulis, lemari" },
  { id: "cat-lainnya",  nama: "Lainnya",  deskripsi: "Kerusakan fasilitas yang tidak masuk kategori di atas" },
];
