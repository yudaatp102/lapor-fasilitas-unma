"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { loginAdminAction } from "@/actions/auth";

export default function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnUrl = searchParams.get("from") || "/admin";
  const configError = searchParams.get("error") === "config_missing";
  const notAdminError = searchParams.get("error") === "not_admin";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(
    configError
      ? "Kredensial Supabase belum terisi di .env.local. Harap isi file tersebut terlebih dahulu."
      : notAdminError
        ? "Akun ini tidak memiliki akses admin."
        : ""
  );
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Email dan kata sandi wajib diisi.");
      return;
    }

    const formData = new FormData();
    formData.append("email", email);
    formData.append("password", password);

    startTransition(async () => {
      const res = await loginAdminAction(null, formData);
      if (res.success) {
        router.push(returnUrl);
        router.refresh();
      } else {
        setError(res.error || "Gagal masuk. Silakan coba kembali.");
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
      {error && (
        <div
          role="alert"
          className="p-3.5 rounded-panel bg-status-ditolak/10 border border-status-ditolak/30 text-status-ditolak text-sm font-medium leading-relaxed"
        >
          {error}
        </div>
      )}

      {/* Kolom Email */}
      <div>
        <label
          htmlFor="admin-email"
          className="block text-sm font-medium text-tinta mb-1.5"
        >
          Email admin
        </label>
        <input
          id="admin-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin.sarpras@unma.ac.id"
          autoComplete="email"
          required
          className="w-full min-h-[48px] h-12 px-3.5 rounded-panel border border-garis bg-putih text-tinta font-normal transition-colors duration-cepat focus:outline-none focus:ring-2 focus:ring-unma-kuning focus:border-unma-biru-tua"
        />
      </div>

      {/* Kolom Kata Sandi */}
      <div>
        <label
          htmlFor="admin-password"
          className="block text-sm font-medium text-tinta mb-1.5"
        >
          Kata sandi
        </label>
        <input
          id="admin-password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Masukkan kata sandi akun"
          autoComplete="current-password"
          required
          className="w-full min-h-[48px] h-12 px-3.5 rounded-panel border border-garis bg-putih text-tinta font-normal transition-colors duration-cepat focus:outline-none focus:ring-2 focus:ring-unma-kuning focus:border-unma-biru-tua"
        />
      </div>

      {/* Tombol Masuk */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={isPending}
          className="w-full min-h-[48px] h-12 rounded-tombol bg-unma-biru-tua text-putih font-medium text-base inline-flex items-center justify-center transition-all duration-cepat ease-unma hover:-translate-y-px hover:shadow-elev-1 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-unma-kuning disabled:bg-garis disabled:text-tinta-pudar disabled:cursor-not-allowed"
        >
          {isPending ? (
            <span className="inline-flex items-center gap-2">
              <svg
                className="animate-spin h-5 w-5 text-current"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Memeriksa...
            </span>
          ) : (
            "Masuk"
          )}
        </button>
      </div>
    </form>
  );
}

