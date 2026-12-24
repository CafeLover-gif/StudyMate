"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import type {
  AppNotification,
  Course,
  Session,
  SessionChange,
  Task,
} from "@/types";
import { useAuth } from "@/lib/auth-context";
import { addDays, formatDate } from "@/lib/dates";
import { getDayOccurrences } from "@/lib/schedule";
import { updateItem, useUserCollection } from "@/lib/store";
import { useToday } from "@/lib/use-today";
import { btn, tint } from "@/lib/ui";

const CHANGE_LABEL: Record<SessionChange["type"], string> = {
  cancel: "Nghỉ",
  makeup: "Học bù",
  roomChange: "Đổi phòng",
  timeChange: "Đổi giờ",
};

function timestampMillis(timestamp: Task["dueAt"] | AppNotification["createdAt"]): number {
  if (typeof timestamp.toMillis === "function") return timestamp.toMillis();
  return timestamp.seconds * 1000 + timestamp.nanoseconds / 1_000_000;
}

function dateToUtcMillis(date: string): number {
  const [year, month, day] = date.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
}

function formatTimestamp(timestamp: AppNotification["createdAt"]): string {
  const millis = timestampMillis(timestamp);
  if (!millis) return "";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(millis);
}

function SkeletonBlock() {
  return (
    <div className="animate-pulse space-y-3" aria-label="Đang tải">
      <div className="h-4 w-2/3 rounded bg-gray-200" />
      <div className="h-3 w-full rounded bg-gray-100" />
      <div className="h-3 w-4/5 rounded bg-gray-100" />
    </div>
  );
}

