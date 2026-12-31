# Spec: Dashboard (Tính năng 5 · TV4 · Ưu tiên P1)

## Mục tiêu
Cung cấp một màn hình tổng quan giúp sinh viên xem nhanh lịch học hôm nay, deadline trong 7 ngày tới, thay đổi lịch mới nhất và hộp thông báo trong app.

## Màn hình và thao tác
- Màn hình: `src/app/(app)/dashboard/page.tsx` (có thể tách component con trong `src/app/(app)/dashboard/`).
- Lời chào dùng `useAuth()` (`user?.displayName ?? "bạn"`), nhãn giao diện bằng tiếng Việt.
- 4 khối chính:
  1. **Lịch học hôm nay**: buổi học thực tế theo `useToday()` sau khi áp dụng `sessionChanges` và ghép thông tin từ `courses`.
  2. **Deadline trong 7 ngày tới**: đầu việc chưa xong hạn trong 7 ngày từ `useToday()`, có link sang `/deadline`.
  3. **Thay đổi lịch mới nhất**: các bản ghi `sessionChanges` gần đây kèm môn học, có link sang `/thoi-khoa-bieu`.
  4. **Hộp thông báo trong app**: `notifications` theo người dùng hiện tại (`title`, `body`, `link`, `read`, `createdAt`), cho phép đánh dấu đã đọc và điều hướng.

## Dữ liệu
- Đọc qua `src/lib/store.ts` (`useUserCollection`, cập nhật trạng thái đã đọc) và `src/lib/schedule.ts` (không gọi Firestore trực tiếp trong component, không gọi `new Date()` khi render): `courses`, `sessions`, `sessionChanges`, `tasks`, `notifications`.
- Ghi: cập nhật `read` trên `notifications`.
- Không cần thêm trường Firestore mới.

## Trường hợp đặc biệt và lỗi
- Đang tải (`loading`): khung xương giữ chỗ (skeleton) cho từng khối.
- Rỗng (`empty`): thông báo tiếng Việt dễ hiểu + nút/link tới màn hình tương ứng.
- Chưa đăng nhập / chế độ xem thử: xử lý an toàn theo `auth-context` / `store.ts`.
- Lỗi mạng / truy vấn: báo lỗi rõ ràng + nút thử lại theo từng khối.

## Cách kiểm tra là xong
- [ ] Đủ 4 khối hiển thị tiếng Việt, dùng `store.ts`, `schedule.ts` và `useToday()`.
- [ ] Không dùng `any`, không gọi Firestore trực tiếp trong `src/app/(app)/dashboard/`.
- [ ] Kiểm tra được trạng thái `loading`, `empty` và có dữ liệu.
- [ ] Ghi nhật ký prompt/sửa lỗi quan trọng vào `docs/PROMPTS.md`.