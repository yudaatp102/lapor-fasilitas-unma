# DESIGN.md: Pelaporan fasilitas Universitas Majalengka (UNMA)

Dokumen ini adalah sumber kebenaran untuk tampilan website. Jika ada keputusan visual baru, perbarui file ini lebih dulu.

## 1. Subjek dan tujuan

Website tempat civitas UNMA melaporkan kerusakan fasilitas kampus (AC, lampu, toilet, proyektor, dll.) tanpa login, lalu memantau progresnya lewat kode lacak. Admin sarpras menindaklanjuti lewat halaman admin.

- **Pelapor** (mahasiswa, dosen, staf): umumnya memakai HP, sering sambil berdiri di depan fasilitas yang rusak. Harus bisa lapor dalam waktu singkat.
- **Admin sarpras**: bekerja di desktop, membutuhkan tabel padat dan panel detail.
- **Tugas utama tampilan**: membuat laporan cepat dan membuat progres terlihat jelas.

Bahasa visual: papan penunjuk arah dan plat ruangan di gedung kampus. Tegas, mudah dibaca, dengan nuansa biru dan kuning dari logo UNMA.

### Konsep: modern, clean, interaktif

- **Modern**: tipografi tegas, ruang kosong lega, sudut membulat sedang, permukaan putih di atas latar kertas, satu aksen warna per layar.
- **Clean**: satu aksi utama per layar, sedikit elemen, tanpa hiasan. Jarak berbasis kelipatan 8 px, jarak antarbagian 32 sampai 48 px.
- **Interaktif**: setiap aksi pengguna mendapat respons visual langsung (hover, tekan, fokus, memuat, sukses, error). Gerak berfungsi menunjukkan perubahan, bukan hiasan. Detail ada di bagian "Interaksi dan gerak".
- **Elevasi**: bayangan halus hanya untuk lapisan yang melayang atau merespons aksi (dropdown, toast, panel geser, hover tombol dan baris). Tanpa gradasi dekoratif.

## 2. Warna

Diambil dari logo UNMA (sampling piksel, bisa sedikit berbeda dari panduan identitas resmi). Warna identitas dan warna status dipisahkan supaya artinya tidak tertukar.

```css
:root {
  /* identitas */
  --unma-biru: #0088D0;      /* bar header, garis, ikon, aksen besar */
  --unma-biru-tua: #00629A;  /* tombol utama, tautan, teks biru di atas putih */
  --unma-kuning: #F8D000;    /* aksen, sorotan, fokus */
  --tinta: #201810;          /* teks utama */
  --tinta-pudar: #5B6670;    /* teks sekunder */
  --kertas: #F6F8FA;         /* latar halaman */
  --putih: #FFFFFF;          /* permukaan form dan panel */
  --garis: #D5DCE2;          /* pemisah tipis */

  /* status */
  --status-dikirim: #5B6670;
  --status-diverifikasi: #0088D0;
  --status-dikerjakan: #F8D000;
  --status-selesai: #2E7D4F;
  --status-ditolak: #E00010;
}
```

Aturan pemakaian:
- Teks putih di atas `--unma-biru` hanya untuk teks besar atau tebal (judul bar). Untuk tombol dan teks kecil, pakai `--unma-biru-tua`.
- Teks di atas `--unma-kuning` selalu `--tinta`, tidak pernah putih.
- Merah hanya untuk status ditolak, prioritas darurat, dan pesan error.
- Latar halaman `--kertas` (putih dingin). Hindari latar krem.
- Status tidak boleh hanya dibedakan lewat warna: selalu sertakan label teks dan ikon atau bentuk.
- Tidak ada gradasi. Bayangan hanya elevasi halus (lihat bagian "Interaksi dan gerak").

## 3. Tipografi

Muat dari Google Fonts dengan fallback yang jelas.

- **Judul, kode ruangan, angka dashboard**: Barlow Semi Condensed (500, 600, 700). Fallback: `"Arial Narrow", sans-serif`.
- **Isi teks, form, tabel**: Atkinson Hyperlegible (400, 700). Fallback: `system-ui, sans-serif`.

Skala (mobile / desktop):

| Peran | Ukuran |
|---|---|
| Judul halaman | 28 / 40 px |
| Judul bagian | 20 / 24 px |
| Isi teks dan form | 16 px |
| Keterangan dan metadata | 14 px |