function BlockFrame({
  title,
  loading,
  error,
  children,
}: {
  title: string;
  loading: boolean;
  error: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-lg border border-gray-200 bg-white p-4">
      <h2 className="mb-3 font-semibold">{title}</h2>
      {error ? (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          <p>Không tải được dữ liệu: {error}</p>
          <button
            type="button"
            className="mt-2 text-sm font-medium underline"
            onClick={() => window.location.reload()}
          >
            Thử lại
          </button>
        </div>
      ) : loading ? (
        <SkeletonBlock />
      ) : (
        children
      )}
    </section>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const uid = user?.uid;
  const router = useRouter();
  const today = useToday();

  const courses = useUserCollection<Course>("courses", uid);
  const sessions = useUserCollection<Session>("sessions", uid);
  const changes = useUserCollection<SessionChange>("sessionChanges", uid);
  const tasks = useUserCollection<Task>("tasks", uid);
  const notifications = useUserCollection<AppNotification>("notifications", uid);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [notificationError, setNotificationError] = useState("");

  const courseById = useMemo(
    () => new Map(courses.items.map((course) => [course.id, course])),
    [courses.items],
  );
  const sessionById = useMemo(
    () => new Map(sessions.items.map((session) => [session.id, session])),
    [sessions.items],
  );

  const todayOccurrences = useMemo(
    () =>
      today ? getDayOccurrences(sessions.items, changes.items, today) : [],
    [today, sessions.items, changes.items],
  );

  const upcomingTasks = useMemo(() => {
    if (!today) return [];
    const start = dateToUtcMillis(today);
    const end = dateToUtcMillis(addDays(today, 8));
    return tasks.items
      .filter((task) => {
        const due = timestampMillis(task.dueAt);
        return task.status === "todo" && due >= start && due < end;
      })
      .sort((a, b) => {
        const dueOrder = timestampMillis(a.dueAt) - timestampMillis(b.dueAt);
        if (dueOrder !== 0) return dueOrder;
        if (a.priority === b.priority) return 0;
        return a.priority === "high" ? -1 : b.priority === "high" ? 1 : 0;
      })
      .slice(0, 5);
  }, [today, tasks.items]);

  const recentChanges = useMemo(
    () =>
      [...changes.items]
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 5),
    [changes.items],
  );

  const sortedNotifications = useMemo(
    () =>
      [...notifications.items].sort(
        (a, b) =>
          timestampMillis(b.createdAt) - timestampMillis(a.createdAt),
      ),
    [notifications.items],
  );

  async function markNotificationRead(notification: AppNotification) {
    setUpdatingId(notification.id);
    setNotificationError("");
    try {
      if (!notification.read) {
        await updateItem<AppNotification>("notifications", notification.id, {
          read: true,
        });
      }
      if (notification.link) router.push(notification.link);
    } catch (error) {
      setNotificationError(
        error instanceof Error ? error.message : "Không thể cập nhật thông báo.",
      );
    } finally {
      setUpdatingId(null);
    }
  }

  async function markReadOnly(notification: AppNotification) {
    setUpdatingId(notification.id);
    setNotificationError("");
    try {
      await updateItem<AppNotification>("notifications", notification.id, {
        read: true,
      });
    } catch (error) {
      setNotificationError(
        error instanceof Error ? error.message : "Không thể đánh dấu đã đọc.",
      );
    } finally {
      setUpdatingId(null);
    }
  }

  if (!uid) return null;

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-5">
        <h1 className="text-2xl font-semibold">Tổng quan</h1>
        <p className="mt-1 text-gray-600">
          Xin chào, {user?.displayName ?? "bạn"} 👋
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <BlockFrame
          title="Lịch học hôm nay"
          loading={!today || courses.loading || sessions.loading || changes.loading}
          error={courses.error || sessions.error || changes.error}
        >
          {todayOccurrences.length === 0 ? (
            <div className="text-sm text-gray-600">
              <p>Hôm nay chưa có buổi học nào.</p>
              <Link href="/thoi-khoa-bieu" className={`${btn.link} mt-2 inline-block`}>
                Xem thời khóa biểu
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {todayOccurrences.map((occurrence) => {
                const course = courseById.get(occurrence.courseId);
                const statusLabel =
                  occurrence.status === "cancelled"
                    ? "Nghỉ"
                    : occurrence.status === "changed"
                      ? "Đã đổi"
                      : occurrence.status === "makeup"
                        ? "Học bù"
                        : "";
                return (
                  <li
                    key={occurrence.key}
                    className="flex items-start gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <span
                      className="mt-1 h-3 w-3 shrink-0 rounded-full"
                      style={{ backgroundColor: course?.color ?? "#94a3b8" }}
                    />
                    <div className="min-w-0">
                      <p
                        className={`font-medium ${
                          occurrence.status === "cancelled" ? "line-through" : ""
                        }`}
                      >
                        {course?.name ?? "Môn học"}
                      </p>
                      <p className="text-sm text-gray-500">
                        {occurrence.start}–{occurrence.end}
                        {occurrence.room && ` · ${occurrence.room}`}
                      </p>
                      {statusLabel && (
                        <span
                          className="mt-1 inline-block rounded px-2 py-0.5 text-xs"
                          style={{
                            color: course?.color ?? "#475569",
                            backgroundColor: tint(course?.color ?? "#475569"),
                          }}
                        >
                          {statusLabel}
                        </span>
                      )}
                    </div>
                  </li>
                );
              })}
              <li className="pt-3">
                <Link href="/thoi-khoa-bieu" className={btn.link}>
                  Xem thời khóa biểu
                </Link>
              </li>
            </ul>
          )}
        </BlockFrame>

        <BlockFrame
          title="Deadline trong 7 ngày tới"
          loading={tasks.loading}
          error={tasks.error}
        >
          {upcomingTasks.length === 0 ? (
            <div className="text-sm text-gray-600">
              <p>Không có deadline sắp tới trong 7 ngày.</p>
              <Link href="/deadline" className={`${btn.link} mt-2 inline-block`}>
                Quản lý deadline
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {upcomingTasks.map((task) => {
                const course = task.courseId
                  ? courseById.get(task.courseId)
                  : undefined;
                const millis = timestampMillis(task.dueAt);
                const dueText = millis
                  ? new Intl.DateTimeFormat("vi-VN", {
                      weekday: "short",
                      day: "2-digit",
                      month: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                    }).format(millis)
                  : "Chưa có hạn";
                return (
                  <li key={task.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-medium">{task.title}</p>
                        {course && (
                          <p className="text-sm text-gray-500">{course.name}</p>
                        )}
                      </div>
                      {task.priority === "high" && (
                        <span className="rounded bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">
                          Gấp
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-gray-500">{dueText}</p>
                  </li>
                );
              })}
              <li className="pt-3">
                <Link href="/deadline" className={btn.link}>
                  Xem tất cả deadline
                </Link>
              </li>
            </ul>
          )}
        </BlockFrame>

        <BlockFrame
          title="Thay đổi lịch mới nhất"
          loading={courses.loading || sessions.loading || changes.loading}
          error={courses.error || sessions.error || changes.error}
        >
          {recentChanges.length === 0 ? (
            <div className="text-sm text-gray-600">
              <p>Chưa có thay đổi lịch nào.</p>
              <Link href="/thoi-khoa-bieu" className={`${btn.link} mt-2 inline-block`}>
                Mở thời khóa biểu
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {recentChanges.map((change) => {
                const session = sessionById.get(change.sessionId);
                const course = session
                  ? courseById.get(session.courseId)
                  : undefined;
                const details = [
                  change.newStart && change.newEnd
                    ? `${change.newStart}–${change.newEnd}`
                    : null,
                  change.newRoom ? `Phòng ${change.newRoom}` : null,
                  change.note,
                ]
                  .filter((detail): detail is string => Boolean(detail))
                  .join(" · ");
                return (
                  <li key={change.id} className="py-3 first:pt-0 last:pb-0">
                    <p className="font-medium">
                      {course?.name ?? "Buổi học"} · {CHANGE_LABEL[change.type]}
                    </p>
                    <p className="text-sm text-gray-500">
                      {formatDate(change.date)}
                      {details ? ` · ${details}` : ""}
                    </p>
                  </li>
                );
              })}
              <li className="pt-3">
                <Link href="/thoi-khoa-bieu" className={btn.link}>
                  Xem thời khóa biểu
                </Link>
              </li>
            </ul>
          )}
        </BlockFrame>

        <BlockFrame
          title="Hộp thông báo"
          loading={notifications.loading}
          error={notifications.error || notificationError}
        >
          {sortedNotifications.length === 0 ? (
            <p className="text-sm text-gray-600">Bạn chưa có thông báo nào.</p>
          ) : (
            <ul className="divide-y divide-gray-100">
              {sortedNotifications.map((notification) => (
                <li
                  key={notification.id}
                  className={`py-3 first:pt-0 last:pb-0 ${
                    notification.read ? "opacity-70" : ""
                  }`}
                >
                  <button
                    type="button"
                    className="w-full text-left"
                    disabled={updatingId === notification.id}
                    onClick={() => void markNotificationRead(notification)}
                  >
                    <div className="flex items-start gap-2">
                      {!notification.read && (
                        <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                      )}
                      <div>
                        <p className="font-medium">{notification.title}</p>
                        <p className="mt-1 text-sm text-gray-600">
                          {notification.body}
                        </p>
                        {timestampMillis(notification.createdAt) > 0 && (
                          <p className="mt-1 text-xs text-gray-400">
                            {formatTimestamp(notification.createdAt)}
                          </p>
                        )}
                      </div>
                    </div>
                  </button>
                  {!notification.read && (
                    <button
                      type="button"
                      className="mt-2 text-xs text-blue-600 hover:underline"
                      disabled={updatingId === notification.id}
                      onClick={() => void markReadOnly(notification)}
                    >
                      Đánh dấu đã đọc
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </BlockFrame>
      </div>
    </div>
  );
}
