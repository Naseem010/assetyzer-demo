"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { MobileBottomNav, MobileTopbar, Sidebar } from "@/components/Sidebar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace("/auth/login");
    else if (!user.kybStatus) router.replace("/auth/kyb");
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-muted text-sm">Loading…</div>
      </div>
    );
  }

  if (!user.kybStatus) return null;

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <MobileTopbar />
        <main className="flex-1 px-4 md:px-8 py-6 md:py-8 pb-20 md:pb-8 max-w-6xl w-full">
          {children}
        </main>
        <MobileBottomNav />
      </div>
    </div>
  );
}
