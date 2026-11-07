# Proyek: Lapor fasilitas UNMA

Website pelaporan kerusakan fasilitas Universitas Majalengka. Proyek capstone, dikerjakan oleh satu developer. Berbasis web saja.

## Peran (hanya dua)

1. **Pelapor** (mahasiswa, dosen, staf): TANPA akun.
   - Mengisi form laporan: gedung, ruangan, kategori, deskripsi, foto (wajib). Nama dan kontak (email/WA) opsional.
   - Setelah kirim, mendapat kode lacak acak (contoh: `UNMA-7K4Q2`).
   - Memantau status di halaman "Lacak laporan" memakai kode tersebut.
2. **Admin sarpras**: DENGAN login, satu-satunya akun di sistem.
   - Melihat semua laporan (filter status, kategori, gedung, prioritas; pencarian).
   - Memverifikasi atau menolak laporan (penolakan wajib disertai alasan).
   - Mengatur prioritas, mengisi nama petugas (teks bebas, bukan akun), mengubah status, mengunggah foto bukti perbaikan.
   - Mengelola data master (gedung, ruangan, kategori) dan melihat dashboard statistik.

Tidak ada akun teknisi, upvote, atau rating pada versi awal.

## Alur status

Dikirim → Diverifikasi → Dikerjakan → Selesai, atau Ditolak (dengan alasan).
Setiap perubahan dicatat di `report_updates` (siapa, kapan, catatan) dan tampil sebagai jalur status di halaman lacak. Transisi status divalidasi di backend (misalnya Dikirim tidak boleh langsung ke Selesai).

## Prioritas fitur

- **Wajib (MVP)**: form laporan publik + upload foto + kode lacak, halaman lacak, login admin, daftar laporan admin (filter + pencarian), alur status + nama petugas + foto bukti, perlindungan spam.
- **Jika waktu ada**: dashboard statistik, notifikasi email.
- **Pengembangan lanjutan (cukup disebut di dokumentasi)**: QR code per ruangan, peta, deteksi laporan duplikat, upvote dan rating.

## Database (draft)

`admins`, `buildings`, `rooms`, `categories`, `reports` (kode_lacak, nama_pelapor opsional, kontak opsional, room_id, category_id, judul, deskripsi, prioritas, status, petugas, created_at, resolved_at), `report_photos` (tipe: laporan/bukti_perbaikan), `report_updates`.

## Tech stack (sesuaikan jika berbeda)

Next.js + Tailwind CSS, Supabase (PostgreSQL, Auth untuk admin, Storage untuk foto), deploy di Vercel. Halaman publik mobile-first.

## Aturan keamanan (pelapor tanpa login)

- Foto wajib dilampirkan sebagai bukti. Batasi ukuran (maks. 5 MB) dan tipe file di sisi server.
- Rate limit jumlah laporan per perangkat/IP dalam waktu tertentu.
- Kolom honeypot tersembunyi untuk menyaring bot.
- Kode lacak acak dan sulit ditebak (hindari karakter yang mirip: 0, O, 1, I).
- Halaman lacak hanya menampilkan laporan untuk kode yang cocok. Tidak ada daftar atau pencarian laporan publik.
- Validasi dan sanitasi semua input di server.
- Akses admin dicek di backend (middleware), bukan hanya dengan menyembunyikan menu. Jangan menaruh kunci rahasia di kode klien.

## Aturan UI

- Sebelum membuat atau mengubah UI, **baca `DESIGN.md`** dan gunakan skill **`unma-ui`**.
- Konsep desain: modern, clean, interaktif. Identitas warna UNMA (biru dan kuning dari logo).
- Warna, huruf, dan gerak ditulis sebagai token satu kali, bukan nilai mentah di komponen.
- Teks antarmuka berbahasa Indonesia, sentence case, kata kerja aktif.

## Konvensi kode

- Gunakan TypeScript. Nama berkas dan folder huruf kecil dengan tanda hubung. Komponen React memakai PascalCase.
- Pisahkan logika data (server) dari komponen tampilan.
- Tulis pengujian dasar untuk logika kode lacak, validasi transisi status, dan akses admin.
- Pesan commit singkat dan jelas (misalnya `feat: halaman lacak laporan`).

## Cara bekerja dengan agen

- Kerjakan per fitur kecil. Sebelum mengubah banyak berkas, jelaskan rencananya.
- Jangan menambah fitur di luar daftar prioritas tanpa persetujuan.
- Jika ada keputusan yang belum jelas (struktur data, alur, tampilan), tanyakan dulu daripada menebak.