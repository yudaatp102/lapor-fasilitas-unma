import test from "node:test";
import assert from "node:assert/strict";
import {
  validateReportInput,
  sanitizeText,
  MAX_FILE_SIZE_BYTES,
} from "../validation/report";
import { checkRateLimit, resetRateLimit } from "../rate-limit";

test("sanitizeText menghapus tag HTML dan spasi berlebih", () => {
  const dirty = "  <script>alert('xss')</script>Lampu koridor padam  ";
  const clean = sanitizeText(dirty);
  assert.strictEqual(clean, "alert('xss')Lampu koridor padam");
});

test("validateReportInput menerima input yang valid dan lengkap", () => {
  const result = validateReportInput(
    {
      building_id: "bld-1",
      ruangan: "Ruang Kuliah B-2.04",
      category_id: "cat-listrik",
      deskripsi: "Lampu ruang kuliah 204 berkedip-kedip lalu mati total.",
      nama_pelapor: "Ahmad Fauzi",
      kontak: "08123456789",
      honeypot: "",
    },
    {
      name: "foto-kerusakan.jpg",
      size: 1024 * 500, // 500 KB
      type: "image/jpeg",
    }
  );

  assert.strictEqual(result.isValid, true);
  assert.strictEqual(Object.keys(result.errors).length, 0);
  assert.ok(result.sanitized);
  assert.strictEqual(result.sanitized.nama_pelapor, "Ahmad Fauzi");
  assert.strictEqual(result.sanitized.ruangan, "Ruang Kuliah B-2.04");
  assert.strictEqual(result.sanitized.deskripsi, "Lampu ruang kuliah 204 berkedip-gedip lalu mati total.".replace("gedip", "kedip"));
});

test("validateReportInput menerima prioritas dari pelapor", () => {
  const result = validateReportInput(
    {
      building_id: "bld-1",
      ruangan: "Lab Komputer 301",
      category_id: "cat-elektronik",
      deskripsi: "Proyektor rusak tidak menyala sama sekali padahal sudah dicoba berkali-kali.",
      prioritas: "Tinggi",
      honeypot: "",
    },
    {
      name: "foto.jpg",
      size: 1024 * 200,
      type: "image/jpeg",
    }
  );

  assert.strictEqual(result.isValid, true);
  assert.ok(result.sanitized);
  assert.strictEqual(result.sanitized.prioritas, "Tinggi");
});

test("validateReportInput menolak jika honeypot terisi (anti-bot)", () => {
  const result = validateReportInput(
    {
      building_id: "bld-1",
      ruangan: "Ruang Seminar FT",
      category_id: "cat-listrik",
      deskripsi: "Lampu ruang kuliah 204 berkedip-kedip lalu mati total.",
      honeypot: "http://spam-link.com",
    },
    {
      name: "foto.png",
      size: 1000,
      type: "image/png",
    }
  );

  assert.strictEqual(result.isValid, false);
  assert.ok(result.errors.honeypot, "Harus mendeteksi aktivitas bot");
});

test("validateReportInput menolak jika kolom wajib tidak diisi", () => {
  const result = validateReportInput(
    {
      building_id: "",
      ruangan: "",
      category_id: "",
      deskripsi: "pendek", // < 10 karakter
    },
    null // foto tidak ada
  );

  assert.strictEqual(result.isValid, false);
  assert.ok(result.errors.building_id, "building_id wajib");
  assert.ok(result.errors.ruangan, "ruangan wajib");
  assert.ok(result.errors.category_id, "category_id wajib");
  assert.ok(result.errors.deskripsi, "deskripsi terlalu singkat");
  assert.ok(result.errors.foto, "foto wajib");
});

test("validateReportInput menolak ruangan terlalu singkat (< 2 karakter)", () => {
  const result = validateReportInput(
    {
      building_id: "bld-1",
      ruangan: "A", // terlalu singkat
      category_id: "cat-1",
      deskripsi: "Lampu ruang kuliah 204 berkedip-kedip lalu mati total.",
    },
    {
      name: "foto.jpg",
      size: 1024 * 100,
      type: "image/jpeg",
    }
  );

  assert.strictEqual(result.isValid, false);
  assert.ok(result.errors.ruangan, "Ruangan terlalu singkat harus ditolak");
});

test("validateReportInput menolak file foto > 5 MB atau tipe bukan gambar", () => {
  // File lebih dari 5 MB
  const resultSize = validateReportInput(
    {
      building_id: "bld-1",
      ruangan: "Ruang Kuliah 301",
      category_id: "cat-1",
      deskripsi: "Lampu ruang kuliah 204 berkedip-kedip lalu mati total.",
    },
    {
      name: "foto-raksasa.jpg",
      size: MAX_FILE_SIZE_BYTES + 1024,
      type: "image/jpeg",
    }
  );
  assert.strictEqual(resultSize.isValid, false);
  assert.ok(resultSize.errors.foto.includes("terlalu besar"));

  // Tipe file bukan gambar (misal: PDF)
  const resultType = validateReportInput(
    {
      building_id: "bld-1",
      ruangan: "Ruang Kuliah 301",
      category_id: "cat-1",
      deskripsi: "Lampu ruang kuliah 204 berkedip-kedip lalu mati total.",
    },
    {
      name: "laporan.pdf",
      size: 1024 * 100,
      type: "application/pdf",
    }
  );
  assert.strictEqual(resultType.isValid, false);
  assert.ok(resultType.errors.foto.includes("tidak didukung"));
});

test("checkRateLimit membatasi pengiriman beruntun per IP", () => {
  resetRateLimit();
  const testIp = "192.168.1.100";

  // 5 permintaan pertama harus berhasil
  for (let i = 0; i < 5; i++) {
    const res = checkRateLimit(testIp);
    assert.strictEqual(res.success, true);
  }

  // Permintaan ke-6 harus ditolak rate limit
  const resLimit = checkRateLimit(testIp);
  assert.strictEqual(resLimit.success, false);
  assert.ok(resLimit.message?.includes("Terlalu banyak permintaan"));
});
