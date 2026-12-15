// Hiển thị một buổi học (dùng chung cho lưới tuần và danh sách theo ngày).
import type { Course } from "@/types";
import type { Occurrence } from "@/lib/schedule";
import { tint } from "@/lib/ui";

/** Nhãn ngắn mô tả trạng thái của buổi học, ví dụ "Nghỉ", "Đổi phòng". */
export function statusLabel(o: Occurrence): string | null {
  if (o.status === "cancelled") return "Nghỉ";
  if (o.status === "makeup") return "Học bù";
  if (o.status === "changed") {
    const types = new Set(o.changes.map((c) => c.type));
    if (types.has("roomChange") && types.has("timeChange")) return "Đổi phòng, giờ";
    if (types.has("roomChange")) return "Đổi phòng";
    if (types.has("timeChange")) return "Đổi giờ";
  }
  return null;
}

type Props = {
  occ: Occurrence;
  course: Course | undefined;
  compact?: boolean; // lưới tuần thì gọn, danh sách theo ngày thì đầy đủ
  onClick: () => void;
};

export default function OccurrenceBlock({ occ, course, compact, onClick }: Props) {
  const color = course?.color ?? "#475569";
  const label = statusLabel(occ);
  const cancelled = occ.status === "cancelled";

  return (
    <button
      onClick={onClick}
      className={`h-full w-full overflow-hidden rounded-md border-l-4 px-2 py-1 text-left text-xs transition hover:brightness-95 ${
        cancelled ? "opacity-50" : ""
      } ${occ.status === "makeup" ? "border-dashed" : ""}`}
      style={{ backgroundColor: tint(color), borderLeftColor: color }}
      title={`${course?.name ?? "Môn đã xóa"} · ${occ.start}–${occ.end} · ${occ.room}`}
    >
      <div className={`font-semibold text-gray-900 ${cancelled ? "line-through" : ""}`}>
        {compact ? (course?.code ?? "?") : (course?.name ?? "Môn đã xóa")}
      </div>
      <div className="text-gray-700">
        {occ.start}–{occ.end}
        {!compact && course?.code && <span className="text-gray-500"> · {course.code}</span>}
      </div>
      <div className="text-gray-700">{occ.room}</div>
      {label && (
        <span
          className={`mt-1 inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold ${
            cancelled
              ? "bg-red-100 text-red-700"
              : occ.status === "makeup"
                ? "bg-emerald-100 text-emerald-700"
                : "bg-amber-100 text-amber-800"
          }`}
        >
          {label}
        </span>
      )}
    </button>
  );
}
