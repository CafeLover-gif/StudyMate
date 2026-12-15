"use client";

// Lớp dữ liệu dùng chung: đọc/ghi các collection cá nhân (mỗi document có userId).
// - Có Firebase: dùng Firestore, cập nhật realtime bằng onSnapshot.
// - Chế độ xem thử: lưu trong localStorage của trình duyệt, có sẵn dữ liệu mẫu.
// Các màn hình chỉ gọi các hàm ở đây, không cần biết đang ở chế độ nào.
//
// Dùng:
//   const { items: courses, loading } = useUserCollection<Course>("courses", user.uid);
//   await addItem("courses", user.uid, { code: "CO1005", name: "Nhập môn điện toán", ... });
//   await updateItem("courses", course.id, { color: "#2563eb" });
//   await removeItems("courses", [course.id]);
import { useEffect, useState } from "react";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { getDb, isDemoMode } from "./firebase";
import { createDemoSeed } from "./demo-seed";
import type { UserProfile } from "@/types";

export type PersonalCollection =
  | "courses"
  | "sessions"
  | "sessionChanges"
  | "tasks"
  | "notes"
  | "studySets"
  | "notifications";

// Dữ liệu khi tạo mới: không có id (Firestore tự sinh) và userId (tự gắn)
export type NewItem<T> = Omit<T, "id" | "userId">;

// Firestore không nhận giá trị undefined, nên bỏ các trường rỗng đi.
function clean<T extends object>(data: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(data).filter(([, v]) => v !== undefined),
  ) as Partial<T>;
}

/* ------------------------------------------------------------------ */
/* Kho dữ liệu xem thử (localStorage)                                  */
/* ------------------------------------------------------------------ */

type DemoRow = Record<string, unknown> & { id: string; userId: string };
const DEMO_PREFIX = "studymate-demo:";
const demoListeners = new Map<string, Set<() => void>>();

function demoEnsureSeeded() {
  if (localStorage.getItem(DEMO_PREFIX + "seeded")) return;
  const seed = createDemoSeed();
  for (const [col, rows] of Object.entries(seed)) {
    localStorage.setItem(DEMO_PREFIX + col, JSON.stringify(rows));
  }
  localStorage.setItem(DEMO_PREFIX + "seeded", "1");
}

function demoRead(col: string): DemoRow[] {
  demoEnsureSeeded();
  return JSON.parse(localStorage.getItem(DEMO_PREFIX + col) ?? "[]");
}

function demoWrite(col: string, rows: DemoRow[]) {
  localStorage.setItem(DEMO_PREFIX + col, JSON.stringify(rows));
  demoListeners.get(col)?.forEach((fn) => fn());
}

function demoSubscribe(col: string, fn: () => void) {
  if (!demoListeners.has(col)) demoListeners.set(col, new Set());
  demoListeners.get(col)!.add(fn);
  return () => demoListeners.get(col)!.delete(fn);
}

/** Xóa dữ liệu xem thử để bắt đầu lại với dữ liệu mẫu. */
export function resetDemoData() {
  Object.keys(localStorage)
    .filter((k) => k.startsWith(DEMO_PREFIX) && !k.endsWith("signed-in"))
    .forEach((k) => localStorage.removeItem(k));
  demoListeners.forEach((set) => set.forEach((fn) => fn()));
}

/* ------------------------------------------------------------------ */
/* API dùng trong các màn hình                                          */
/* ------------------------------------------------------------------ */

type CollectionState<T> = { items: T[]; loading: boolean; error: string };

/** Đọc toàn bộ document của người dùng trong một collection, tự cập nhật khi có thay đổi. */
export function useUserCollection<T extends { id: string }>(
  col: PersonalCollection,
  uid: string | undefined,
): CollectionState<T> {
  const [state, setState] = useState<CollectionState<T>>({
    items: [],
    loading: true,
    error: "",
  });

  useEffect(() => {
    if (!uid) return;

    if (isDemoMode) {
      const load = () =>
        setState({
          items: demoRead(col).filter((r) => r.userId === uid) as unknown as T[],
          loading: false,
          error: "",
        });
      Promise.resolve().then(load);
      return demoSubscribe(col, load);
    }

    const q = query(collection(getDb(), col), where("userId", "==", uid));
    return onSnapshot(
      q,
      (snap) =>
        setState({
          items: snap.docs.map((d) => ({ ...d.data(), id: d.id }) as T),
          loading: false,
          error: "",
        }),
      (err) =>
        setState({ items: [], loading: false, error: err.message }),
    );
  }, [col, uid]);

  return uid ? state : { items: [], loading: false, error: "" };
}

export async function addItem<T>(
  col: PersonalCollection,
  uid: string,
  data: NewItem<T>,
): Promise<string> {
  const row = clean({ ...data, userId: uid });
  if (isDemoMode) {
    const id = crypto.randomUUID();
    demoWrite(col, [...demoRead(col), { ...row, id } as DemoRow]);
    return id;
  }
  const ref = await addDoc(collection(getDb(), col), {
    ...row,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateItem<T>(
  col: PersonalCollection,
  id: string,
  patch: Partial<NewItem<T>>,
): Promise<void> {
  const data = clean(patch);
  if (isDemoMode) {
    demoWrite(
      col,
      demoRead(col).map((r) => (r.id === id ? { ...r, ...data } : r)),
    );
    return;
  }
  await updateDoc(doc(getDb(), col, id), data);
}

/** Xóa nhiều document cùng lúc (dùng khi xóa môn học kèm các buổi học của nó). */
export async function removeItems(
  col: PersonalCollection,
  ids: string[],
): Promise<void> {
  if (ids.length === 0) return;
  if (isDemoMode) {
    const set = new Set(ids);
    demoWrite(col, demoRead(col).filter((r) => !set.has(r.id)));
    return;
  }
  // Một batch của Firestore tối đa 500 thao tác
  for (let i = 0; i < ids.length; i += 500) {
    const batch = writeBatch(getDb());
    ids.slice(i, i + 500).forEach((id) => batch.delete(doc(getDb(), col, id)));
    await batch.commit();
  }
}

/* ------------------------------------------------------------------ */
/* Hồ sơ người dùng (collection users, document id = uid)              */
/* ------------------------------------------------------------------ */

export type ProfileFields = Pick<UserProfile, "school" | "year" | "shareSchedule">;

export async function getProfile(uid: string): Promise<ProfileFields> {
  if (isDemoMode) {
    return JSON.parse(localStorage.getItem(DEMO_PREFIX + "profile") ?? "{}");
  }
  const snap = await getDoc(doc(getDb(), "users", uid));
  const d = snap.data() ?? {};
  return { school: d.school, year: d.year, shareSchedule: d.shareSchedule };
}

export async function saveProfile(uid: string, data: ProfileFields): Promise<void> {
  if (isDemoMode) {
    localStorage.setItem(DEMO_PREFIX + "profile", JSON.stringify(data));
    return;
  }
  await setDoc(doc(getDb(), "users", uid), clean(data), { merge: true });
}
