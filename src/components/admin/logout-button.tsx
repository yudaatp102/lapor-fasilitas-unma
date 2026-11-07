"use client";

import { useTransition } from "react";
import { logoutAdminAction } from "@/actions/auth";

export default function LogoutButton() {
  const [isPending, startTransition] = useTransition();

  const handleLogout = () => {
    startTransition(async () => {
      await logoutAdminAction();
    });
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isPending}
      className="min-h-[44px] px-3.5 py-1.5 rounded-tombol border border-putih/40 text-putih text-sm font-medium hover:bg-putih/10 active:scale-[0.98] transition-all duration-cepat focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-unma-kuning disabled:opacity-50"
    >
      {isPending ? "Keluar..." : "Keluar"}
    </button>
  );
}

