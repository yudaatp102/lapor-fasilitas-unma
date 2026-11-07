"use client";

import { useState, useTransition, useActionState, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import RoomBadge from "@/components/room-badge";
import JalurStatus from "@/components/jalur-status";
import { AdminReportItem } from "@/lib/data/admin-reports";
import { updateReportStatusAction, ReportStatus, ReportPriority } from "@/actions/update-report";

interface ReportDetailPanelProps {
  report: AdminReportItem;
  onClose?: () => void;
  onUpdateSuccess?: () => void;
}

const STATUS_OPTIONS: { label: string; value: ReportStatus; desc: string }[] = [
  { label: "Dikirim", value: "Dikirim", desc: "Laporan baru menunggu verifikasi" },
  { label: "Diverifikasi", value: "Diverifikasi", desc: "Disetujui dan siap ditugaskan" },
  { label: "Dikerjakan", value: "Dikerjakan", desc: "Petugas sedang melakukan perbaikan" },
  { label: "Selesai", value: "Selesai", desc: "Fasilitas telah selesai diperbaiki" },
  { label: "Ditolak", value: "Ditolak", desc: "Laporan tidak valid atau tidak sesuai ketentuan" },
];

const PRIORITAS_OPTIONS: ReportPriority[] = ["Rendah", "Sedang", "Tinggi", "Darurat"];

export default function ReportDetailPanel({
  report,
  onClose,
  onUpdateSuccess,
}: ReportDetailPanelProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [state, formAction] = useActionState(updateReportStatusAction, { success: false });

  // Form states untuk aksi update admin
  const [selectedStatus, setSelectedStatus] = useState<ReportStatus>(report.status);
  const [petugas, setPetugas] = useState<string>(report.petugas || "");
  const [prioritas, setPrioritas] = useState<ReportPriority>(report.prioritas);
  const [catatan, setCatatan] = useState<string>("");
  const [alasanPenolakan, setAlasanPenolakan] = useState<string>(report.alasan_penolakan || "");
  const [, setFotoBukti] = useState<File | null>(null);
  const [previewBukti, setPreviewBukti] = useState<string | null>(null);
  const [toastVisible, setToastVisible] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const initialPhotos = report.photos.filter((p) => p.tipe === "laporan");
  const repairPhotos = report.photos.filter((p) => p.tipe === "bukti_perbaikan");

  const formattedDate =
    new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(report.created_at)) + " WIB";

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFotoBukti(file);
      setPreviewBukti(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (formData: FormData) => {
    startTransition(async () => {
      formAction(formData);
      setToastVisible(true);
      router.refresh();
      if (onUpdateSuccess) onUpdateSuccess();
      setTimeout(() => setToastVisible(false), 4000);
    });
  };

  return (
    <div className="bg-putih border border-garis rounded-panel shadow-elev-2 flex flex-col overflow-hidden max-h-[calc(100vh-140px)] sticky top-20">
      {/* Toast Notifikasi Feedback */}
      {toastVisible && state.success && (
        <div
          role="status"
          aria-live="polite"
          className="bg-status-selesai text-putih px-4 py-2.5 text-xs sm:text-sm font-semibold flex items-center justify-between gap-2 shadow-elev-1 transition-all"
        >
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
            </svg>
            <span>Status laporan & progres berhasil diperbarui!</span>
          </div>
          <button
            type="button"
            onClick={() => setToastVisible(false)}
            className="text-putih/80 hover:text-putih text-xs"
          >
            Tutup
          </button>
        </div>
      )}

      {state.error && (
        <div
          role="alert"
          className="bg-status-ditolak/10 border-b border-status-ditolak/30 text-status-ditolak px-4 py-2 text-xs sm:text-sm flex items-center gap-2"
        >
          <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>{state.error}</span>
        </div>
      )}

      {/* Header Panel */}
      <div className="p-4 sm:p-5 border-b border-garis flex items-start justify-between gap-3 bg-kertas/50">
        <div className="flex items-start gap-3">
          <RoomBadge code={report.room.kode} className="w-12 h-14 text-xs" />
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-tinta-pudar uppercase tracking-wider block">
                {report.kode_lacak}
              </span>
              <span className="text-garis">•</span>
              <span className="text-xs text-tinta-pudar truncate">
                {report.room.gedung_nama}
              </span>
            </div>
            <h2 className="font-barlow text-lg sm:text-xl font-bold text-tinta leading-snug mt-0.5">
              {report.judul}
            </h2>
          </div>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel detail"
            className="p-1.5 rounded-tombol border border-garis text-tinta-pudar hover:text-tinta hover:bg-garis/50 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Konten Scrollable */}
      <div className="p-4 sm:p-6 overflow-y-auto space-y-6">
        {/* ================================================================ */}
        {/* FORM TINDAKAN ADMIN: UBAH STATUS & PENUGASAN PETUGAS             */}
        {/* ================================================================ */}
        <section aria-label="Tindakan Pembaruan Status Admin" className="bg-unma-biru/5 border-2 border-unma-biru/20 rounded-panel p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-barlow text-base font-bold text-unma-biru-tua flex items-center gap-2">
              <svg className="w-4 h-4 text-unma-biru-tua" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Pembaruan Status & Penugasan
            </h3>
            <span className="text-xs bg-putih border border-garis px-2 py-0.5 rounded font-semibold text-tinta-pudar">
              Status Sekarang: <strong className="text-tinta">{report.status}</strong>
            </span>
          </div>

          <form action={handleSubmit} className="space-y-4">
            <input type="hidden" name="report_id" value={report.id} />
            <input type="hidden" name="current_status" value={report.status} />

            {/* Pilihan Status (Segmented Controls) */}
            <div>
              <label className="block text-xs font-semibold text-tinta mb-1.5">
                Ubah Status Laporan
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {STATUS_OPTIONS.map((opt) => {
                  const isCurrent = selectedStatus === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setSelectedStatus(opt.value)}
                      className={`text-xs py-2 px-2.5 rounded-tombol border font-medium transition-colors text-left flex flex-col justify-between ${
                        isCurrent
                          ? opt.value === "Ditolak"
                            ? "bg-status-ditolak text-putih border-status-ditolak"
                            : opt.value === "Selesai"
                            ? "bg-status-selesai text-putih border-status-selesai"
                            : "bg-unma-biru-tua text-putih border-unma-biru-tua"
                          : "bg-putih text-tinta border-garis hover:border-unma-biru"
                      }`}
                    >
                      <span className="font-bold">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
              <input type="hidden" name="new_status" value={selectedStatus} />
            </div>

            {/* Jika Status Ditolak: Wajib Isi Alasan */}
            {selectedStatus === "Ditolak" && (
              <div className="p-3 bg-status-ditolak/10 border border-status-ditolak/30 rounded-panel space-y-1.5 animate-fade-in">
                <label className="block text-xs font-bold text-status-ditolak">
                  Alasan Penolakan <span className="text-status-ditolak">*</span>
                </label>
                <textarea
                  name="alasan_penolakan"
                  rows={2}
                  required
                  value={alasanPenolakan}
                  onChange={(e) => setAlasanPenolakan(e.target.value)}
                  placeholder="Jelaskan alasan mengapa laporan ini ditolak agar pelapor memahami..."
                  className="w-full text-xs p-2 rounded-panel border border-status-ditolak/40 bg-putih focus:outline-none focus:ring-1 focus:ring-status-ditolak"
                />
              </div>
            )}

            {/* Nama Petugas & Tingkat Prioritas */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-tinta mb-1">
                  Petugas Penanggung Jawab
                </label>
                <input
                  type="text"
                  name="petugas"
                  value={petugas}
                  onChange={(e) => setPetugas(e.target.value)}
                  placeholder="Contoh: Pak Dadang (Teknisi Listrik)"
                  className="w-full text-xs px-3 py-2 rounded-panel border border-garis bg-putih focus:outline-none focus:border-unma-biru"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-tinta mb-1">
                  Ubah Tingkat Prioritas
                </label>
                <select
                  name="prioritas"
                  value={prioritas}
                  onChange={(e) => setPrioritas(e.target.value as ReportPriority)}
                  className="w-full text-xs px-2.5 py-2 rounded-panel border border-garis bg-putih focus:outline-none focus:border-unma-biru"
                >
                  {PRIORITAS_OPTIONS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Catatan Progres (Ditampilkan di Jalur Status Pelapor) */}
            <div>
              <label className="block text-xs font-semibold text-tinta mb-1">
                Catatan Penanganan untuk Pelapor (Opsional)
              </label>
              <input
                type="text"
                name="catatan"
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                placeholder="Misal: Suku cadang baru sedang dipesan, estimasi selesai besok sore."
                className="w-full text-xs px-3 py-2 rounded-panel border border-garis bg-putih focus:outline-none focus:border-unma-biru"
              />
            </div>

            {/* Unggah Foto Bukti Perbaikan jika Selesai */}
            {selectedStatus === "Selesai" && (
              <div className="p-3 bg-status-selesai/10 border border-status-selesai/30 rounded-panel space-y-2">
                <label className="block text-xs font-bold text-status-selesai">
                  Foto Bukti Hasil Perbaikan (Opsional)
                </label>
                <input
                  type="file"
                  name="foto_bukti"
                  ref={fileInputRef}
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="text-xs text-tinta-pudar file:mr-2 file:py-1 file:px-3 file:rounded-tombol file:border-0 file:text-xs file:font-semibold file:bg-status-selesai file:text-putih hover:file:opacity-90"
                />
                {previewBukti && (
                  <div className="relative w-28 h-20 rounded-panel overflow-hidden border border-status-selesai mt-2">
                    <Image
                      src={previewBukti}
                      alt="Pratinjau bukti perbaikan"
                      fill
                      className="object-cover"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Tombol Simpan Perubahan */}
            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={isPending}
                className="w-full sm:w-auto min-h-[38px] px-5 py-2 rounded-tombol bg-unma-biru-tua text-putih text-xs font-semibold hover:bg-unma-biru-tua/90 active:scale-98 transition-all disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                {isPending ? (
                  <>
                    <svg className="animate-spin w-3.5 h-3.5" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                    </svg>
                    <span>Simpan Perubahan & Kabari Pelapor</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* Jalur Status */}
        <section aria-label="Jalur Status">
          <JalurStatus
            currentStatus={report.status}
            updates={report.updates}
            rejectionReason={report.alasan_penolakan}
            repairPhotos={repairPhotos}
          />
        </section>

        {/* Metadata Laporan */}
        <div className="grid grid-cols-2 gap-3 text-xs sm:text-sm bg-kertas p-3.5 rounded-panel border border-garis">
          <div>
            <span className="text-tinta-pudar block text-xs">Kategori:</span>
            <span className="font-semibold text-tinta">{report.category.nama}</span>
          </div>
          <div>
            <span className="text-tinta-pudar block text-xs">Prioritas:</span>
            <span
              className={`font-semibold ${
                report.prioritas === "Darurat"
                  ? "text-status-ditolak"
                  : report.prioritas === "Tinggi"
                  ? "text-tinta font-bold"
                  : "text-tinta"
              }`}
            >
              {report.prioritas}
            </span>
          </div>
          <div>
            <span className="text-tinta-pudar block text-xs">Waktu Lapor:</span>
            <span className="text-tinta">{formattedDate}</span>
          </div>
          <div>
            <span className="text-tinta-pudar block text-xs">Petugas Sarpras:</span>
            <span className="text-tinta font-medium">
              {report.petugas || "Belum ditugaskan"}
            </span>
          </div>
        </div>

        {/* Deskripsi Lengkap */}
        <div>
          <h3 className="text-xs font-semibold text-tinta-pudar uppercase tracking-wider mb-1.5">
            Deskripsi Kerusakan
          </h3>
          <p className="text-sm text-tinta leading-relaxed whitespace-pre-line bg-kertas/40 p-3.5 rounded-panel border border-garis">
            {report.deskripsi}
          </p>
        </div>

        {/* Data Pelapor (Hanya untuk Admin) */}
        {(report.nama_pelapor || report.kontak) && (
          <div>
            <h3 className="text-xs font-semibold text-tinta-pudar uppercase tracking-wider mb-1.5">
              Identitas Pelapor
            </h3>
            <div className="p-3.5 rounded-panel bg-kertas border border-garis text-sm text-tinta space-y-1">
              {report.nama_pelapor && (
                <p>
                  <strong className="text-tinta-pudar font-normal">Nama:</strong>{" "}
                  <span className="font-medium">{report.nama_pelapor}</span>
                </p>
              )}
              {report.kontak && (
                <p>
                  <strong className="text-tinta-pudar font-normal">Kontak:</strong>{" "}
                  <span className="font-medium">{report.kontak}</span>
                </p>
              )}
            </div>
          </div>
        )}

        {/* Foto Bukti Kerusakan Awal */}
        {initialPhotos.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold text-tinta-pudar uppercase tracking-wider mb-2">
              Foto Laporan Masuk
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {initialPhotos.map((photo) => (
                <div
                  key={photo.id}
                  className="relative aspect-video rounded-panel overflow-hidden border border-garis bg-kertas"
                >
                  <Image
                    src={photo.url}
                    alt={report.judul}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
