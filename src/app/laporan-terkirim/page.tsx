"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

function LaporanTerkirimContent() {
  const searchParams = useSearchParams();
  const kode = searchParams.get("kode") || "";
  const kontak = searchParams.get("kontak") || "";

  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!kode) return;

    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(kode);
      } else {
        // Fallback untuk browser lama
        const textarea = document.createElement("textarea");
        textarea.value = kode;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }

      setCopied(true);
      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (err) {
      console.error("Gagal menyalin kode:", err);
    }
  };

  if (!kode) {
    return (
      <div className="max-w-[560px] mx-auto text-center py-12">
        <h1 className="font-barlow text-2xl font-bold text-tinta">
          Kode lacak tidak ditemukan
        </h1>
        <p className="mt-2 text-base text-tinta-pudar">
          Halaman ini memerlukan kode lacak laporan yang valid.
        </p>
        <div className="mt-6">
          <Link
            href="/lapor"
            className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-tombol bg-unma-biru-tua text-putih font-medium text-base hover:-translate-y-px hover:shadow-elev-1 transition-all"
          >
            Buat laporan baru
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[560px] mx-auto flex flex-col gap-8 py-4 sm:py-8">
      {/* Kartu Status Sukses */}
      <div className="bg-putih border border-garis rounded-panel p-6 sm:p-8 shadow-elev-1 flex flex-col items-center text-center">
        {/* Ikon Sukses */}
        <div
          className="w-16 h-16 rounded-full bg-status-selesai/10 text-status-selesai flex items-center justify-center mb-4"
          aria-hidden="true"
        >
          <svg
            className="w-9 h-9"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2.5"
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>

        <h1 className="font-barlow text-[28px] sm:text-[36px] font-bold text-tinta leading-tight">
          Laporan terkirim
        </h1>
        <p className="mt-2 text-base text-tinta-pudar max-w-[45ch]">
          Laporan kerusakan fasilitas Anda telah berhasil kami catat dalam antrean verifikasi admin sarpras.
        </p>

        {/* Box Kode Lacak */}
        <div className="w-full mt-8 p-5 sm:p-6 bg-kertas border border-garis rounded-panel flex flex-col items-center gap-3.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-tinta-pudar">
            Kode lacak laporan Anda
          </span>
          <span className="font-barlow font-bold text-3xl sm:text-4xl tracking-widest text-unma-biru-tua select-all">
            {kode}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className={`min-h-[44px] px-5 py-2 rounded-tombol text-sm font-medium transition-all duration-cepat flex items-center gap-2 ${
              copied
                ? "bg-status-selesai text-putih shadow-elev-1"
                : "border border-unma-biru-tua text-unma-biru-tua hover:bg-unma-biru-tua/5 active:scale-[0.98]"
            }`}
          >
            {copied ? (
              <>
                <svg
                  className="w-4 h-4 text-current"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.5"
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                Tersalin
              </>
            ) : (
              <>
                <svg
                  className="w-4 h-4 text-current"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                  />
                </svg>
                Salin kode
              </>
            )}
          </button>
        </div>

        {/* Informasi Cara Melacak & Notifikasi */}
        <div className="mt-6 text-left w-full text-sm text-tinta-pudar space-y-2.5 bg-kertas/50 p-4 rounded-panel border border-garis/60">
          <p>
            <strong className="text-tinta font-semibold">Penting:</strong> Simpan kode lacak di atas. Anda dapat memasukkannya di menu{" "}
            <Link href="/lacak" className="text-unma-biru-tua font-medium underline">
              Lacak laporan
            </Link>{" "}
            untuk memeriksa status penanganan secara berkala.
          </p>
          {kontak && (
            <p>
              Notifikasi perkembangan tindak lanjut juga akan dikirimkan ke kontak{" "}
              <span className="font-semibold text-tinta">{kontak}</span>.
            </p>
          )}
        </div>

        {/* Tombol Aksi */}
        <div className="w-full flex flex-col sm:flex-row gap-3 mt-8">
          <Link
            href={`/lacak?kode=${encodeURIComponent(kode)}`}
            className="flex-1 min-h-[48px] h-12 inline-flex items-center justify-center rounded-tombol bg-unma-biru-tua text-putih font-medium text-base hover:-translate-y-px hover:shadow-elev-1 active:scale-[0.98] transition-all"
          >
            Lacak status sekarang
          </Link>
          <Link
            href="/"
            className="flex-1 min-h-[48px] h-12 inline-flex items-center justify-center rounded-tombol border border-garis text-tinta font-medium text-base bg-putih hover:bg-kertas active:scale-[0.98] transition-all"
          >
            Kembali ke beranda
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function LaporanTerkirimPage() {
  return (
    <main className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 flex-1">
      <Suspense
        fallback={
          <div className="max-w-[560px] mx-auto text-center py-12 text-tinta-pudar">
            Memuat konfirmasi laporan...
          </div>
        }
      >
        <LaporanTerkirimContent />
      </Suspense>
    </main>
  );
}

