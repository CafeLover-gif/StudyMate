import Link from "next/link";
import Placeholder from "@/components/Placeholder";

export default function TimetablePage() {
  return (
    <>
      <Placeholder
        title="Thời khóa biểu"
        feature="Tính năng 2"
        owner="TV1"
        todo={[
          "Lưới theo tuần, chuyển tuần trước/sau, màu theo môn",
          "Thêm/sửa môn học và buổi học bằng tay",
          "Bấm vào một buổi để đánh dấu nghỉ, học bù, đổi phòng (sessionChanges)",
        ]}
      />
      <p className="mx-auto mt-4 max-w-2xl text-sm">
        <Link href="/thoi-khoa-bieu/nhap" className="text-blue-600 underline">
          → Nhập thời khóa biểu bằng ảnh hoặc văn bản
        </Link>
      </p>
    </>
  );
}
