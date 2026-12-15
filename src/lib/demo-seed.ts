// Dữ liệu mẫu cho chế độ xem thử: 4 môn, 6 buổi/tuần, 3 thay đổi trong tuần hiện tại.
// Ngày được tính theo tuần hiện tại để lúc nào mở app cũng thấy có lịch.
import { addDays, startOfWeek, todayStr } from "./dates";

const UID = "demo-user";

export function createDemoSeed() {
  const monday = startOfWeek(todayStr());
  const semesterStart = addDays(monday, -21);
  const semesterEnd = addDays(monday, 84);

  const courses = [
    { id: "c1", userId: UID, code: "CO1005", name: "Nhập môn điện toán", semester: "HK1", color: "#2563eb" },
    { id: "c2", userId: UID, code: "MT1003", name: "Giải tích 1", semester: "HK1", color: "#16a34a" },
    { id: "c3", userId: UID, code: "PH1003", name: "Vật lý 1", semester: "HK1", color: "#ea580c" },
    { id: "c4", userId: UID, code: "LA1003", name: "Anh văn 1", semester: "HK1", color: "#9333ea" },
  ];

  const base = { userId: UID, startDate: semesterStart, endDate: semesterEnd };
  const sessions = [
    { ...base, id: "s1", courseId: "c1", dayOfWeek: 2, startTime: "07:00", endTime: "09:00", room: "B4-201" },
    { ...base, id: "s2", courseId: "c1", dayOfWeek: 5, startTime: "13:00", endTime: "15:00", room: "Lab C6" },
    { ...base, id: "s3", courseId: "c2", dayOfWeek: 2, startTime: "09:30", endTime: "11:30", room: "H1-102" },
    { ...base, id: "s4", courseId: "c2", dayOfWeek: 4, startTime: "07:00", endTime: "09:00", room: "H1-102" },
    { ...base, id: "s5", courseId: "c3", dayOfWeek: 3, startTime: "13:00", endTime: "16:00", room: "B1-305" },
    { ...base, id: "s6", courseId: "c4", dayOfWeek: 6, startTime: "09:00", endTime: "11:00", room: "A2-401" },
  ];

  const sessionChanges = [
    // Vật lý thứ 4 tuần này nghỉ, học bù sáng thứ 7
    { id: "x1", userId: UID, sessionId: "s5", date: addDays(monday, 2), type: "cancel", note: "Thầy đi hội thảo" },
    { id: "x2", userId: UID, sessionId: "s5", date: addDays(monday, 5), type: "makeup", newStart: "08:00", newEnd: "11:00", newRoom: "B1-305", note: "Bù buổi thứ 4" },
    // Giải tích thứ 5 đổi phòng
    { id: "x3", userId: UID, sessionId: "s4", date: addDays(monday, 3), type: "roomChange", newRoom: "H6-208" },
  ];

  return { courses, sessions, sessionChanges };
}
