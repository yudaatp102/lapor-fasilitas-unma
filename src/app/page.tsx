import Link from "next/link";
import HomeTrackForm from "@/components/home-track-form";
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
          HERO — Pengenalan sistem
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

          {/* CTA utama */}
          <div className="animate-fade-up delay-3 mt-8 flex flex-col sm:flex-row gap-3">
            <Link
              href="/lapor"
              className="min-h-[52px] px-7 inline-flex items-center justify-center rounded-tombol bg-unma-kuning text-tinta font-semibold text-base transition-all duration-cepat ease-unma hover:-translate-y-0.5 hover:shadow-elev-2 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-putih"
            >
              Buat laporan sekarang
            </Link>
            <Link
              href="/lacak"
              className="min-h-[52px] px-7 inline-flex items-center justify-center rounded-tombol border-2 border-putih/40 text-putih font-medium text-base transition-all duration-cepat ease-unma hover:bg-putih/10 hover:border-putih/60 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-unma-kuning"
            >
              Lacak laporan lama
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          KONTEN UTAMA
      ══════════════════════════════════════════ */}
      <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-14 flex-1 flex flex-col gap-12 sm:gap-16">

        {/* ——— Aksi Cepat: Buat + Lacak ——— */}
        <section aria-label="Aksi cepat pelaporan dan pemantauan">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">

            {/* Kartu: Buat Laporan */}
            <div className="animate-fade-up bg-putih border border-garis rounded-panel p-6 sm:p-8 flex flex-col gap-5 shadow-elev-1 hover:border-unma-biru/50 hover:shadow-elev-2 transition-all duration-sedang group">
              <div className="flex items-center gap-3">
                <span
                  className="w-11 h-11 rounded-panel bg-unma-biru/10 flex items-center justify-center shrink-0 group-hover:bg-unma-biru/15 transition-colors duration-cepat"
                  aria-hidden="true"
                >
                  <svg className="w-5 h-5 text-unma-biru-tua" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                </span>
                <h2 className="font-barlow text-xl sm:text-2xl font-bold text-tinta">
                  Buat laporan
                </h2>
              </div>
              <p className="text-sm sm:text-base text-tinta-pudar leading-relaxed flex-1">
                Isi formulir singkat — gedung, ruangan, kategori kerusakan,
                foto, dan deskripsi. Laporan Anda akan langsung ditinjau
                oleh petugas sarpras.
              </p>
              <Link
                href="/lapor"
                className="w-full min-h-[48px] inline-flex items-center justify-center rounded-tombol bg-unma-biru-tua text-putih font-medium text-base transition-all duration-cepat ease-unma hover:-translate-y-px hover:shadow-elev-1 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-unma-kuning"
              >
                Buat laporan
              </Link>
            </div>

            {/* Kartu: Lacak Laporan */}
            <div className="animate-fade-up delay-1 bg-putih border border-garis rounded-panel p-6 sm:p-8 flex flex-col gap-5 shadow-elev-1 hover:border-unma-biru/50 hover:shadow-elev-2 transition-all duration-sedang group">
              <div className="flex items-center gap-3">
                <span
                  className="w-11 h-11 rounded-panel bg-unma-biru/10 flex items-center justify-center shrink-0 group-hover:bg-unma-biru/15 transition-colors duration-cepat"
                  aria-hidden="true"
                >
                  <svg className="w-5 h-5 text-unma-biru-tua" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                  </svg>
                </span>
                <h2 className="font-barlow text-xl sm:text-2xl font-bold text-tinta">
                  Lacak laporan
                </h2>
              </div>
              <p className="text-sm sm:text-base text-tinta-pudar leading-relaxed">
                Sudah mengirim laporan sebelumnya? Masukkan kode lacak
                unik Anda untuk melihat status terkini dari penanganan
                oleh tim sarpras.
              </p>
              <HomeTrackForm />
            </div>
          </div>
        </section>

        {/* ——— Panduan Penggunaan ——— */}
        <section aria-labelledby="heading-panduan">
          {/* Judul bagian */}
          <div className="mb-8 sm:mb-10">
            <h2
              id="heading-panduan"
              className="font-barlow text-2xl sm:text-3xl font-bold text-tinta"
            >
              Cara menggunakan sistem ini
            </h2>
            <p className="mt-2 text-sm sm:text-base text-tinta-pudar leading-relaxed max-w-lg">
              Empat langkah dari laporan masuk hingga fasilitas kampus
              selesai diperbaiki.
            </p>
          </div>

          {/* Alur status — Desktop: horizontal */}
          <div className="hidden md:block" aria-hidden="false">
            <div className="relative">
              {/* Garis penghubung dasar */}
              <div
                className="absolute top-5 left-[2.75rem] right-[2.75rem] h-0.5 bg-garis"
                aria-hidden="true"
              >
                {/* Garis terisi: tahap 1 sudah selesai (setelah lapor) */}
                <div className="h-full bg-unma-biru w-1/3 transition-all duration-sedang" />
              </div>

              <ol className="relative grid grid-cols-4 gap-6">
                {steps.map((step, i) => (
                  <StepItem key={step.label} step={step} index={i} />
                ))}
              </ol>
            </div>
          </div>

          {/* Mobile: vertikal */}
          <div className="md:hidden">
            <ol className="flex flex-col">
              {steps.map((step, i) => (
                <li key={step.label} className="flex items-start gap-4">
                  <div className="flex flex-col items-center self-stretch">
                    <span
                      className={`w-9 h-9 rounded-full font-barlow font-bold text-base flex items-center justify-center shrink-0 transition-all duration-cepat
                        ${step.state === "done"
                          ? "bg-unma-biru text-putih shadow-elev-1"
                          : step.state === "active"
                          ? "bg-unma-biru text-putih ring-4 ring-unma-kuning shadow-elev-1"
                          : "border-2 border-garis bg-kertas text-tinta-pudar"
                        }`}
                      aria-hidden="true"
                    >
                      {step.state === "done" ? (
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                        </svg>
                      ) : (
                        i + 1
                      )}
                    </span>
                    {i < steps.length - 1 && (
                      <div
                        className={`w-0.5 grow my-1.5 min-h-[44px] ${step.state === "done" ? "bg-unma-biru" : "bg-garis"}`}
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <div className={`pb-7 ${i === steps.length - 1 ? "pb-0" : ""}`}>
                    <h3 className={`font-barlow font-bold text-lg ${step.state === "upcoming" ? "text-tinta-pudar" : "text-tinta"}`}>
                      {step.label}
                    </h3>
                    <p className="mt-1 text-sm text-tinta-pudar leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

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
   Data & sub-komponen statis
══════════════════════════════════ */

type StepState = "done" | "active" | "upcoming";

interface Step {
  label: string;
  desc: string;
  state: StepState;
}

const steps: Step[] = [
  {
    label: "Kirim laporan",
    desc: "Isi formulir, unggah foto kerusakan, dan dapatkan kode lacak unik — tanpa perlu membuat akun.",
    state: "done",
  },
  {
    label: "Verifikasi admin",
    desc: "Admin sarpras memeriksa laporan, menentukan prioritas, dan menugaskan petugas yang bertanggung jawab.",
    state: "active",
  },
  {
    label: "Perbaikan dikerjakan",
    desc: "Petugas melakukan perbaikan di lokasi dan mendokumentasikan hasilnya dengan foto bukti.",
    state: "upcoming",
  },
  {
    label: "Selesai",
    desc: "Fasilitas sudah diperbaiki. Pantau status akhir dan lihat foto hasil perbaikan lewat kode lacak Anda.",
    state: "upcoming",
  },
];

const faqs = [
  {
    q: "Apakah saya perlu membuat akun?",
    a: "Tidak perlu. Siapa pun bisa mengirim laporan langsung melalui formulir tanpa mendaftar atau login.",
  },
  {
    q: "Bagaimana cara melacak laporan saya?",
    a: 'Setelah mengirim laporan, Anda menerima kode lacak unik (contoh: UNMA-7K4Q2). Masukkan kode tersebut di halaman "Lacak laporan".',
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

function StepItem({ step, index }: { step: Step; index: number }) {
  return (
    <li className="flex flex-col items-start">
      <div className="flex items-center gap-3 mb-3.5">
        <span
          className={`w-10 h-10 rounded-full font-barlow font-bold text-lg flex items-center justify-center shrink-0 transition-all duration-cepat
            ${step.state === "done"
              ? "bg-unma-biru text-putih shadow-elev-1"
              : step.state === "active"
              ? "bg-unma-biru text-putih ring-4 ring-unma-kuning shadow-elev-1"
              : "border-2 border-garis bg-kertas text-tinta-pudar"
            }`}
          aria-hidden="true"
        >
          {step.state === "done" ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            index + 1
          )}
        </span>
        <span className={`font-barlow font-bold text-lg ${step.state === "upcoming" ? "text-tinta-pudar" : "text-tinta"}`}>
          {step.label}
        </span>
      </div>
      <p className="text-sm text-tinta-pudar leading-relaxed">
        {step.desc}
      </p>
    </li>
  );
}
