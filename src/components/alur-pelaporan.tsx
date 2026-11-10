"use client";

import { useEffect, useRef, useState, useCallback } from "react";

interface StepItem {
  number: number;
  title: string;
  desc: string;
  status: "Dikirim" | "Diverifikasi" | "Dikerjakan" | "Selesai";
  statusColor: string;
  iconBg: string;
  icon: React.ReactNode;
}

const STEPS: StepItem[] = [
  {
    number: 1,
    title: "Kirim laporan",
    desc: "Isi form dan foto kerusakan tanpa akun, lalu dapatkan kode lacak.",
    status: "Dikirim",
    statusColor: "text-status-dikirim",
    iconBg: "bg-status-dikirim/10",
    icon: (
      // Lucide: send
      <svg
        className="w-5 h-5 text-status-dikirim"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="m22 2-7 20-4-9-9-4Z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M22 2 11 13"
        />
      </svg>
    ),
  },
  {
    number: 2,
    title: "Dicek admin",
    desc: "Admin sarpras memverifikasi dan menentukan prioritas.",
    status: "Diverifikasi",
    statusColor: "text-status-diverifikasi",
    iconBg: "bg-status-diverifikasi/10",
    icon: (
      // Lucide: clipboard-check
      <svg
        className="w-5 h-5 text-status-diverifikasi"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <rect
          width="8"
          height="4"
          x="8"
          y="2"
          rx="1"
          ry="1"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="m9 14 2 2 4-4"
        />
      </svg>
    ),
  },
  {
    number: 3,
    title: "Dikerjakan",
    desc: "Petugas memperbaiki, progresnya terlihat di halaman lacak.",
    status: "Dikerjakan",
    statusColor: "text-status-dikerjakan",
    iconBg: "bg-unma-kuning/25",
    icon: (
      // Lucide: wrench
      <svg
        className="w-5 h-5 text-status-dikerjakan"
        style={{ color: "var(--status-dikerjakan)" }}
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"
        />
      </svg>
    ),
  },
  {
    number: 4,
    title: "Selesai",
    desc: "Foto bukti perbaikan diunggah dan laporan ditutup.",
    status: "Selesai",
    statusColor: "text-status-selesai",
    iconBg: "bg-status-selesai/10",
    icon: (
      // Lucide: badge-check
      <svg
        className="w-5 h-5 text-status-selesai"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"
        />
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="m9 12 2 2 4-4"
        />
      </svg>
    ),
  },
];

