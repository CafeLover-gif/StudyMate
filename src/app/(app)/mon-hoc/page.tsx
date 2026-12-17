"use client";

// Màn hình Môn học (tính năng 2 · TV1): thêm/sửa/xóa môn, thêm/xóa buổi học lặp hằng tuần,
// xem lịch sử các buổi đã đổi.
import { useMemo, useState } from "react";
import Link from "next/link";
import type { Course, Session, SessionChange } from "@/types";
import { useAuth } from "@/lib/auth-context";
import { removeItems, useUserCollection } from "@/lib/store";
import { DAY_NAMES, formatDate, timeToMinutes } from "@/lib/dates";
import { btn, COURSE_COLORS } from "@/lib/ui";
import CourseForm from "./CourseForm";
import SessionForm from "./SessionForm";

const CHANGE_TEXT: Record<SessionChange["type"], string> = {
  cancel: "Nghỉ",
  makeup: "Học bù",
  roomChange: "Đổi phòng",
  timeChange: "Đổi giờ",
};

function describeChange(c: SessionChange): string {
  const parts = [`${CHANGE_TEXT[c.type]} ${formatDate(c.date)}`];
  if (c.newStart && c.newEnd) parts.push(`${c.newStart}–${c.newEnd}`);
  if (c.newRoom) parts.push(`phòng ${c.newRoom}`);
  if (c.note) parts.push(c.note);
  return parts.join(" · ");
}

