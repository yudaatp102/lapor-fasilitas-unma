-- Migrasi: ganti room_id (FK ke rooms) → ruangan (teks bebas)
-- Alasan: form pelaporan berubah, ruangan kini diketik langsung oleh pelapor
-- agar lebih fleksibel (tidak terbatas daftar ruangan yang dikelola admin).

-- 1. Tambah kolom ruangan sebagai teks bebas
ALTER TABLE reports
  ADD COLUMN IF NOT EXISTS ruangan TEXT;

-- 2. Isi ruangan dari nama room yang sudah ada (migrasi data lama)
UPDATE reports r
SET ruangan = COALESCE(
  (SELECT rm.nama FROM rooms rm WHERE rm.id = r.room_id),
  'Ruangan tidak diketahui'
)
WHERE ruangan IS NULL AND room_id IS NOT NULL;

-- 3. Jadikan room_id nullable (bukan wajib lagi, demi backward compat)
ALTER TABLE reports
  ALTER COLUMN room_id DROP NOT NULL;

-- 4. Tambah kolom building_id langsung di reports agar bisa filter per gedung
--    tanpa join ke rooms (yang sekarang tidak wajib diisi)
ALTER TABLE reports
  ADD COLUMN IF NOT EXISTS building_id UUID REFERENCES buildings(id) ON DELETE SET NULL;

-- 5. Isi building_id dari data lama via rooms
UPDATE reports r
SET building_id = rm.building_id
FROM rooms rm
WHERE rm.id = r.room_id AND r.building_id IS NULL;

-- 6. Index untuk performa filter per gedung
CREATE INDEX IF NOT EXISTS idx_reports_building_id ON reports(building_id);

-- Catatan: tabel rooms tetap ada untuk data master gedung yang dikelola admin.
-- Kolom room_id di reports dibiarkan nullable untuk backward compatibility.

