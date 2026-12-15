"use client";

// Quản lý trạng thái đăng nhập cho toàn app.
// Dùng: const { user, loading, signInWithGoogle, signOut } = useAuth();
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import {
  getDb,
  getFirebaseAuth,
  isDemoMode,
  isFirebaseConfigured,
} from "./firebase";

// Chỉ giữ những thông tin app cần, để chế độ xem thử tạo được người dùng giả.
export type AppUser = {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
};

const DEMO_USER: AppUser = {
  uid: "demo-user",
  displayName: "Sinh viên xem thử",
  email: "demo@studymate.local",
  photoURL: null,
};
const DEMO_SESSION_KEY = "studymate-demo:signed-in";

type AuthState = {
  user: AppUser | null;
  loading: boolean;
  configured: boolean;
  demo: boolean;
  signInWithGoogle: () => Promise<void>;
  signInDemo: () => void;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(isFirebaseConfigured || isDemoMode);

  useEffect(() => {
    if (isDemoMode) {
      // Nhớ trạng thái "đã vào xem thử" trong tab hiện tại.
      Promise.resolve().then(() => {
        if (sessionStorage.getItem(DEMO_SESSION_KEY)) setUser(DEMO_USER);
        setLoading(false);
      });
      return;
    }
    if (!isFirebaseConfigured) return;
    const unsubscribe = onAuthStateChanged(getFirebaseAuth(), (u) => {
      setUser(
        u
          ? {
              uid: u.uid,
              displayName: u.displayName,
              email: u.email,
              photoURL: u.photoURL,
            }
          : null,
      );
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  async function signInWithGoogle() {
    const result = await signInWithPopup(
      getFirebaseAuth(),
      new GoogleAuthProvider(),
    );
    const u = result.user;
    // Tạo/cập nhật hồ sơ trong collection users (xem ARCHITECTURE.md).
    await setDoc(
      doc(getDb(), "users", u.uid),
      {
        name: u.displayName ?? "",
        email: u.email ?? "",
        avatarUrl: u.photoURL ?? "",
        lastLoginAt: serverTimestamp(),
      },
      { merge: true },
    );
  }

  function signInDemo() {
    sessionStorage.setItem(DEMO_SESSION_KEY, "1");
    setUser(DEMO_USER);
  }

  async function signOut() {
    if (isDemoMode) {
      sessionStorage.removeItem(DEMO_SESSION_KEY);
      setUser(null);
      return;
    }
    await firebaseSignOut(getFirebaseAuth());
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        configured: isFirebaseConfigured,
        demo: isDemoMode,
        signInWithGoogle,
        signInDemo,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth phải được dùng bên trong <AuthProvider>");
  return ctx;
}
