// Các hàm xử lý ngày cho thời khóa biểu.
//
// Quy ước: ngày lưu dạng chuỗi "YYYY-MM-DD" (DateStr), giờ dạng "HH:MM".
// Tính toán bằng UTC để không bị lệch ngày do múi giờ:
// new Date("2026-12-15") bị hiểu là 00:00 UTC, tức 07:00 ở Việt Nam,
// nhưng ở múi giờ âm (ví dụ Mỹ) lại thành ngày 14. Dùng Date.UTC thì luôn đúng.

export type DateStr = string;

const DAY_MS = 24 * 60 * 60 * 1000;
const pad = (n: number) => String(n).padStart(2, "0");

function toUtcMs(s: DateStr): number {
  const [y, m, d] = s.split("-").map(Number);
  return Date.UTC(y, m - 1, d); // tháng trong JavaScript đếm từ 0
}

function fromUtcMs(ms: number): DateStr {
  const dt = new Date(ms);
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
}

/** Ngày hôm nay theo giờ trên máy người dùng. */
export function todayStr(): DateStr {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function addDays(s: DateStr, n: number): DateStr {
  return fromUtcMs(toUtcMs(s) + n * DAY_MS);
}

/** Thứ trong tuần theo kiểu Việt Nam: 1 = Thứ 2 ... 6 = Thứ 7, 7 = Chủ nhật. */
export function dayOfWeek(s: DateStr): number {
  const jsDay = new Date(toUtcMs(s)).getUTCDay(); // JavaScript: 0 = Chủ nhật
  return jsDay === 0 ? 7 : jsDay;
}

/** Thứ 2 của tuần chứa ngày s. */
export function startOfWeek(s: DateStr): DateStr {
  return addDays(s, 1 - dayOfWeek(s));
}

/** "07:30" -> 450 (số phút tính từ 00:00). */
export function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

export const DAY_NAMES = ["", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật"];
export const DAY_SHORT = ["", "T2", "T3", "T4", "T5", "T6", "T7", "CN"];

/** "2026-12-15" -> "15/12" */
export function formatDayMonth(s: DateStr): string {
  const [, m, d] = s.split("-");
  return `${d}/${m}`;
}

/** "2026-12-15" -> "15/12/2026" */
export function formatDate(s: DateStr): string {
  const [y, m, d] = s.split("-");
  return `${d}/${m}/${y}`;
}
