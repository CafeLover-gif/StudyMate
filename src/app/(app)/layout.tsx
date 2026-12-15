"use client";

// Khung chung cho mọi màn hình sau khi đăng nhập: menu + kiểm tra đăng nhập.
// Thư mục (app) là "route group": không xuất hiện trong URL.
import { Suspense, useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import AppNav from "@/components/AppNav";
import { useAuth } from "@/lib/auth-context";

export default function AppLayout({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/");
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center text-gray-500">
        Đang tải...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <Suspense fallback={null}>
        <AppNav />
      </Suspense>
      <main className="flex-1 p-4 pb-24 md:p-8">{children}</main>
    </div>
  );
}
