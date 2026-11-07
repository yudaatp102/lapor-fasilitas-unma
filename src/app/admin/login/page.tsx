import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import AdminLoginForm from "@/components/admin/login-form";

export const metadata: Metadata = {
  title: "Masuk Admin Sarpras - Lapor Fasilitas UNMA",
  description: "Halaman autentikasi khusus admin sarpras Universitas Majalengka.",
};

export default function AdminLoginPage() {
  return (
    <main className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-12 sm:py-20 flex-1 flex flex-col items-center justify-center">
      {/* Satu kolom sederhana tanpa hiasan sesuai DESIGN.md */}
      <div className="max-w-md w-full bg-putih border border-garis rounded-panel p-6 sm:p-8 shadow-elev-1">
        <div className="flex flex-col items-center text-center mb-6">
          <Image
            src="/logo-unma.png"
            alt="Logo Universitas Majalengka"
            width={48}
            height={48}
            priority
            className="h-12 w-12 object-contain mb-3"
          />
          <h1 className="font-barlow text-2xl sm:text-3xl font-bold text-tinta leading-tight">
            Masuk admin sarpras
          </h1>
          <p className="mt-1 text-sm text-tinta-pudar">
            Akses khusus pengelola fasilitas Universitas Majalengka.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="text-center py-8 text-sm text-tinta-pudar">
              Memuat formulir masuk...
            </div>
          }
        >
          <AdminLoginForm />
        </Suspense>

        <div className="mt-6 pt-5 border-t border-garis text-center">
          <Link
            href="/"
            className="text-sm font-medium text-unma-biru-tua hover:underline"
          >
            Kembali ke beranda utama
          </Link>
        </div>
      </div>
    </main>
  );
}

