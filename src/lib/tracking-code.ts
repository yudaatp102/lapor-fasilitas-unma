/**
 * Modul pembuat dan pemvalidasi kode lacak laporan UNMA.
 * Format: UNMA-XXXXX
 * Karakter yang diizinkan menghindari karakter yang mudah tertukar: 0, O, 1, I.
 */

// Karakter aman: 32 karakter (angka 2-9 dan huruf A-Z tanpa I, O)
export const SAFE_TRACKING_CHARS = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
export const TRACKING_CODE_PREFIX = "UNMA-";
export const TRACKING_CODE_LENGTH = 5;

/**
 * Menghasilkan kode lacak acak dengan format UNMA-XXXXX
 */
export function generateTrackingCode(): string {
  let result = "";
  const charsLength = SAFE_TRACKING_CHARS.length;

  for (let i = 0; i < TRACKING_CODE_LENGTH; i++) {
    const randomIndex = Math.floor(Math.random() * charsLength);
    result += SAFE_TRACKING_CHARS[randomIndex];
  }

  return `${TRACKING_CODE_PREFIX}${result}`;
}

/**
 * Memvalidasi apakah kode lacak sesuai format UNMA-XXXXX dan tidak mengandung karakter 0, O, 1, I
 */
export function isValidTrackingCode(code: string): boolean {
  if (!code || typeof code !== "string") {
    return false;
  }

  const cleanCode = code.trim().toUpperCase();
  // Regex: Awalan UNMA- diikuti tepat 5 karakter aman (2-9, A-Z tanpa I dan O)
  const regex = /^UNMA-[2-9A-HJ-NP-Z]{5}$/;
  return regex.test(cleanCode);
}

/**
 * Membersihkan input kode lacak pelapor
 */
export function sanitizeTrackingCode(code: string): string {
  if (!code || typeof code !== "string") return "";
  return code.trim().toUpperCase();
}

