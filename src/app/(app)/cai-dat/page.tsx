"use client";

// Màn hình Cài đặt (tính năng 1 · TV1): hồ sơ, chia sẻ lịch, đăng xuất.
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { getProfile, resetDemoData, saveProfile } from "@/lib/store";
import { btn, input, label } from "@/lib/ui";

export default function SettingsPage() {
  const { user, demo, signOut } = useAuth();
  const uid = user?.uid;

  const [school, setSchool] = useState("");
  const [year, setYear] = useState("");
  const [shareSchedule, setShareSchedule] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [status, setStatus] = useState("");

  // Tải hồ sơ một lần khi mở trang
  useEffect(() => {
    if (!uid) return;
    getProfile(uid)
      .then((p) => {
        setSchool(p.school ?? "");
        setYear(p.year ? String(p.year) : "");
        setShareSchedule(Boolean(p.shareSchedule));
      })
      .catch(() => setStatus("Không tải được hồ sơ."))
      .finally(() => setLoaded(true));
  }, [uid]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!uid) return;
    setStatus("Đang lưu...");
    try {
      await saveProfile(uid, {
        school: school.trim() || undefined,
        year: year ? Number(year) : undefined,
        shareSchedule,
      });
      setStatus("Đã lưu.");
    } catch {
      setStatus("Không lưu được. Thử lại nhé.");
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-8">
      <h1 className="text-2xl font-semibold">Cài đặt</h1>

      <section className="flex items-center gap-4">
        {user?.photoURL ? (
          // eslint-disable-next-line @next/next/no-img-element -- ảnh đại diện Google, không cần tối ưu
          <img src={user.photoURL} alt="" className="h-14 w-14 rounded-full" />
        ) : (
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-xl font-semibold text-blue-700">
            {(user?.displayName ?? "?").charAt(0)}
          </div>
        )}
        <div>
          <p className="font-medium">{user?.displayName}</p>
          <p className="text-sm text-gray-500">{user?.email}</p>
        </div>
      </section>

      <form onSubmit={submit} className="space-y-4">
        <h2 className="font-semibold">Hồ sơ</h2>
        <div>
          <label className={label} htmlFor="p-school">Trường</label>
          <input
            id="p-school"
            className={input}
            placeholder="Ví dụ: Đại học Bách khoa"
            value={school}
            disabled={!loaded}
            onChange={(e) => setSchool(e.target.value)}
          />
        </div>
        <div>
          <label className={label} htmlFor="p-year">Sinh viên năm</label>
          <select
            id="p-year"
            className={input}
            value={year}
            disabled={!loaded}
            onChange={(e) => setYear(e.target.value)}
          >
            <option value="">Chọn</option>
            {[1, 2, 3, 4, 5, 6].map((y) => (
              <option key={y} value={y}>
                Năm {y}
              </option>
            ))}
          </select>
        </div>
        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            className="mt-1"
            checked={shareSchedule}
            disabled={!loaded}
            onChange={(e) => setShareSchedule(e.target.checked)}
          />
          <span>
            <b>Chia sẻ lịch với nhóm học</b>
            <span className="block text-gray-500">
              Cho phép thành viên trong nhóm học xem lịch của bạn để tìm giờ học chung.
            </span>
          </span>
        </label>
        <div className="flex items-center gap-3">
          <button type="submit" className={btn.primary} disabled={!loaded}>
            Lưu
          </button>
          {status && <span className="text-sm text-gray-600">{status}</span>}
        </div>
      </form>

      <section className="space-y-3 border-t border-gray-200 pt-6">
        {demo && (
          <div className="rounded-md bg-yellow-50 p-3 text-sm text-yellow-800">
            Đang ở chế độ xem thử: dữ liệu chỉ lưu trong trình duyệt này.
            <button
              className="ml-2 underline"
              onClick={() => {
                if (window.confirm("Xóa hết dữ liệu xem thử và nạp lại dữ liệu mẫu?")) resetDemoData();
              }}
            >
              Đặt lại dữ liệu mẫu
            </button>
          </div>
        )}
        <button onClick={signOut} className={btn.secondary}>
          Đăng xuất
        </button>
      </section>
    </div>
  );
}
