"use client";

// Màn hình Đăng nhập (tính năng 1 · TV1).
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

export default function LoginPage() {
  const { user, loading, configured, demo, signInWithGoogle, signInDemo } = useAuth();
  const router = useRouter();
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) router.replace("/dashboard");
  }, [user, router]);

  async function handleLogin() {
    setError("");
    try {
      await signInWithGoogle();
    } catch {
      setError("Đăng nhập không thành công. Thử lại nhé.");
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-sm rounded-xl border border-gray-200 p-8 text-center shadow-sm">
        <h1 className="text-2xl font-bold">StudyMate</h1>
        <p className="mt-2 text-sm text-gray-500">
          Thời khóa biểu, deadline, ghi chú và ôn tập với AI
        </p>

        {configured && (
          <button
            onClick={handleLogin}
            disabled={loading}
            className="mt-6 w-full rounded-md bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Đang kiểm tra..." : "Đăng nhập bằng Google"}
          </button>
        )}

        {demo && (
          <>
            <p className="mt-6 rounded-md bg-yellow-50 p-3 text-left text-sm text-yellow-800">
              Máy này chưa có cấu hình Firebase (<code>.env.local</code>). Bạn vẫn xem thử app
              được: dữ liệu mẫu chỉ lưu trong trình duyệt.
            </p>
            <button
              onClick={signInDemo}
              disabled={loading}
              className="mt-4 w-full rounded-md bg-gray-900 px-4 py-2 font-medium text-white hover:bg-gray-700 disabled:opacity-50"
            >
              Vào chế độ xem thử
            </button>
          </>
        )}

        {!configured && !demo && (
          <p className="mt-6 rounded-md bg-yellow-50 p-3 text-left text-sm text-yellow-800">
            Chưa cấu hình Firebase. Sao chép <code>.env.example</code> thành{" "}
            <code>.env.local</code>, điền giá trị rồi chạy lại <code>npm run dev</code>.
          </p>
        )}

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
      </div>
    </main>
  );
}
