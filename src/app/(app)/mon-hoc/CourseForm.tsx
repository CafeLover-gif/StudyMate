"use client";

// Form thêm / sửa môn học.
import { useState } from "react";
import type { Course } from "@/types";
import { addItem, updateItem } from "@/lib/store";
import { btn, COURSE_COLORS, input, label } from "@/lib/ui";

type Props = {
  uid: string;
  course?: Course; // có thì là sửa, không có thì là thêm mới
  defaultColor?: string;
  onDone: () => void;
};

export default function CourseForm({ uid, course, defaultColor, onDone }: Props) {
  const [code, setCode] = useState(course?.code ?? "");
  const [name, setName] = useState(course?.name ?? "");
  const [semester, setSemester] = useState(course?.semester ?? "");
  const [color, setColor] = useState(course?.color ?? defaultColor ?? COURSE_COLORS[0]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); // chặn trình duyệt tải lại trang khi gửi form
    if (!name.trim()) {
      setError("Nhập tên môn học.");
      return;
    }
    const data = {
      code: code.trim().toUpperCase(),
      name: name.trim(),
      semester: semester.trim(),
      color,
    };
    setSaving(true);
    try {
      if (course) await updateItem<Course>("courses", course.id, data);
      else await addItem<Course>("courses", uid, data);
      onDone();
    } catch {
      setError("Không lưu được. Thử lại nhé.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
      <div className="grid gap-3 sm:grid-cols-[140px_1fr]">
        <div>
          <label className={label} htmlFor="c-code">Mã môn</label>
          <input id="c-code" className={input} placeholder="CO1005" value={code} onChange={(e) => setCode(e.target.value)} />
        </div>
        <div>
          <label className={label} htmlFor="c-name">Tên môn *</label>
          <input id="c-name" className={input} placeholder="Nhập môn điện toán" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
      </div>
      <div>
        <label className={label} htmlFor="c-sem">Học kỳ</label>
        <input id="c-sem" className={input} placeholder="HK1 2026-2027" value={semester} onChange={(e) => setSemester(e.target.value)} />
      </div>
      <div>
        <span className={label}>Màu</span>
        <div className="flex flex-wrap gap-2">
          {COURSE_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              aria-label={`Chọn màu ${c}`}
              onClick={() => setColor(c)}
              className={`h-7 w-7 rounded-full ring-offset-2 ${color === c ? "ring-2 ring-gray-900" : ""}`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex justify-end gap-2">
        <button type="button" className={btn.secondary} onClick={onDone}>
          Hủy
        </button>
        <button type="submit" className={btn.primary} disabled={saving}>
          {saving ? "Đang lưu..." : course ? "Lưu" : "Thêm môn"}
        </button>
      </div>
    </form>
  );
}
