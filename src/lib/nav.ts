// Danh sách màn hình trong menu. Thêm màn hình mới thì thêm vào đây.
export type NavItem = {
  href: string;
  label: string;
  icon: string;
  mobile: boolean; // hiện trên thanh menu dưới cùng của điện thoại
};

export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Tổng quan", icon: "🏠", mobile: true },
  { href: "/thoi-khoa-bieu", label: "Thời khóa biểu", icon: "📅", mobile: true },
  { href: "/mon-hoc", label: "Môn học", icon: "📚", mobile: false },
  { href: "/deadline", label: "Deadline", icon: "⏰", mobile: true },
  { href: "/ghi-chu", label: "Ghi chú", icon: "📝", mobile: false },
  { href: "/tro-ly-ai", label: "Trợ lý AI", icon: "✨", mobile: true },
  { href: "/nhom", label: "Nhóm học", icon: "👥", mobile: false },
  { href: "/thong-ke", label: "Thống kê", icon: "📊", mobile: false },
  { href: "/cai-dat", label: "Cài đặt", icon: "⚙️", mobile: true },
];
