-- Migrasi awal skema database Lapor Fasilitas UNMA
-- Dibuat sesuai spesifikasi AGENTS.md dan DESIGN.md

-- ============================================================================
-- 1. EXTENSIONS
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 2. TABEL DATA MASTER
-- ============================================================================

-- Tabel Gedung
CREATE TABLE IF NOT EXISTS public.buildings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    kode VARCHAR(10) NOT NULL UNIQUE,
    nama VARCHAR(100) NOT NULL,
    deskripsi TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Tabel Ruangan (dengan format kode ruangan seperti B-2.04)
CREATE TABLE IF NOT EXISTS public.rooms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    building_id UUID NOT NULL REFERENCES public.buildings(id) ON DELETE CASCADE,
    kode VARCHAR(20) NOT NULL UNIQUE,
    nama VARCHAR(100) NOT NULL,
    lantai INT NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Tabel Kategori Kerusakan (Listrik, AC, Air, Jaringan, Bangunan, Perabot)
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nama VARCHAR(50) NOT NULL UNIQUE,
    deskripsi TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 3. TABEL ADMIN
-- ============================================================================
-- Terhubung langsung dengan akun Supabase Auth (auth.users)
CREATE TABLE IF NOT EXISTS public.admins (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) NOT NULL UNIQUE,
    nama VARCHAR(100) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'admin_sarpras',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 4. TABEL LAPORAN (REPORTS)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    kode_lacak VARCHAR(20) NOT NULL UNIQUE,
    room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE RESTRICT,
    category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
    judul VARCHAR(200) NOT NULL,
    deskripsi TEXT NOT NULL,
    nama_pelapor VARCHAR(100), -- Opsional
    kontak VARCHAR(100),       -- Opsional (email / nomor WhatsApp)
    prioritas VARCHAR(20) NOT NULL DEFAULT 'Sedang' 
        CHECK (prioritas IN ('Rendah', 'Sedang', 'Tinggi', 'Darurat')),
    status VARCHAR(20) NOT NULL DEFAULT 'Dikirim' 
        CHECK (status IN ('Dikirim', 'Diverifikasi', 'Dikerjakan', 'Selesai', 'Ditolak')),
    petugas TEXT,              -- Teks bebas, bukan akun teknisi terpisah
    alasan_penolakan TEXT,     -- Wajib jika status 'Ditolak'
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    resolved_at TIMESTAMPTZ
);

-- ============================================================================
-- 5. TABEL FOTO LAPORAN & BUKTI PERBAIKAN
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.report_photos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL REFERENCES public.reports(id) ON DELETE CASCADE,
    tipe VARCHAR(20) NOT NULL CHECK (tipe IN ('laporan', 'bukti_perbaikan')),
    storage_path TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 6. TABEL RIWAYAT STATUS (JALUR STATUS / AUDIT LOG)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.report_updates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    report_id UUID NOT NULL REFERENCES public.reports(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL CHECK (status IN ('Dikirim', 'Diverifikasi', 'Dikerjakan', 'Selesai', 'Ditolak')),
    catatan TEXT,
    petugas TEXT,
    admin_id UUID REFERENCES public.admins(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 7. INDEX UNTUK PERFORMA QUERY
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_reports_kode_lacak ON public.reports(kode_lacak);
CREATE INDEX IF NOT EXISTS idx_reports_status ON public.reports(status);
CREATE INDEX IF NOT EXISTS idx_reports_prioritas ON public.reports(prioritas);
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON public.reports(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_rooms_building_id ON public.rooms(building_id);
CREATE INDEX IF NOT EXISTS idx_report_photos_report_id ON public.report_photos(report_id);
CREATE INDEX IF NOT EXISTS idx_report_updates_report_id ON public.report_updates(report_id);

-- ============================================================================
-- 8. TRIGGER OTOMATIS: UPDATED_AT PADA REPORTS
-- ============================================================================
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

-- ============================================================================
-- 9. ROW LEVEL SECURITY (RLS)
-- Sesuai aturan keamanan: Publik TIDAK boleh membaca atau memodifikasi tabel
-- langsung lewat anon key di browser. Akses publik HANYA melalui server backend
-- (Next.js Server Actions / Route Handlers) menggunakan Service Role Key.
-- Admin yang terotentikasi memiliki akses penuh.
-- ============================================================================

ALTER TABLE public.buildings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_updates ENABLE ROW LEVEL SECURITY;

-- Kebijakan Admin: Membaca dan mengelola semua tabel
CREATE POLICY "Admin dapat mengelola data gedung"
    ON public.buildings
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Admin dapat mengelola data ruangan"
    ON public.rooms
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Admin dapat mengelola kategori"
    ON public.categories
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Admin dapat mengelola data admin"
    ON public.admins
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Admin dapat mengelola laporan"
    ON public.reports
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Admin dapat mengelola foto laporan"
    ON public.report_photos
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

CREATE POLICY "Admin dapat mengelola riwayat laporan"
    ON public.report_updates
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- Catatan: Role `anon` TIDAK diberi POLICY sama sekali.
-- Supabase secara otomatis menolak (deny all) semua SELECT, INSERT, UPDATE, DELETE
-- dari client browser publik.

