// Khởi tạo Firebase phía trình duyệt (Auth + Firestore).
// Cấu hình lấy từ biến môi trường NEXT_PUBLIC_FIREBASE_* trong file .env.local.
// Các giá trị này được phép lộ ra trình duyệt; bảo mật dữ liệu nằm ở firestore.rules.
import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId,
);

// Chế độ xem thử: chỉ bật khi chạy `npm run dev` trên máy chưa có .env.local.
// Khi đó app dùng người dùng giả và lưu dữ liệu trong trình duyệt (localStorage).
// Trên Vercel (production) chế độ này luôn tắt.
export const isDemoMode =
  !isFirebaseConfigured && process.env.NODE_ENV === "development";

let app: FirebaseApp | undefined;

function getApp(): FirebaseApp {
  if (!isFirebaseConfigured) {
    throw new Error(
      "Chưa cấu hình Firebase. Sao chép .env.example thành .env.local và điền giá trị.",
    );
  }
  if (!app) {
    app = getApps()[0] ?? initializeApp(firebaseConfig);
  }
  return app;
}

// Chỉ gọi các hàm này trong Client Component (trong useEffect hoặc event handler).
export function getFirebaseAuth(): Auth {
  return getAuth(getApp());
}

export function getDb(): Firestore {
  return getFirestore(getApp());
}
