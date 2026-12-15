"use client";

// Màn hình Thời khóa biểu (tính năng 2 · TV1).
// Đọc 3 collection (courses, sessions, sessionChanges), tính lịch của tuần đang xem
// bằng getWeekOccurrences, rồi hiển thị dạng lưới (máy tính) hoặc danh sách (điện thoại).
import { useMemo, useState } from "react";
import Link from "next/link";
import type { Course, Session, SessionChange } from "@/types";
import { useAuth } from "@/lib/auth-context";
import { useUserCollection } from "@/lib/store";
import { getWeekOccurrences, type Occurrence } from "@/lib/schedule";
import { addDays, formatDate, startOfWeek } from "@/lib/dates";
import { useToday } from "@/lib/use-today";
import { btn } from "@/lib/ui";
import WeekGrid from "./WeekGrid";
import DayList from "./DayList";
import OccurrenceDialog from "./OccurrenceDialog";

export default function TimetablePage() {
  const { user } = useAuth();
  const uid = user?.uid;

  const courses = useUserCollection<Course>("courses", uid);
  const sessions = useUserCollection<Session>("sessions", uid);
  const changes = useUserCollection<SessionChange>("sessionChanges", uid);

  const today = useToday(); // null khi đang render trên server
  // Lưu "cách tuần này bao nhiêu tuần" thay vì lưu ngày, để không phải đọc giờ khi khởi tạo state
  const [weekOffset, setWeekOffset] = useState(0);
  const weekStart = today ? addDays(startOfWeek(today), weekOffset * 7) : null;
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  // useMemo: chỉ tính lại khi dữ liệu hoặc tuần thay đổi
  const occurrences = useMemo(
    () => (weekStart ? getWeekOccurrences(sessions.items, changes.items, weekStart) : []),
    [sessions.items, changes.items, weekStart],
  );
  const courseById = useMemo(
    () => new Map(courses.items.map((c) => [c.id, c])),
    [courses.items],
  );

  // Giữ "key" thay vì cả object để hộp thoại luôn thấy dữ liệu mới nhất
  const selected = occurrences.find((o) => o.key === selectedKey) ?? null;
  const select = (o: Occurrence) => setSelectedKey(o.key);

  const loading = courses.loading || sessions.loading || changes.loading;
  const error = courses.error || sessions.error || changes.error;

  if (!today || !weekStart) return <p className="text-gray-500">Đang tải...</p>;

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Thời khóa biểu</h1>
          <p className="text-sm text-gray-500">
            {formatDate(weekStart)} – {formatDate(addDays(weekStart, 6))}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/mon-hoc" className={btn.secondary}>
            Quản lý môn học
          </Link>
          <Link href="/thoi-khoa-bieu/nhap" className={btn.secondary}>
            Nhập bằng ảnh
          </Link>
        </div>
      </div>

      <div className="mb-4 flex items-center gap-2">
        <button className={btn.secondary} onClick={() => setWeekOffset(weekOffset - 1)} aria-label="Tuần trước">
          ← <span className="hidden sm:inline">Tuần trước</span>
        </button>
        <button className={btn.secondary} disabled={weekOffset === 0} onClick={() => setWeekOffset(0)}>
          Tuần này
        </button>
        <button className={btn.secondary} onClick={() => setWeekOffset(weekOffset + 1)} aria-label="Tuần sau">
          <span className="hidden sm:inline">Tuần sau</span> →
        </button>
      </div>

      {error && (
        <p className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
          Không tải được dữ liệu: {error}
        </p>
      )}

      {loading ? (
        <p className="text-gray-500">Đang tải...</p>
      ) : courses.items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-300 p-8 text-center">
          <p className="font-medium">Chưa có môn học nào</p>
          <p className="mt-1 text-sm text-gray-500">
            Thêm môn và giờ học để bắt đầu, hoặc nhập nhanh từ ảnh chụp thời khóa biểu.
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <Link href="/mon-hoc" className={btn.primary}>
              Thêm môn học
            </Link>
            <Link href="/thoi-khoa-bieu/nhap" className={btn.secondary}>
              Nhập bằng ảnh
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="hidden md:block">
            <WeekGrid
              weekStart={weekStart}
              today={today}
              occurrences={occurrences}
              courseById={courseById}
              onSelect={select}
            />
          </div>
          <div className="md:hidden">
            <DayList
              weekStart={weekStart}
              today={today}
              occurrences={occurrences}
              courseById={courseById}
              onSelect={select}
            />
          </div>
          {occurrences.length === 0 && (
            <p className="mt-3 text-sm text-gray-500">Tuần này không có buổi học nào.</p>
          )}
          <p className="mt-3 text-xs text-gray-400">
            Bấm vào một buổi học để đánh dấu nghỉ, đổi phòng, đổi giờ hoặc thêm buổi học bù.
          </p>
        </>
      )}

      {selected && uid && (
        <OccurrenceDialog
          // key: tạo lại hộp thoại (xóa dữ liệu form cũ) khi chọn buổi khác
          key={selected.key}
          occ={selected}
          course={courseById.get(selected.courseId)}
          uid={uid}
          onClose={() => setSelectedKey(null)}
        />
      )}
    </div>
  );
}
