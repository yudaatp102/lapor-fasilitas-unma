/**
 * Komponen Skeleton untuk transisi memuat data halaman Lacak Laporan
 * Mengikuti prinsip UI DESIGN.md: kerangka halus tanpa spinner layar penuh.
 */
export default function LacakSkeleton() {
  return (
    <div className="w-full flex flex-col gap-6 animate-pulse">
      {/* 1. Skeleton Ringkasan Laporan */}
      <div className="bg-putih border border-garis rounded-panel p-6 sm:p-8 shadow-elev-1 flex flex-col md:flex-row gap-6">
        <div className="flex-1 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            {/* Skeleton Lencana Perisai */}
            <div className="w-14 h-16 bg-garis/80 rounded-panel" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-garis/80 rounded w-1/3" />
              <div className="h-6 bg-garis rounded w-3/4" />
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <div className="h-4 bg-garis/60 rounded w-full" />
            <div className="h-4 bg-garis/60 rounded w-5/6" />
          </div>

          <div className="flex gap-2 pt-2">
            <div className="h-7 w-20 bg-garis/70 rounded-tombol" />
            <div className="h-7 w-28 bg-garis/70 rounded-tombol" />
          </div>
        </div>

        {/* Skeleton Foto Laporan */}
        <div className="w-full md:w-56 h-48 bg-garis/60 rounded-panel shrink-0" />
      </div>

      {/* 2. Skeleton Jalur Status */}
      <div className="bg-putih border border-garis rounded-panel p-6 sm:p-8 shadow-elev-1">
        <div className="flex justify-between items-center pb-6 border-b border-garis">
          <div className="h-6 bg-garis rounded w-48" />
          <div className="h-6 bg-garis/70 rounded w-24" />
        </div>

        <div className="my-10 flex justify-between items-center px-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              <div className="w-12 h-12 rounded-full bg-garis" />
              <div className="h-4 w-16 bg-garis/70 rounded" />
            </div>
          ))}
        </div>

        <div className="h-24 bg-kertas rounded-panel border border-garis" />
      </div>
    </div>
  );
}

