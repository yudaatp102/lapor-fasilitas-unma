import { Suspense } from "react";
import type { Metadata } from "next";
import AdminDashboardContent from "@/components/admin/dashboard-content";
import DashboardSkeleton from "@/components/admin/dashboard-skeleton";

export const metadata: Metadata = {
  title: "Dashboard Sarpras - Lapor Fasilitas UNMA",
  description: "Panel pengelolaan laporan sarana dan prasarana Universitas Majalengka.",
};

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="max-w-6xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-10 flex-1">
          <DashboardSkeleton />
        </main>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}
