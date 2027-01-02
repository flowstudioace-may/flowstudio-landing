import "server-only";

// Resend로 메일을 보내요. 도메인을 인증하기 전에는 Resend에 가입한 본인 주소로만 보내져요.
// 문서: https://resend.com/docs/api-reference/emails/send-email
export async function sendMail(to: string, subject: string, text: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key) {
    // 내 컴퓨터에서 시험할 때만 내용을 터미널에 보여줘요
    if (process.env.NODE_ENV !== "production") console.log(`[mail 시험] ${to} | ${subject}\n${text}`);
    return process.env.NODE_ENV !== "production";
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.MAIL_FROM?.trim() || "FLOW STUDIO <onboarding@resend.dev>", to, subject, text }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error("[mail]", res.status); // 받는 사람과 내용은 기록에 남기지 않아요
    return res.ok;
  } catch (e) {
    console.error("[mail]", e instanceof Error ? e.name : "unknown");
    return false;
  }
}
