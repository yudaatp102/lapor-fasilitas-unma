interface StatusBadgeProps {
  status: "Dikirim" | "Diverifikasi" | "Dikerjakan" | "Selesai" | "Ditolak";
  className?: string;
}

/**
 * Lencana status laporan sesuai aturan DESIGN.md:
 * Selalu menyertakan label teks dan ikon/bentuk pembeda, tidak hanya warna.
 */
export default function StatusBadge({ status, className = "" }: StatusBadgeProps) {
  switch (status) {
    case "Dikirim":
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-tombol text-xs font-semibold bg-status-dikirim/10 text-status-dikirim border border-status-dikirim/30 ${className}`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-status-dikirim" aria-hidden="true" />
          Dikirim
        </span>
      );

    case "Diverifikasi":
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-tombol text-xs font-semibold bg-status-diverifikasi/10 text-unma-biru-tua border border-status-diverifikasi/30 ${className}`}
        >
          <svg className="w-3 h-3 text-status-diverifikasi" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="12" cy="12" r="9" strokeWidth="2.5" />
            <path d="M12 8v4l3 2" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          Diverifikasi
        </span>
      );

    case "Dikerjakan":
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-tombol text-xs font-semibold bg-unma-kuning/25 text-tinta border border-unma-kuning/50 ${className}`}
        >
          <svg className="w-3 h-3 text-tinta" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          Dikerjakan
        </span>
      );

    case "Selesai":
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-tombol text-xs font-semibold bg-status-selesai/15 text-status-selesai border border-status-selesai/30 ${className}`}
        >
          <svg className="w-3 h-3 text-status-selesai" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
          </svg>
          Selesai
        </span>
      );

    case "Ditolak":
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-tombol text-xs font-semibold bg-status-ditolak/10 text-status-ditolak border border-status-ditolak/30 ${className}`}
        >
          <svg className="w-3 h-3 text-status-ditolak" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" />
          </svg>
          Ditolak
        </span>
      );

    default:
      return null;
  }
}

