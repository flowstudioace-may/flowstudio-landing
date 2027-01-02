import "server-only";
import { headers } from "next/headers";

// 짧은 시간에 반복해서 보내는 것을 막아요.
// 서버마다 따로 세고 서버가 새로 켜지면 0부터 세요. 마지막 방어선은 DB 제한이에요 (0015_abuse_limits.sql)
const HOUR = 60 * 60 * 1000;
const used = new Map<string, number[]>();

/** 보낸 사람의 IP. Vercel이 x-forwarded-for에 넣어 줘요 */
export const clientIp = async () => (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";

/** 1시간에 limit번을 넘으면 true. 넘지 않으면 한 번으로 세요 */
export function overLimit(key: string, limit: number) {
  const now = Date.now();
  for (const [k, times] of used) if (times.every((t) => now - t > HOUR)) used.delete(k);
  const recent = (used.get(key) ?? []).filter((t) => now - t <= HOUR);
  if (recent.length >= limit) return true;
  used.set(key, [...recent, now]);
  return false;
}
