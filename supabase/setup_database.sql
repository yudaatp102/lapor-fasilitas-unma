-- ============================================================================
-- SKRIP SETUP LENGKAP LAPOR FASILITAS UNMA
-- Jalankan skrip ini sekali di Supabase Dashboard -> SQL Editor -> Run
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. TABEL DATA MASTER GEDUNG
CREATE TABLE IF NOT EXISTS public.buildings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    kode VARCHAR(10) NOT NULL UNIQUE,
    nama VARCHAR(100) NOT NULL,
    deskripsi TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. TABEL RUANGAN (OPSIONAL / BACKWARD COMPATIBLE)
CREATE TABLE IF NOT EXISTS public.rooms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    building_id UUID NOT NULL REFERENCES public.buildings(id) ON DELETE CASCADE,
    kode VARCHAR(20) NOT NULL UNIQUE,
    nama VARCHAR(100) NOT NULL,
    lantai INT NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. TABEL KATEGORI KERUSAKAN
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nama VARCHAR(50) NOT NULL UNIQUE,
    deskripsi TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. TABEL ADMIN SARPRAS
CREATE TABLE IF NOT EXISTS public.admins (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL UNIQUE,
    nama VARCHAR(100) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'admin_sarpras',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. TABEL LAPORAN (REPORTS)
CREATE TABLE IF NOT EXISTS public.reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    kode_lacak VARCHAR(20) NOT NULL UNIQUE,
    room_id UUID REFERENCES public.rooms(id) ON DELETE RESTRICT,
    building_id UUID REFERENCES public.buildings(id) ON DELETE SET NULL,
    ruangan TEXT NOT NULL,
    category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
    judul VARCHAR(200) NOT NULL,
    deskripsi TEXT NOT NULL,
    nama_pelapor VARCHAR(100),
    kontak VARCHAR(100),
    prioritas VARCHAR(20) NOT NULL DEFAULT 'Sedang' 
        CHECK (prioritas IN ('Rendah', 'Sedang', 'Tinggi', 'Darurat')),
    status VARCHAR(20) NOT NULL DEFAULT 'Dikirim' 
        CHECK (status IN ('Dikirim', 'Diverifikasi', 'Dikerjakan', 'Selesai', 'Ditolak')),
    petugas TEXT,
    alasan_penolakan TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    resolved_at TIMESTAMPTZ
);

-- 6. TABEL FOTO LAPORAN & BUKTI PERBAIKAN
CREATE TABLE IF NOT EXISTS public.report_photos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL REFERENCES public.reports(id) ON DELETE CASCADE,
    tipe VARCHAR(20) NOT NULL CHECK (tipe IN ('laporan', 'bukti_perbaikan')),
    storage_path TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. TABEL RIWAYAT STATUS (JALUR STATUS / AUDIT LOG)
CREATE TABLE IF NOT EXISTS public.report_updates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL REFERENCES public.reports(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL CHECK (status IN ('Dikirim', 'Diverifikasi', 'Dikerjakan', 'Selesai', 'Ditolak')),
    catatan TEXT,
    petugas TEXT,
    admin_id UUID REFERENCES public.admins(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. INDEX
CREATE INDEX IF NOT EXISTS idx_reports_kode_lacak ON public.reports(kode_lacak);
CREATE INDEX IF NOT EXISTS idx_reports_status ON public.reports(status);
CREATE INDEX IF NOT EXISTS idx_reports_prioritas ON public.reports(prioritas);
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON public.reports(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reports_building_id ON public.reports(building_id);
CREATE INDEX IF NOT EXISTS idx_rooms_building_id ON public.rooms(building_id);
CREATE INDEX IF NOT EXISTS idx_report_photos_report_id ON public.report_photos(report_id);
CREATE INDEX IF NOT EXISTS idx_report_updates_report_id ON public.report_updates(report_id);

-- 9. TRIGGER UPDATED_AT
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_reports_updated_at ON public.reports;
CREATE TRIGGER trigger_reports_updated_at
    BEFORE UPDATE ON public.reports
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- 10. ROW LEVEL SECURITY (RLS)
ALTER TABLE public.buildings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_updates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admin dapat mengelola data gedung" ON public.buildings;
CREATE POLICY "Admin dapat mengelola data gedung" ON public.buildings FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Admin dapat mengelola data ruangan" ON public.rooms;
CREATE POLICY "Admin dapat mengelola data ruangan" ON public.rooms FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Admin dapat mengelola kategori" ON public.categories;
CREATE POLICY "Admin dapat mengelola kategori" ON public.categories FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Admin dapat mengelola data admin" ON public.admins;
CREATE POLICY "Admin dapat mengelola data admin" ON public.admins FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Admin dapat mengelola laporan" ON public.reports;
CREATE POLICY "Admin dapat mengelola laporan" ON public.reports FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Admin dapat mengelola foto laporan" ON public.report_photos;
CREATE POLICY "Admin dapat mengelola foto laporan" ON public.report_photos FOR ALL TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Admin dapat mengelola riwayat laporan" ON public.report_updates;
CREATE POLICY "Admin dapat mengelola riwayat laporan" ON public.report_updates FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- 11. STORAGE BUCKET UNTUK FOTO
INSERT INTO storage.buckets (id, name, public)
VALUES ('report-photos', 'report-photos', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Publik dapat melihat foto laporan" ON storage.objects;
CREATE POLICY "Publik dapat melihat foto laporan"
    ON storage.objects FOR SELECT
    TO public
    USING (bucket_id = 'report-photos');

-- 12. SEED DATA (FAKULTAS / GEDUNG & KATEGORI KERUSAKAN)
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

INSERT INTO public.buildings (kode, nama, deskripsi)
VALUES
    ('REK',     'Rektorat',                                          'Pusat administrasi utama, rektorat, dan biro kemahasiswaan'),
    ('FT',      'FT – Fakultas Teknik',                              'Teknik Informatika, Teknik Sipil, Teknik Mesin, laboratorium'),
    ('FKIP',    'FKIP – Fakultas Keguruan dan Ilmu Pendidikan',      'Pendidikan Bahasa, PGSD, lab microteaching'),
    ('FEB',     'FEB – Fakultas Ekonomi dan Bisnis',                 'Manajemen, Akuntansi, lab perbankan'),
    ('FAI',     'FAI – Fakultas Agama Islam',                        'Hukum Keluarga Islam, Pendidikan Agama Islam'),
    ('FISIP',   'FISIP – Fakultas Ilmu Sosial dan Ilmu Politik',     'Ilmu Administrasi, Ilmu Komunikasi'),
    ('FH',      'FH – Fakultas Hukum',                               'Ilmu Hukum'),
    ('FAPERTA', 'FAPERTA – Fakultas Pertanian',                      'Agroteknologi, Agribisnis'),
    ('PASCA',   'Pascasarjana',                                      'Program Magister dan Doktoral')
ON CONFLICT (kode) DO UPDATE SET
    nama      = EXCLUDED.nama,
    deskripsi = EXCLUDED.deskripsi;

