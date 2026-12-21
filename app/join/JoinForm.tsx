"use client";

import { useActionState, type ReactNode } from "react";
import { BETA_QUOTES, CAREERS } from "@/lib/studio";
import PrivacyLink from "../PrivacyLink";
import { join, type JoinState } from "./actions";

const INPUT = "mt-1.5 min-h-12 w-full rounded-xl border border-line bg-raised px-4 text-base outline-none focus:border-accent";

export default function JoinForm({ code }: { code: string }) {
  const [{ message, values: v, at }, action, pending] = useActionState<JoinState, FormData>(join, { message: "", values: { code }, at: 0 });

  return (
    // 틀린 칸이 있어도 적은 내용이 남게, 답이 올 때마다 새로 그려요
    <form action={action} key={at} className="space-y-10">
      <Group title="계정">
        <Field label="초대 코드">
          <input name="code" required defaultValue={v.code} autoComplete="off" autoCapitalize="characters" className={`${INPUT} tracking-widest uppercase`} />
        </Field>
        <Field label="이메일" note="로그인할 때 쓰고, 고객이 문의할 이메일로도 보여요. 문의 이메일은 가입 후 바꿀 수 있어요.">
          <input name="email" type="email" required defaultValue={v.email} autoComplete="email" className={INPUT} />
        </Field>
        <Field label="비밀번호" note="10자 이상">
          <input name="password" type="password" required minLength={10} autoComplete="new-password" className={INPUT} />
        </Field>
      </Group>

      <Group title="내 스튜디오">
        <Field label="스튜디오 이름">
          <input name="studio_name" required maxLength={60} defaultValue={v.studio_name} className={INPUT} />
        </Field>
        <Field label="디자이너 이름" note="챗봇이 “○○ 디자이너예요”라고 인사할 때 써요.">
          <input name="designer_name" required maxLength={30} defaultValue={v.designer_name} className={INPUT} />
        </Field>
        <Field label="견적 주소" note="고객에게 보낼 주소의 끝부분이에요. 가입한 뒤에는 바꿀 수 없어요.">
          <span className="mt-1.5 flex items-center rounded-xl border border-line bg-raised focus-within:border-accent">
            <span className="pl-4 text-soft">/s/</span>
            <input
              name="slug"
              required
              defaultValue={v.slug}
              pattern="[a-z0-9\-]{2,40}"
              title="영문 소문자, 숫자, -로 2–40자"
              placeholder="my-studio"
              autoCapitalize="none"
              className="min-h-12 min-w-0 flex-1 bg-transparent pr-4 pl-1 text-base outline-none"
            />
          </span>
        </Field>
        <Field label="경력">
          <select name="career" required defaultValue={v.career ?? ""} className={INPUT}>
            <option value="" disabled>
              골라 주세요
            </option>
            {CAREERS.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </Field>
      </Group>

      <Group title="하루 단가" note="작업 일수 × 하루 단가로 견적을 계산해요. 부가세를 포함한 금액으로 적어 주세요.">
        <Field label="1인·중소기업 고객 (원)">
          <input name="rate_small" required inputMode="numeric" defaultValue={v.rate_small} className={INPUT} />
        </Field>
        <Field label="중견·대기업 고객 (원)" note="비워 두면 위와 같은 단가를 써요.">
          <input name="rate_large" inputMode="numeric" defaultValue={v.rate_large} className={INPUT} />
        </Field>
      </Group>

      <Group title="동의">
        <Check name="agree" required checked={v.agree}>
          <b>(필수)</b> 지금은 무료 Beta이고, 한 계정에 견적을 {BETA_QUOTES}건까지 받을 수 있어요. 기능이 바뀌거나 멈출 수 있고, 나중에 유료로 바뀔 수 있어요. 유료로 바뀌기 전에 미리 알리고, 동의 없이 결제하지 않아요.
        </Check>
        <Check name="privacy" required checked={v.privacy}>
          <b>(필수)</b> 내 고객이 적은 이름, 연락처, 의뢰 내용을 FLOW STUDIO가 나를 대신해 보관하고 처리하는 데 동의해요. 고객 정보는 견적과 작업 안내에만 쓸게요.
        </Check>
        <Check name="stats" checked={v.stats}>
          <b>(선택)</b> 내 하루 단가, 작업별 공수일, 경력을 익명 시세 통계에 쓰는 데 동의해요. 5명 이상 모인 작업만 중앙값과 구간으로 보여주고, 누구의 단가인지는 알리지 않아요. 설정에서 언제든 끌 수 있어요.
        </Check>
        <p className="text-sm text-soft">
          자세한 내용은 <PrivacyLink className="inline-block py-2 underline underline-offset-4 hover:text-foreground" />에 있어요.
        </p>
      </Group>

      <div>
        {message && (
          <p role="alert" className="mb-3 font-semibold text-danger">
            {message}
          </p>
        )}
        <button disabled={pending} className="min-h-12 w-full rounded-full bg-accent-dark px-6 font-semibold text-white hover:bg-accent disabled:opacity-60">
          {pending ? "만드는 중…" : "내 견적 페이지 만들기"}
        </button>
      </div>
    </form>
  );
}

function Group({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="text-xl font-bold">{title}</legend>
      {note && <p className="mt-1 text-sm text-soft">{note}</p>}
      <div className="mt-5 space-y-5">{children}</div>
    </fieldset>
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

function Check({ name, required, checked, children }: { name: string; required?: boolean; checked?: string; children: ReactNode }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 leading-relaxed">
      <input type="checkbox" name={name} value="yes" required={required} defaultChecked={Boolean(checked)} className="mt-1 size-5 shrink-0 accent-accent-dark" />
      <span>{children}</span>
    </label>
  );
}
