// Tính lịch học thực tế từ lịch lặp (sessions) và các thay đổi đột xuất (sessionChanges).
// Đây là "bộ não" của tính năng Thời khóa biểu: hàm thuần, không đụng tới Firebase hay giao diện,
// nên dễ đọc, dễ kiểm thử và dùng lại được cho Dashboard, gợi ý giờ học, tìm giờ rảnh...
import type { Session, SessionChange } from "@/types";
import { addDays, dayOfWeek, timeToMinutes, type DateStr } from "./dates";

export type OccurrenceStatus = "normal" | "cancelled" | "changed" | "makeup";

/** Một buổi học cụ thể vào một ngày cụ thể. */
export type Occurrence = {
  key: string; // khóa duy nhất cho React
  sessionId: string;
  courseId: string;
  date: DateStr;
  start: string;
  end: string;
  room: string;
  status: OccurrenceStatus;
  changes: SessionChange[]; // các thay đổi đang áp dụng cho buổi này
};

/**
 * Trả về các buổi học trong `days` ngày, bắt đầu từ ngày `from`.
 *
 * Với mỗi ngày:
 *  1. Lấy các session có cùng thứ và ngày đó nằm trong [startDate, endDate].
 *  2. Áp các thay đổi của session đó trong đúng ngày đó:
 *     - cancel: buổi vẫn được trả về nhưng có status "cancelled" (giao diện gạch ngang)
 *     - roomChange / timeChange: thay phòng / giờ, status "changed"
 *  3. Thêm các buổi học bù (makeup) rơi vào ngày đó.
 */
export function getOccurrences(
  sessions: Session[],
  changes: SessionChange[],
  from: DateStr,
  days: number,
): Occurrence[] {
  const sessionById = new Map(sessions.map((s) => [s.id, s]));
  const result: Occurrence[] = [];

  for (let i = 0; i < days; i++) {
    const date = addDays(from, i);
    const dow = dayOfWeek(date);

    // 1 + 2: buổi học thường, có thể bị nghỉ hoặc đổi
    for (const s of sessions) {
      if (s.dayOfWeek !== dow) continue;
      // So sánh chuỗi "YYYY-MM-DD" theo thứ tự chữ cũng chính là thứ tự ngày
      if (date < s.startDate || date > s.endDate) continue;

      const todays = changes.filter(
        (c) => c.sessionId === s.id && c.date === date && c.type !== "makeup",
      );
      const occ: Occurrence = {
        key: `${s.id}_${date}`,
        sessionId: s.id,
        courseId: s.courseId,
        date,
        start: s.startTime,
        end: s.endTime,
        room: s.room,
        status: "normal",
        changes: todays,
      };
      for (const c of todays) {
        if (c.type === "cancel") occ.status = "cancelled";
        if (c.type === "roomChange" && c.newRoom) occ.room = c.newRoom;
        if (c.type === "timeChange") {
          if (c.newStart) occ.start = c.newStart;
          if (c.newEnd) occ.end = c.newEnd;
        }
      }
      if (occ.status !== "cancelled" && todays.length > 0) occ.status = "changed";
      result.push(occ);
    }

    // 3: buổi học bù
    for (const c of changes) {
      if (c.type !== "makeup" || c.date !== date) continue;
      const s = sessionById.get(c.sessionId);
      if (!s) continue; // session đã bị xóa
      result.push({
        key: `makeup_${c.id}`,
        sessionId: s.id,
        courseId: s.courseId,
        date,
        start: c.newStart ?? s.startTime,
        end: c.newEnd ?? s.endTime,
        room: c.newRoom || s.room,
        status: "makeup",
        changes: [c],
      });
    }
  }

  return result.sort(
    (a, b) =>
      a.date.localeCompare(b.date) ||
      timeToMinutes(a.start) - timeToMinutes(b.start),
  );
}

/** Lịch cả tuần, bắt đầu từ Thứ 2 `weekStart`. */
export function getWeekOccurrences(
  sessions: Session[],
  changes: SessionChange[],
  weekStart: DateStr,
): Occurrence[] {
  return getOccurrences(sessions, changes, weekStart, 7);
}

/** Lịch của một ngày (dùng cho Dashboard "Hôm nay học gì"). */
export function getDayOccurrences(
  sessions: Session[],
  changes: SessionChange[],
  date: DateStr,
): Occurrence[] {
  return getOccurrences(sessions, changes, date, 1);
}
