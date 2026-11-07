"use client";

import { useState, useMemo, useEffect } from "react";
import { AdminReportItem } from "@/lib/data/admin-reports";
import SummaryCards from "@/components/admin/summary-cards";
import StatusBadge from "@/components/admin/status-badge";
import RoomBadge from "@/components/room-badge";
import ReportDetailPanel from "@/components/admin/report-detail-panel";

interface AdminDashboardProps {
  initialReports: AdminReportItem[];
  isDemo?: boolean;
}

const PRIORITY_RANK: Record<string, number> = {
  Darurat: 4,
  Tinggi: 3,
  Sedang: 2,
  Rendah: 1,
};

export default function AdminDashboard({ initialReports, isDemo = false }: AdminDashboardProps) {
  const reports = initialReports;
  const [selectedReportId, setSelectedReportId] = useState<string | null>(
    initialReports.length > 0 ? initialReports[0].id : null
  );

  // Search input & debounced search (250ms per DESIGN.md)
  const [rawSearch, setRawSearch] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Status Filter
  const [statusFilter, setStatusFilter] = useState<string>("Semua");

  // Sort order
  const [sortOrder, setSortOrder] = useState<"terbaru" | "terlama" | "prioritas">("terbaru");

  // Mobile drawer state
  const [isMobileDetailOpen, setIsMobileDetailOpen] = useState(false);

  // Debounce search query 250ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(rawSearch);
    }, 250);
    return () => clearTimeout(timer);
  }, [rawSearch]);

  // Filter & Sort logic
  const filteredReports = useMemo(() => {
    let result = [...reports];

    // 1. Filter status
    if (statusFilter !== "Semua") {
      result = result.filter((r) => r.status === statusFilter);
    }

    // 2. Filter search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (r) =>
          r.kode_lacak.toLowerCase().includes(q) ||
          r.judul.toLowerCase().includes(q) ||
          r.room.kode.toLowerCase().includes(q) ||
          r.room.gedung_nama.toLowerCase().includes(q) ||
          r.category.nama.toLowerCase().includes(q) ||
          r.deskripsi.toLowerCase().includes(q)
      );
    }

    // 3. Sort
    if (sortOrder === "terbaru") {
      result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    } else if (sortOrder === "terlama") {
      result.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    } else if (sortOrder === "prioritas") {
      result.sort((a, b) => PRIORITY_RANK[b.prioritas] - PRIORITY_RANK[a.prioritas]);
    }

    return result;
  }, [reports, statusFilter, searchQuery, sortOrder]);

  // Selected report item
  const selectedReport = useMemo(() => {
    return reports.find((r) => r.id === selectedReportId) || null;
  }, [reports, selectedReportId]);

  const handleSelectReport = (id: string) => {
    setSelectedReportId(id);
    setIsMobileDetailOpen(true);
  };

  const handleResetFilters = () => {
    setRawSearch("");
    setSearchQuery("");
    setStatusFilter("Semua");
    setSortOrder("terbaru");
  };

  const filterChips = ["Semua", "Dikirim", "Diverifikasi", "Dikerjakan", "Selesai", "Ditolak"];

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      {/* Banner Data Contoh — hanya tampil saat NODE_ENV=development dan Supabase belum terhubung */}
      {isDemo && (
        <div
          role="status"
          aria-label="Peringatan data contoh"
          className="flex items-start gap-3 px-4 py-3 rounded-panel border border-unma-kuning bg-unma-kuning/10 text-sm"
        >
          <svg className="w-5 h-5 shrink-0 text-unma-kuning mt-px" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
          </svg>
          <p className="text-tinta leading-snug">
            <strong className="font-semibold">Data contoh</strong> — Supabase belum terhubung. Isi variabel di{" "}
            <code className="text-xs bg-garis/60 px-1 py-0.5 rounded">.env.local</code>{" "}
            untuk melihat data nyata. Banner ini hanya muncul di mode development.
          </p>
        </div>
      )}

      {/* 1. KARTU RINGKASAN JUMLAH LAPORAN (ATAS) */}
      <section aria-label="Ringkasan Statistik Status Laporan">
        <SummaryCards
          reports={reports}
          selectedFilter={statusFilter}
          onSelectFilter={(status) => setStatusFilter(status)}
        />
      </section>

      {/* 2. DUA KOLOM DI DESKTOP: DAFTAR LAPORAN (KIRI) & DETAIL (KANAN) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ================================================================== */}
        {/* KOLOM KIRI: DAFTAR LAPORAN (FILTER + PENCARIAN + BARIS TABEL)       */}
        {/* ================================================================== */}
        <section
          aria-label="Daftar Laporan Fasilitas"
          className="lg:col-span-7 bg-putih border border-garis rounded-panel shadow-elev-1 overflow-hidden"
        >
          {/* Header Kontrol: Pencarian Instan & Urutan */}
          <div className="p-4 sm:p-5 border-b border-garis flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-kertas/50">
            {/* Input Pencarian */}
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-tinta-pudar">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </span>
              <input
                type="text"
                value={rawSearch}
                onChange={(e) => setRawSearch(e.target.value)}
                placeholder="Cari kode, ruangan, judul, atau kategori..."
                className="w-full h-11 pl-9 pr-3 rounded-panel border border-garis bg-putih text-sm text-tinta placeholder:text-tinta-pudar/70 focus:outline-none focus:ring-2 focus:ring-unma-kuning focus:border-unma-biru-tua transition-colors"
              />
              {rawSearch && (
                <button
                  type="button"
                  onClick={() => setRawSearch("")}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-tinta-pudar hover:text-tinta"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>

            {/* Kontrol Urutan */}
            <div className="flex items-center gap-2">
              <label htmlFor="sort-select" className="text-xs text-tinta-pudar whitespace-nowrap">
                Urutkan:
              </label>
              <select
                id="sort-select"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as typeof sortOrder)}
                className="h-11 px-3 rounded-panel border border-garis bg-putih text-xs sm:text-sm text-tinta focus:outline-none focus:ring-2 focus:ring-unma-kuning"
              >
                <option value="terbaru">Terbaru</option>
                <option value="terlama">Terlama</option>
                <option value="prioritas">Prioritas Tertinggi</option>
              </select>
            </div>
          </div>

          {/* Chip Filter Status */}
          <div className="px-4 py-2.5 border-b border-garis flex items-center gap-2 overflow-x-auto no-scrollbar bg-kertas/30">
            <span className="text-xs text-tinta-pudar font-medium shrink-0">Filter:</span>
            {filterChips.map((chip) => {
              const active = statusFilter === chip;
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setStatusFilter(chip)}
                  className={`px-3 py-1 rounded-tombol text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? "bg-unma-biru-tua text-putih shadow-elev-1"
                      : "bg-putih border border-garis text-tinta hover:bg-kertas"
                  }`}
                >
                  {chip}
                </button>
              );
            })}
          </div>

          {/* Daftar Baris Laporan */}
          {filteredReports.length === 0 ? (
            <div className="p-8 sm:p-12 text-center flex flex-col items-center justify-center">
              <div className="w-12 h-12 rounded-full bg-kertas flex items-center justify-center text-tinta-pudar mb-3 border border-garis">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <p className="font-barlow font-bold text-lg text-tinta">
                Tidak ada laporan ditemukan
              </p>
              <p className="text-sm text-tinta-pudar mt-1 max-w-sm">
                Tidak ada data yang cocok dengan kata kunci atau filter status saat ini.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-4 px-4 py-2 rounded-tombol border border-unma-biru-tua text-unma-biru-tua text-sm font-medium hover:bg-unma-biru-tua/5 transition-colors"
              >
                Reset pencarian & filter
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-garis">
              {filteredReports.map((report) => {
                const isSelected = selectedReportId === report.id;
                const formattedTime = new Intl.DateTimeFormat("id-ID", {
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                }).format(new Date(report.created_at));

                return (
                  <li
                    key={report.id}
                    onClick={() => handleSelectReport(report.id)}
                    className={`p-3.5 sm:p-4 flex items-center justify-between gap-3 cursor-pointer transition-colors duration-cepat ${
                      isSelected
                        ? "border-l-4 border-unma-kuning bg-unma-kuning/5"
                        : "hover:bg-kertas"
                    }`}
                  >
                    {/* Sisi Kiri: Lencana Perisai + Judul + Kategori */}
                    <div className="flex items-center gap-3 min-w-0">
                      <RoomBadge code={report.room.kode} className="w-12 h-14 text-xs" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-xs font-semibold uppercase tracking-wider text-tinta-pudar">
                            {report.kode_lacak}
                          </span>
                          <span className="text-garis">•</span>
                          <span className="text-xs text-tinta-pudar truncate">
                            {report.room.gedung_nama}
                          </span>
                        </div>
                        <h3 className="font-barlow font-bold text-base text-tinta truncate">
                          {report.judul}
                        </h3>
                        <div className="flex items-center gap-2 text-xs text-tinta-pudar mt-1">
                          <span className="px-2 py-0.5 rounded bg-kertas border border-garis">
                            {report.category.nama}
                          </span>
                          <span>{formattedTime}</span>
                        </div>
                      </div>
                    </div>

                    {/* Sisi Kanan: Lencana Status */}
                    <div className="shrink-0 flex flex-col items-end gap-1">
                      <StatusBadge status={report.status} />
                      {report.prioritas === "Darurat" && (
                        <span className="text-[10px] uppercase font-bold text-status-ditolak tracking-wider">
                          Darurat
                        </span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* ================================================================== */}
        {/* KOLOM KANAN: PANEL DETAIL LAPORAN                                 */}
        {/* ================================================================== */}
        <section
          aria-label="Detail Laporan Terpilih"
          className="hidden lg:block lg:col-span-5"
        >
          {selectedReport ? (
            <ReportDetailPanel key={selectedReport.id} report={selectedReport} />
          ) : (
            <div className="bg-putih border border-garis rounded-panel p-8 text-center text-tinta-pudar text-sm">
              Pilih salah satu laporan di daftar sebelah kiri untuk melihat detail penanganan.
            </div>
          )}
        </section>
      </div>

      {/* ==================================================================== */}
      {/* PANEL DETAIL MOBILE (LAYAR PENUH DI HP SESUAI DESIGN.MD)            */}
      {/* ==================================================================== */}
      {isMobileDetailOpen && selectedReport && (
        <div className="fixed inset-0 z-50 bg-tinta/40 backdrop-blur-xs flex flex-col lg:hidden">
          <div className="bg-putih w-full h-full flex flex-col overflow-y-auto">
            <ReportDetailPanel
              key={selectedReport.id}
              report={selectedReport}
              onClose={() => setIsMobileDetailOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
