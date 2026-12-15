"use client";

import Placeholder from "@/components/Placeholder";
import { useAuth } from "@/lib/auth-context";

export default function DashboardPage() {
  const { user } = useAuth();
  return (
    <>
      <p className="mx-auto mb-4 max-w-2xl text-gray-600">
        Xin chào, {user?.displayName ?? "bạn"} 👋
      </p>
      <Placeholder
        title="Tổng quan"
        feature="Tính năng 5"
        owner="TV4"
        todo={[
          "Hôm nay học gì (đọc sessions + sessionChanges của hôm nay)",
          "Deadline trong 7 ngày tới",
          "Thay đổi lịch mới nhất",
          "Hộp thông báo trong app (collection notifications)",
        ]}
      />
    </>
  );
}
