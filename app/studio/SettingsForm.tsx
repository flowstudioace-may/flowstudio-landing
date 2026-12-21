"use client";

import { startTransition, useActionState, useState, type ReactNode } from "react";
import { CAREERS, LOGO_MAX, defaultGreeting, isColor, type StudioRow } from "@/lib/studio";
import BrandPreview from "./BrandPreview";
import { saveSettings, type DaysState } from "./actions";

export type Settings = StudioRow & { career: string | null; share_stats: boolean };

const INPUT = "mt-1.5 min-h-12 w-full rounded-xl border border-line bg-background px-4 text-base outline-none focus:border-accent";
const DEFAULT_COLOR = "#2f6bff";

/** 로고를 가로 480, 세로 240 안으로 줄여서 글자로 바꿔요. 투명한 배경은 그대로예요 */
async function readLogo(file: File): Promise<string | null> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    if (!img.naturalWidth || !img.naturalHeight) return null;
    for (const width of [480, 320, 200]) {
      const scale = Math.min(width / img.naturalWidth, width / 2 / img.naturalHeight, 1);
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
      const data = canvas.toDataURL("image/png");
      if (data.length <= LOGO_MAX) return data;
    }
    return null;
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Beta 디자이너의 브랜딩, 단가, 조건 */
export default function SettingsForm({ settings: s }: { settings: Settings }) {
  const [state, submit, pending] = useActionState<DaysState, FormData>(saveSettings, { ok: false, message: "" });
  const [edited, setEdited] = useState(false);
  const [name, setName] = useState(s.name);
  const [designer, setDesigner] = useState(s.designer_name ?? "");
  const [greeting, setGreeting] = useState(s.greeting ?? "");
  const [color, setColor] = useState(s.brand_color ?? DEFAULT_COLOR);
  const [logo, setLogo] = useState(s.logo ?? "");
  const [logoError, setLogoError] = useState("");

  const pickLogo = async (file?: File) => {
    if (!file) return;
    const data = await readLogo(file);
    setLogoError(data ? "" : "이 그림은 쓸 수 없어요. PNG, JPG, SVG 로고를 골라 주세요.");
    if (!data) return;
    setLogo(data);
    setEdited(true);
  };

  return (
    <form
      onChange={() => setEdited(true)}
      onSubmit={(e) => {
        // 저장한 뒤에도 적은 내용이 처음 값으로 돌아가지 않게 직접 보내요
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        setEdited(false);
        startTransition(() => submit(data));
      }}
      className="space-y-4"
    >
      <Card title="브랜딩" note="고객이 보는 견적 챗봇과 견적서에 나와요.">
        <BrandPreview name={name} designer={designer} greeting={greeting} color={color} logo={logo} />
        <Field label="스튜디오 이름">
          <input name="name" required maxLength={60} value={name} onChange={(e) => setName(e.target.value)} className={INPUT} />
        </Field>
        <Field label="디자이너 이름">
          <input name="designer_name" required maxLength={30} value={designer} onChange={(e) => setDesigner(e.target.value)} className={INPUT} />
        </Field>
        <div>
          <Field label="로고" note="흰 바탕 위에 보여요. 흰색 로고는 보이지 않으니 진한 색 로고를 올려 주세요.">
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              onChange={(e) => pickLogo(e.target.files?.[0])}
              className="mt-1.5 block w-full text-sm file:mr-3 file:min-h-11 file:rounded-full file:border-0 file:bg-tint file:px-4 file:font-semibold file:text-accent-dark"
            />
          </Field>
          {logoError && (
            <p role="alert" className="mt-1 text-sm text-danger">
              {logoError}
            </p>
          )}
          {logo && (
            <button
              type="button"
              onClick={() => {
                setLogo("");
                setEdited(true);
              }}
              className="min-h-11 text-sm text-soft underline underline-offset-4 hover:text-foreground"
            >
              로고 빼기
            </button>
          )}
          <input type="hidden" name="logo" value={logo} />
        </div>
        <Field label="대표 색" note="버튼에서는 흰 글자가 잘 보이게 밝기를 조금 맞춰요.">
          <span className="mt-1.5 flex gap-2">
            <input
              type="color"
              aria-label="대표 색 고르기"
              value={isColor(color.toLowerCase()) ? color.toLowerCase() : DEFAULT_COLOR}
              onChange={(e) => setColor(e.target.value)}
              className="h-12 w-16 shrink-0 cursor-pointer rounded-xl border border-line bg-background p-1"
            />
            <input
              name="brand_color"
              aria-label="대표 색 코드"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              pattern="#[0-9a-fA-F]{6}"
              title="#과 여섯 자리. 예: #2f6bff"
              className={`${INPUT} mt-0!`}
            />
          </span>
        </Field>
        <Field label="첫인사" note="비워 두면 기본 인사말을 써요.">
          <textarea name="greeting" rows={3} maxLength={200} value={greeting} onChange={(e) => setGreeting(e.target.value)} placeholder={defaultGreeting(designer || "○○")} className={`${INPUT} py-3`} />
        </Field>
        <Field label="문의 이메일" note="견적 화면과 견적서에서 고객에게 보여요.">
          <input name="contact_email" type="email" required maxLength={200} defaultValue={s.contact_email ?? ""} className={INPUT} />
        </Field>
      </Card>

      <Card title="단가와 일정" note="저장하면 새 견적부터 적용돼요. 이미 보낸 견적 금액은 바뀌지 않아요.">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="하루 단가: 1인·중소기업 (원)">
            <input name="rate_small" required inputMode="numeric" defaultValue={s.rate_small?.toLocaleString("ko-KR")} className={INPUT} />
          </Field>
          <Field label="하루 단가: 중견·대기업 (원)">
            <input name="rate_large" required inputMode="numeric" defaultValue={s.rate_large?.toLocaleString("ko-KR")} className={INPUT} />
          </Field>
        </div>
        <p className="text-sm text-soft">부가세를 포함한 금액이에요.</p>
        <Field label="예약이 찬 마지막 날" note="이 날까지는 달력에서 마감으로 보여요. 바로 시작할 수 있으면 비워 두세요.">
          <input name="booked_until" type="date" defaultValue={s.booked_until ?? ""} className={INPUT} />
        </Field>
      </Card>

      <Card title="견적 조건" note="견적서에 약속으로 적히는 내용이에요. 지킬 수 있는 값으로 정해 주세요.">
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="수정 횟수" note="0은 작업 기간 내 제한 없음">
            <input name="revisions" type="number" required min={0} max={20} defaultValue={s.revisions} className={INPUT} />
          </Field>
          <Field label="납품 후 수정 (일)" note="0은 없음">
            <input name="after_days" type="number" required min={0} max={90} defaultValue={s.after_days} className={INPUT} />
          </Field>
          <Field label="착수금 (%)" note="나머지는 잔금">
            <input name="upfront" type="number" required min={0} max={100} defaultValue={s.upfront} className={INPUT} />
          </Field>
        </div>
        <label className="flex min-h-11 cursor-pointer items-center gap-3">
          <input type="checkbox" name="source_files" value="yes" defaultChecked={s.source_files} className="size-5 accent-accent-dark" />
          원본 파일을 함께 드려요
        </label>
      </Card>

      <Card title="익명 시세 통계">
        <Field label="경력">
          <select name="career" defaultValue={s.career ?? "1-3"} className={INPUT}>
            {CAREERS.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </Field>
        <label className="flex cursor-pointer items-start gap-3 leading-relaxed">
          <input type="checkbox" name="share_stats" value="yes" defaultChecked={s.share_stats} className="mt-1 size-5 shrink-0 accent-accent-dark" />
          내 하루 단가, 작업별 공수일, 경력을 익명 시세 통계에 써도 돼요. 5명 이상 모인 작업만 중앙값과 구간으로 보여줘요.
        </label>
      </Card>

      <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-4 border-t border-line bg-background py-4">
        <p role="status" className={state.ok || edited ? "text-soft" : "text-danger"}>
          {pending ? "" : edited ? "아직 저장하지 않은 내용이 있어요." : state.message}
        </p>
        <button disabled={pending} className="min-h-12 rounded-full bg-accent-dark px-6 font-semibold text-white hover:bg-accent disabled:opacity-60">
          {pending ? "저장 중…" : "설정 저장"}
        </button>
      </div>
    </form>
  );
}

function Card({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="space-y-5 rounded-2xl border border-line bg-raised p-5 sm:p-6">
      <div>
        <h2 className="text-xl font-bold">{title}</h2>
        {note && <p className="mt-1 text-soft">{note}</p>}
      </div>
      {children}
    </section>
  );
}

function Field({ label, note, children }: { label: string; note?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="font-semibold">{label}</span>
      {children}
      {note && <span className="mt-1.5 block text-sm text-soft">{note}</span>}
    </label>
  );
}
