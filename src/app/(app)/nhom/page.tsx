import Placeholder from "@/components/Placeholder";

export default function GroupsPage() {
  return (
    <Placeholder
      title="Nhóm học"
      feature="Tính năng 7 (P2, chỉ làm khi P1 xong)"
      owner="TV1"
      todo={[
        "Tạo nhóm, mời bằng mã/link",
        "Chat realtime, tab tài liệu (link Google Drive)",
        "Giao việc: tạo task có groupId + assigneeId",
      ]}
    />
  );
}
