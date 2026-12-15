"use client";

// Form thêm một buổi học lặp hằng tuần cho một môn.
import { useState } from "react";
import type { Session } from "@/types";
import { addItem } from "@/lib/store";
import { addDays, DAY_NAMES, timeToMinutes, todayStr } from "@/lib/dates";
import { btn, input, label } from "@/lib/ui";

type Props = {
  uid: string;
  courseId: string;
  onDone: () => void;
};

export default function SessionForm({ uid, courseId, onDone }: Props) {
  const [dayOfWeek, setDayOfWeek] = useState<Session["dayOfWeek"]>(1);
  const [startTime, setStartTime] = useState("07:00");
  const [endTime, setEndTime] = useState("09:00");
  const [room, setRoom] = useState("");
  // Mặc định: từ hôm nay, kéo dài 15 tuần (khoảng một học kỳ)
  const [startDate, setStartDate] = useState(todayStr());
  const [endDate, setEndDate] = useState(addDays(todayStr(), 7 * 15));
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
    setSaving(true);
    try {
      await addItem<Session>("sessions", uid, {
        courseId,
        dayOfWeek,
        startTime,
        endTime,
        room: room.trim(),
        startDate,
        endDate,
      });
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
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex justify-end gap-2">
        <button type="button" className={btn.secondary} onClick={onDone}>
          Hủy
        </button>
        <button type="submit" className={btn.primary} disabled={saving}>
          {saving ? "Đang lưu..." : "Thêm buổi học"}
        </button>
      </div>
    </form>
  );
}
