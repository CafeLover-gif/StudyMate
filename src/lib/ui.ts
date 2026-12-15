// Class Tailwind dùng lại nhiều nơi, để các màn hình trông đồng bộ.
export const btn = {
  primary:
    "rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50",
  secondary:
    "rounded-md border border-gray-300 bg-white px-3 py-2 text-sm hover:bg-gray-50 disabled:opacity-50",
  danger:
    "rounded-md border border-red-200 bg-white px-3 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50",
  link: "text-sm text-blue-600 hover:underline",
};

export const input =
  "w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500";

export const label = "mb-1 block text-sm font-medium text-gray-700";

// Bảng màu cho môn học
export const COURSE_COLORS = [
  "#2563eb", // xanh dương
  "#16a34a", // xanh lá
  "#ea580c", // cam
  "#9333ea", // tím
  "#db2777", // hồng
  "#0891b2", // xanh ngọc
  "#ca8a04", // vàng đậm
  "#475569", // xám
];

/** Màu nền nhạt từ màu môn học: "#2563eb" -> "#2563eb1f" (thêm độ trong suốt). */
export function tint(hex: string, alpha = "1f"): string {
  return /^#[0-9a-f]{6}$/i.test(hex) ? hex + alpha : hex;
}
