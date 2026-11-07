-- Data Awal (Seed) untuk Pelaporan Fasilitas UNMA
-- Berisi Gedung/Fakultas dan Kategori Kerusakan

-- ============================================================================
-- 1. DATA KATEGORI KERUSAKAN
-- ============================================================================
INSERT INTO public.categories (nama, deskripsi)
VALUES
    ('Listrik',  'Masalah kelistrikan: stop kontak rusak, kabel terbuka, lampu mati, saklar tidak berfungsi, korsleting.'),
    ('AC',       'Kerusakan pendingin ruangan: tidak dingin, bocor air, suara berisik, remote rusak.'),
    ('Air',      'Masalah sanitasi: kran bocor, wastafel tersumbat, kloset rusak, pipa saluran air.'),
    ('Jaringan', 'Gangguan internet kampus (WiFi UNMA), kabel LAN, router mati, proyektor multimedia.'),
    ('Bangunan', 'Kerusakan fisik gedung: pintu rusak, jendela pecah, plafon bocor, keramik terangkat.'),
    ('Perabot',  'Kerusakan mebel: kursi kuliah patah, meja rusak, papan tulis, lemari.'),
    ('Lainnya',  'Kerusakan fasilitas yang tidak masuk dalam kategori di atas.')
ON CONFLICT (nama) DO UPDATE SET deskripsi = EXCLUDED.deskripsi;

-- ============================================================================
-- 2. DATA GEDUNG / FAKULTAS UNIVERSITAS MAJALENGKA
-- ============================================================================
INSERT INTO public.buildings (kode, nama, deskripsi)
VALUES
    ('REK',     'Rektorat',                                          'Pusat administrasi utama, rektorat, dan biro kemahasiswaan'),
    ('FT',      'FT – Fakultas Teknik',                             'Teknik Informatika, Teknik Sipil, Teknik Mesin, laboratorium'),
    ('FKIP',    'FKIP – Fakultas Keguruan dan Ilmu Pendidikan',     'Pendidikan Bahasa, PGSD, lab microteaching'),
    ('FEB',     'FEB – Fakultas Ekonomi dan Bisnis',                'Manajemen, Akuntansi, lab perbankan'),
    ('FAI',     'FAI – Fakultas Agama Islam',                       'Hukum Keluarga Islam, Pendidikan Agama Islam'),
    ('FISIP',   'FISIP – Fakultas Ilmu Sosial dan Ilmu Politik',    'Ilmu Administrasi, Ilmu Komunikasi'),
    ('FH',      'FH – Fakultas Hukum',                              'Ilmu Hukum'),
    ('FAPERTA', 'FAPERTA – Fakultas Pertanian',                     'Agroteknologi, Agribisnis'),
    ('PASCA',   'Pascasarjana',                                     'Program Magister dan Doktoral')
ON CONFLICT (kode) DO UPDATE SET
    nama      = EXCLUDED.nama,
    deskripsi = EXCLUDED.deskripsi;
