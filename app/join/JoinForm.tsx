"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { JOIN_FIELDS, JOIN_KEYS, SLUG_TAKEN, checkJoin, type JoinErrors, type JoinField, type JoinValues } from "@/lib/join";
import { BETA_QUOTES, CAREERS, isSlug, manToWon } from "@/lib/studio";
import { count } from "@/lib/count";
import { savedUtm } from "@/lib/utm";
import EmailField from "../EmailField";
import PrivacyLink from "../PrivacyLink";
import RateField from "../RateField";
import { checkSlug, join } from "./actions";
import Field, { INPUT } from "./Field";
import JoinDialog from "./JoinDialog";
import PasswordFields from "./PasswordFields";

const EMPTY = Object.fromEntries(JOIN_KEYS.map((k) => [k, ""])) as JoinValues;
const MAIN = "min-h-12 flex-1 rounded-full bg-accent-dark px-5 font-semibold text-white hover:bg-accent disabled:opacity-60";
const SUB = "min-h-12 flex-1 rounded-full border border-line px-5 font-semibold hover:bg-tint disabled:opacity-60";
const won = (v: string) => `${manToWon(v).toLocaleString("ko-KR")}원`;

/** google: Google로 로그인한 이메일. 없으면 이메일과 비밀번호로 가입해요 */
export default function JoinForm({ google }: { google?: string }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [v, setV] = useState(EMPTY);
  /** 다 적고 나간 칸. 적는 중인 칸은 틀렸다고 하지 않아요 */
  const [left, setLeft] = useState<Set<JoinField>>(new Set());
  const [tried, setTried] = useState(false);
  /** 서버가 알려준 틀린 칸. 그 칸을 고치면 지워요 */
  const [fromServer, setFromServer] = useState<JoinErrors>({});
  /** 주소를 이미 쓰는지 확인한 결과 */
  const [slugCheck, setSlugCheck] = useState<{ slug: string; taken: boolean | null } | null>(null);
  const [dialog, setDialog] = useState<"confirm" | "wrong" | "failed" | null>(null);
  const [failure, setFailure] = useState("");
  const [pending, start] = useTransition();

  // 주소를 다 적으면 쓸 수 있는지 바로 확인해요
  useEffect(() => {
    if (!isSlug(v.slug)) return;
    let alive = true;
    const t = setTimeout(async () => {
      const taken = await checkSlug(v.slug).catch(() => null);
      if (alive) setSlugCheck({ slug: v.slug, taken });
    }, 500);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [v.slug]);
  const slugKnown = slugCheck?.slug === v.slug ? slugCheck.taken : undefined;

  const errorsOf = (extra: JoinErrors): JoinErrors => ({ ...(slugKnown ? { slug: SLUG_TAKEN } : {}), ...extra, ...checkJoin(v) });
  const errors = errorsOf(fromServer);
  const wrong = JOIN_KEYS.filter((k) => errors[k]);
  /** 지금 보여줄 오류. 비어 있는 칸은 가입을 눌렀을 때만 알려줘요 */
  const show = (k: JoinField) => (tried || fromServer[k] || (left.has(k) && v[k]) || (k === "slug" && slugKnown) ? errors[k] : undefined);

  const set = (k: JoinField) => (value: string) => {
    setV((old) => ({ ...old, [k]: value }));
    setFromServer((old) => (old[k] ? Object.fromEntries(Object.entries(old).filter(([key]) => key !== k)) : old));
  };
  const leave = (k: JoinField) => () => setLeft((old) => (old.has(k) ? old : new Set(old).add(k)));

  const closeWrong = () => {
    setDialog(null);
    // 창이 닫힌 다음에 첫 번째 틀린 칸으로 데려가요
    const first = wrong[0];
    setTimeout(() => {
      const box = form.current?.querySelector(`[data-field=${first}]`);
      box?.scrollIntoView({ block: "center" });
      box?.querySelector<HTMLElement>("input:not([aria-hidden]), select")?.focus({ preventScroll: true });
    });
  };

  const submit = () =>
    start(async () => {
      try {
        const result = await join(v, savedUtm());
        if (result.to) {
          count("join_done", "/join");
          return router.push(result.to);
        }
        if (result.errors) {
          setFromServer(result.errors);
          setDialog("wrong");
          return;
        }
        setFailure(result.message ?? "");
      } catch {
        setFailure("인터넷 연결이 끊겼을 수 있어요. 적은 내용은 그대로 있으니 잠시 뒤 다시 눌러 주세요.");
      }
      setDialog("failed");
    });

  const lowerLarge = v.rate_large.trim() !== "" && manToWon(v.rate_large) < manToWon(v.rate_small);

  return (
    <>
      <form
        ref={form}
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          setTried(true);
          setDialog(wrong.length ? "wrong" : "confirm");
        }}
        className="space-y-10"
      >
        {google === undefined && (
          <Group title="계정">
            <div data-field="email" onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && leave("email")()}>
              <EmailField name="email" label="이메일" username error={show("email")} onValue={set("email")} note="로그인할 때 쓰고, 고객이 문의할 이메일로도 보여요. 문의 이메일은 가입 후 바꿀 수 있어요." />
            </div>
            <PasswordFields
              first={v.password}
              again={v.password_again}
              errors={{ first: show("password"), again: show("password_again") }}
              onFirst={set("password")}
              onAgain={set("password_again")}
              onLeave={(k) => leave(k)()}
            />
          </Group>
        )}

        <Group title="내 스튜디오">
          <Field name="studio_name" label="스튜디오 이름" note="고객이 보는 견적 화면과 견적서에 나와요." error={show("studio_name")} onLeave={leave("studio_name")}>
            {(a) => <input {...a} name="studio_name" maxLength={60} autoComplete="organization" value={v.studio_name} onChange={(e) => set("studio_name")(e.target.value)} className={INPUT} />}
          </Field>
          <Field name="designer_name" label="디자이너 이름" note={`챗봇이 “${v.designer_name.trim() || "○○"} 디자이너예요”라고 인사해요.`} error={show("designer_name")} onLeave={leave("designer_name")}>
            {(a) => <input {...a} name="designer_name" maxLength={30} autoComplete="name" value={v.designer_name} onChange={(e) => set("designer_name")(e.target.value)} className={INPUT} />}
          </Field>
          <Field
            name="slug"
            label="견적 주소"
            error={show("slug")}
            good={slugKnown === false}
            note={!isSlug(v.slug) ? "고객에게 보낼 주소의 끝부분이에요. 가입한 뒤에는 바꿀 수 없어요." : slugKnown === false ? "✓ 쓸 수 있는 주소예요. 가입한 뒤에는 바꿀 수 없어요." : slugKnown === undefined ? "쓸 수 있는 주소인지 확인하는 중이에요…" : "가입할 때 쓸 수 있는 주소인지 확인할게요."}
            onLeave={leave("slug")}
          >
            {(a) => (
              <span className={`mt-1.5 flex items-center rounded-xl border bg-raised focus-within:border-accent ${a["aria-invalid"] ? "border-danger" : "border-line"}`}>
                <span aria-hidden className="pl-4 text-soft">
                  /s/
                </span>
                <input {...a} name="slug" maxLength={40} placeholder="my-studio" autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} value={v.slug} onChange={(e) => set("slug")(e.target.value.toLowerCase())} className="min-h-12 min-w-0 flex-1 bg-transparent pr-4 pl-1 text-base outline-none" />
              </span>
            )}
          </Field>
          <Field name="career" label="경력" note="하루 단가가 업계 평균 이상이면 견적서에 보여줘요." error={show("career")} onLeave={leave("career")}>
            {(a) => (
              <select {...a} name="career" value={v.career} onChange={(e) => set("career")(e.target.value)} className={INPUT}>
                <option value="" disabled>
                  골라 주세요
                </option>
                {CAREERS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            )}
          </Field>
        </Group>

        <Group title="하루 단가" note="작업 일수 × 하루 단가로 견적을 계산해요. 부가세를 포함한 금액으로 적어 주세요. 가입한 뒤에도 바꿀 수 있어요.">
          <div data-field="rate_small">
            <RateField name="rate_small" label="1인·중소기업 고객" error={tried ? errors.rate_small : undefined} onValue={set("rate_small")} />
          </div>
          <div data-field="rate_large">
            <RateField name="rate_large" label="중견·대기업 고객 (선택)" note="비워 두면 위와 같은 단가를 써요." onValue={set("rate_large")} />
          </div>
        </Group>

        <Group title="동의">
          <Check
            checked={Boolean(v.agree && v.privacy)}
            onChange={(on) => {
              set("agree")(on);
              set("privacy")(on);
            }}
          >
            <b>모두 동의해요</b>
          </Check>
          <div className="space-y-5 border-t border-line pt-5">
            <Check name="agree" checked={Boolean(v.agree)} error={show("agree")} onChange={set("agree")}>
              <b>(필수)</b> 지금은 무료 Beta이고, 한 계정에 견적을 {BETA_QUOTES}건까지 받을 수 있어요. 기능이 바뀌거나 멈출 수 있고, 나중에 유료로 바뀔 수 있어요. 유료로 바뀌기 전에 미리 알리고, 동의 없이 결제하지 않아요. 베타테스터로 뽑히면 견적 개수 제한이 없고 평생 무료예요.
            </Check>
            <Check name="privacy" checked={Boolean(v.privacy)} error={show("privacy")} onChange={set("privacy")}>
              <b>(필수)</b> 내 고객이 적은 이름, 연락처, 의뢰 내용을 FLOW STUDIO가 나를 대신해 보관하고 처리하는 데 동의해요. 고객 정보는 견적과 작업 안내에만 쓸게요.
            </Check>
          </div>
          <p className="text-sm text-soft">
            자세한 내용은 <PrivacyLink className="inline-block py-2 underline underline-offset-4 hover:text-foreground" />에 있어요.
          </p>
        </Group>

        <button className="min-h-12 w-full rounded-full bg-accent-dark px-6 font-semibold text-white hover:bg-accent">내 견적 페이지 만들기</button>
      </form>

      {dialog === "wrong" && wrong.length > 0 && (
        <JoinDialog title={`${wrong.length}곳을 확인해 주세요`} onClose={closeWrong} actions={<button type="button" autoFocus onClick={closeWrong} className={MAIN}>고치러 가기</button>}>
          <ul className="space-y-3">
            {wrong.map((k) => (
              <li key={k}>
                <b className="block">{JOIN_FIELDS[k]}</b>
                <span className="text-sm text-danger">{errors[k]}</span>
              </li>
            ))}
          </ul>
        </JoinDialog>
      )}

      {dialog === "failed" && (
        <JoinDialog title="가입하지 못했어요" onClose={() => setDialog(null)} actions={<button type="button" autoFocus onClick={() => setDialog(null)} className={MAIN}>확인</button>}>
          <p>{failure}</p>
        </JoinDialog>
      )}

      {dialog === "confirm" && (
        <JoinDialog
          title="이 정보로 가입할까요?"
          busy={pending}
          onClose={() => setDialog(null)}
          actions={
            <>
              <button type="button" disabled={pending} onClick={() => setDialog(null)} className={SUB}>
                고칠게요
              </button>
              <button type="button" disabled={pending} onClick={submit} className={MAIN}>
                {pending ? "만드는 중…" : "맞아요, 가입"}
              </button>
            </>
          }
        >
          <div className="rounded-2xl bg-tint px-4 py-3">
            <p className="text-sm text-soft">{google === undefined ? "로그인할 이메일" : "로그인할 Google 계정"}</p>
            <p className="text-lg font-bold break-all">{google ?? v.email}</p>
            <p className="mt-1 text-sm">
              {google === undefined ? "로그인할 때 이 주소를 그대로 써요. 확인 메일을 따로 보내지 않으니 한 글자씩 봐 주세요." : "고객이 문의할 이메일로도 보여요. 가입한 뒤 설정에서 바꿀 수 있어요."}
            </p>
          </div>
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-5 gap-y-2">
            {[
              ["스튜디오", v.studio_name.trim()],
              ["디자이너", v.designer_name.trim()],
              ["견적 주소", `/s/${v.slug} (바꿀 수 없어요)`],
              ["하루 단가", won(v.rate_small)],
              ["중견·대기업", won(v.rate_large.trim() || v.rate_small)],
            ].map(([k, value]) => (
              <div key={k} className="contents">
                <dt className="text-soft">{k}</dt>
                <dd className="min-w-0 font-medium break-words">{value}</dd>
              </div>
            ))}
          </dl>
          {lowerLarge && <p className="mt-4 text-sm font-medium text-danger">중견·대기업 단가가 1인·중소기업보다 낮아요. 맞는지 확인해 주세요.</p>}
        </JoinDialog>
      )}
    </>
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

function Check({ name, checked, error, onChange, children }: { name?: JoinField; checked: boolean; error?: string; onChange: (value: string) => void; children: ReactNode }) {
  return (
    <div data-field={name}>
      <label className="flex min-h-11 cursor-pointer items-start gap-3 leading-relaxed">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked ? "yes" : "")} aria-invalid={Boolean(error)} aria-describedby={error && `join-${name}-note`} className="mt-1 size-5 shrink-0 accent-accent-dark" />
        <span>{children}</span>
      </label>
      {error && (
        <p id={`join-${name}-note`} className="pl-8 text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
