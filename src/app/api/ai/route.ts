// Route gọi AI phía server: API key chỉ nằm ở đây, không bao giờ gửi xuống trình duyệt.
// Phụ trách: TV2. Đây là bản tối thiểu để kiểm tra key hoạt động.
//
// Gọi thử từ trình duyệt:
//   fetch("/api/ai", { method: "POST", headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ prompt: "Xin chào" }) }).then(r => r.json())
//
// TODO (TV2):
//   - Nhận file PDF/ảnh (FormData), gửi kèm cho AI, không lưu file
//   - Yêu cầu AI trả JSON đúng kiểu StudySet / Course + Session (src/types)
//   - Kiểm tra người gọi đã đăng nhập và giới hạn số lần gọi mỗi ngày

const MAX_PROMPT_CHARS = 20_000;

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL;
  if (!apiKey || !model) {
    return Response.json(
      { error: "Thiếu GEMINI_API_KEY hoặc GEMINI_MODEL trong biến môi trường." },
      { status: 500 },
    );
  }

  let prompt: unknown;
  try {
    ({ prompt } = await request.json());
  } catch {
    return Response.json({ error: "Body phải là JSON." }, { status: 400 });
  }
  if (typeof prompt !== "string" || !prompt.trim()) {
    return Response.json({ error: "Thiếu prompt." }, { status: 400 });
  }
  if (prompt.length > MAX_PROMPT_CHARS) {
    return Response.json({ error: "Prompt quá dài." }, { status: 413 });
  }

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    },
  );

  if (!res.ok) {
    return Response.json(
      { error: `AI trả lỗi ${res.status}`, detail: await res.text() },
      { status: 502 },
    );
  }

  const data = await res.json();
  const text: string =
    data?.candidates?.[0]?.content?.parts
      ?.map((p: { text?: string }) => p.text ?? "")
      .join("") ?? "";
  return Response.json({ text });
}
