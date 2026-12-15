import Placeholder from "@/components/Placeholder";

export default function AiAssistantPage() {
  return (
    <Placeholder
      title="Trợ lý AI"
      feature="Tính năng 6"
      owner="TV2"
      todo={[
        "Chọn môn, tải PDF lên (gửi thẳng qua /api/ai, không lưu file)",
        "Hiện tóm tắt, flashcard lật được, quiz trắc nghiệm có chấm điểm",
        "Lưu kết quả vào studySets",
      ]}
    />
  );
}