export default function AlurPelaporan() {
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [isInView, setIsInView] = useState(false);
  const [fillProgress, setFillProgress] = useState(0);
  const [tappedIndex, setTappedIndex] = useState<number | null>(null);
  const tapTimerRef = useRef<NodeJS.Timeout | null>(null);
  const rafRef = useRef<number | null>(null);

  // 1. IntersectionObserver: kartu muncul bergantian (selisih 80ms)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
          }
        });
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // 2. Scroll listener di HP: garis penghubung terisi mengikuti scroll
  useEffect(() => {
    const handleScroll = () => {
      const el = containerRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.8;
      const end = vh * 0.2;
      const totalDistance = rect.height + (start - end);
      const scrolled = start - rect.top;
      const progress = Math.max(0, Math.min(1, scrolled / totalDistance));
      setFillProgress(progress);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // 3. Desktop pointermove: hitung jarak kursor ke tiap kartu (radius 200px) & set CSS var --near
  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return; // Khusus pointer: fine (desktop)

    if (typeof window !== "undefined") {
      const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (isReduced) return;
    }

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const { clientX, clientY } = e;

    rafRef.current = requestAnimationFrame(() => {
      const radius = 200;
      cardRefs.current.forEach((cardEl) => {
        if (!cardEl) return;
        const rect = cardEl.getBoundingClientRect();
        const dx = Math.max(rect.left - clientX, 0, clientX - rect.right);
        const dy = Math.max(rect.top - clientY, 0, clientY - rect.bottom);
        const dist = Math.hypot(dx, dy);
        const near = dist < radius ? Math.max(0, 1 - dist / radius) : 0;
        cardEl.style.setProperty("--near", near.toFixed(3));
      });
    });
  }, []);

  const handlePointerLeave = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    cardRefs.current.forEach((cardEl) => {
      if (cardEl) {
        cardEl.style.setProperty("--near", "0");
      }
    });
  }, []);

  // 4. Sentuhan HP: kartu yang diketuk menyala sebentar (300ms)
  const handleCardTap = (idx: number) => {
    setTappedIndex(idx);
    if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
    tapTimerRef.current = setTimeout(() => {
      setTappedIndex(null);
    }, 300);
  };

  return (
    <section
      aria-labelledby="heading-alur"
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative"
    >
      {/* Judul Bagian */}
      <div className="mb-8 sm:mb-10">
        <h2
          id="heading-alur"
          className="font-barlow text-2xl sm:text-3xl font-bold text-tinta"
        >
          Alur pelaporan
        </h2>
        <p className="mt-2 text-sm sm:text-base text-tinta-pudar leading-relaxed max-w-lg">
          Empat tahap penanganan fasilitas kampus dari awal lapor hingga selesai diperbaiki.
        </p>
      </div>

      <div className="relative pl-7 sm:pl-0">
        {/* Garis penghubung vertikal di HP (terisi mengikuti scroll) */}
        <div
          className="sm:hidden absolute left-2.5 top-5 bottom-6 w-1 rounded-full bg-garis overflow-hidden -z-0"
          aria-hidden="true"
        >
          <div
            className="w-full h-full bg-unma-biru rounded-full origin-top transition-transform duration-cepat ease-unma"
            style={{ transform: `scaleY(${fillProgress})` }}
          />
        </div>

        {/* Daftar 4 kartu alur (4 kolom desktop, 2x2 tablet, 1 kolom vertikal di HP) */}
        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 relative z-10">
          {STEPS.map((step, idx) => {
            const isTapped = tappedIndex === idx;
            const hasNextDesktop = idx < STEPS.length - 1;
            const hasNextTablet = idx === 0 || idx === 2;

            return (
              <li
                key={step.number}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                onClick={() => handleCardTap(idx)}
                style={{
                  transitionDelay: `${idx * 80}ms`,
                  transform: isInView
                    ? "translateY(calc(var(--near, 0) * -6px)) scale(calc(1 + var(--near, 0) * 0.02))"
                    : "translateY(16px) scale(0.98)",
                  boxShadow:
                    "0 calc(1px + var(--near, 0) * 11px) calc(2px + var(--near, 0) * 22px) rgba(32, 24, 16, calc(0.08 + var(--near, 0) * 0.08))",
                }}
                className={`relative bg-putih border rounded-panel p-5 sm:p-6 flex flex-col justify-between cursor-pointer select-none
                  transition-all duration-sedang ease-unma
                  ${isTapped ? "ring-2 ring-unma-kuning border-unma-biru -translate-y-1" : "border-garis"}
                  ${isInView ? "opacity-100" : "opacity-0"}
                `}
              >
                {/* Node titik vertikal di HP pada garis penghubung */}
                <div
                  className="sm:hidden absolute -left-6 top-6 w-3 h-3 rounded-full border-2 border-putih shadow-elev-1 transition-colors duration-cepat"
                  style={{
                    backgroundColor:
                      fillProgress >= idx / (STEPS.length - 1)
                        ? "var(--unma-biru)"
                        : "var(--garis)",
                  }}
                  aria-hidden="true"
                />

                <div>
                  {/* Baris Atas: Lencana Nomor Berbentuk Perisai & Ikon Garis Status */}
                  <div className="flex items-center justify-between gap-3 mb-4">
                    {/* Lencana nomor berbentuk perisai */}
                    <div
                      className={`perisai flex items-center justify-center font-barlow font-bold text-base select-none shrink-0 transition-colors duration-cepat ${
                        isTapped ? "bg-unma-kuning text-tinta" : ""
                      }`}
                      style={{
                        width: "36px",
                        height: "44px",
                        backgroundColor: isTapped
                          ? "var(--unma-kuning)"
                          : "color-mix(in srgb, var(--unma-kuning) calc(var(--near, 0) * 100%), var(--unma-biru-tua))",
                        color: isTapped
                          ? "var(--tinta)"
                          : "color-mix(in srgb, var(--tinta) calc(var(--near, 0) * 100%), var(--putih))",
                      }}
                      aria-label={`Langkah ke-${step.number}`}
                    >
                      <span className="pb-1">{step.number}</span>
                    </div>

                    {/* Ikon Lucide garis dengan latar aksen */}
                    <div
                      className={`w-10 h-10 rounded-panel flex items-center justify-center shrink-0 ${step.iconBg}`}
                      aria-hidden="true"
                    >
                      {step.icon}
                    </div>
                  </div>

                  {/* Judul Langkah */}
                  <h3 className="font-barlow text-lg sm:text-xl font-bold text-tinta leading-tight">
                    {step.title}
                  </h3>

                  {/* Deskripsi */}
                  <p className="mt-2 text-sm text-tinta-pudar leading-relaxed">
                    {step.desc}
                  </p>
                </div>

                {/* Footer Kartu: Lencana Status */}
                <div className="mt-5 pt-3.5 border-t border-garis/70 flex items-center justify-between">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-tombol bg-kertas border border-garis text-tinta-pudar">
                    Status: <strong className="text-tinta">{step.status}</strong>
                  </span>
                </div>

                {/* Panah Penghubung Antar-Kartu di Layar Lebar (Desktop & Tablet) */}
                {hasNextDesktop && (
                  <div
                    className={`items-center justify-center absolute -right-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-putih border border-garis shadow-elev-1 text-unma-biru-tua pointer-events-none transition-transform duration-sedang ease-unma
                      ${hasNextTablet ? "hidden sm:flex" : "hidden lg:flex"}
                    `}
                    style={{
                      transform:
                        "translateY(-50%) translateX(calc(var(--near, 0) * 4px))",
                    }}
                    aria-hidden="true"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2.5"
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
