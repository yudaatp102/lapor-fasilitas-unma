---
name: unma-ui
description: Panduan membuat dan mengubah tampilan (modern, clean, interaktif) website pelaporan fasilitas Universitas Majalengka (UNMA). Gunakan saat membuat atau mengedit halaman, komponen, form, tabel admin, jalur status, warna, huruf, atau teks antarmuka proyek ini.
---

# Skill: unma-ui

Skill ini memastikan semua tampilan proyek pelaporan fasilitas UNMA konsisten dengan identitas kampus dan keputusan desain yang sudah disepakati.

## Konteks proyek

- Dua peran saja: **pelapor** (tanpa akun, memakai kode lacak) dan **admin** (dengan login).
- Alur status: Dikirim, Diverifikasi, Dikerjakan, Selesai, atau Ditolak (dengan alasan).
- Tidak ada akun teknisi. Admin mengisi nama petugas sebagai teks pada laporan.
- Halaman publik mobile-first. Halaman admin dioptimalkan untuk desktop.

## Konsep desain

Modern, clean, interaktif.

- **Modern**: tipografi tegas, ruang kosong lega, radius 12 px untuk panel dan kolom form, 10 px untuk tombol, satu aksen warna per layar.
- **Clean**: satu aksi utama per layar, sedikit elemen, tanpa hiasan.
- **Interaktif**: setiap aksi pengguna dijawab respons visual langsung (hover, tekan, fokus, memuat, sukses, error). Gerak hanya untuk menunjukkan perubahan, bukan hiasan.

Rincian interaksi per halaman ada di bagian "Interaksi dan gerak" pada `DESIGN.md`.

## Langkah kerja

1. **Baca `DESIGN.md` di root proyek** sebelum menulis kode UI. File itu adalah sumber kebenaran untuk warna, huruf, bentuk, tata letak, dan gaya tulisan. Jika bertentangan dengan permintaan baru dari pengguna, ikuti permintaan pengguna lalu usulkan pembaruan `DESIGN.md`.
2. **Pakai token, bukan nilai mentah.** Tulis warna dan huruf sebagai variabel CSS atau konfigurasi tema (Tailwind) satu kali, lalu pakai di seluruh komponen. Jangan menulis kode hex langsung di komponen.
3. **Tentukan jenis halaman**, lalu ikuti pohon keputusan di bawah.
4. **Bangun mobile-first**, lalu perluas untuk layar lebar.
5. **Lakukan pemeriksaan akhir** dengan daftar di bagian terakhir sebelum menyatakan selesai.

## Pohon keputusan

- **Halaman publik (beranda, buat laporan, laporan terkirim, lacak laporan)**
  Satu kolom, tombol utama lebar penuh di HP, tinggi tombol minimal 48 px. Kode lacak harus mudah dibaca, besar, dan bisa disalin.
- **Halaman lacak laporan atau detail laporan**
  Jalur status adalah elemen utama. Letakkan di bagian atas konten, ukuran paling menonjol.
- **Daftar laporan**
  Baris berpemisah garis tipis dengan lencana kode ruangan di awal. Jangan memakai kartu identik.
- **Halaman admin di desktop**
  Tabel di kiri, panel detail di kanan, ringkasan angka di atas. Di HP pecah menjadi daftar lalu detail.
- **Form**
  Label selalu terlihat, kolom opsional ditandai jelas, foto wajib dengan pratinjau, kolom honeypot tersembunyi, pesan error di dekat kolom yang salah.
- **Komponen baru yang belum ada di `DESIGN.md`**
  Buat dengan token yang ada, jaga gaya modern, clean, dan interaktif (termasuk status hover, fokus, memuat, dan error), lalu tambahkan deskripsi singkatnya ke `DESIGN.md`.

## Komponen inti

- **Lencana kode ruangan**: kode seperti `B-2.04` dalam bentuk perisai (`clip-path`), latar biru tua, teks putih Barlow Semi Condensed.
- **Jalur status**: empat tahap berurutan dengan titik dan garis. Tahap saat ini diberi cincin kuning. Status Ditolak berhenti di tahap terakhir dengan penanda merah dan alasan. Tampilkan tanggal dan catatan per tahap. Vertikal di HP, horizontal di layar lebar.
- **Lencana status**: warna status + label teks + bentuk atau ikon, tidak hanya warna.

## Aturan tegas

- Warna kampus: biru `#0088D0` untuk identitas besar, biru tua `#00629A` untuk tombol dan teks kecil, kuning `#F8D000` untuk aksen dan fokus. Merah hanya untuk ditolak, darurat, dan error.
- Teks pada latar kuning selalu warna tinta (`#201810`), tidak pernah putih.
- Huruf: Barlow Semi Condensed untuk judul, kode, dan angka. Atkinson Hyperlegible untuk isi teks.
- Sentence case. Tidak ada label huruf kapital semua, tidak ada tanda panah di akhir teks tombol.
- Tanpa gradasi dekoratif. Bayangan hanya elevasi halus (`--elev-1`, `--elev-2`) untuk lapisan melayang dan respons hover atau tekan.
- Interaksi memakai token gerak (`--dur-cepat` 150 ms, `--dur-sedang` 250 ms, `--ease`), hanya menganimasikan `transform` dan `opacity` (serta lebar garis jalur status), dan wajib menghormati `prefers-reduced-motion`.
- Tidak ada animasi masuk di setiap bagian halaman. Setiap gerakan harus menjawab aksi pengguna atau perubahan data.
- Memuat data memakai kerangka (skeleton), bukan spinner layar penuh. Aksi yang berhasil memberi umpan balik lewat toast, dengan tombol "Urungkan" untuk perubahan status.
- Teks antarmuka berbahasa Indonesia, kata kerja aktif, konsisten (misalnya "Kirim laporan" menghasilkan "Laporan terkirim").
- Pesan kosong dan error memberi arahan jelas tentang apa yang terjadi dan apa yang harus dilakukan.
- Jangan mengubah warna, memutar, atau meregangkan logo UNMA.

## Aturan keamanan yang berpengaruh ke UI

- Pembatasan akses admin dicek di backend. Menyembunyikan menu di UI tidak cukup.
- Pelapor tanpa login: batasi ukuran dan tipe foto di form, tampilkan pesan error yang jelas, dan jangan menampilkan data pelapor lain di halaman publik.
- Halaman lacak hanya menampilkan laporan untuk kode yang cocok. Jangan menyediakan daftar atau pencarian laporan publik.

## Pemeriksaan sebelum selesai

- [ ] Semua warna dan huruf berasal dari token di `DESIGN.md`.
- [ ] Tampilan nyaman di lebar 360 px dan di desktop.
- [ ] Kontras teks memenuhi 4.5:1 (3:1 untuk teks besar).
- [ ] Area sentuh minimal 44 x 44 px dan fokus keyboard terlihat.
- [ ] Status dapat dipahami tanpa warna (ada label dan bentuk).
- [ ] Semua gambar punya teks alternatif dan setiap kolom form punya label.
- [ ] Tidak ada gradasi dekoratif, kartu identik, atau label huruf kapital semua. Bayangan hanya elevasi halus.
- [ ] Tombol dan kolom form punya status hover, tekan, fokus, memuat, dan error.
- [ ] Gerak menjawab aksi pengguna, durasi 150 sampai 250 ms, dan aman untuk `prefers-reduced-motion`.
- [ ] Dialog dan panel geser mengelola fokus dan bisa ditutup dengan Esc.
- [ ] Teks antarmuka konsisten dan berbahasa Indonesia.
- [ ] Jalur status menampilkan keempat tahap dan kasus Ditolak dengan benar.