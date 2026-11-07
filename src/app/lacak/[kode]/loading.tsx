import LacakSkeleton from "@/components/lacak-skeleton";

export default function LacakLoading() {
  return (
    <main className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-8 sm:py-12 flex-1 flex flex-col gap-8">
      <div>
        <div className="h-4 bg-garis/80 rounded w-48 mb-2 animate-pulse" />
        <div className="h-8 bg-garis rounded w-72 animate-pulse" />
      </div>

      <LacakSkeleton />
    </main>
  );
}

