// Lưới thời khóa biểu theo tuần (máy tính): cột là các thứ, hàng là giờ.
// Mỗi buổi học được đặt bằng position: absolute, tính vị trí từ giờ bắt đầu/kết thúc.
import type { Course } from "@/types";
import type { Occurrence } from "@/lib/schedule";
import { addDays, DAY_SHORT, formatDayMonth, timeToMinutes, type DateStr } from "@/lib/dates";
import OccurrenceBlock from "./OccurrenceBlock";

const HOUR_HEIGHT = 56; // số pixel cho 1 giờ

type Props = {
  weekStart: DateStr;
  today: DateStr;
  occurrences: Occurrence[];
  courseById: Map<string, Course>;
  onSelect: (o: Occurrence) => void;
};

/**
 * Chia làn cho các buổi trùng giờ trong cùng một ngày để chúng nằm cạnh nhau, không đè lên nhau.
 * Trả về số thứ tự làn của từng buổi và tổng số làn.
 */
function assignLanes(list: Occurrence[]) {
  const laneEnds: number[] = []; // giờ kết thúc của buổi cuối cùng trong mỗi làn
  const lanes = new Map<string, number>();
  for (const o of list) {
    const start = timeToMinutes(o.start);
    let lane = laneEnds.findIndex((end) => end <= start);
    if (lane === -1) lane = laneEnds.length;
    laneEnds[lane] = timeToMinutes(o.end);
    lanes.set(o.key, lane);
  }
  return { lanes, count: Math.max(1, laneEnds.length) };
}

export default function WeekGrid({ weekStart, today, occurrences, courseById, onSelect }: Props) {
  // Khung giờ hiển thị: tối thiểu 7h–18h, mở rộng nếu có buổi sớm/muộn hơn
  const firstHour = Math.min(7, ...occurrences.map((o) => Math.floor(timeToMinutes(o.start) / 60)));
  const lastHour = Math.max(18, ...occurrences.map((o) => Math.ceil(timeToMinutes(o.end) / 60)));
  const hours = Array.from({ length: lastHour - firstHour }, (_, i) => firstHour + i);
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200">
      <div className="grid min-w-[720px] grid-cols-[52px_repeat(7,minmax(0,1fr))]">
        {/* Hàng tiêu đề */}
        <div className="border-b border-gray-200" />
        {days.map((d, i) => (
          <div
            key={d}
            className={`border-b border-l border-gray-200 py-2 text-center text-sm ${
              d === today ? "bg-blue-50 font-semibold text-blue-700" : "text-gray-700"
            }`}
          >
            <div>{DAY_SHORT[i + 1]}</div>
            <div className="text-xs font-normal text-gray-500">{formatDayMonth(d)}</div>
          </div>
        ))}

        {/* Cột giờ */}
        <div className="relative" style={{ height: hours.length * HOUR_HEIGHT }}>
          {hours.map((h, i) => (
            <div
              key={h}
              className="absolute right-2 -translate-y-2 text-xs text-gray-400"
              style={{ top: i * HOUR_HEIGHT }}
            >
              {i > 0 && `${h}:00`}
            </div>
          ))}
        </div>

        {/* 7 cột ngày */}
        {days.map((d) => {
          const list = occurrences.filter((o) => o.date === d);
          const { lanes, count } = assignLanes(list);
          return (
            <div
              key={d}
              className={`relative border-l border-gray-200 ${d === today ? "bg-blue-50/40" : ""}`}
              style={{ height: hours.length * HOUR_HEIGHT }}
            >
              {hours.map((h, i) => (
                <div
                  key={h}
                  className="absolute inset-x-0 border-t border-gray-100"
                  style={{ top: i * HOUR_HEIGHT }}
                />
              ))}
              {list.map((o) => {
                const top = ((timeToMinutes(o.start) - firstHour * 60) / 60) * HOUR_HEIGHT;
                const height = ((timeToMinutes(o.end) - timeToMinutes(o.start)) / 60) * HOUR_HEIGHT;
                const lane = lanes.get(o.key) ?? 0;
                return (
                  <div
                    key={o.key}
                    className="absolute p-0.5"
                    style={{
                      top,
                      height: Math.max(height, 28),
                      left: `${(lane / count) * 100}%`,
                      width: `${100 / count}%`,
                    }}
                  >
                    <OccurrenceBlock
                      occ={o}
                      course={courseById.get(o.courseId)}
                      compact
                      onClick={() => onSelect(o)}
                    />
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