Aturan:
- Sentence case di semua label. Jangan memakai huruf kapital semua untuk label atau eyebrow.
- Panjang baris isi teks maksimal sekitar 70 karakter.
- Isi teks 16 px dengan tinggi baris 1.6.

## 4. Bentuk dan komponen

### Bentuk khas: potongan perisai

Terinspirasi bentuk perisai pada logo UNMA. Dipakai untuk **lencana kode ruangan**, **lencana status**, dan **lencana nomor urutan alur**, bukan untuk semua elemen.

```css
.perisai {
  clip-path: polygon(0 0, 100% 0, 100% 62%, 50% 100%, 0 62%);
}
```

Elemen lain memakai radius 12 px (panel, kolom form, dialog) dan 10 px (tombol). Hindari bentuk kapsul penuh dan kartu bulat besar yang identik. Kartu hanya boleh dipakai untuk bagian alur pelaporan di beranda (daftar laporan tetap baris berpemisah). Penomoran diperbolehkan untuk urutan langkah nyata memakai lencana perisai.

### Lencana kode ruangan

Kode seperti `B-2.04` (gedung, lantai, ruangan) di dalam bentuk perisai, latar `--unma-biru-tua`, teks putih Barlow Semi Condensed 600. Muncul di awal setiap baris laporan.

### Jalur status (elemen yang paling menonjol)

Ini jawaban visual atas pertanyaan "apa bedanya dengan Google Form", jadi diberi ruang paling besar di halaman lacak dan detail laporan.

Empat titik berurutan: **Dikirim, Diverifikasi, Dikerjakan, Selesai**, dihubungkan garis.

- Tahap yang sudah lewat: titik terisi, garis penuh berwarna `--unma-biru`.
- Tahap saat ini: titik lebih besar dengan cincin `--unma-kuning`, label tebal.
- Tahap berikutnya: titik kosong, garis abu-abu `--garis`.
- **Ditolak**: jalur berhenti di tahap terakhir yang dicapai, lalu diakhiri penanda merah dengan ikon silang dan teks alasan penolakan.
- Di bawah tiap tahap yang sudah lewat, tampilkan tanggal dan jam, serta catatan admin jika ada.
- Vertikal di layar sempit (HP), horizontal di layar lebar.

Animasi: garis terisi bergerak 250 ms hanya saat status berubah atau saat halaman lacak pertama dibuka. Hormati `prefers-reduced-motion`.

### Daftar laporan

Berupa **baris berpemisah garis tipis**, bukan kartu-kartu identik. Setiap baris: lencana kode ruangan, judul laporan, kategori, waktu, lencana status. Di admin, baris yang dipilih diberi garis kiri `--unma-kuning` setebal 4 px.

### Form laporan

- Label selalu terlihat di atas kolom (bukan hanya placeholder).
- Urutan: gedung, ruangan, kategori, deskripsi, foto, lalu nama dan kontak (opsional, diberi tanda jelas).
- Foto wajib. Tampilkan pratinjau dan tombol ganti foto.
- Kolom jebakan (honeypot) disembunyikan dari pengguna dan pembaca layar.
- Tombol utama lebar penuh di HP.

### Tombol

- Utama: latar `--unma-biru-tua`, teks putih, tinggi minimal 48 px.
- Sekunder: garis `--unma-biru-tua`, latar transparan.
- Berbahaya (Tolak laporan): garis merah, latar transparan.
- Teks tombol adalah kata kerja. Jangan menambahkan tanda panah di akhir teks.

### Header

Bar `--unma-biru` dengan logo UNMA di kiri dan nama sistem "Lapor fasilitas UNMA". Tautan: Buat laporan, Lacak laporan. Halaman admin menambahkan nama admin dan tombol Keluar.

## 4b. Interaksi dan gerak

Prinsip: gerak harus menjawab aksi pengguna atau menunjukkan perubahan data. Gerak yang hanya menghias tidak dipakai.

```css
:root {
  --dur-cepat: 150ms;
  --dur-sedang: 250ms;
  --ease: cubic-bezier(0.2, 0.7, 0.2, 1);
  --elev-1: 0 1px 2px rgba(32, 24, 16, 0.08);
  --elev-2: 0 8px 24px rgba(32, 24, 16, 0.12);
}
@media (prefers-reduced-motion: reduce) {
  * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
```

Hanya animasikan `transform` dan `opacity` (dan lebar garis jalur status).

