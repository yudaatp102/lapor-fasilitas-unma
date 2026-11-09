"use client";

import { useState, useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Building, Category } from "@/lib/constants/seed-data";
import { URGENSI_OPTIONS } from "@/lib/validation/report";
import { createReportAction } from "@/actions/create-report";

interface ReportFormProps {
  buildings: Building[];
  categories: Category[];
}

/** Progress: hitung langkah yang sudah terisi */
function calcProgress(
  buildingId: string,
  ruangan: string,
  categoryId: string,
  urgensi: string,
  deskripsi: string,
  file: File | null
) {
  return [
    { label: "Lokasi",    done: !!buildingId && ruangan.trim().length >= 2 },
    { label: "Jenis",     done: !!categoryId && !!urgensi },
    { label: "Deskripsi", done: deskripsi.trim().length >= 10 },
    { label: "Foto",      done: !!file },
  ];
}

/** Kompres gambar di sisi klien untuk mempercepat upload dan hemat kuota mobile */
async function compressImageIfNeeded(file: File): Promise<File> {
  return new Promise((resolve) => {
    if (file.size <= 1.5 * 1024 * 1024 && file.type === "image/jpeg") {
      return resolve(file);
    }
    const img = new window.Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const maxDim = 1920;
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve(file);
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (blob && blob.size < file.size) {
            const newName = file.name.replace(/\.[^.]+$/, ".jpg");
            resolve(new File([blob], newName, { type: "image/jpeg" }));
          } else {
            resolve(file);
          }
        },
        "image/jpeg",
        0.82
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

export default function ReportForm({ buildings, categories }: ReportFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // ── State isian form ──
  const [buildingId,  setBuildingId]  = useState("");
  const [ruangan,     setRuangan]     = useState("");
  const [categoryId,  setCategoryId]  = useState("");
  const [urgensi,     setUrgensi]     = useState(""); // "Sedang" | "Tinggi" | "Darurat"
  const [deskripsi,   setDeskripsi]   = useState("");
  const [namaPelapor, setNamaPelapor] = useState("");
  const [kontak,      setKontak]      = useState("");
  const [honeypot,    setHoneypot]    = useState("");

  // ── Foto ──
  const [file,       setFile]       = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── Errors ──
  const [errors,       setErrors]       = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState("");

  // Progress
  const progressSteps = calcProgress(buildingId, ruangan, categoryId, urgensi, deskripsi, file);
  const doneCount      = progressSteps.filter((s) => s.done).length;
  const isFormComplete = doneCount === progressSteps.length;

  const clearError = (key: string) => {
    if (errors[key]) {
      setErrors((prev) => { const n = { ...prev }; delete n[key]; return n; });
    }
  };

  // ── Upload foto ──
  const handleFileSelection = async (f: File | null) => {
    if (!f) return;
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];
    const ext = f.name.split(".").pop()?.toLowerCase() || "";
    const allowedExt = ["jpg", "jpeg", "png", "webp", "heic", "heif"];
    if (f.type && !allowed.includes(f.type.toLowerCase()) && !allowedExt.includes(ext)) {
      setErrors((p) => ({ ...p, foto: "Tipe tidak didukung. Pilih gambar JPG, PNG, atau WebP." }));
      return;
    }
    if (!f.type && !allowedExt.includes(ext)) {
      setErrors((p) => ({ ...p, foto: "Tipe tidak didukung. Pilih gambar JPG, PNG, atau WebP." }));
      return;
    }

    // Kompres otomatis jika file besar (misal foto kamera smartphone)
    let processedFile = f;
    try {
      processedFile = await compressImageIfNeeded(f);
    } catch {
      processedFile = f;
    }

    if (processedFile.size > 5 * 1024 * 1024) {
      setErrors((p) => ({ ...p, foto: "Foto terlalu besar (maks. 5 MB). Pilih foto yang lebih kecil." }));
      return;
    }

    clearError("foto");
    setFile(processedFile);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(processedFile));
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault(); setIsDragging(false);
    if (e.dataTransfer.files?.[0]) handleFileSelection(e.dataTransfer.files[0]);
  };

  const handleRemovePhoto = () => {
    setFile(null);
    if (previewUrl) { URL.revokeObjectURL(previewUrl); setPreviewUrl(null); }
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ── Submit ──
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setGeneralError("");
    if (!isFormComplete) {
      setGeneralError("Harap lengkapi seluruh isian wajib sebelum mengirim laporan.");
      return;
    }
    const fd = new FormData();
    fd.append("building_id", buildingId);
    fd.append("ruangan",     ruangan);
    fd.append("category_id", categoryId);
    fd.append("prioritas",   urgensi);
    fd.append("deskripsi",   deskripsi);
    if (namaPelapor.trim()) fd.append("nama_pelapor", namaPelapor.trim());
    if (kontak.trim())      fd.append("kontak",       kontak.trim());
    if (honeypot)           fd.append("hp_token",     honeypot);
    if (file)               fd.append("foto",         file);

    startTransition(async () => {
      const res = await createReportAction(null, fd);
      if (res.success && res.trackingCode) {
        const p = new URLSearchParams();
        p.set("kode", res.trackingCode);
        if (res.kontak) p.set("kontak", res.kontak);
        router.push(`/laporan-terkirim?${p.toString()}`);
      } else {
        if (res.errors) setErrors(res.errors);
        setGeneralError(res.error || "Gagal mengirim. Periksa kembali formulir.");
      }
    });
  };

  // ── Kelas input dasar ──
  const inputCls =
    "w-full min-h-[48px] h-12 px-3.5 rounded-panel border border-garis bg-putih text-tinta transition-colors duration-cepat focus:outline-none focus:ring-2 focus:ring-unma-kuning focus:border-unma-biru-tua";

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-8" noValidate>

      {/* ── Honeypot ── */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="hp_token">Jangan isi kolom ini</label>
        <input id="hp_token" type="text" value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)} tabIndex={-1} autoComplete="off" />
      </div>

      {/* ── Progress Bar ── */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-medium text-tinta-pudar">
            {doneCount} dari {progressSteps.length} langkah selesai
          </span>
          <span className={`text-xs font-semibold transition-colors ${isFormComplete ? "text-status-selesai" : "text-unma-biru-tua"}`}>
            {Math.round((doneCount / progressSteps.length) * 100)}%
          </span>
        </div>
        <div className="h-1.5 bg-garis rounded-full overflow-hidden"
          role="progressbar" aria-valuenow={doneCount} aria-valuemin={0} aria-valuemax={progressSteps.length}>
          <div className="h-full bg-unma-biru rounded-full transition-all duration-sedang ease-unma"
            style={{ width: `${(doneCount / progressSteps.length) * 100}%` }} />
        </div>
        <div className="flex gap-2 mt-3 flex-wrap">
          {progressSteps.map((s) => (
            <span key={s.label}
              className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium transition-colors duration-cepat
                ${s.done ? "bg-unma-biru/10 text-unma-biru-tua" : "bg-kertas text-tinta-pudar border border-garis"}`}>
              {s.done
                ? <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                  </svg>
                : <span className="w-3 h-3 rounded-full border border-current inline-block" />
              }
              {s.label}
            </span>
          ))}
        </div>
      </div>

      {/* ── Error umum ── */}
      {generalError && (
        <div role="alert"
          className="p-4 rounded-panel bg-status-ditolak/8 border border-status-ditolak/25 text-status-ditolak text-sm font-medium flex items-start gap-2.5">
          <svg className="w-4 h-4 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
              d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
          </svg>
          {generalError}
        </div>
      )}

      {/* ══════════════════════════════════════
          BAGIAN 1: Identitas Pelapor (opsional)
      ══════════════════════════════════════ */}
      <fieldset className="flex flex-col gap-5">
        <legend className="font-barlow font-bold text-base text-tinta pb-2 border-b border-garis w-full flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-kertas border border-garis flex items-center justify-center text-xs font-bold text-tinta-pudar">1</span>
          Identitas pelapor
          <span className="text-xs font-normal text-tinta-pudar">(opsional)</span>
        </legend>
        <p className="text-xs text-tinta-pudar -mt-2">
          Isi nama dan kontak jika ingin mendapat kabar perkembangan laporan. Data tidak ditampilkan ke publik.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="nama_pelapor" className="block text-sm font-medium text-tinta mb-1.5">
              Nama
            </label>
            <input id="nama_pelapor" type="text" value={namaPelapor}
              onChange={(e) => setNamaPelapor(e.target.value)}
              placeholder="Contoh: Budi Santoso"
              className={inputCls} />
          </div>
          <div>
            <label htmlFor="kontak" className="block text-sm font-medium text-tinta mb-1.5">
              Email atau nomor WhatsApp
            </label>
            <input id="kontak" type="text" value={kontak}
              onChange={(e) => setKontak(e.target.value)}
              placeholder="Contoh: 0812-3456-7890"
              className={inputCls} />
          </div>
        </div>
      </fieldset>

      {/* ══════════════════════════════════════
          BAGIAN 2: Lokasi Kerusakan
      ══════════════════════════════════════ */}
      <fieldset className="flex flex-col gap-5">
        <legend className="font-barlow font-bold text-base text-tinta pb-2 border-b border-garis w-full flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-kertas border border-garis flex items-center justify-center text-xs font-bold text-tinta-pudar">2</span>
          Lokasi kerusakan
        </legend>

        {/* Gedung/Fakultas */}
        <div>
          <label htmlFor="gedung" className="block text-sm font-medium text-tinta mb-1.5">
            Gedung / Fakultas <span className="text-status-ditolak">*</span>
          </label>
          <select id="gedung" value={buildingId}
            onChange={(e) => { setBuildingId(e.target.value); clearError("building_id"); }}
            aria-invalid={errors.building_id ? "true" : "false"}
            className={`${inputCls} ${errors.building_id ? "border-status-ditolak ring-1 ring-status-ditolak" : ""}`}>
            <option value="">Pilih gedung atau fakultas...</option>
            {buildings.map((bld) => (
              <option key={bld.id} value={bld.id}>{bld.nama}</option>
            ))}
          </select>
          {errors.building_id && <ErrMsg msg={errors.building_id} />}
        </div>

        {/* Ruangan — input teks bebas */}
        <div>
          <label htmlFor="ruangan" className="block text-sm font-medium text-tinta mb-1.5">
            Ruangan / Lokasi spesifik <span className="text-status-ditolak">*</span>
          </label>
          <input id="ruangan" type="text" value={ruangan}
            onChange={(e) => { setRuangan(e.target.value); clearError("ruangan"); }}
            placeholder="Contoh: Ruang Kuliah B-2.04, Lab Komputer Lantai 3, Toilet Pria Lantai 1..."
            aria-invalid={errors.ruangan ? "true" : "false"}
            className={`${inputCls} ${errors.ruangan ? "border-status-ditolak ring-1 ring-status-ditolak" : ""}`} />
          <p className="text-xs text-tinta-pudar mt-1">
            Tuliskan nama, nomor, atau kode ruangan sesuai yang tertera di pintu.
          </p>
          {errors.ruangan && <ErrMsg msg={errors.ruangan} />}
        </div>
      </fieldset>

      {/* ══════════════════════════════════════
          BAGIAN 3: Jenis Kerusakan & Urgensi
      ══════════════════════════════════════ */}
      <fieldset className="flex flex-col gap-5">
        <legend className="font-barlow font-bold text-base text-tinta pb-2 border-b border-garis w-full flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-kertas border border-garis flex items-center justify-center text-xs font-bold text-tinta-pudar">3</span>
          Jenis kerusakan &amp; urgensi
        </legend>

        {/* Jenis Kerusakan — dropdown */}
        <div>
          <label htmlFor="kategori" className="block text-sm font-medium text-tinta mb-1.5">
            Jenis kerusakan <span className="text-status-ditolak">*</span>
          </label>
          <select id="kategori" value={categoryId}
            onChange={(e) => { setCategoryId(e.target.value); clearError("category_id"); }}
            aria-invalid={errors.category_id ? "true" : "false"}
            className={`${inputCls} ${errors.category_id ? "border-status-ditolak ring-1 ring-status-ditolak" : ""}`}>
            <option value="">Pilih jenis kerusakan...</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.nama}</option>
            ))}
          </select>
          {errors.category_id && <ErrMsg msg={errors.category_id} />}
        </div>

        {/* Tingkat Urgensi — toggle 3 pilihan */}
        <div>
          <p className="text-sm font-medium text-tinta mb-2">
            Tingkat urgensi <span className="text-status-ditolak">*</span>
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {URGENSI_OPTIONS.map((opt) => {
              const isSelected = urgensi === opt.value;
              const colorMap: Record<string, string> = {
                Sedang:  "border-unma-biru bg-unma-biru/8 text-unma-biru-tua",
                Tinggi:  "border-unma-kuning bg-unma-kuning/15 text-tinta",
                Darurat: "border-status-ditolak bg-status-ditolak/8 text-status-ditolak",
              };
              return (
                <button key={opt.value} type="button"
                  onClick={() => { setUrgensi(opt.value); clearError("urgensi"); }}
                  aria-pressed={isSelected}
                  className={`min-h-[64px] px-4 py-3 rounded-panel border-2 text-left transition-all duration-cepat focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-unma-kuning
                    ${isSelected ? colorMap[opt.value] + " shadow-elev-1" : "border-garis bg-putih hover:border-garis/60 hover:bg-kertas"}`}>
                  <span className="flex flex-col gap-0.5">
                    <span className="font-barlow font-bold text-base leading-tight">{opt.label}</span>
                    <span className="text-xs text-tinta-pudar leading-snug">{opt.desc}</span>
                  </span>
                </button>
              );
            })}
          </div>
          {errors.urgensi && <ErrMsg msg={errors.urgensi} />}
        </div>
      </fieldset>

      {/* ══════════════════════════════════════
          BAGIAN 4: Deskripsi
      ══════════════════════════════════════ */}
      <fieldset className="flex flex-col gap-5">
        <legend className="font-barlow font-bold text-base text-tinta pb-2 border-b border-garis w-full flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-kertas border border-garis flex items-center justify-center text-xs font-bold text-tinta-pudar">4</span>
          Deskripsi kerusakan
        </legend>
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="deskripsi" className="text-sm font-medium text-tinta">
              Jelaskan kerusakannya <span className="text-status-ditolak">*</span>
            </label>
            <span className={`text-xs transition-colors duration-cepat ${deskripsi.length >= 10 ? "text-status-selesai font-medium" : "text-tinta-pudar"}`}>
              {deskripsi.length}/2000
            </span>
          </div>
          <textarea id="deskripsi" rows={4} value={deskripsi}
            onChange={(e) => { setDeskripsi(e.target.value); clearError("deskripsi"); }}
            placeholder="Contoh: AC di dinding sebelah kiri berbunyi dengung keras sejak kemarin pagi dan ruangan tetap terasa panas meski sudah dinyalakan 2 jam..."
            aria-invalid={errors.deskripsi ? "true" : "false"}
            className={`w-full p-3.5 rounded-panel border border-garis bg-putih text-tinta transition-colors duration-cepat focus:outline-none focus:ring-2 focus:ring-unma-kuning focus:border-unma-biru-tua resize-y
              ${errors.deskripsi ? "border-status-ditolak ring-1 ring-status-ditolak" : ""}`} />
          {errors.deskripsi && <ErrMsg msg={errors.deskripsi} />}
        </div>
      </fieldset>

      {/* ══════════════════════════════════════
          BAGIAN 5: Foto Bukti
      ══════════════════════════════════════ */}
      <fieldset className="flex flex-col gap-5">
        <legend className="font-barlow font-bold text-base text-tinta pb-2 border-b border-garis w-full flex items-center gap-2">
          <span className="w-6 h-6 rounded-full bg-kertas border border-garis flex items-center justify-center text-xs font-bold text-tinta-pudar">5</span>
          Foto bukti <span className="text-status-ditolak">*</span>
        </legend>

        {!previewUrl ? (
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button" tabIndex={0}
            aria-label="Klik atau seret foto ke sini"
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") fileInputRef.current?.click(); }}
            className={`border-2 border-dashed rounded-panel p-6 sm:p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-cepat
              ${isDragging ? "border-unma-biru bg-unma-biru/5 scale-[1.01]"
                : errors.foto ? "border-status-ditolak bg-putih"
                : "border-garis bg-putih hover:border-unma-biru/60 hover:bg-unma-biru/3"}`}>
            <input ref={fileInputRef} type="file"
              accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
              className="hidden"
              onChange={(e) => { if (e.target.files?.[0]) handleFileSelection(e.target.files[0]); }} />
            <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-4 transition-colors ${isDragging ? "bg-unma-biru/15" : "bg-kertas"}`}>
              <svg className={`w-7 h-7 ${isDragging ? "text-unma-biru" : "text-unma-biru-tua"}`}
                fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"
                  d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5"
                  d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <p className="text-sm font-medium text-tinta">
              {isDragging ? "Lepaskan foto di sini" : "Seret foto ke sini"}
            </p>
            <p className="text-sm text-tinta-pudar mt-0.5">
              atau <span className="text-unma-biru-tua font-medium underline underline-offset-2">ketuk untuk memilih</span>
            </p>
            <p className="text-xs text-tinta-pudar mt-3 bg-kertas px-3 py-1.5 rounded-full">
              JPG · PNG · WebP — Maks. 5 MB
            </p>
          </div>
        ) : (
          <div className="border border-garis rounded-panel p-4 bg-putih flex flex-col sm:flex-row items-center gap-4 animate-scale-in">
            <div className="relative w-full sm:w-32 h-32 rounded-panel overflow-hidden bg-kertas shrink-0">
              <Image src={previewUrl} alt="Pratinjau foto kerusakan" fill className="object-cover" unoptimized />
            </div>
            <div className="flex-1 w-full flex flex-col justify-between self-stretch py-1">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <svg className="w-4 h-4 text-status-selesai shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="text-sm font-semibold text-tinta">Foto berhasil dipilih</span>
                </div>
                <p className="text-xs text-tinta-pudar truncate max-w-[200px]">{file?.name}</p>
                <p className="text-xs text-tinta-pudar mt-0.5">{file ? (file.size / (1024 * 1024)).toFixed(2) : 0} MB</p>
              </div>
              <div className="flex items-center gap-3 mt-4 sm:mt-0">
                <button type="button" onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 py-1.5 text-sm font-medium text-unma-biru-tua border border-unma-biru-tua rounded-tombol hover:bg-unma-biru-tua/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-unma-kuning">
                  Ganti foto
                </button>
                <button type="button" onClick={handleRemovePhoto}
                  className="px-3.5 py-1.5 text-sm font-medium text-status-ditolak hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-unma-kuning rounded-tombol">
                  Hapus
                </button>
                <input ref={fileInputRef} type="file"
                  accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
                  className="hidden"
                  onChange={(e) => { if (e.target.files?.[0]) handleFileSelection(e.target.files[0]); }} />
              </div>
            </div>
          </div>
        )}
        {errors.foto && <ErrMsg msg={errors.foto} />}
      </fieldset>

      {/* ── Tombol Kirim ── */}
      <div className="pt-2 border-t border-garis">
        <button type="submit" disabled={!isFormComplete || isPending}
          className={`w-full min-h-[52px] rounded-tombol font-semibold text-base inline-flex items-center justify-center gap-2 transition-all duration-cepat ease-unma focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-unma-kuning
            ${isFormComplete && !isPending
              ? "bg-unma-biru-tua text-putih hover:-translate-y-0.5 hover:shadow-elev-2 active:scale-[0.98]"
              : "bg-garis text-tinta-pudar cursor-not-allowed"}`}>
          {isPending ? (
            <>
              <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Mengirim laporan...
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
              Kirim laporan
            </>
          )}
        </button>
        {!isFormComplete && !isPending && (
          <p className="text-xs text-tinta-pudar text-center mt-2.5">
            Selesaikan <strong>{progressSteps.filter((s) => !s.done).map((s) => s.label).join(", ")}</strong> untuk melanjutkan.
          </p>
        )}
      </div>
    </form>
  );
}

/** Komponen kecil pesan error */
function ErrMsg({ msg }: { msg: string }) {
  return (
    <p role="alert" className="text-sm text-status-ditolak mt-1.5 flex items-center gap-1">
      <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01" />
      </svg>
      {msg}
    </p>
  );
}
