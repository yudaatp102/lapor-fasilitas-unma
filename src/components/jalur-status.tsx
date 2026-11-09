"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { ReportUpdate, ReportPhoto } from "@/lib/data/reports";

interface JalurStatusProps {
  currentStatus: "Dikirim" | "Diverifikasi" | "Dikerjakan" | "Selesai" | "Ditolak";
  updates: ReportUpdate[];
  rejectionReason?: string | null;
  repairPhotos?: ReportPhoto[];
}

const STAGES = ["Dikirim", "Diverifikasi", "Dikerjakan", "Selesai"] as const;

function formatDateIndo(dateString?: string): string {
  if (!dateString) return "";
  try {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Jakarta",
    }).format(date) + " WIB";
  } catch {
    return dateString;
  }
}

export default function JalurStatus({
  currentStatus,
  updates,
  rejectionReason,
  repairPhotos = [],
}: JalurStatusProps) {
  const [mounted, setMounted] = useState(false);
  const [expandedStage, setExpandedStage] = useState<string | null>(currentStatus);

  // Animasi garis 250 ms saat pertama dimuat
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 60);
    return () => clearTimeout(t);
  }, []);

  const isRejected = currentStatus === "Ditolak";

  // Temukan update berdasarkan nama status
  const getUpdateForStatus = (statusName: string) => {
    return updates.find((u) => u.status === statusName);
  };

  // Indeks tahap saat ini
  let currentStageIndex = STAGES.indexOf(
    currentStatus as (typeof STAGES)[number]
  );

  // Jika ditolak, cari tahap terakhir sebelum penolakan
  if (isRejected) {
    const validUpdates = updates.filter((u) => u.status !== "Ditolak");
    if (validUpdates.length > 0) {
      const lastUpdate = validUpdates[validUpdates.length - 1];
      currentStageIndex = STAGES.indexOf(
        lastUpdate.status as (typeof STAGES)[number]
      );
    } else {
      currentStageIndex = 0; // minimal di tahap Dikirim
    }
  }

  // Persentase garis pengisian
  const normalPercentage =
    currentStageIndex >= 0 ? (currentStageIndex / (STAGES.length - 1)) * 100 : 0;
  const progressPercent = mounted ? (isRejected ? (currentStageIndex / STAGES.length) * 100 : normalPercentage) : 0;

  const toggleExpand = (stageName: string) => {
    setExpandedStage((prev) => (prev === stageName ? null : stageName));
  };

  return (
    <div className="w-full bg-putih border border-garis rounded-panel p-6 sm:p-8 shadow-elev-1">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-6 border-b border-garis">
        <div>
          <h2 className="font-barlow text-xl sm:text-2xl font-bold text-tinta">
            Jalur progres laporan
          </h2>
          <p className="text-sm text-tinta-pudar mt-0.5">
            Klik tahap untuk melihat detail catatan dan riwayat waktu penanganan.
          </p>
        </div>
        <div className="self-start sm:self-auto">
          <span
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-tombol text-xs sm:text-sm font-semibold ${
              isRejected
                ? "bg-status-ditolak/10 text-status-ditolak border border-status-ditolak/30"
                : currentStatus === "Selesai"
                ? "bg-status-selesai/10 text-status-selesai border border-status-selesai/30"
                : currentStatus === "Dikerjakan"
                ? "bg-status-dikerjakan/20 text-tinta border border-status-dikerjakan/40"
                : "bg-unma-biru/10 text-unma-biru-tua border border-unma-biru/30"
            }`}
          >
            Status: {currentStatus}
          </span>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 1. VISUALISASI DESKTOP (JALUR HORIZONTAL)                            */}
      {/* ==================================================================== */}
      <div className="hidden md:block mt-8 mb-4">
        <div className="relative">
          {/* Garis Dasar Abu-Abu */}
          <div
            className="absolute top-6 left-12 right-12 h-1.5 bg-garis -z-0 rounded-full"
            aria-hidden="true"
          >
            {/* Garis Biru Beranimasi */}
            <div
              className="h-full bg-unma-biru rounded-full transition-all duration-sedang ease-unma"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <ol className="relative z-10 flex items-start justify-between">
            {STAGES.map((stage, idx) => {
              const isPast = idx < currentStageIndex;
              const isCurrent = idx === currentStageIndex && !isRejected;
              const stageUpdate = getUpdateForStatus(stage);
              const isSelected = expandedStage === stage;

              return (
                <li
                  key={stage}
                  className="flex-1 flex flex-col items-center text-center px-2"
                >
                  <button
                    type="button"
                    onClick={() => toggleExpand(stage)}
                    aria-expanded={isSelected}
                    className="group flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-unma-kuning rounded-tombol p-1 cursor-pointer"
                  >
                    {/* Node Titik */}
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center font-barlow font-bold text-lg transition-transform duration-cepat group-hover:scale-105 ${
                        isPast
                          ? "bg-unma-biru text-putih shadow-elev-1"
                          : isCurrent
                          ? "bg-unma-biru text-putih ring-4 ring-unma-kuning shadow-elev-2 scale-110"
                          : "border-2 border-garis bg-kertas text-tinta-pudar"
                      }`}
                    >
                      {isPast ? (
                        <svg
                          className="w-6 h-6 text-putih"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="3"
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      ) : (
                        idx + 1
                      )}
                    </div>

                    {/* Label Tahap */}
                    <span
                      className={`mt-3 font-barlow text-base sm:text-lg transition-colors ${
                        isCurrent
                          ? "font-bold text-tinta"
                          : isPast
                          ? "font-semibold text-tinta"
                          : "font-medium text-tinta-pudar"
                      }`}
                    >
                      {stage}
                    </span>

                    {/* Waktu Singkat */}
                    {stageUpdate && (
                      <span className="text-xs text-tinta-pudar mt-1">
                        {formatDateIndo(stageUpdate.created_at).split(" ")[0] +
                          " " +
                          formatDateIndo(stageUpdate.created_at).split(" ")[1]}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}

            {/* Node Ditolak (Jika Kasus Ditolak) */}
            {isRejected && (
              <li className="flex-1 flex flex-col items-center text-center px-2">
                <button
                  type="button"
                  onClick={() => toggleExpand("Ditolak")}
                  aria-expanded={expandedStage === "Ditolak"}
                  className="group flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-unma-kuning rounded-tombol p-1 cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-full flex items-center justify-center bg-status-ditolak text-putih font-barlow font-bold text-lg shadow-elev-2 ring-4 ring-status-ditolak/30 scale-110">
                    <svg
                      className="w-6 h-6"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="3"
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </div>
                  <span className="mt-3 font-barlow text-lg font-bold text-status-ditolak">
                    Ditolak
                  </span>
                </button>
              </li>
            )}
          </ol>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 2. VISUALISASI MOBILE (JALUR VERTIKAL)                              */}
      {/* ==================================================================== */}
      <div className="block md:hidden mt-6 mb-2">
        <ol className="flex flex-col">
          {STAGES.map((stage, idx) => {
            const isPast = idx < currentStageIndex;
            const isCurrent = idx === currentStageIndex && !isRejected;
            const stageUpdate = getUpdateForStatus(stage);
            const isSelected = expandedStage === stage;
            const isLast = idx === STAGES.length - 1 && !isRejected;

            return (
              <li key={stage} className="flex items-start gap-3.5">
                {/* Kolom Node & Garis Vertikal */}
                <div className="flex flex-col items-center self-stretch">
                  <button
                    type="button"
                    onClick={() => toggleExpand(stage)}
                    aria-label={`Lihat detail tahap ${stage}`}
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-barlow font-bold text-sm shrink-0 transition-transform ${
                      isPast
                        ? "bg-unma-biru text-putih shadow-elev-1"
                        : isCurrent
                        ? "bg-unma-biru text-putih ring-4 ring-unma-kuning shadow-elev-2 scale-105"
                        : "border-2 border-garis bg-kertas text-tinta-pudar"
                    }`}
                  >
                    {isPast ? (
                      <svg
                        className="w-4 h-4 text-putih"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="3"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    ) : (
                      idx + 1
                    )}
                  </button>

                  {!isLast && (
                    <div
                      className={`w-1 grow min-h-[44px] my-1 rounded-full ${
                        isPast ? "bg-unma-biru" : "bg-garis"
                      }`}
                      aria-hidden="true"
                    />
                  )}
                </div>

                {/* Konten Tahap */}
                <div className="flex-1 pb-6 pt-1">
                  <div
                    onClick={() => toggleExpand(stage)}
                    className="cursor-pointer flex items-center justify-between"
                  >
                    <span
                      className={`font-barlow text-base ${
                        isCurrent
                          ? "font-bold text-tinta"
                          : isPast
                          ? "font-semibold text-tinta"
                          : "font-medium text-tinta-pudar"
                      }`}
                    >
                      {stage}
                    </span>
                    {stageUpdate && (
                      <span className="text-xs text-tinta-pudar">
                        {formatDateIndo(stageUpdate.created_at)}
                      </span>
                    )}
                  </div>

                  {/* Catatan accordion di mobile */}
                  {isSelected && stageUpdate && (
                    <div className="mt-2.5 p-3 rounded-panel bg-kertas border border-garis text-sm text-tinta">
                      {stageUpdate.catatan && <p>{stageUpdate.catatan}</p>}
                      {stageUpdate.petugas && (
                        <p className="mt-1 text-xs text-tinta-pudar">
                          Petugas: {stageUpdate.petugas}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </li>
            );
          })}

          {/* Node Ditolak Mobile */}
          {isRejected && (
            <li className="flex items-start gap-3.5">
              <div className="flex flex-col items-center">
                <div className="w-9 h-9 rounded-full flex items-center justify-center bg-status-ditolak text-putih font-barlow font-bold text-sm shrink-0 ring-4 ring-status-ditolak/30">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="3"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </div>
              </div>
              <div className="flex-1 pt-1">
                <span className="font-barlow text-base font-bold text-status-ditolak">
                  Ditolak
                </span>
                <p className="text-xs text-status-ditolak/90 mt-1">
                  Laporan tidak dapat dilanjutkan.
                </p>
              </div>
            </li>
          )}
        </ol>
      </div>

      {/* ==================================================================== */}
      {/* 3. PANEL CATATAN DAN DETAIL TAHAP YANG DIPILIH                       */}
      {/* ==================================================================== */}
      {expandedStage && (
        <div className="mt-6 pt-5 border-t border-garis">
          {expandedStage === "Ditolak" ? (
            <div className="p-4 sm:p-5 rounded-panel bg-status-ditolak/10 border border-status-ditolak/30 text-tinta">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-status-ditolak text-putih flex items-center justify-center shrink-0 mt-0.5">
                  <svg
                    className="w-3.5 h-3.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="3"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </div>
                <div>
                  <h3 className="font-barlow font-bold text-lg text-status-ditolak">
                    Laporan Ditolak
                  </h3>
                  <p className="text-sm font-semibold text-tinta mt-1">
                    Alasan penolakan:
                  </p>
                  <p className="text-sm text-tinta mt-0.5 leading-relaxed bg-putih/80 p-3 rounded-panel border border-status-ditolak/20">
                    {rejectionReason || "Laporan tidak memenuhi kriteria verifikasi admin sarpras."}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            (() => {
              const currentUpdate = getUpdateForStatus(expandedStage);
              return (
                <div className="p-4 sm:p-5 rounded-panel bg-kertas border border-garis">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
                    <h3 className="font-barlow font-bold text-lg text-tinta">
                      Tahap: {expandedStage}
                    </h3>
                    {currentUpdate && (
                      <span className="text-xs text-tinta-pudar font-medium">
                        {formatDateIndo(currentUpdate.created_at)}
                      </span>
                    )}
                  </div>

                  {currentUpdate?.catatan ? (
                    <p className="text-sm text-tinta leading-relaxed mt-1">
                      {currentUpdate.catatan}
                    </p>
                  ) : (
                    <p className="text-sm text-tinta-pudar italic">
                      {expandedStage === currentStatus
                        ? "Sedang dalam proses tindak lanjut."
                        : "Tahap ini telah terverifikasi dalam sistem."}
                    </p>
                  )}

                  {currentUpdate?.petugas && (
                    <p className="mt-2 text-xs text-tinta-pudar">
                      <strong className="text-tinta">Petugas penanggung jawab:</strong>{" "}
                      {currentUpdate.petugas}
                    </p>
                  )}

                  {/* Foto Bukti Perbaikan jika tahap Selesai */}
                  {expandedStage === "Selesai" && repairPhotos.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-garis">
                      <h4 className="font-barlow font-semibold text-base text-tinta mb-2.5">
                        Foto bukti perbaikan:
                      </h4>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {repairPhotos.map((photo) => (
                          <div
                            key={photo.id}
                            className="relative aspect-video rounded-panel overflow-hidden border border-garis bg-putih"
                          >
                            <Image
                              src={photo.url}
                              alt="Foto bukti perbaikan fasilitas"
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
              );
            })()
          )}
        </div>
      )}
    </div>
  );
}

