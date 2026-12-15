# Hướng dẫn đọc code phần TV1: Tài khoản, Thời khóa biểu, Môn học, Cài đặt

Tài liệu này giải thích code phần TV1 theo thứ tự nên đọc, từ phần "bộ não" tới giao diện.
Mục tiêu: đọc xong bạn tự giải thích được từng file mà không cần AI.

## Chạy thử ngay (chưa cần Firebase)

```bash
npm run dev
```

Mở http://localhost:3000, bấm **Vào chế độ xem thử**. App dùng người dùng giả và dữ liệu mẫu
(4 môn, 6 buổi/tuần, 1 buổi nghỉ, 1 buổi học bù, 1 buổi đổi phòng) lưu trong trình duyệt.
Muốn làm lại từ đầu: Cài đặt > **Đặt lại dữ liệu mẫu**.

Chế độ xem thử chỉ bật khi chạy `npm run dev` **và** máy chưa có `.env.local`.
Có `.env.local` hoặc deploy lên Vercel thì app dùng Firebase thật.

## Bản đồ file

```
src/lib/dates.ts          Hàm xử lý ngày (cộng ngày, thứ trong tuần, thứ 2 của tuần...)
src/lib/schedule.ts       Tính lịch thực tế: lịch lặp + thay đổi đột xuất  ← quan trọng nhất
src/lib/use-today.ts      Lấy "hôm nay" an toàn với Next.js 16
src/lib/store.ts          Đọc/ghi dữ liệu: Firestore hoặc localStorage (xem thử)
src/lib/demo-seed.ts      Dữ liệu mẫu cho chế độ xem thử
src/lib/auth-context.tsx  Đăng nhập Google + người dùng giả khi xem thử
src/lib/ui.ts             Class Tailwind dùng chung, bảng màu môn học
src/components/AuthGate.tsx   Menu + chặn người chưa đăng nhập
src/components/Modal.tsx      Hộp thoại dùng chung

src/app/(app)/thoi-khoa-bieu/
  page.tsx              Màn hình chính: chọn tuần, tải dữ liệu, chọn lưới hoặc danh sách
  WeekGrid.tsx          Lưới tuần trên máy tính (position absolute theo giờ)
  DayList.tsx           Danh sách theo ngày trên điện thoại
  OccurrenceBlock.tsx   Ô hiển thị một buổi học + nhãn Nghỉ/Đổi phòng/Học bù
  OccurrenceDialog.tsx  Bấm vào buổi học: nghỉ, đổi phòng, đổi giờ, học bù, hoàn tác
src/app/(app)/mon-hoc/
  page.tsx              Danh sách môn, buổi học, lịch sử thay đổi; xóa có kèm dữ liệu con
  CourseForm.tsx        Form thêm/sửa môn
  SessionForm.tsx       Form thêm buổi học lặp hằng tuần
src/app/(app)/cai-dat/page.tsx   Hồ sơ, chia sẻ lịch, đăng xuất
src/app/page.tsx                 Đăng nhập
```

## Thứ tự nên đọc

### 1. `dates.ts`: vì sao không dùng thẳng `new Date("2026-12-15")`?

- `new Date("2026-12-15")` được hiểu là 0 giờ **UTC**. Ở Việt Nam (UTC+7) vẫn đúng ngày, nhưng người
  dùng ở múi giờ âm sẽ thấy ngày 14. Các hàm ở đây tính bằng `Date.UTC` nên luôn đúng.
- JavaScript đếm **tháng từ 0** và **Chủ nhật = 0**. App dùng quy ước Việt Nam:
  `dayOfWeek` 1 = Thứ 2 … 6 = Thứ 7, 7 = Chủ nhật. Cẩn thận: `dayOfWeek: 2` là **Thứ 3**.
- Ngày lưu dạng chuỗi `"YYYY-MM-DD"` nên so sánh chuỗi (`a < b`) cũng là so sánh ngày.

Tự kiểm tra: `startOfWeek("2026-12-20")` (Chủ nhật) trả về gì? Vì sao?

### 2. `schedule.ts`: bộ não của tính năng

Hàm `getOccurrences(sessions, changes, from, days)` duyệt từng ngày:

