"use client";

// Ngày hôm nay, chỉ tính trên trình duyệt.
//
// Vì sao không gọi todayStr() thẳng trong component? Next.js 16 render trước (prerender) trang
// trên server lúc build; nếu đọc giờ ở đó, "hôm nay" sẽ bị đóng băng thành ngày build.
// useSyncExternalStore cho phép trả về null trên server và giá trị thật trên trình duyệt.
// Mỗi phút kiểm tra lại một lần để qua nửa đêm thì "hôm nay" tự đổi.
import { useSyncExternalStore } from "react";
import { todayStr, type DateStr } from "./dates";

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, 60_000);
  return () => clearInterval(timer);
}

export function useToday(): DateStr | null {
  return useSyncExternalStore(subscribe, todayStr, () => null);
}
