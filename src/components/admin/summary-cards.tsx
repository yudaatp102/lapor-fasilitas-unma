import { AdminReportItem } from "@/lib/data/admin-reports";

interface SummaryCardsProps {
  reports: AdminReportItem[];
  selectedFilter: string;
  onSelectFilter: (status: string) => void;
}

export default function SummaryCards({
  reports,
  selectedFilter,
  onSelectFilter,
}: SummaryCardsProps) {
  const counts = {
    Semua: reports.length,
    Dikirim: reports.filter((r) => r.status === "Dikirim").length,
    Diverifikasi: reports.filter((r) => r.status === "Diverifikasi").length,
    Dikerjakan: reports.filter((r) => r.status === "Dikerjakan").length,
    Selesai: reports.filter((r) => r.status === "Selesai").length,
    Ditolak: reports.filter((r) => r.status === "Ditolak").length,
  };

  const cards = [
    { label: "Semua", key: "Semua", count: counts.Semua, color: "border-garis hover:border-unma-biru" },
    { label: "Dikirim (Baru)", key: "Dikirim", count: counts.Dikirim, color: "border-status-dikirim/40 hover:border-status-dikirim" },
    { label: "Diverifikasi", key: "Diverifikasi", count: counts.Diverifikasi, color: "border-status-diverifikasi/40 hover:border-status-diverifikasi" },
    { label: "Dikerjakan", key: "Dikerjakan", count: counts.Dikerjakan, color: "border-status-dikerjakan/50 hover:border-status-dikerjakan" },
    { label: "Selesai", key: "Selesai", count: counts.Selesai, color: "border-status-selesai/40 hover:border-status-selesai" },
    { label: "Ditolak", key: "Ditolak", count: counts.Ditolak, color: "border-status-ditolak/40 hover:border-status-ditolak" },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      {cards.map((c) => {
        const isSelected = selectedFilter === c.key;

        return (
          <button
            key={c.key}
            type="button"
            onClick={() => onSelectFilter(c.key)}
            className={`p-3.5 sm:p-4 rounded-panel bg-putih border text-left transition-all duration-cepat ease-unma focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-unma-kuning cursor-pointer ${
              isSelected
                ? "border-unma-biru-tua ring-2 ring-unma-biru-tua/20 shadow-elev-1 bg-unma-biru/5"
                : `${c.color} shadow-elev-1 hover:-translate-y-px`
            }`}
          >
            <span className="block font-barlow text-2xl sm:text-3xl font-bold text-tinta leading-none mb-1">
              {c.count}
            </span>
            <span
              className={`block text-xs font-medium truncate ${
                isSelected ? "text-unma-biru-tua font-semibold" : "text-tinta-pudar"
              }`}
            >
              {c.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