1. Lấy các `session` cùng thứ, nằm trong `[startDate, endDate]`.
2. Áp `sessionChanges` của đúng session, đúng ngày đó:
   `cancel` → status `cancelled`; `roomChange` / `timeChange` → thay phòng/giờ, status `changed`.
3. Thêm các buổi `makeup` (học bù) rơi vào ngày đó.

Hàm này **không đụng** tới Firebase hay React, chỉ nhận dữ liệu và trả kết quả ("hàm thuần").
Nhờ vậy dễ kiểm thử và dùng lại: TV4 làm Dashboard gọi `getDayOccurrences(sessions, changes, today)`
là có ngay "Hôm nay học gì".

Tự kiểm tra: nếu một buổi vừa bị `cancel` vừa có `roomChange` cùng ngày thì hiển thị thế nào?

### 3. `store.ts`: đọc/ghi dữ liệu

- `useUserCollection("courses", uid)`: hook trả về `{ items, loading, error }`, tự cập nhật khi
  dữ liệu đổi (Firestore dùng `onSnapshot`, xem thử dùng sự kiện tự viết).
- `addItem`, `updateItem`, `removeItems`: tự gắn `userId`, tự bỏ trường `undefined`
  (Firestore báo lỗi nếu gặp `undefined`).
- Màn hình không cần biết đang dùng Firebase hay localStorage. TV3, TV4 dùng lại được cho
  `tasks`, `notes`, `notifications`.

### 4. Giao diện Thời khóa biểu

- `page.tsx` lưu `weekOffset` (cách tuần này bao nhiêu tuần) thay vì lưu ngày, rồi tính
  `weekStart` từ `useToday()`.
- `useMemo` để không tính lại lịch mỗi lần render.
- Lưu `selectedKey` thay vì cả object buổi học: khi dữ liệu đổi, hộp thoại luôn lấy bản mới nhất.
- `WeekGrid` đặt mỗi buổi bằng `top = (giờ bắt đầu - giờ đầu lưới) × 56px`. Hàm `assignLanes`
  chia làn cho các buổi trùng giờ để chúng nằm cạnh nhau (thử: thứ 7 trong dữ liệu mẫu).
- `OccurrenceDialog`: mọi thay đổi là **thêm một document `sessionChanges`**; hoàn tác là xóa
  document đó. Lịch lặp gốc không bao giờ bị sửa.

### 5. Môn học

- Xóa môn thì xóa luôn buổi học và thay đổi của môn đó, theo thứ tự con → cha, để không còn
  dữ liệu "mồ côi".
- Form dùng `e.preventDefault()` để trình duyệt không tải lại trang khi bấm nút gửi.

### 6. Hai lỗi Next.js 16 đã gặp và cách sửa

| Lỗi | Nguyên nhân | Cách sửa |
| --- | --- | --- |
| Could not validate that a segment ... has instant navigation | Layout không render `{children}` khi đang tải | `AuthGate` luôn render `{children}`, chỉ ẩn bằng `hidden` |
| Next.js encountered the unstable value `new Date()` | Gọi `todayStr()` khi render, Next.js render trước trên server | Hook `useToday()` dùng `useSyncExternalStore`, trả `null` trên server |

## Việc còn lại của TV1

- [ ] Nhập thời khóa biểu bằng ảnh: ghép với API của TV2 tại `thoi-khoa-bieu/nhap`.
      Kết quả AI cần đúng kiểu `Course` + `Session` (xem `src/types/index.ts`), rồi gọi `addItem`.
- [ ] Kiểm thử với Firebase thật khi có `.env.local`: thêm môn, đổi buổi, mở trên 2 thiết bị
      xem có tự cập nhật không.
- [ ] (P2) Học nhóm.

## Bài tập để hiểu sâu

1. Thêm nút "Nghỉ cả ngày": đánh dấu nghỉ mọi buổi trong một ngày (gợi ý: gọi `addItem` nhiều lần).
2. Trong lưới tuần, vẽ một vạch đỏ ngang ở giờ hiện tại của hôm nay.
3. Viết hàm `findFreeSlots(occurrences, date)` trả về các khoảng trống từ 7h–21h trong một ngày.
   Đây chính là nền tảng cho tính năng tìm giờ học nhóm.
