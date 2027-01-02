import "server-only";
import { createHash, createHmac, randomInt } from "node:crypto";
import { headers } from "next/headers";
import { SITE_URL } from "./site";

/** 열쇠 순서가 바뀌어도 같은 값이 나오게 정리해서 글로 만들어요. DB(jsonb)는 순서를 바꿔 저장해요 */
const canonical = (v: unknown): string =>
  Array.isArray(v)
    ? `[${v.map(canonical).join(",")}]`
    : v && typeof v === "object"
      ? `{${Object.entries(v)
          .filter(([, x]) => x !== undefined)
          .sort(([a], [b]) => (a < b ? -1 : 1))
          .map(([k, x]) => `${JSON.stringify(k)}:${canonical(x)}`)
          .join(",")}}`
      : JSON.stringify(v ?? null);

/** 계약서 확인값. 내용이 한 글자라도 다르면 값이 달라져요 */
export const contentHash = (content: unknown) => createHash("sha256").update(canonical(content)).digest("hex");

export const newCode = () => String(randomInt(0, 1_000_000)).padStart(6, "0");
/** 인증번호는 그대로 저장하지 않아요 */
export const codeHash = (id: string, code: string) => createHmac("sha256", process.env.SUPABASE_SECRET_KEY ?? "").update(`${id}|${code}`).digest("hex");

export const isSignImage = (v: unknown): v is string => typeof v === "string" && v.length <= 200_000 && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(v);

/** 메일에 적는 주소. 실서비스에서는 보낸 쪽 값을 믿지 않고 사이트 주소를 써요 */
export async function signLink(id: string) {
  const origin = process.env.NODE_ENV === "production" ? SITE_URL : ((await headers()).get("origin") ?? SITE_URL);
  return `${origin.replace(/\/$/, "")}/sign/${id}`;
}
