export default function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-6 sm:gap-8 animate-pulse">
      {/* Skeleton Kartu Ringkasan */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="p-4 rounded-panel bg-putih border border-garis space-y-2">
            <div className="h-8 bg-garis/80 rounded w-12" />
            <div className="h-3 bg-garis/60 rounded w-16" />
          </div>
        ))}
      </div>

      {/* Skeleton Dua Kolom */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Kolom Kiri */}
        <div className="lg:col-span-7 bg-putih border border-garis rounded-panel overflow-hidden">
          <div className="p-4 border-b border-garis flex gap-3">
            <div className="h-10 bg-garis/70 rounded-panel flex-1" />
            <div className="h-10 bg-garis/70 rounded-panel w-28" />
          </div>
          <div className="p-4 border-b border-garis flex gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-7 w-20 bg-garis/60 rounded-tombol" />
            ))}
          </div>
          <div className="divide-y divide-garis">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-14 bg-garis/80 rounded-panel" />
                  <div className="space-y-2">
                    <div className="h-3 bg-garis/60 rounded w-28" />
                    <div className="h-4 bg-garis rounded w-52" />
                    <div className="h-3 bg-garis/50 rounded w-36" />
                  </div>
                </div>
                <div className="h-6 w-20 bg-garis/70 rounded-tombol" />
              </div>
            ))}
          </div>
        </div>

        {/* Kolom Kanan */}
        <div className="hidden lg:block lg:col-span-5 bg-putih border border-garis rounded-panel p-6 space-y-6">
          <div className="h-6 bg-garis rounded w-48" />
          <div className="h-28 bg-kertas rounded-panel border border-garis" />
          <div className="h-32 bg-kertas rounded-panel border border-garis" />
        </div>
      </div>
    </div>
  );
}

