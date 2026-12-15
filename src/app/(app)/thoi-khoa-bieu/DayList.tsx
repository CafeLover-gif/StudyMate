// Thời khóa biểu dạng danh sách theo ngày (điện thoại): lưới 7 cột quá chật cho màn hình nhỏ.
import type { Course } from "@/types";
import type { Occurrence } from "@/lib/schedule";
import { addDays, DAY_NAMES, formatDayMonth, type DateStr } from "@/lib/dates";
import OccurrenceBlock from "./OccurrenceBlock";

type Props = {
  weekStart: DateStr;
  today: DateStr;
  occurrences: Occurrence[];
  courseById: Map<string, Course>;
  onSelect: (o: Occurrence) => void;
};

export default function DayList({ weekStart, today, occurrences, courseById, onSelect }: Props) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  return (
    <div className="space-y-4">
      {days.map((d, i) => {
        const list = occurrences.filter((o) => o.date === d);
        return (
          <section key={d}>
            <h3
              className={`mb-2 text-sm font-semibold ${
                d === today ? "text-blue-700" : "text-gray-700"
              }`}
            >
              {DAY_NAMES[i + 1]}, {formatDayMonth(d)}
              {d === today && " · Hôm nay"}
            </h3>
            {list.length === 0 ? (
              <p className="text-sm text-gray-400">Không có buổi học</p>
            ) : (
              <div className="space-y-2">
                {list.map((o) => (
                  <OccurrenceBlock
                    key={o.key}
                    occ={o}
                    course={courseById.get(o.courseId)}
                    onClick={() => onSelect(o)}
                  />
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