### Status interaktif elemen dasar
- **Tombol**: hover naik 1 px dengan `--elev-1`, ditekan mengecil (`scale(0.98)`), memuat menampilkan spinner dan teks "Mengirim..." dengan tombol nonaktif, sukses menampilkan centang singkat.
- **Kolom form**: fokus menampilkan cincin kuning, validasi berjalan saat keluar dari kolom, pesan error muncul halus di bawah kolom.
- **Baris laporan**: hover menampilkan latar tipis dan `--elev-1`, baris terpilih ditandai garis kiri kuning.

### Kartu alur (beranda)
Bagian alur pelaporan di beranda memakai 4 kartu berurutan dengan interaksi:
- **Desktop (pointer: fine)**: satu pendengar `pointermove` pada bagian alur, dibatasi `requestAnimationFrame`. Menghitung jarak kursor ke tiap kartu (0 sampai 1 dalam radius sekitar 200 px) dan menyetel variabel CSS `--near`. Kartu naik hingga 6 px, membesar hingga 1.02, bayangan menguat, lencana nomor menjadi kuning (`--unma-kuning`), dan panah penghubung bergeser halus.
- **HP dan layar sentuh**: kartu muncul bergantian (selisih 80 ms) saat masuk layar (`IntersectionObserver`), garis penghubung vertikal terisi mengikuti scroll, dan kartu yang diketuk menyala sebentar (300 ms).
- **Aturan gerak**: hanya animasikan `transform` dan `opacity`, durasi 150 sampai 250 ms, easing dari token gerak (`var(--ease)`). Wajib menghormati `prefers-reduced-motion`. Tanpa pustaka animasi tambahan.

### Alur pelapor
- Form bertingkat: memilih gedung langsung memfilter daftar ruangan.
- Unggah foto: seret-dan-lepas atau ketuk untuk kamera, pratinjau langsung, kompres di sisi klien, indikator progres.
- Tombol "Kirim laporan" hanya aktif saat isian wajib lengkap, dengan petunjuk kolom yang belum terisi.
- Laporan terkirim: kode lacak muncul dengan transisi halus, tombol "Salin kode" berubah menjadi "Tersalin" selama 2 detik.
- Lacak laporan: kolom kode otomatis berhuruf besar dan berformat, hasil memuat dengan kerangka (skeleton) lalu garis jalur status terisi.
- Jalur status: klik tahap untuk membuka catatan dan foto pada tahap itu (buka-tutup halus).

### Alur admin
- Pencarian instan (jeda 250 ms), filter berupa chip status, urutan kolom bisa diklik.
- Kartu ringkasan angka bisa diklik untuk memfilter tabel. Angka menghitung naik saat pertama dimuat.
- Klik baris membuka panel detail yang bergeser dari kanan (desktop) atau layar penuh (HP).
- Ubah status lewat kontrol segmented. Hasilnya langsung terlihat, lalu muncul toast "Status diperbarui" dengan tombol "Urungkan" selama 5 detik.
- "Tolak laporan" membuka dialog yang mewajibkan alasan.
- Grafik statistik (jika ada) menampilkan tooltip saat disentuh atau di-hover.

### Umpan balik sistem
- Toast: kanan bawah di desktop, bawah layar di HP, hilang otomatis kecuali berisi aksi.
- Memuat: kerangka (skeleton) untuk daftar dan detail, bukan spinner layar penuh.
- Kondisi kosong selalu menyertakan aksi berikutnya.

### Aksesibilitas interaksi
- Semua interaksi bisa dipakai dengan keyboard. Dialog dan panel geser memindahkan fokus ke dalamnya, mengembalikan fokus saat ditutup, dan bisa ditutup dengan Esc.
- Perubahan status dan toast diumumkan ke pembaca layar (`aria-live`).

## 5. Tata letak per halaman

**Beranda (publik, mobile-first, satu kolom)**
Hero di bagian atas menampilkan pengenalan sistem, tombol utama "Buat laporan", dan di bawahnya satu baris kolom "Masukkan kode lacak" dengan tombol "Lacak laporan" untuk akses cepat. Di bawah hero, alur pelaporan menampilkan 4 kartu langkah interaktif dengan lencana perisai nomor dan ikon garis status (responsif: 4 kolom desktop, 2x2 tablet, 1 kolom vertikal di HP dengan garis penghubung yang terisi saat scroll). Diikuti bagian Pertanyaan umum (FAQ). Bagian dua kartu besar di bawah hero telah dihapus agar halaman lebih ringkas dan langsung fokus pada aksi.

