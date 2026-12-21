import "server-only";

// OpenAI 연결. 비밀 키를 쓰기 때문에 서버에서만 불러요.
// 문서: https://developers.openai.com/api/docs/guides/structured-outputs
const API = "https://api.openai.com/v1/responses";
const DEFAULT_MODEL = "gpt-6-luna";
const TIMEOUT_MS = 20_000;

/** 한 사람이 1시간에 쓸 수 있는 횟수. 서버마다 따로 세는 간단한 제한이라, OpenAI 월 한도도 꼭 걸어 둬요 */
const LIMIT = 20;
const HOUR = 60 * 60 * 1000;
const used = new Map<string, number[]>();

function overLimit(ip: string) {
  const now = Date.now();
  for (const [k, times] of used) if (times.every((t) => now - t > HOUR)) used.delete(k);
  const recent = (used.get(ip) ?? []).filter((t) => now - t <= HOUR);
  if (recent.length >= LIMIT) return true;
  used.set(ip, [...recent, now]);
  return false;
}

/** 실수로 적은 이메일과 전화번호는 가리고 보내요 */
export const mask = (s: string) =>
  s
    .replace(/[^\s@<>()]+@[^\s@<>()]+\.[^\s@<>()]+/g, "[이메일]")
    .replace(/(?:\+?\d{2,3}|\(0\d{1,2}\))[-.)\s]{0,3}\d{3,4}[-.\s]{0,3}\d{4}/g, "[전화번호]");

type ResponseBody = {
  status?: string;
  output?: { type?: string; content?: { type?: string; text?: string }[] }[];
};

/**
 * 정해진 모양(schema)의 JSON 답을 받아요.
 * 키가 없거나, 횟수를 넘었거나, AI가 답하지 못하면 null이에요.
 */
export async function askJson(req: {
  name: string;
  instructions: string;
  input: unknown;
  schema: object;
  ip: string;
}): Promise<Record<string, unknown> | null> {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key || overLimit(req.ip)) return null;
  try {
    const res = await fetch(API, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL?.trim() || DEFAULT_MODEL,
        instructions: req.instructions,
        input: JSON.stringify(req.input),
        reasoning: { effort: "low" },
        max_output_tokens: 4000,
        store: false,
        text: { format: { type: "json_schema", name: req.name, strict: true, schema: req.schema } },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) {
      // 고객 글이 기록에 남지 않게 상태 번호만 적어요
      console.error(`[${req.name}]`, res.status);
      return null;
    }
    const body: ResponseBody = await res.json();
    if (body.status !== "completed") return null;
    const parts = (body.output ?? []).filter((o) => o.type === "message").flatMap((o) => o.content ?? []);
    if (parts.some((p) => p.type === "refusal")) return null;
    const json: unknown = JSON.parse(parts.filter((p) => p.type === "output_text").map((p) => p.text ?? "").join(""));
    return json && typeof json === "object" && !Array.isArray(json) ? (json as Record<string, unknown>) : null;
  } catch (e) {
    console.error(`[${req.name}]`, e instanceof Error ? e.name : "unknown");
    return null;
  }
}
