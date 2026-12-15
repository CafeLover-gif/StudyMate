// Khung chung cho mọi màn hình sau khi đăng nhập (menu + kiểm tra đăng nhập nằm trong AuthGate).
// Thư mục (app) là "route group": không xuất hiện trong URL.
import type { ReactNode } from "react";
import AuthGate from "@/components/AuthGate";

export default function AppLayout({ children }: { children: ReactNode }) {
  return <AuthGate>{children}</AuthGate>;
}
