# Kiến trúc StudyMate

File này là "nguồn sự thật" của dự án. Đưa file này cho AI mỗi khi nhờ viết code.
Muốn đổi cấu trúc dữ liệu hoặc quy ước: sửa file này trước, báo cả nhóm, rồi mới code.

## Tổng quan

- Web app responsive (máy tính + điện thoại), viết bằng **Next.js (App Router) + TypeScript + Tailwind CSS**.
- **Firebase Auth** (đăng nhập Google) và **Firestore** (cơ sở dữ liệu), gói Spark miễn phí.
- Trình duyệt đọc/ghi Firestore trực tiếp bằng Firebase SDK. Bảo mật nằm ở `firestore.rules`.
- Mọi lệnh gọi AI đi qua **Route Handler** `src/app/api/ai/route.ts` để API key không lộ ra trình duyệt.
- Deploy trên **Vercel** (gói Hobby). Merge vào `main` là tự deploy.
- **Không dùng** Firebase Storage, Cloud Functions (cần gắn thẻ). File PDF/ảnh gửi thẳng cho AI xử lý rồi bỏ, chỉ lưu kết quả.

## Cấu trúc thư mục

```
src/
  app/
    page.tsx              Đăng nhập
    layout.tsx            Layout gốc, bọc AuthProvider
    (app)/                Các màn hình cần đăng nhập (menu + kiểm tra đăng nhập trong layout.tsx)
      dashboard/ thoi-khoa-bieu/ thoi-khoa-bieu/nhap/ mon-hoc/ deadline/
      ghi-chu/ tro-ly-ai/ nhom/ thong-ke/ cai-dat/
    api/ai/route.ts       Gọi AI phía server
  components/             Component dùng chung (AuthGate, AppNav, Modal, Placeholder)
  lib/
    firebase.ts           getFirebaseAuth(), getDb(), isDemoMode
    auth-context.tsx      useAuth(): user, loading, signInWithGoogle, signOut
    store.ts              useUserCollection(), addItem(), updateItem(), removeItems()
    dates.ts              Xử lý ngày dạng "YYYY-MM-DD"
    schedule.ts           Tính lịch thực tế từ sessions + sessionChanges
    use-today.ts          useToday(): ngày hôm nay, chỉ tính trên trình duyệt
    ui.ts                 Class Tailwind dùng chung, màu môn học
    nav.ts                Danh sách mục menu
  types/index.ts          Kiểu dữ liệu cho mọi collection
firestore.rules           Quy tắc bảo mật Firestore
```

Code riêng của một tính năng đặt trong thư mục màn hình đó (ví dụ `src/app/(app)/deadline/`).
Chỉ đưa vào `src/components` khi có từ 2 màn hình trở lên dùng.

## Dữ liệu (Firestore)

Kiểu TypeScript tương ứng ở `src/types/index.ts`. Mọi document cá nhân đều có `userId`.

| Collection | Trường chính | Ghi chú |
| --- | --- | --- |
| users | id (= uid), name, email, avatarUrl, school, year, shareSchedule, createdAt | Hồ sơ |
| courses | id, userId, code, name, semester, color | Môn học của một sinh viên |
| sessions | id, userId, courseId, dayOfWeek (1 = Thứ 2 … 7 = CN), startTime "07:00", endTime, room, startDate "2026-12-15", endDate | Lịch lặp hằng tuần |
| sessionChanges | id, userId, sessionId, date, type (cancel, makeup, roomChange, timeChange), newRoom, newStart, newEnd, note | Thay đổi đột xuất một buổi |
| tasks | id, userId, courseId, title, dueAt, priority (low/medium/high), status (todo/done), groupId?, assigneeId? | Deadline |
| notes | id, userId, courseId, title, content, updatedAt | Ghi chú |
| studySets | id, userId, courseId, sourceFileName, summary, flashcards[], quiz[] | Kết quả trợ lý AI |
| groups | id, name, courseName, ownerId, memberIds[], inviteCode, createdAt | Nhóm học (P2) |
| messages | id, groupId, senderId, text, linkUrl?, sentAt | Chat nhóm (P2) |
| notifications | id, userId, type, title, body, link, read, createdAt | Hộp thông báo trong app |

**Lịch thực tế của một ngày** = các `sessions` có `dayOfWeek` khớp và ngày nằm trong `[startDate, endDate]`,
sau đó áp các `sessionChanges` cùng `date` (cancel thì ẩn, roomChange/timeChange thì thay giá trị).
`makeup` là buổi học bù thêm vào ngày đó.

Ngày giờ dạng chuỗi (`"2026-12-15"`, `"07:00"`) cho lịch học; `Timestamp` của Firestore cho thời điểm (dueAt, createdAt…).

## Quy ước code

- TypeScript, không dùng `any`. Kiểu dữ liệu lấy từ `src/types`.
- Component có state, hook, sự kiện click: thêm `"use client"` ở đầu file.
- Lấy người dùng hiện tại: `const { user } = useAuth();`.
- Đọc/ghi dữ liệu cá nhân qua `src/lib/store.ts` (`useUserCollection`, `addItem`...), không gọi Firestore trực tiếp trong màn hình. Store tự lọc theo `userId` và hỗ trợ chế độ xem thử.
- Không gọi `new Date()` hay `todayStr()` trực tiếp khi render; dùng `useToday()`.
- Layout phải luôn render `{children}` (yêu cầu của Next.js 16).
- Giao diện bằng Tailwind. Chữ hiển thị bằng tiếng Việt.
- Tên file, biến, hàm bằng tiếng Anh; comment tiếng Việt được.
- Không đưa API key, mật khẩu vào code. Biến cho trình duyệt có tiền tố `NEXT_PUBLIC_`; key AI thì không.
- Next.js trong dự án là bản mới (16.x), có thay đổi so với tài liệu cũ: khi AI gợi ý API lạ, kiểm tra trong `node_modules/next/dist/docs/`.

## Quy trình với AI

1. Viết spec tính năng trong `docs/` (dùng `docs/SPEC_TEMPLATE.md`).
2. Đưa cho AI: spec + file này + file liên quan. Nhờ làm từng phần nhỏ.
3. Đọc hiểu từng đoạn code. Chưa hiểu thì hỏi AI giải thích. **Chưa hiểu thì chưa merge.**
4. Tự thử: trường hợp bình thường, dữ liệu rỗng, chưa đăng nhập, mạng chậm.
5. Mở Pull Request, một bạn khác review rồi merge.
6. Ghi prompt quan trọng và lỗi AI gây ra vào `docs/PROMPTS.md`.
