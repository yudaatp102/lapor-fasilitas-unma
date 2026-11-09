import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import RoomBadge from "@/components/room-badge";
import JalurStatus from "@/components/jalur-status";
import { getReportByTrackingCode } from "@/lib/data/reports";
import HomeTrackForm from "@/components/home-track-form";

interface LacakDetailPageProps {
  params: Promise<{ kode: string }>;
}

export async function generateMetadata({
  params,
}: LacakDetailPageProps): Promise<Metadata> {
  const { kode } = await params;
  return {
    title: `Lacak Laporan ${kode} - Lapor Fasilitas UNMA`,
    description: `Pantau progres perbaikan fasilitas kampus untuk laporan ${kode}`,
  };
}

export default async function LacakDetailPage({ params }: LacakDetailPageProps) {
  const { kode } = await params;
  const report = await getReportByTrackingCode(kode);

  // Jika laporan tidak ditemukan untuk kode tersebut
  if (!report) {
    return (
      <main className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-16 flex-1 flex flex-col items-center justify-center">
        <div className="max-w-md w-full bg-putih border border-garis rounded-panel p-6 sm:p-8 shadow-elev-1 text-center">
          {/* Ikon Pencarian Kosong */}
          <div
            className="w-14 h-14 rounded-full bg-status-ditolak/10 text-status-ditolak mx-auto flex items-center justify-center mb-4"
            aria-hidden="true"
          >
            <svg
              className="w-7 h-7"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>

          <h1 className="font-barlow text-2xl font-bold text-tinta">
            Kode tidak ditemukan
          </h1>
          <p className="mt-2 text-sm sm:text-base text-tinta-pudar leading-relaxed">
            Periksa kembali kode yang Anda simpan. Pastikan format penulisan sudah benar (contoh: <span className="font-semibold text-tinta">UNMA-7K4Q2</span>).
          </p>

          {/* Form Cari Ulang */}
          <div className="mt-6 text-left">
            <HomeTrackForm />
          </div>

          <div className="mt-6 pt-5 border-t border-garis flex flex-col sm:flex-row items-center justify-center gap-3 text-sm">
            <Link
              href="/"
              className="text-unma-biru-tua hover:underline font-medium"
            >
              Kembali ke beranda
            </Link>
            <span className="hidden sm:inline text-garis">•</span>
            <Link
              href="/lapor"
              className="text-unma-biru-tua hover:underline font-medium"
            >
              Buat laporan baru
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // Pisahkan foto laporan awal dan foto bukti perbaikan
  const initialPhotos = report.photos.filter((p) => p.tipe === "laporan");
  const repairPhotos = report.photos.filter((p) => p.tipe === "bukti_perbaikan");

  const formattedDate = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(new Date(report.created_at)) + " WIB";

  return (
    <main className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 flex-1 flex flex-col gap-8">
      {/* Header Navigasi / Breadcrumb Ringkas */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs sm:text-sm text-tinta-pudar mb-1">
            <Link href="/" className="hover:text-unma-biru-tua transition-colors">
              Beranda
            </Link>
            <span>/</span>
            <Link href="/lacak" className="hover:text-unma-biru-tua transition-colors">
              Lacak laporan
            </Link>
            <span>/</span>
            <span className="text-tinta font-medium">{report.kode_lacak}</span>
          </div>
          <h1 className="font-barlow text-2xl sm:text-3xl font-bold text-tinta">
            Progres Laporan {report.kode_lacak}
          </h1>
        </div>

        <Link
          href="/lacak"
          className="self-start sm:self-auto text-sm font-medium text-unma-biru-tua hover:underline inline-flex items-center gap-1.5"
        >
          Cari kode lain
        </Link>
      </div>

      {/* ==================================================================== */}
      {/* 1. RINGKASAN LAPORAN                                                 */}
      {/* ==================================================================== */}
      <section
        aria-label="Ringkasan Laporan"
        className="bg-putih border border-garis rounded-panel p-6 sm:p-8 shadow-elev-1 flex flex-col md:flex-row gap-6 lg:gap-8 items-start justify-between"
      >
        <div className="flex-1 flex flex-col gap-4">
          <div className="flex items-start gap-4">
            {/* Lencana Kode Ruangan Berbentuk Perisai */}
            <RoomBadge code={report.room.kode} className="w-16 h-20 text-base" />

            <div className="flex-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-tinta-pudar block">
                {report.room.gedung_nama}{report.room.lantai != null ? ` • Lantai ${report.room.lantai}` : ""}
              </span>
              <h2 className="font-barlow text-xl sm:text-2xl font-bold text-tinta leading-snug mt-0.5">
                {report.judul}
              </h2>
              <p className="text-xs text-tinta-pudar mt-1">
                Dilaporkan pada {formattedDate}
              </p>
            </div>
          </div>

          {/* Deskripsi Laporan */}
          <div className="pt-2 border-t border-garis">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-tinta-pudar mb-1">
              Deskripsi Masalah
            </h3>
            <p className="text-sm sm:text-base text-tinta leading-relaxed whitespace-pre-line">
              {report.deskripsi}
            </p>
          </div>

          {/* Metadata Tambahan: Kategori & Prioritas */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="px-3 py-1 rounded-tombol bg-kertas border border-garis text-xs font-medium text-tinta">
              Kategori: {report.category.nama}
            </span>
            <span
              className={`px-3 py-1 rounded-tombol text-xs font-medium ${
                report.prioritas === "Darurat"
                  ? "bg-status-ditolak/10 text-status-ditolak border border-status-ditolak/30 font-semibold"
                  : report.prioritas === "Tinggi"
                  ? "bg-unma-kuning/20 text-tinta border border-unma-kuning/40 font-semibold"
                  : "bg-kertas border border-garis text-tinta-pudar"
              }`}
            >
              Prioritas: {report.prioritas}
            </span>
            {report.petugas && (
              <span className="px-3 py-1 rounded-tombol bg-unma-biru/10 border border-unma-biru/20 text-xs font-medium text-unma-biru-tua">
                Petugas: {report.petugas}
              </span>
            )}
          </div>
        </div>

        {/* Foto Bukti Laporan Awal */}
        {initialPhotos.length > 0 && (
          <div className="w-full md:w-64 shrink-0 flex flex-col gap-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-tinta-pudar">
              Foto Laporan Awal
            </span>
            <div className="relative aspect-video sm:aspect-square w-full rounded-panel overflow-hidden border border-garis bg-kertas">
              <Image
                src={initialPhotos[0].url}
                alt={report.judul}
                fill
                className="object-cover"
                unoptimized
              />
            </div>
          </div>
        )}
      </section>

      {/* ==================================================================== */}
      {/* 2. JALUR STATUS BESAR (EMPAT TAHAP / KASUS DITOLAK)                   */}
      {/* ==================================================================== */}
      <section aria-label="Jalur Status Pelaporan">
        <JalurStatus
          currentStatus={report.status}
          updates={report.updates}
          rejectionReason={report.alasan_penolakan}
          repairPhotos={repairPhotos}
        />
      </section>
    </main>
  );
}

