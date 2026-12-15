"use client";

import Placeholder from "@/components/Placeholder";
import { useAuth } from "@/lib/auth-context";

export default function SettingsPage() {
  const { user, signOut } = useAuth();
  return (
    <>
      <Placeholder
        title="Cài đặt"
        feature="Tính năng 1"
        owner="TV1"
        todo={[
          "Sửa hồ sơ: trường, năm học",
          "Bật/tắt chia sẻ lịch cho nhóm (shareSchedule)",
        ]}
      />
      <div className="mx-auto mt-6 max-w-2xl">
        <p className="text-sm text-gray-600">Đang đăng nhập: {user?.email}</p>
        <button
          onClick={signOut}
          className="mt-2 rounded-md border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
        >
          Đăng xuất
        </button>
      </div>
    </>
  );
}
