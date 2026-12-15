// Kiểu dữ liệu cho các collection trong Firestore.
// Giữ đồng bộ với bảng "Thiết kế cơ sở dữ liệu" trong ARCHITECTURE.md.
// Sửa ở đây trước khi đổi cấu trúc dữ liệu, và báo cả nhóm.
import type { Timestamp } from "firebase/firestore";

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string;
  school?: string;
  year?: number;
  shareSchedule?: boolean; // cho phép nhóm học xem lịch (tính năng tìm giờ rảnh)
  createdAt?: Timestamp;
};

export type Course = {
  id: string;
  userId: string;
  code: string; // mã môn, ví dụ "CO1005"
  name: string;
  semester: string; // ví dụ "HK1 2026-2027"
  color: string; // mã màu hiển thị trên thời khóa biểu
};

// Lịch lặp hằng tuần của một môn
export type Session = {
  id: string;
  userId: string;
  courseId: string;
  dayOfWeek: 1 | 2 | 3 | 4 | 5 | 6 | 7; // 1 = Thứ 2 ... 7 = Chủ nhật
  startTime: string; // "07:00"
  endTime: string; // "09:00"
  room: string;
  startDate: string; // "2026-12-15"
  endDate: string;
};

// Thay đổi đột xuất cho một buổi học
export type SessionChange = {
  id: string;
  userId: string;
  sessionId: string;
  date: string; // ngày của buổi bị đổi, "2026-12-18"
  type: "cancel" | "makeup" | "roomChange" | "timeChange";
  newRoom?: string;
  newStart?: string;
  newEnd?: string;
  note?: string;
};

export type Task = {
  id: string;
  userId: string;
  courseId?: string;
  title: string;
  dueAt: Timestamp;
  priority: "low" | "medium" | "high";
  status: "todo" | "done";
  groupId?: string;
  assigneeId?: string;
};

export type Note = {
  id: string;
  userId: string;
  courseId?: string;
  title: string;
  content: string;
  updatedAt: Timestamp;
};

export type Flashcard = { front: string; back: string };
export type QuizQuestion = {
  question: string;
  options: string[];
  answerIndex: number;
};

export type StudySet = {
  id: string;
  userId: string;
  courseId?: string;
  sourceFileName: string;
  summary: string;
  flashcards: Flashcard[];
  quiz: QuizQuestion[];
};

export type Group = {
  id: string;
  name: string;
  courseName: string;
  ownerId: string;
  memberIds: string[];
  inviteCode: string;
  createdAt: Timestamp;
};

export type Message = {
  id: string;
  groupId: string;
  senderId: string;
  text: string;
  linkUrl?: string;
  sentAt: Timestamp;
};

export type AppNotification = {
  id: string;
  userId: string;
  type: string;
  title: string;
  body: string;
  link?: string;
  read: boolean;
  createdAt: Timestamp;
};
