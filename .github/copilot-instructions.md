Đây là dự án StudyMate: Next.js 16 (App Router) + TypeScript + Tailwind CSS + Firebase Auth + Firestore.

Trước khi viết code, đọc ARCHITECTURE.md: cấu trúc thư mục, thiết kế dữ liệu và quy ước code nằm ở đó.

- Kiểu dữ liệu lấy từ src/types/index.ts, không tự tạo kiểu mới trùng lặp.
- Đọc/ghi dữ liệu qua src/lib/store.ts (useUserCollection, addItem, updateItem, removeItems); người dùng hiện tại lấy bằng useAuth() từ src/lib/auth-context.tsx.
- Ngày hôm nay lấy bằng useToday() (src/lib/use-today.ts), không gọi new Date() khi render.
- Truy vấn dữ liệu cá nhân luôn lọc theo userId của người dùng hiện tại.
- Không dùng Firebase Storage hay Cloud Functions.
- Gọi AI chỉ qua src/app/api/ai/route.ts, không bao giờ đưa API key xuống trình duyệt.
- Chữ trên giao diện bằng tiếng Việt.
- Next.js 16 có thay đổi so với bản cũ: nếu không chắc một API, xem node_modules/next/dist/docs/.
- Người dùng là sinh viên năm nhất đang học: khi viết code, giải thích ngắn gọn từng phần làm gì.
