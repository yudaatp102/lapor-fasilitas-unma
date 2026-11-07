interface RoomBadgeProps {
  code: string;
  className?: string;
}

/**
 * Lencana kode ruangan khas UNMA berbentuk potongan perisai (clip-path).
 * Latar: --unma-biru-tua (#00629A), teks putih Barlow Semi Condensed 600.
 */
export default function RoomBadge({ code, className = "" }: RoomBadgeProps) {
  return (
    <div
      className={`perisai bg-unma-biru-tua text-putih font-barlow font-semibold flex items-start justify-center pt-2 select-none shadow-elev-1 shrink-0 ${className || "w-14 h-16 text-sm"}`}
      title={`Kode Ruangan: ${code}`}
      aria-label={`Kode Ruangan: ${code}`}
    >
      <span className="tracking-tight leading-none px-1 text-center font-bold">
        {code}
      </span>
    </div>
  );
}

