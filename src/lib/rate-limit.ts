/**
 * Proteksi rate limit pelaporan berbasis IP.
 * Membatasi jumlah pengiriman laporan per IP dalam rentang waktu tertentu
 * untuk mencegah spam atau serangan flooding.
 */

interface RateLimitRecord {
  timestamps: number[];
}

const ipHistory = new Map<string, RateLimitRecord>();

// Konfigurasi default: maks 5 laporan per 10 menit per IP
const MAX_REQUESTS = 5;
const WINDOW_MS = 10 * 60 * 1000; // 10 menit

export interface RateLimitResult {
  success: boolean;
  message?: string;
  retryAfterSeconds?: number;
}

/**
 * Cek apakah IP yang diberikan melebihi batas pengiriman
 */
export function checkRateLimit(ip: string): RateLimitResult {
  const now = Date.now();
  const record = ipHistory.get(ip) || { timestamps: [] };

  // Bersihkan rekaman yang sudah melewati window waktu
  const recentTimestamps = record.timestamps.filter(
    (timestamp) => now - timestamp < WINDOW_MS
  );

  if (recentTimestamps.length >= MAX_REQUESTS) {
    const oldest = recentTimestamps[0];
    const retryAfterSeconds = Math.ceil((oldest + WINDOW_MS - now) / 1000);
    return {
      success: false,
      message: `Terlalu banyak permintaan. Silakan coba kembali dalam ${retryAfterSeconds} detik.`,
      retryAfterSeconds,
    };
  }

  // Tambahkan timestamp saat ini
  recentTimestamps.push(now);
  ipHistory.set(ip, { timestamps: recentTimestamps });

  // Bersihkan data lama di map secara berkala jika ukuran map terlalu besar
  if (ipHistory.size > 10000) {
    for (const [key, value] of ipHistory.entries()) {
      if (value.timestamps.every((t) => now - t >= WINDOW_MS)) {
        ipHistory.delete(key);
      }
    }
  }

  return { success: true };
}

/**
 * Fungsi reset untuk pengujian (unit testing)
 */
export function resetRateLimit(): void {
  ipHistory.clear();
}

