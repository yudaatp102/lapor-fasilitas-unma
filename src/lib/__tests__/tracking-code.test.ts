import test from "node:test";
import assert from "node:assert/strict";
import {
  generateTrackingCode,
  isValidTrackingCode,
  sanitizeTrackingCode,
  SAFE_TRACKING_CHARS,
  TRACKING_CODE_PREFIX,
} from "../tracking-code";

test("generateTrackingCode menghasilkan format UNMA-XXXXX yang valid", () => {
  const code = generateTrackingCode();

  assert.ok(code.startsWith(TRACKING_CODE_PREFIX), "Harus diawali UNMA-");
  assert.strictEqual(code.length, 10, "Panjang kode harus tepat 10 karakter (UNMA- + 5 char)");
  assert.ok(isValidTrackingCode(code), `Kode ${code} harus valid`);
});

test("generateTrackingCode tidak mengandung karakter mirip: 0, O, 1, I", () => {
  const forbiddenChars = ["0", "O", "1", "I"];

  // Uji beberapa kali secara probabilistik
  for (let i = 0; i < 200; i++) {
    const code = generateTrackingCode();
    const suffix = code.replace(TRACKING_CODE_PREFIX, "");

    for (const char of forbiddenChars) {
      assert.strictEqual(
        suffix.includes(char),
        false,
        `Kode ${code} tidak boleh mengandung karakter terlarang: ${char}`
      );
    }

    // Pastikan semua karakter dalam suffix ada di SAFE_TRACKING_CHARS
    for (const char of suffix) {
      assert.ok(
        SAFE_TRACKING_CHARS.includes(char),
        `Karakter ${char} harus berada dalam daftar safe characters`
      );
    }
  }
});

test("isValidTrackingCode memvalidasi kode yang benar dan menolak kode yang salah", () => {
  // Kode valid
  assert.strictEqual(isValidTrackingCode("UNMA-7K4Q2"), true);
  assert.strictEqual(isValidTrackingCode("unma-7k4q2"), true, "Harus case-insensitive");
  assert.strictEqual(isValidTrackingCode("  UNMA-9X8Z3  "), true, "Harus mengabaikan spasi luar");

  // Kode tidak valid karena karakter 0, O, 1, I
  assert.strictEqual(isValidTrackingCode("UNMA-0ABCD"), false, "Mengandung '0'");
  assert.strictEqual(isValidTrackingCode("UNMA-OABCD"), false, "Mengandung 'O'");
  assert.strictEqual(isValidTrackingCode("UNMA-1ABCD"), false, "Mengandung '1'");
  assert.strictEqual(isValidTrackingCode("UNMA-IABCD"), false, "Mengandung 'I'");

  // Format tidak sesuai
  assert.strictEqual(isValidTrackingCode("UNMA-7K4"), false, "Terlalu pendek");
  assert.strictEqual(isValidTrackingCode("UNMA-7K4Q29"), false, "Terlalu panjang");
  assert.strictEqual(isValidTrackingCode("POLTEK-7K4Q2"), false, "Prefix salah");
  assert.strictEqual(isValidTrackingCode(""), false, "String kosong");
  assert.strictEqual(isValidTrackingCode("   "), false, "Hanya spasi");
});

test("sanitizeTrackingCode membersihkan dan mengkapitalkan kode", () => {
  assert.strictEqual(sanitizeTrackingCode("  unma-7k4q2  "), "UNMA-7K4Q2");
  assert.strictEqual(sanitizeTrackingCode(""), "");
});

