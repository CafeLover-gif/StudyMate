// Khung tạm cho màn hình chưa làm. Người phụ trách thay toàn bộ nội dung trang bằng tính năng thật.
type Props = {
  title: string;
  feature: string;
  owner: string;
  todo: string[];
};

export default function Placeholder({ title, feature, owner, todo }: Props) {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="mt-1 text-sm text-gray-500">
        {feature} · Phụ trách: {owner}
      </p>
      <div className="mt-6 rounded-lg border border-dashed border-gray-300 p-5">
        <p className="font-medium">Cần làm:</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-gray-700">
          {todo.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
