# Nhật ký làm việc với AI

Ghi lại prompt quan trọng, AI làm tốt gì, sai ở đâu và nhóm sửa thế nào.
Đây là tư liệu cho mục "Làm việc với AI" trong báo cáo cuối kỳ.

## Mẫu

### <Ngày> · <Người> · <Tính năng>
- **Prompt:** (dán prompt hoặc tóm tắt)
- **Kết quả:** AI làm được gì
- **Lỗi/vấn đề:** AI sai chỗ nào, vì sao phát hiện ra
- **Cách sửa:** nhóm xử lý thế nào
- **Học được:** kiến thức mới rút ra

---
### 2026-12-24 · TV4 · Dashboard (P1)
- **Prompt:** Triển khai Dashboard (Tính năng 5 · TV4 · P1) trong `src/app/(app)/dashboard/page.tsx` theo `docs/spec-dashboard.md` và `ARCHITECTURE.md` (dùng `store.ts`, `schedule.ts`, `use-today.ts`, `dates.ts`, `AppNotification`, đủ 4 khối tiếng Việt + `loading`/`empty`/`error` + đánh dấu đã đọc, chạy `tsc` và `lint`).
- **Kết quả:** Copilot triển khai đầy đủ 4 khối tổng quan (lịch hôm nay, deadline 7 ngày, thay đổi lịch mới nhất, hộp thông báo), hỗ trợ `loading`/`empty`/`error`/retry và cập nhật `read` qua `updateItem`; `npx tsc --noEmit` và `npm run lint` đều đạt.
- **Lỗi/vấn đề:** Copilot sửa thêm kiểu `children` ở `src/app/layout.tsx` (`LayoutProps<"/">` -> `{ children: React.ReactNode }`) ngoài phạm vi thuần Dashboard; chưa kiểm chứng giao diện thực tế trên trình duyệt.
- **Cách sửa:** Rà lại diff `src/app/layout.tsx` trước khi giữ, chuẩn bị chạy `npm run dev` để test `/dashboard` ở chế độ demo.
- **Học được:** Luôn kiểm tra diff các file ngoài thư mục tính năng và đối chiếu tên type (`AppNotification`) + helper ngày trước khi giao AI code.