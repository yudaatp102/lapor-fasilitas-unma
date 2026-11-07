"use client";

import { useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import HomeTrackForm from "@/components/home-track-form";

export default function LacakSearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const kode = searchParams.get("kode");

  useEffect(() => {
    if (kode && kode.trim()) {
      router.replace(`/lacak/${encodeURIComponent(kode.trim().toUpperCase())}`);
    }
  }, [kode, router]);

  return (
    <div className="max-w-lg w-full bg-putih border border-garis rounded-panel p-6 sm:p-10 shadow-elev-1">
      <h1 className="font-barlow text-2xl sm:text-3xl font-bold text-tinta text-center leading-tight">
        Lacak status laporan
      </h1>
      <p className="mt-2 text-sm sm:text-base text-tinta-pudar text-center leading-relaxed">
        Masukkan kode lacak yang Anda terima saat mengirim laporan fasilitas untuk memantau progres perbaikan.
      </p>

      <div className="mt-8">
        <HomeTrackForm />
      </div>

      <div className="mt-8 pt-6 border-t border-garis text-center text-sm text-tinta-pudar">
        <p>
          Belum pernah mengirim laporan?{" "}
          <Link
            href="/lapor"
            className="text-unma-biru-tua font-semibold hover:underline"
          >
            Buat laporan sekarang
          </Link>
        </p>
      </div>
    </div>
  );
}