export default function CoursesPage() {
  const { user } = useAuth();
  const uid = user?.uid;

  const courses = useUserCollection<Course>("courses", uid);
  const sessions = useUserCollection<Session>("sessions", uid);
  const changes = useUserCollection<SessionChange>("sessionChanges", uid);

  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [addingSessionFor, setAddingSessionFor] = useState<string | null>(null);
  const [editingSessionId, setEditingSessionId] = useState<string | null>(null);

  const sortedCourses = useMemo(
    () => [...courses.items].sort((a, b) => a.name.localeCompare(b.name, "vi")),
    [courses.items],
  );

  if (!uid) return null;
  if (courses.loading || sessions.loading || changes.loading) {
    return <p className="text-gray-500">Đang tải...</p>;
  }

  const sessionsOf = (courseId: string) =>
    sessions.items
      .filter((s) => s.courseId === courseId)
      .sort((a, b) => a.dayOfWeek - b.dayOfWeek || timeToMinutes(a.startTime) - timeToMinutes(b.startTime));

  async function deleteCourse(course: Course) {
    const ownSessions = sessionsOf(course.id).map((s) => s.id);
    const ownChanges = changes.items.filter((c) => ownSessions.includes(c.sessionId)).map((c) => c.id);
    const ok = window.confirm(
      `Xóa môn "${course.name}" cùng ${ownSessions.length} buổi học và ${ownChanges.length} thay đổi? Không thể hoàn tác.`,
    );
    if (!ok) return;
    // Xóa phần "con" trước rồi mới xóa môn, để không để lại dữ liệu mồ côi
    await removeItems("sessionChanges", ownChanges);
    await removeItems("sessions", ownSessions);
    await removeItems("courses", [course.id]);
  }

  async function deleteSession(session: Session) {
    const ownChanges = changes.items.filter((c) => c.sessionId === session.id).map((c) => c.id);
    if (!window.confirm("Xóa buổi học này khỏi thời khóa biểu?")) return;
    await removeItems("sessionChanges", ownChanges);
    await removeItems("sessions", [session.id]);
  }

  // Màu gợi ý cho môn mới: màu đầu tiên chưa môn nào dùng
  const usedColors = new Set(courses.items.map((c) => c.color));
  const nextColor = COURSE_COLORS.find((c) => !usedColors.has(c)) ?? COURSE_COLORS[0];

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Môn học</h1>
          <p className="text-sm text-gray-500">{courses.items.length} môn</p>
        </div>
        <div className="flex gap-2">
          <Link href="/thoi-khoa-bieu" className={btn.secondary}>
            Xem thời khóa biểu
          </Link>
          {!adding && (
            <button className={btn.primary} onClick={() => setAdding(true)}>
              + Thêm môn
            </button>
          )}
        </div>
      </div>

      {(courses.error || sessions.error || changes.error) && (
        <p className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-700">
          Không tải được dữ liệu: {courses.error || sessions.error || changes.error}
        </p>
      )}

      {adding && (
        <div className="mb-4">
          <CourseForm uid={uid} defaultColor={nextColor} onDone={() => setAdding(false)} />
        </div>
      )}

      {sortedCourses.length === 0 && !adding && (
        <p className="rounded-lg border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500">
          Chưa có môn nào. Bấm “+ Thêm môn” để bắt đầu.
        </p>
      )}

      <div className="space-y-4">
        {sortedCourses.map((course) => {
          const list = sessionsOf(course.id);
          const ids = list.map((s) => s.id);
          const history = changes.items
            .filter((c) => ids.includes(c.sessionId))
            .sort((a, b) => b.date.localeCompare(a.date));

          if (editingId === course.id) {
            return (
              <CourseForm key={course.id} uid={uid} course={course} onDone={() => setEditingId(null)} />
            );
          }

          return (
            <section key={course.id} className="rounded-lg border border-gray-200 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="mt-1.5 h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: course.color }} />
                  <div>
                    <h2 className="font-semibold">{course.name}</h2>
                    <p className="text-sm text-gray-500">
                      {[course.code, course.semester].filter(Boolean).join(" · ") || "Chưa có mã môn"}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 gap-3">
                  <button className={btn.link} onClick={() => setEditingId(course.id)}>
                    Sửa
                  </button>
                  <button className="text-sm text-red-600 hover:underline" onClick={() => deleteCourse(course)}>
                    Xóa
                  </button>
                </div>
              </div>

              {/* Các buổi học lặp hằng tuần */}
              <ul className="mt-3 divide-y divide-gray-100 text-sm">
                {list.map((s) =>
                  editingSessionId === s.id ? (
                    <li key={s.id} className="py-2">
                      <SessionForm
                        uid={uid}
                        courseId={course.id}
                        session={s}
                        onDone={() => setEditingSessionId(null)}
                      />
                    </li>
                  ) : (
                    <li key={s.id} className="flex items-center justify-between gap-3 py-2">
                      <span>
                        <b>{DAY_NAMES[s.dayOfWeek]}</b> · {s.startTime}–{s.endTime}
                        {s.room && ` · ${s.room}`}
                        <span className="block text-xs text-gray-500">
                          {formatDate(s.startDate)} – {formatDate(s.endDate)}
                        </span>
                      </span>
                      <span className="flex shrink-0 gap-3">
                        <button
                          className="text-xs text-gray-500 hover:text-blue-600"
                          onClick={() => {
                            setEditingSessionId(s.id);
                            setAddingSessionFor(null);
                          }}
                        >
                          Sửa
                        </button>
                        <button className="text-xs text-gray-400 hover:text-red-600" onClick={() => deleteSession(s)}>
                          Xóa
                        </button>
                      </span>
                    </li>
                  ),
                )}
                {list.length === 0 && <li className="py-2 text-gray-400">Chưa có buổi học nào</li>}
              </ul>

              {addingSessionFor === course.id ? (
                <SessionForm uid={uid} courseId={course.id} onDone={() => setAddingSessionFor(null)} />
              ) : (
                <button
                  className={`${btn.link} mt-2`}
                  onClick={() => {
                    setAddingSessionFor(course.id);
                    setEditingSessionId(null);
                  }}
                >
                  + Thêm buổi học
                </button>
              )}

              {/* Lịch sử thay đổi */}
              {history.length > 0 && (
                <details className="mt-3 text-sm">
                  <summary className="cursor-pointer text-gray-600">
                    Các buổi đã đổi ({history.length})
                  </summary>
                  <ul className="mt-2 space-y-1 text-gray-700">
                    {history.map((c) => (
                      <li key={c.id}>{describeChange(c)}</li>
                    ))}
                  </ul>
                </details>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