**Buat laporan**
Satu kolom, maksimal lebar 560 px di desktop, rata kiri.

**Laporan terkirim**
Kode lacak ditampilkan besar dengan font Barlow, tombol "Salin kode", dan penjelasan singkat cara melacak. Jika pelapor mengisi email, tulis bahwa notifikasi akan dikirim.

**Lacak laporan**
Ringkasan laporan di atas (kode ruangan, judul, foto), lalu jalur status besar, lalu riwayat dan foto bukti perbaikan jika ada.

**Admin: login**
Satu kolom sederhana, tanpa hiasan.

**Admin: dashboard (desktop)**
```
┌────────────────────────────────────────────┐
│ Baru 12 │ Dikerjakan 7 │ Selesai 31 │ ...   │
├───────────────────────┬────────────────────┤
│ tabel laporan         │ detail laporan     │
│ (filter + pencarian)  │ jalur status       │
│                       │ prioritas, petugas │
│                       │ ubah status, foto  │
└───────────────────────┴────────────────────┘
```
Di HP, daftar dan detail menjadi dua layar terpisah.

Angka ringkasan memakai Barlow Semi Condensed besar dengan label kecil. Ini satu-satunya tempat untuk gaya "angka besar".

## 6. Gaya tulisan

Semua teks antarmuka berbahasa Indonesia, sentence case, kata kerja aktif, dan konsisten.

- Tombol: "Kirim laporan", "Lacak laporan", "Salin kode", "Verifikasi laporan", "Tolak laporan", "Simpan perubahan", "Keluar".
- Satu aksi memakai nama yang sama di seluruh alur: tombol "Kirim laporan" menghasilkan pesan "Laporan terkirim".
- Kondisi kosong memberi arahan. Contoh: "Belum ada laporan. Buat laporan pertama." atau "Kode tidak ditemukan. Periksa kembali kode yang Anda simpan."
- Pesan error menyebut masalah dan cara memperbaikinya, tanpa permintaan maaf. Contoh: "Foto terlalu besar (maks. 5 MB). Pilih foto yang lebih kecil."
- Alasan penolakan wajib diisi admin dan ditampilkan apa adanya kepada pelapor.

Nama status yang dipakai di seluruh sistem: Dikirim, Diverifikasi, Dikerjakan, Selesai, Ditolak.
Nama prioritas: Rendah, Sedang, Tinggi, Darurat.

## 7. Aksesibilitas dan kualitas minimum

- Kontras teks minimal 4.5:1 (3:1 untuk teks besar).
- Area sentuh minimal 44 x 44 px.
- Fokus keyboard terlihat: cincin 3 px `--unma-kuning` dengan garis luar `--tinta`.
- Semua gambar punya teks alternatif. Foto laporan memakai judul laporan.
- Responsif dari 360 px sampai desktop lebar.
- Hormati `prefers-reduced-motion`.
- Status diumumkan ke pembaca layar sebagai teks, misalnya "Status: Dikerjakan, tahap 3 dari 4".

## 8. Yang dihindari

- Kartu bulat identik dengan bayangan lembut dan latar gradasi (kartu hanya diizinkan untuk 4 kartu alur pelaporan di beranda; daftar laporan tetap baris berpemisah tipis).
- Latar krem dengan aksen terakota, atau latar hitam dengan hijau neon.
- Label kecil huruf kapital semua di atas setiap judul.
- Penomoran dekoratif (01, 02, 03). Penomoran hanya untuk urutan langkah nyata dengan lencana perisai (seperti alur pelaporan 1 sampai 4).
- Tanda panah di akhir teks tombol atau tautan.
- Animasi masuk di setiap bagian halaman, dan gerak apa pun yang tidak menjawab aksi pengguna.
- Ikon dekoratif tanpa fungsi.

## 9. Aset

- Logo: `/public/logo-unma.png` (berkas logo UNMA dari pengguna). Tinggi logo di header 40 px. Jangan mengubah warna, memutar, atau meregangkan logo.
- Ikon: gunakan satu set ikon garis yang konsisten (misalnya Lucide) dan hanya jika membawa makna (silang untuk ditolak, centang untuk selesai, kamera untuk foto).