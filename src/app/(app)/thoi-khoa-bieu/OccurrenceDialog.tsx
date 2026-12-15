"use client";

// Hộp thoại khi bấm vào một buổi học: xem chi tiết, đánh dấu nghỉ / đổi phòng / đổi giờ,
// thêm buổi học bù, hoặc hoàn tác thay đổi. Mọi thay đổi chỉ áp dụng cho đúng buổi này
// (lưu thành một document sessionChanges), các tuần khác giữ nguyên.
import { useState } from "react";
import Modal from "@/components/Modal";
import type { Course, SessionChange } from "@/types";
import type { Occurrence } from "@/lib/schedule";
import { addItem, removeItems } from "@/lib/store";
import { dayOfWeek, DAY_NAMES, formatDate, timeToMinutes } from "@/lib/dates";
import { btn, input, label } from "@/lib/ui";
import { statusLabel } from "./OccurrenceBlock";

type Mode = "cancel" | "room" | "time" | "makeup";

const MODE_LABELS: Record<Mode, string> = {
  cancel: "Nghỉ buổi này",
  room: "Đổi phòng",
  time: "Đổi giờ",
  makeup: "Thêm học bù",
};

const CHANGE_LABELS: Record<SessionChange["type"], string> = {
  cancel: "Nghỉ",
  makeup: "Học bù",
  roomChange: "Đổi phòng",
  timeChange: "Đổi giờ",
};

type Props = {
  occ: Occurrence;
  course: Course | undefined;
  uid: string;
  onClose: () => void;
};

export default function OccurrenceDialog({ occ, course, uid, onClose }: Props) {
  const [mode, setMode] = useState<Mode | null>(null);
  const [room, setRoom] = useState(occ.room);
  const [start, setStart] = useState(occ.start);
  const [end, setEnd] = useState(occ.end);
  const [date, setDate] = useState(occ.date);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // Buổi đã nghỉ thì chỉ còn thêm học bù; buổi học bù thì không đổi tiếp được
  const modes: Mode[] =
    occ.status === "makeup"
      ? []
      : occ.status === "cancelled"
        ? ["makeup"]
        : ["cancel", "room", "time", "makeup"];

  async function save() {
    setError("");
    if ((mode === "time" || mode === "makeup") && timeToMinutes(end) <= timeToMinutes(start)) {
      setError("Giờ kết thúc phải sau giờ bắt đầu.");
      return;
    }
    if ((mode === "room" || mode === "makeup") && !room.trim()) {
      setError("Nhập phòng học.");
      return;
    }

    const base = { sessionId: occ.sessionId, note: note.trim() || undefined };
    const change: Omit<SessionChange, "id" | "userId"> =
      mode === "cancel"
        ? { ...base, date: occ.date, type: "cancel" }
        : mode === "room"
          ? { ...base, date: occ.date, type: "roomChange", newRoom: room.trim() }
          : mode === "time"
            ? { ...base, date: occ.date, type: "timeChange", newStart: start, newEnd: end }
            : { ...base, date, type: "makeup", newStart: start, newEnd: end, newRoom: room.trim() };

    setSaving(true);
    try {
      await addItem<SessionChange>("sessionChanges", uid, change);
      onClose();
    } catch {
      setError("Không lưu được. Kiểm tra mạng rồi thử lại.");
      setSaving(false);
    }
  }

  async function undo(changeId: string) {
    setSaving(true);
    try {
      await removeItems("sessionChanges", [changeId]);
      onClose();
    } catch {
      setError("Không hoàn tác được. Thử lại nhé.");
      setSaving(false);
    }
  }

  const badge = statusLabel(occ);

  return (
    <Modal title={course?.name ?? "Môn đã xóa"} onClose={onClose}>
      <dl className="grid grid-cols-[90px_1fr] gap-y-1 text-sm">
        <dt className="text-gray-500">Mã môn</dt>
        <dd>{course?.code ?? "?"}</dd>
        <dt className="text-gray-500">Ngày</dt>
        <dd>
          {DAY_NAMES[dayOfWeek(occ.date)]}, {formatDate(occ.date)}
        </dd>
        <dt className="text-gray-500">Giờ</dt>
        <dd>
          {occ.start}–{occ.end}
        </dd>
        <dt className="text-gray-500">Phòng</dt>
        <dd>{occ.room}</dd>
        {badge && (
          <>
            <dt className="text-gray-500">Trạng thái</dt>
            <dd className="font-medium">{badge}</dd>
          </>
        )}
      </dl>

      {/* Các thay đổi đang áp dụng, có thể hoàn tác */}
      {occ.changes.length > 0 && (
        <ul className="mt-4 space-y-2">
          {occ.changes.map((c) => (
            <li
              key={c.id}
              className="flex items-center justify-between gap-3 rounded-md bg-gray-50 px-3 py-2 text-sm"
            >
              <span>
                <b>{CHANGE_LABELS[c.type]}</b>
                {c.note && <span className="text-gray-600"> · {c.note}</span>}
              </span>
              <button
                className={btn.link}
                disabled={saving}
                onClick={() => undo(c.id)}
              >
                {c.type === "makeup" ? "Xóa buổi bù" : "Hoàn tác"}
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Chọn loại thay đổi */}
      {modes.length > 0 && (
        <div className="mt-5">
          <p className="mb-2 text-sm font-medium text-gray-700">Buổi này có thay đổi?</p>
          <div className="flex flex-wrap gap-2">
            {modes.map((m) => (
              <button
                key={m}
                onClick={() => {
                  setMode(m);
                  setError("");
                }}
                className={`rounded-full border px-3 py-1 text-sm ${
                  mode === m
                    ? "border-blue-600 bg-blue-50 text-blue-700"
                    : "border-gray-300 hover:bg-gray-50"
                }`}
              >
                {MODE_LABELS[m]}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Form theo loại thay đổi */}
      {mode && (
        <div className="mt-4 space-y-3">
          {mode === "makeup" && (
            <div>
              <label className={label} htmlFor="mk-date">Ngày học bù</label>
              <input id="mk-date" type="date" className={input} value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
          )}
          {(mode === "time" || mode === "makeup") && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={label} htmlFor="ch-start">Bắt đầu</label>
                <input id="ch-start" type="time" className={input} value={start} onChange={(e) => setStart(e.target.value)} />
              </div>
              <div>
                <label className={label} htmlFor="ch-end">Kết thúc</label>
                <input id="ch-end" type="time" className={input} value={end} onChange={(e) => setEnd(e.target.value)} />
              </div>
            </div>
          )}
          {(mode === "room" || mode === "makeup") && (
            <div>
              <label className={label} htmlFor="ch-room">Phòng</label>
              <input id="ch-room" className={input} value={room} onChange={(e) => setRoom(e.target.value)} />
            </div>
          )}
          <div>
            <label className={label} htmlFor="ch-note">Ghi chú (không bắt buộc)</label>
            <input
              id="ch-note"
              className={input}
              placeholder="Ví dụ: Thầy đi hội thảo"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-2">
            <button className={btn.secondary} onClick={() => setMode(null)}>
              Hủy
            </button>
            <button className={btn.primary} disabled={saving} onClick={save}>
              {saving ? "Đang lưu..." : "Lưu"}
            </button>
          </div>
        </div>
      )}

      {!mode && error && <p className="mt-3 text-sm text-red-600">{error}</p>}
    </Modal>
  );
}
