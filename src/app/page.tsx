import Link from "next/link";
import HomeTrackForm from "@/components/home-track-form";
import AlurPelaporan from "@/components/alur-pelaporan";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lapor fasilitas UNMA",
  description:
    "Laporkan kerusakan fasilitas kampus Universitas Majalengka tanpa perlu akun. AC rusak, lampu mati, toilet bermasalah — lapor sekarang dan pantau prosesnya.",
};

export default function HomePage() {
  return (
    <main className="flex-1 flex flex-col">

      {/* ═══════════════════════════════════════════
          HERO — Pengenalan sistem & Akses Cepat
      ══════════════════════════════════════════ */}
      <section
        aria-label="Pengenalan sistem pelaporan"
        className="bg-unma-biru text-putih relative overflow-hidden"
      >
        {/* Dekorasi tipis di pojok kanan atas — hanya opacity, bukan gradasi */}
        <div
          className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-putih/5 pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute top-24 -right-8 w-40 h-40 rounded-full bg-unma-kuning/10 pointer-events-none"
          aria-hidden="true"
        />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 relative">
          {/* Label kecil */}
          <p className="animate-fade-up text-xs sm:text-sm font-semibold uppercase tracking-wider text-unma-kuning mb-4">
            Universitas Majalengka — Sarpras Digital
          </p>

          {/* Judul besar */}
          <h1 className="animate-fade-up delay-1 font-barlow text-[32px] sm:text-5xl lg:text-6xl font-bold leading-tight text-putih max-w-2xl">
            Laporkan kerusakan fasilitas{" "}
            <span className="text-unma-kuning">tanpa akun</span>,
            pantau hasilnya.
          </h1>

          <p className="animate-fade-up delay-2 mt-5 text-base sm:text-lg text-putih/80 leading-relaxed max-w-xl">
            Temukan AC rusak, lampu mati, toilet bermasalah, proyektor
            padam? Kirim laporan langsung dari HP Anda, dapatkan kode
            lacak, dan pantau progresnya hingga selesai.
          </p>

          {/* CTA utama di Hero */}
          <div className="animate-fade-up delay-3 mt-8">
            <Link
              href="/lapor"
              className="min-h-[52px] px-8 inline-flex items-center justify-center rounded-tombol bg-unma-kuning text-tinta font-semibold text-base transition-all duration-cepat ease-unma hover:-translate-y-0.5 hover:shadow-elev-2 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-putih"
            >
              Buat laporan
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          KONTEN UTAMA
      ══════════════════════════════════════════ */}
      <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-14 flex-1 flex flex-col gap-12 sm:gap-16">

        {/* ——— Akses Cepat Lacak Laporan ——— */}
        <section
          aria-labelledby="heading-lacak-cepat"
          className="bg-putih border border-garis rounded-panel p-5 sm:p-7 shadow-elev-1 -mt-4 sm:-mt-8 relative z-20"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="max-w-md">
              <h2
                id="heading-lacak-cepat"
                className="font-barlow text-xl sm:text-2xl font-bold text-tinta leading-tight"
              >
                Sudah punya laporan? Lacak statusnya
              </h2>
              <p className="mt-1 text-sm text-tinta-pudar leading-relaxed">
                Masukkan kode lacak yang Anda terima saat mengirim laporan untuk memantau progres perbaikan oleh tim sarpras.
              </p>
            </div>
            <div className="w-full lg:max-w-md">
              <HomeTrackForm variant="inline" />
            </div>
          </div>
        </section>

        {/* ——— Alur Pelaporan (4 Kartu Interaktif) ——— */}
        <AlurPelaporan />

        {/* ——— FAQ Singkat ——— */}
        <section aria-labelledby="heading-faq" className="pb-4">
          <h2
            id="heading-faq"
            className="font-barlow text-2xl sm:text-3xl font-bold text-tinta mb-6"
          >
            Pertanyaan umum
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {faqs.map((faq, i) => (
              <div
                key={i}
                className="bg-putih border border-garis rounded-panel p-5 sm:p-6 hover:border-unma-biru/40 transition-colors duration-cepat"
              >
                <h3 className="font-barlow font-bold text-base sm:text-lg text-tinta mb-2">
                  {faq.q}
                </h3>
                <p className="text-sm sm:text-base text-tinta-pudar leading-relaxed">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

/* ═══════════════════════════════════
   Data FAQ statis
══════════════════════════════════ */

const faqs = [
  {
    q: "Apakah saya perlu membuat akun?",
    a: "Tidak perlu. Siapa pun bisa mengirim laporan langsung melalui formulir tanpa mendaftar atau login.",
  },
  {
    q: "Bagaimana cara melacak laporan saya?",
    a: 'Setelah mengirim laporan, Anda menerima kode lacak unik (contoh: UNMA-7K4Q2). Masukkan kode tersebut di kolom "Lacak laporan" di atas atau halaman lacak.',
  },
  {
    q: "Berapa lama laporan saya diproses?",
    a: "Laporan ditinjau oleh admin dalam waktu kerja. Waktu perbaikan bergantung pada tingkat prioritas dan ketersediaan petugas.",
  },
  {
    q: "Apakah laporan saya bisa ditolak?",
    a: "Ya, jika laporan tidak sesuai prosedur. Admin akan memberikan alasan penolakan yang dapat Anda baca melalui kode lacak.",
  },
];


