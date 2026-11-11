"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface HomeTrackFormProps {
  variant?: "default" | "hero" | "inline";
  className?: string;
}

export default function HomeTrackForm({
  variant = "default",
  className = "",
}: HomeTrackFormProps) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) {
      setError("Masukkan kode lacak yang Anda miliki.");
      return;
    }
    setError("");
    router.push(`/lacak?kode=${encodeURIComponent(cleanCode)}`);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCode(e.target.value.toUpperCase());
    if (error) setError("");
  };

  if (variant === "inline") {
    return (
      <form onSubmit={handleSubmit} className={`w-full ${className}`} noValidate>
        <div>
          <label htmlFor="inline-kode-lacak" className="sr-only">
            Masukkan kode lacak
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5 w-full">
            <input
              id="inline-kode-lacak"
              type="text"
              value={code}
              onChange={handleChange}
              placeholder="Contoh: UNMA-7K4Q2"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              aria-describedby={error ? "inline-kode-error" : undefined}
              aria-invalid={error ? "true" : "false"}
              className={`w-full flex-1 min-h-[48px] h-12 px-4 rounded-panel border bg-putih text-tinta font-semibold uppercase tracking-widest placeholder:normal-case placeholder:font-normal placeholder:tracking-normal placeholder:text-tinta-pudar/60 transition-colors duration-cepat focus:outline-none focus:ring-2 focus:ring-unma-kuning focus:border-unma-biru-tua
                ${error ? "border-status-ditolak ring-2 ring-status-ditolak" : "border-garis"}`}
            />
            <button
              type="submit"
              className="min-h-[48px] h-12 px-6 rounded-tombol bg-unma-biru-tua text-putih font-medium text-base inline-flex items-center justify-center gap-2 transition-all duration-cepat ease-unma hover:-translate-y-px hover:shadow-elev-1 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-unma-kuning shrink-0"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              Lacak laporan
            </button>
          </div>
          {error && (
            <p
              id="inline-kode-error"
              role="alert"
              className="text-sm text-status-ditolak mt-1.5 flex items-center gap-1"
            >
              <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01" />
              </svg>
              {error}
            </p>
          )}
        </div>
      </form>
    );
  }

  if (variant === "hero") {
    return (
      <form onSubmit={handleSubmit} className={`w-full max-w-xl ${className}`} noValidate>
        <div>
          <label htmlFor="hero-kode-lacak" className="block text-xs sm:text-sm font-medium text-putih/90 mb-1.5">
            Masukkan kode lacak
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5 w-full">
            <input
              id="hero-kode-lacak"
              type="text"
              value={code}
              onChange={handleChange}
              placeholder="Contoh: UNMA-7K4Q2"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              aria-describedby={error ? "hero-kode-error" : undefined}
              aria-invalid={error ? "true" : "false"}
              className={`w-full flex-1 min-h-[48px] h-12 px-4 rounded-panel border bg-putih text-tinta font-semibold uppercase tracking-widest placeholder:normal-case placeholder:font-normal placeholder:tracking-normal placeholder:text-tinta-pudar/60 transition-colors duration-cepat focus:outline-none focus:ring-2 focus:ring-unma-kuning focus:border-unma-biru-tua
                ${error ? "border-status-ditolak ring-2 ring-status-ditolak" : "border-putih/30"}`}
            />
            <button
              type="submit"
              className="min-h-[48px] h-12 px-6 rounded-tombol bg-unma-biru-tua text-putih font-medium text-base inline-flex items-center justify-center gap-2 transition-all duration-cepat ease-unma hover:bg-unma-biru-tua/90 hover:shadow-elev-1 active:scale-[0.98] border border-putih/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-unma-kuning shrink-0"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              Lacak laporan
            </button>
          </div>
          {error && (
            <p
              id="hero-kode-error"
              role="alert"
              className="text-sm text-unma-kuning font-medium mt-1.5 flex items-center gap-1"
            >
              <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01" />
              </svg>
              {error}
            </p>
          )}
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={`w-full flex flex-col gap-3 ${className}`} noValidate>
      <div>
        <label htmlFor="home-kode-lacak" className="block text-sm font-medium text-tinta mb-1.5">
          Masukkan kode lacak
        </label>
        <input
          id="home-kode-lacak"
          type="text"
          value={code}
          onChange={handleChange}
          placeholder="Contoh: UNMA-7K4Q2"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          aria-describedby={error ? "home-kode-error" : undefined}
          aria-invalid={error ? "true" : "false"}
          className={`w-full min-h-[48px] h-12 px-4 rounded-panel border bg-putih text-tinta font-semibold uppercase tracking-widest placeholder:normal-case placeholder:font-normal placeholder:tracking-normal placeholder:text-tinta-pudar/60 transition-colors duration-cepat focus:outline-none focus:ring-2 focus:ring-unma-kuning focus:border-unma-biru-tua
            ${error ? "border-status-ditolak ring-1 ring-status-ditolak" : "border-garis"}`}
        />
        {error && (
          <p
            id="home-kode-error"
            role="alert"
            className="text-sm text-status-ditolak mt-1.5 flex items-center gap-1"
          >
            <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01" />
            </svg>
            {error}
          </p>
        )}
      </div>
      <button
        type="submit"
        className="w-full min-h-[48px] h-12 rounded-tombol bg-unma-biru-tua text-putih font-medium text-base inline-flex items-center justify-center gap-2 transition-all duration-cepat ease-unma hover:-translate-y-px hover:shadow-elev-1 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-unma-kuning"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        Lacak laporan
      </button>
    </form>
  );
}
