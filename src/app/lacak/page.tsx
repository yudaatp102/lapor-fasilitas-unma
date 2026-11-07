import { Suspense } from "react";
import type { Metadata } from "next";
import LacakSearchContent from "@/components/lacak-search-content";

export const metadata: Metadata = {
  title: "Lacak Laporan - Lapor Fasilitas UNMA",
  description: "Pantau status dan riwayat tindak lanjut perbaikan fasilitas kampus Universitas Majalengka.",
};

export default function LacakPage() {
  return (
    <main className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-10 sm:py-16 flex-1 flex flex-col items-center justify-center">
      <Suspense
        fallback={
          <div className="max-w-lg w-full bg-putih border border-garis rounded-panel p-6 sm:p-10 shadow-elev-1 text-center text-tinta-pudar text-sm">
            Memuat pencarian laporan...
          </div>
        }
      >
        <LacakSearchContent />
      </Suspense>
    </main>
  );
}
