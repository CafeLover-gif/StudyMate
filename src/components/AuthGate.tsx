"use client";

// Khung cho các màn hình cần đăng nhập: menu + chuyển về trang đăng nhập nếu chưa đăng nhập.
//
// Lưu ý Next.js 16: layout phải LUÔN render {children}, kể cả khi đang tải,
// nếu không Next.js báo lỗi "Could not validate that a segment ... has instant navigation".
// Vì vậy ở đây trang con vẫn được render nhưng bị ẩn (hidden) cho tới khi biết người dùng là ai.
// Các trang con tự xử lý trường hợp chưa có user (không đọc dữ liệu khi uid chưa có).
import { Suspense, useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import AppNav from "./AppNav";
import { useAuth } from "@/lib/auth-context";

export default function AuthGate({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const ready = !loading && Boolean(user);

  useEffect(() => {
    if (!loading && !user) router.replace("/");
  }, [loading, user, router]);

  return (
    <div className="flex min-h-screen">
      <Suspense fallback={null}>
        <AppNav />
      </Suspense>
      <main className="min-w-0 flex-1 p-4 pb-24 md:p-8">
        {!ready && <p className="text-gray-500">Đang tải...</p>}
        <div hidden={!ready}>{children}</div>
      </main>
    </div>
  );
}
