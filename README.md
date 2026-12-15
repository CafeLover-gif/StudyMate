# StudyMate

Web app giúp sinh viên quản lý thời khóa biểu, deadline, ghi chú và ôn tập với AI.
Project môn học của nhóm 5 sinh viên CSE năm nhất, thực hiện trong 4,5 tuần.

- Kiến trúc, dữ liệu, quy ước: [ARCHITECTURE.md](ARCHITECTURE.md)
- Mẫu spec tính năng: [docs/SPEC_TEMPLATE.md](docs/SPEC_TEMPLATE.md)
- Nhật ký làm việc với AI: [docs/PROMPTS.md](docs/PROMPTS.md)

## Chạy trên máy của bạn

Cần cài: Node.js bản LTS, Git, VS Code (kèm extension GitHub Copilot).

```bash
git clone <link repo>
cd studymate
npm install
cp .env.example .env.local      # Windows: copy .env.example .env.local
# Mở .env.local, dán giá trị nhóm trưởng gửi qua tin nhắn riêng
npm run dev
```

Mở http://localhost:3000. Chưa có `.env.local` thì trang đăng nhập hiện nút **Vào chế độ xem thử**:
app dùng người dùng giả và dữ liệu mẫu lưu trong trình duyệt, đủ để làm giao diện trước khi có Firebase.

## Quy trình làm một tính năng

```bash
git checkout main && git pull
git checkout -b feature/deadline      # đặt tên theo tính năng
# ... code, chạy thử ...
git add . && git commit -m "Thêm danh sách deadline sắp theo độ gấp"
git push -u origin feature/deadline
```

Lên GitHub mở Pull Request vào `main`, nhờ một bạn review, rồi mới merge.
Không push thẳng vào `main`. Mỗi lần merge vào `main`, Vercel tự deploy bản mới.

## Ai làm màn hình nào

| Màn hình | Đường dẫn | Phụ trách |
| --- | --- | --- |
| Đăng nhập | `src/app/page.tsx` | TV1 |
| Tổng quan | `src/app/(app)/dashboard` | TV4 |
| Thời khóa biểu | `src/app/(app)/thoi-khoa-bieu` | TV1 (đã có bản đầu) |
| Nhập thời khóa biểu bằng AI | `src/app/(app)/thoi-khoa-bieu/nhap` | TV2 + TV1 |
| Môn học | `src/app/(app)/mon-hoc` | TV1 (đã có bản đầu, xem `docs/huong-dan-tv1.md`) |
| Deadline | `src/app/(app)/deadline` | TV3 |
| Ghi chú | `src/app/(app)/ghi-chu` | TV3 |
| Trợ lý AI | `src/app/(app)/tro-ly-ai` + `src/app/api/ai` | TV2 |
| Nhóm học (P2) | `src/app/(app)/nhom` | TV1 |
| Thống kê (P2) | `src/app/(app)/thong-ke` | TV4 |
| Cài đặt | `src/app/(app)/cai-dat` | TV1 |

Kiến trúc chung, deploy, `firestore.rules`, kiểm thử: TV5.

---

## Hướng dẫn cài đặt ban đầu (TV5 làm một lần)

### 1. GitHub

1. Tạo repo mới tên `studymate`, chọn **Private**, không thêm README.
2. Trong thư mục dự án này chạy:
   ```bash
   git init -b main
   git add .
   git commit -m "Khung dự án StudyMate"
   git remote add origin https://github.com/<tên-bạn>/studymate.git
   git push -u origin main
   ```
3. **Settings > Collaborators**: mời 4 bạn còn lại.
4. **Settings > Branches > Add branch ruleset** cho `main`: bật "Require a pull request before merging".
5. Tab **Projects > New project > Board**: tạo các cột Cần làm, Đang làm, Chờ review, Xong.

### 2. Firebase (gói Spark miễn phí, không cần thẻ)

1. Vào https://console.firebase.google.com, **Create a project**, tên `studymate`. Có thể tắt Google Analytics.
2. **Build > Authentication > Get started > Sign-in method**: bật **Google**.
3. **Build > Firestore Database > Create database**: chọn vị trí gần Việt Nam (ví dụ `asia-southeast1`), chọn **production mode**.
4. Tab **Rules** của Firestore: dán toàn bộ nội dung file `firestore.rules`, bấm **Publish**.
5. **Project settings (bánh răng) > General > Your apps > biểu tượng Web `</>`**: đặt tên app, không bật Hosting. Firebase hiện đoạn `firebaseConfig`; chép 4 giá trị `apiKey`, `authDomain`, `projectId`, `appId` vào `.env.local`.
6. **Không** bật Storage và Cloud Functions (cần gói Blaze, phải gắn thẻ).

### 3. Gemini API (TV2 có thể làm)

1. Vào Google AI Studio, tạo API key.
2. Chọn một model trong danh sách model của AI Studio, chép tên model.
3. Điền `GEMINI_API_KEY` và `GEMINI_MODEL` vào `.env.local`.

### 4. Vercel

1. Vào https://vercel.com, đăng nhập bằng GitHub (gói **Hobby** miễn phí).
2. **Add New > Project**, chọn repo `studymate`, framework tự nhận Next.js.
3. Mục **Environment Variables**: thêm đủ 6 biến giống `.env.local`.
4. **Deploy**. Vercel cấp link dạng `studymate-xxx.vercel.app`.
5. Quay lại Firebase **Authentication > Settings > Authorized domains**: thêm tên miền Vercel đó, nếu không đăng nhập Google trên bản deploy sẽ bị chặn.

### 5. Gửi cho nhóm

- Link repo, link app trên Vercel.
- Nội dung `.env.local` gửi qua **tin nhắn riêng**, không đăng vào nhóm công khai, không commit.
