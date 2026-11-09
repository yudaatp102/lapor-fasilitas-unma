"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import LogoutButton from "@/components/admin/logout-button";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

export default function AppHeader() {
  const pathname = usePathname();
  const isAdminPath = pathname.startsWith("/admin");
  const isLoginPage = pathname === "/admin/login";
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (isAdminPath && !isLoginPage) {
      const supabase = createBrowserSupabaseClient();
      if (supabase) {
        supabase.auth.getUser().then(({ data: { user } }) => {
          if (user) setAdminEmail(user.email || "Admin Sarpras");
        });
      }
    }
  }, [isAdminPath, isLoginPage]);

  // Navigasi publik
  const navLinks = [
    { href: "/lapor",  label: "Buat laporan" },
    { href: "/lacak",  label: "Lacak laporan" },
  ];

  return (
    <header className="bg-unma-biru text-putih shadow-elev-1 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
        {/* Sisi Kiri: Logo & Nama */}
        <Link
          href={isAdminPath && !isLoginPage ? "/admin" : "/"}
          className="flex items-center gap-3 min-h-[44px] focus-visible:rounded-tombol focus-visible:outline-white"
          aria-label="Beranda Lapor fasilitas UNMA"
        >
          <Image
            src="/logo-unma.png"
            alt="Logo Universitas Majalengka"
            width={40}
            height={40}
            priority
            className="h-10 w-10 shrink-0 object-contain mix-blend-multiply"
          />
          <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
            <span className="font-barlow text-xl sm:text-2xl font-bold tracking-tight text-putih leading-tight">
              Lapor fasilitas UNMA
            </span>
            {isAdminPath && !isLoginPage && (
              <span className="text-xs bg-unma-kuning text-tinta font-semibold px-2 py-0.5 rounded-tombol self-start sm:self-auto mt-0.5 sm:mt-0">
                Admin Sarpras
              </span>
            )}
          </div>
        </Link>

        {/* Sisi Kanan */}
        {isAdminPath ? (
          !isLoginPage && (
            <div className="flex items-center gap-3">
              {adminEmail && (
                <span className="text-xs sm:text-sm font-medium text-putih/90 hidden sm:inline truncate max-w-[200px]">
                  {adminEmail}
                </span>
              )}
              <LogoutButton />
            </div>
          )
        ) : (
          <>
            {/* Navigasi desktop */}
            <nav
              className="hidden sm:flex items-center gap-1"
              aria-label="Navigasi utama"
            >
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`min-h-[44px] px-4 py-2 inline-flex items-center text-sm font-medium rounded-tombol transition-colors duration-cepat
                      ${isActive
                        ? "bg-unma-biru-tua text-putih"
                        : "text-putih/90 hover:bg-unma-biru-tua/80 hover:text-putih"
                      }`}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* Tombol hamburger mobile */}
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="sm:hidden min-h-[44px] min-w-[44px] flex items-center justify-center rounded-tombol hover:bg-unma-biru-tua/80 transition-colors duration-cepat focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-unma-kuning"
              aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </>
        )}
      </div>

      {/* Dropdown menu mobile */}
      {menuOpen && !isAdminPath && (
        <nav
          className="sm:hidden border-t border-unma-biru-tua/40 bg-unma-biru animate-fade-in"
          aria-label="Navigasi mobile"
        >
          <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col gap-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className={`min-h-[48px] px-4 py-3 flex items-center text-base font-medium rounded-tombol transition-colors duration-cepat
                    ${isActive
                      ? "bg-unma-biru-tua text-putih"
                      : "text-putih/90 hover:bg-unma-biru-tua/80 hover:text-putih"
                    }`}
                  aria-current={isActive ? "page" : undefined}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
