import { Suspense } from "react";
import type { Metadata } from "next";
import { Barlow_Semi_Condensed, Atkinson_Hyperlegible } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import AppHeader from "@/components/app-header";

const barlowSemiCondensed = Barlow_Semi_Condensed({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-barlow-semi-condensed",
  display: "swap",
});

const atkinsonHyperlegible = Atkinson_Hyperlegible({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-atkinson-hyperlegible",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Lapor fasilitas UNMA",
  description: "Website pelaporan kerusakan fasilitas Universitas Majalengka",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${barlowSemiCondensed.variable} ${atkinsonHyperlegible.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-kertas text-tinta font-sans">
        {/* Header bar terintegrasi (Publik & Admin) */}
        <Suspense
          fallback={
            <header className="bg-unma-biru text-putih shadow-elev-1 sticky top-0 z-50 h-[52px]" />
          }
        >
          <AppHeader />
        </Suspense>

        {/* Konten Halaman */}
        <div className="flex-1 flex flex-col">{children}</div>

        {/* Footer Sederhana */}
        <footer className="bg-putih border-t border-garis py-6 mt-auto">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-tinta-pudar">
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <p>© 2026 Universitas Majalengka</p>
              <span className="hidden sm:inline text-garis">·</span>
              <p>Sistem pelaporan fasilitas kampus</p>
            </div>
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-tinta-pudar border border-garis rounded-tombol px-3 py-1.5 hover:border-unma-biru-tua hover:text-unma-biru-tua transition-colors duration-150"
            >
              <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              Portal admin sarpras
            </Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
