import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import ReportForm from "@/components/report-form";
import { getMasterData } from "@/lib/data/master-data";

export const metadata: Metadata = {
  title: "Buat Laporan - Lapor Fasilitas UNMA",
  description:
    "Formulir pelaporan kerusakan fasilitas Universitas Majalengka. Isi formulir singkat, unggah foto, dan dapatkan kode lacak unik.",
};

async function FormContainer() {
  const { buildings, categories } = await getMasterData();
  return <ReportForm buildings={buildings} categories={categories} />;
}

export default function LaporPage() {
  return (
    <main className="flex-1 flex flex-col">
      {/* Header halaman dengan latar biru tipis */}
      <div className="bg-unma-biru/5 border-b border-garis py-6 sm:py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <nav aria-label="Jejak navigasi" className="mb-3">
            <ol className="flex items-center gap-2 text-sm text-tinta-pudar">
              <li>
                <Link href="/" className="hover:text-unma-biru-tua transition-colors duration-cepat">
                  Beranda
                </Link>
              </li>
              <li aria-hidden="true">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                </svg>
              </li>
              <li className="text-tinta font-medium" aria-current="page">
                Buat laporan
              </li>
            </ol>
          </nav>

          <h1 className="font-barlow text-[28px] sm:text-[36px] font-bold text-tinta leading-tight">
            Buat laporan kerusakan
          </h1>
          <p className="mt-2 text-sm sm:text-base text-tinta-pudar leading-relaxed max-w-lg">
            Isi formulir di bawah. Setelah dikirim, Anda mendapat{" "}
            <strong className="text-tinta font-semibold">kode lacak unik</strong>{" "}
            untuk memantau progres perbaikan.
          </p>
        </div>
      </div>

      {/* Konten utama: form + panduan singkat */}
      <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 flex-1">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8 items-start">

          {/* Form Utama */}
          <div className="bg-putih border border-garis rounded-panel shadow-elev-1 overflow-hidden">
            {/* Bar atas form */}
            <div className="border-b border-garis px-6 py-4 flex items-center gap-3 bg-kertas/50">
              <span className="w-8 h-8 rounded-full bg-unma-biru-tua/10 flex items-center justify-center shrink-0">
                <svg className="w-4 h-4 text-unma-biru-tua" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </span>
              <div>
                <p className="text-sm font-semibold text-tinta">Formulir pelaporan</p>
                <p className="text-xs text-tinta-pudar">Kolom bertanda <span className="text-status-ditolak font-semibold">*</span> wajib diisi</p>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <Suspense
                fallback={
                  <div className="py-12 text-center text-sm text-tinta-pudar animate-pulse">
                    Memuat data gedung dan kategori...
                  </div>
                }
              >
                <FormContainer />
              </Suspense>
            </div>
          </div>

          {/* Panel Panduan Singkat (kanan, sticky) */}
          <aside className="hidden lg:flex flex-col gap-4 sticky top-[72px]">
            {/* Tips */}
            <div className="bg-putih border border-garis rounded-panel p-5 shadow-elev-1">
              <h2 className="font-barlow font-bold text-base text-tinta mb-4 flex items-center gap-2">
                <svg className="w-4 h-4 text-unma-biru shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Tips melaporkan dengan baik
              </h2>
              <ul className="flex flex-col gap-3">
                {tips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-tinta-pudar leading-relaxed">
                    <span className="w-5 h-5 rounded-full bg-unma-biru/10 flex items-center justify-center shrink-0 mt-0.5">
                      <svg className="w-3 h-3 text-unma-biru-tua" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>

            {/* Info keamanan */}
            <div className="bg-unma-biru/5 border border-unma-biru/20 rounded-panel p-5">
              <div className="flex items-start gap-2.5">
                <svg className="w-4 h-4 text-unma-biru-tua shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <div>
                  <p className="text-sm font-semibold text-unma-biru-tua mb-1">
                    Data Anda aman
                  </p>
                  <p className="text-xs text-tinta-pudar leading-relaxed">
                    Nama dan kontak bersifat opsional. Informasi pribadi tidak
                    ditampilkan ke publik dan hanya digunakan untuk keperluan tindak lanjut.
                  </p>
                </div>
              </div>
            </div>

            {/* Link lacak */}
            <div className="border border-garis rounded-panel p-4 bg-putih">
              <p className="text-sm text-tinta-pudar mb-3">Sudah mengirim laporan sebelumnya?</p>
              <Link
                href="/lacak"
                className="w-full min-h-[44px] inline-flex items-center justify-center rounded-tombol border border-unma-biru-tua text-unma-biru-tua text-sm font-medium hover:bg-unma-biru-tua/5 transition-colors duration-cepat focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-unma-kuning"
              >
                Lacak laporan lama
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

const tips = [
  "Ambil foto dari jarak yang cukup dekat agar kerusakan terlihat jelas.",
  "Pilih gedung dan ruangan dengan tepat sesuai lokasi fasilitas yang bermasalah.",
  "Deskripsikan gejala secara spesifik, misalnya 'bunyi dengung sejak kemarin pagi'.",
  "Simpan kode lacak yang muncul setelah laporan terkirim untuk memantau progres.",
];
