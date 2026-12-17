"use client";

// Form thêm hoặc sửa một buổi học lặp hằng tuần của một môn.
// Có `session` là sửa (cập nhật cả chuỗi buổi học), không có là thêm mới.
import { useState } from "react";
import type { Session } from "@/types";
import { addItem, updateItem } from "@/lib/store";
import { addDays, DAY_NAMES, timeToMinutes, todayStr } from "@/lib/dates";
import { btn, input, label } from "@/lib/ui";

type Props = {
  uid: string;
  courseId: string;
  session?: Session;
  onDone: () => void;
};

export default function SessionForm({ uid, courseId, session, onDone }: Props) {
  const [dayOfWeek, setDayOfWeek] = useState<Session["dayOfWeek"]>(session?.dayOfWeek ?? 1);
  const [startTime, setStartTime] = useState(session?.startTime ?? "07:00");
  const [endTime, setEndTime] = useState(session?.endTime ?? "09:00");
  const [room, setRoom] = useState(session?.room ?? "");
  // Thêm mới: mặc định từ hôm nay, kéo dài 15 tuần (khoảng một học kỳ)
  const [startDate, setStartDate] = useState(() => session?.startDate ?? todayStr());
  const [endDate, setEndDate] = useState(() => session?.endDate ?? addDays(todayStr(), 7 * 15));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (timeToMinutes(endTime) <= timeToMinutes(startTime)) {
      setError("Giờ kết thúc phải sau giờ bắt đầu.");
      return;
    }
    if (!startDate || !endDate || endDate < startDate) {
      setError("Ngày kết thúc phải sau ngày bắt đầu.");
      return;
    }
    const data = {
      courseId,
      dayOfWeek,
      startTime,
      endTime,
      room: room.trim(),
      startDate,
      endDate,
    };
    setSaving(true);
    try {
      if (session) await updateItem<Session>("sessions", session.id, data);
      else await addItem<Session>("sessions", uid, data);
      onDone();
    } catch {
      setError("Không lưu được. Thử lại nhé.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-3 space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div>
          <label className={label} htmlFor="s-day">Thứ</label>
          <select
            id="s-day"
            className={input}
            value={dayOfWeek}
            onChange={(e) => setDayOfWeek(Number(e.target.value) as Session["dayOfWeek"])}
          >
            {[1, 2, 3, 4, 5, 6, 7].map((d) => (
              <option key={d} value={d}>
                {DAY_NAMES[d]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="s-start">Bắt đầu</label>
          <input id="s-start" type="time" className={input} value={startTime} onChange={(e) => setStartTime(e.target.value)} />
        </div>
        <div>
          <label className={label} htmlFor="s-end">Kết thúc</label>
          <input id="s-end" type="time" className={input} value={endTime} onChange={(e) => setEndTime(e.target.value)} />
        </div>
        <div>
          <label className={label} htmlFor="s-room">Phòng</label>
          <input id="s-room" className={input} placeholder="B4-201" value={room} onChange={(e) => setRoom(e.target.value)} />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={label} htmlFor="s-from">Từ ngày</label>
          <input id="s-from" type="date" className={input} value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        </div>
        <div>
          <label className={label} htmlFor="s-to">Đến ngày</label>
          <input id="s-to" type="date" className={input} value={endDate} onChange={(e) => setEndDate(e.target.value)} />
        </div>
      </div>
      {session && session.dayOfWeek !== dayOfWeek && (
        <p className="text-sm text-amber-700">
          Đổi thứ trong tuần: các thay đổi đã đánh dấu (nghỉ, đổi phòng...) theo ngày cũ sẽ không
          còn khớp với buổi nào và bị ẩn khỏi thời khóa biểu.
        </p>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex justify-end gap-2">
        <button type="button" className={btn.secondary} onClick={onDone}>
          Hủy
        </button>
        <button type="submit" className={btn.primary} disabled={saving}>
          {saving ? "Đang lưu..." : session ? "Lưu" : "Thêm buổi học"}
        </button>
      </div>
    </form>
  );
}
