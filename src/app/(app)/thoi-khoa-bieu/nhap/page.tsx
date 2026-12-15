import Placeholder from "@/components/Placeholder";

export default function ImportTimetablePage() {
  return (
    <Placeholder
      title="Nhập thời khóa biểu"
      feature="Tính năng 2 (phần AI)"
      owner="TV2, ghép với TV1"
      todo={[
        "Tải ảnh chụp hoặc dán văn bản thời khóa biểu",
        "Gửi lên /api/ai để AI trả về danh sách môn, giờ, phòng dạng JSON",
        "Hiện bảng kết quả cho sinh viên sửa rồi xác nhận lưu vào courses + sessions",
      ]}
    />
  );
}
