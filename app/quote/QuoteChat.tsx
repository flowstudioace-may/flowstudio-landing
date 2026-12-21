"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { quoteDepositTerms } from "@/lib/deposit";
import { PRICING_VERSION, calculateQuote, type Answers } from "@/lib/pricing";
import { OTHER, OTHER_FROM, QUESTIONS, activeQuestions, answerLabel, skippedQuestions, withApp, withOther, type Question } from "@/lib/questions";
import { PHONE_ERROR, isPhone } from "@/lib/phone";
import { PHOTO_BUCKET, countFiles } from "@/lib/photos";
import DepositBox from "./DepositBox";
import PhotoPicker, { type Photo } from "./PhotoPicker";
import QuoteSheet from "./QuoteSheet";
import SaveQuote, { type SaveState } from "./SaveQuote";
import StartDatePicker from "./StartDatePicker";
import { fillFromReply, fillFromRfp, saveQuote, startPdfUpload, uploadPhoto, type SaveResult } from "./actions";

const GREETING =
  "안녕하세요, 소현 designer예요. 의뢰서를 붙여넣거나 몇 가지만 답해 주시면 바로 견적서를 보여드릴게요.";

const STORY_RETRY = "조금만 더 알려주세요. 누구를 위한, 어떤 느낌의 브랜드인지 적어 주시면 시안 방향을 잡기 좋아요.";

// 새 견적은 지금 단가표로 계산해요
const NEW_ANSWERS: Answers = { pricing_version: PRICING_VERSION };

/** 위에 붙은 메뉴와 진행률에 가리지 않고, 방금 한 답도 조금 보이게 남기는 높이 */
const UNDER_HEADER = "scroll-mt-52";

/** 입력칸을 바로 쓸 수 있게 하되, 화면은 움직이지 않아요 */
const focusQuietly = (el: HTMLElement | null) => {
  el?.focus({ preventScroll: true });
};

type ReadState = "none" | "reading" | "done" | "failed";
/** 의뢰서(RFP) 읽기. more는 추가 답변 읽기, filled는 AI가 채운 질문이에요 */
type Rfp = { status: ReadState; more: ReadState; filled: string[] };
const NO_RFP: Rfp = { status: "none", more: "none", filled: [] };

type Phase = "chat" | "quote";

/** 사진 올리기. left는 아직 못 올린 사진의 번호 */
type PhotoSave = { status: "none" | "uploading" | "done" | "failed"; left: number[] };
const NO_PHOTO_SAVE: PhotoSave = { status: "none", left: [] };

/** 사진은 우리 서버로, PDF는 커서 보관함으로 바로 올려요 */
async function sendFile(quoteId: string, position: number, file: Photo): Promise<boolean> {
  if (file.kind === "jpg") {
    const form = new FormData();
    form.set("photo", file.blob, "photo.jpg");
    return uploadPhoto(quoteId, position, form);
  }
  const slot = await startPdfUpload(quoteId, position);
  if (!slot.ok) return false;
  if (!slot.token) return true;
  // PDF를 올리는 고객만 이 코드를 내려받아요
  const { createPublicClient } = await import("@/lib/supabase/public");
  const { error } = await createPublicClient()
    .storage.from(PHOTO_BUCKET)
    .uploadToSignedUrl(slot.path, slot.token, file.blob, { contentType: "application/pdf" });
  return !error;
}

export default function QuoteChat() {
  const [answers, setAnswers] = useState<Answers>(NEW_ANSWERS);
  // AI가 확인할 점을 찾았는지. 답변과 따로 둬서, 답을 고치면 새로 검토해요
  const [aiFlagged, setAiFlagged] = useState(false);
  // 저장할 때 AI가 앱 의뢰로 확인했는지
  const [appFound, setAppFound] = useState(false);
  const [helps, setHelps] = useState<Record<string, string>>({});
  // 먼저 묻지 않는 질문 중에 고객이 답하겠다고 연 것
  const [opened, setOpened] = useState<string[]>([]);
  const [rfp, setRfp] = useState<Rfp>(NO_RFP);
  const rfpRun = useRef(0);
  const [phase, setPhase] = useState<Phase>("chat");
  const [save, setSave] = useState<SaveState>({ kind: "saving" });
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [photoSave, setPhotoSave] = useState<PhotoSave>(NO_PHOTO_SAVE);
  // 마지막으로 저장한 답변. 답을 안 바꾸고 다시 확인하면 같은 링크를 그대로 써요.
  const lastSaved = useRef<{ key: string; id: string; aiFlagged: boolean; isApp: boolean } | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  // 지금 답할 질문(또는 요약)의 맨 위
  const currentRef = useRef<HTMLDivElement>(null);

  const questions = activeQuestions(answers);
  const reading = rfp.status === "reading" || rfp.more === "reading";
  // 묻지 않고 넘어가는 질문
  const skipped = skippedQuestions(answers).filter((q) => !opened.includes(q.id));
  const current = reading ? undefined : questions.find((q) => !(q.id in answers) && !skipped.includes(q));
  const asked = questions.filter((q) => !skipped.includes(q));
  const progress = Math.round((asked.filter((q) => q.id in answers).length / asked.length) * 100);

  useEffect(() => {
    if (phase === "quote") {
      window.scrollTo({ top: 0 });
      return;
    }
    // 새 질문을 화면 위쪽부터 보여줘요. AI가 읽는 동안에는 질문이 없어서 맨 아래를 봐요
    if (currentRef.current) currentRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    else bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [answers, helps, phase, rfp]);

  // 의뢰서를 읽고 답을 채워요. 다시 붙여넣으면 전에 AI가 채운 답은 지우고, 직접 고른 답은 남겨요
  const pasteRfp = async (note: string) => {
    const run = ++rfpRun.current;
    const own: Answers = { ...answers, request_note: note };
    for (const id of [...rfp.filled, "rfp_missing", "rfp_asked", "rfp_more"]) delete own[id];
    setAnswers(own);
    if (!note) return setRfp(NO_RFP);

    setRfp({ ...NO_RFP, status: "reading" });
    const result = await fillFromRfp(note).catch(() => null);
    if (run !== rfpRun.current) return;
    if (!result) return setRfp({ ...NO_RFP, status: "failed" });
    const filled = Object.keys(result.answers).filter((id) => !(id in own));
    setAnswers({
      ...result.answers,
      ...own,
      rfp_missing: result.missing,
      rfp_asked: result.asked.filter((id) => !(id in own)),
    });
    setRfp({ ...NO_RFP, status: "done", filled });
  };

  // 의뢰서에 없던 내용을 고객이 글로 답하면 질문별 답을 채워요
  const replyMore = async (reply: string) => {
    const run = ++rfpRun.current;
    const own: Answers = { ...answers, rfp_more: reply };
    setAnswers(own);
    if (!reply) return setRfp((prev) => ({ ...prev, more: "none" }));

    setRfp((prev) => ({ ...prev, more: "reading" }));
    const found = await fillFromReply(reply, [...new Set([answers.rfp_asked ?? [], answers.rfp_missing ?? []].flat())]).catch(() => null);
    if (run !== rfpRun.current) return;
    const ids = Object.keys(found ?? {});
    // 이미 고른 작업은 그대로 두고, 목록에 없는 작업만 더해요
    const { other_work: other, ...rest } = found ?? {};
    const next: Answers = { ...own, ...rest };
    setAnswers(other ? withOther(next, String(other)) : next);
    setRfp((prev) => ({
      ...prev,
      more: ids.length > 0 ? "done" : "failed",
      filled: [...new Set([...prev.filled, ...ids])],
    }));
  };

  const answer = (q: Question, value: string | string[]) => {
    if (q.id === "request_note") return void pasteRfp(String(value));
    if (q.id === "rfp_more") return void replyMore(String(value));
    setAnswers((prev) => ({ ...prev, [q.id]: value }));
  };

  const edit = (q: Question) => {
    setPhase("chat");
    setOpened((prev) => [...prev, q.id]);
    setRfp((prev) => ({ ...prev, filled: prev.filled.filter((id) => id !== q.id) }));
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[q.id];
      if (Array.isArray(next.rfp_missing)) next.rfp_missing = next.rfp_missing.filter((id) => id !== q.id);
      if (q.id === "brand_story") delete next.brand_story_unclear;
      return next;
    });
    setHelps((prev) => {
      const next = { ...prev };
      delete next[q.id];
      return next;
    });
  };

  // 견적이 저장된 뒤 사진을 한 장씩 올려요. 실패해도 견적은 그대로예요
  const uploadPhotos = async (quoteId: string, positions: number[]) => {
    if (positions.length === 0) return setPhotoSave(NO_PHOTO_SAVE);
    setPhotoSave({ status: "uploading", left: positions });
    const left: number[] = [];
    for (const position of positions) {
      const ok = await sendFile(quoteId, position, photos[position - 1]).catch(() => false);
      if (!ok) left.push(position);
    }
    setPhotoSave({ status: left.length > 0 ? "failed" : "done", left });
  };

  // [S6] "맞아요"를 누르면 견적서를 보여주면서 저장해요
  const confirmAndSave = async () => {
    setPhase("quote");
    // 사진이 바뀌어도 새 견적으로 저장해요
    const key = JSON.stringify([answers, photos.map((p) => p.id)]);
    if (lastSaved.current?.key === key) {
      setAiFlagged(lastSaved.current.aiFlagged);
      setAppFound(lastSaved.current.isApp);
      setSave({ kind: "saved", id: lastSaved.current.id });
      return;
    }
    setAiFlagged(false);
    setAppFound(false);
    setPhotoSave(NO_PHOTO_SAVE);
    setSave({ kind: "saving" });
    const result: SaveResult = await saveQuote(answers).catch(() => ({
      ok: false as const,
      message: "견적서를 저장하지 못했어요. 잠시 뒤 다시 시도해 주세요.",
    }));
    setAppFound(result.isApp ?? false);
    if (result.ok) {
      lastSaved.current = { key, id: result.id, aiFlagged: result.aiFlagged, isApp: result.isApp };
      setAiFlagged(result.aiFlagged);
      setSave({ kind: "saved", id: result.id });
      await uploadPhotos(result.id, photos.map((_, i) => i + 1));
    } else {
      setSave({ kind: "error", message: result.message });
    }
  };

  const restart = () => {
    rfpRun.current++;
    setRfp(NO_RFP);
    setOpened([]);
    setAnswers(NEW_ANSWERS);
    setHelps({});
    photos.forEach((p) => URL.revokeObjectURL(p.url));
    setPhotos([]);
    setPhase("chat");
  };

  if (phase === "quote") {
    const shown = appFound ? withApp(answers) : answers;
    const quote = calculateQuote(shown);
    // 의뢰 글이 앱인지 확인하기 전에는 금액을 보여주지 않아요
    if (save.kind === "saving" && answers.request_note && !quote.noPrice) {
      return (
        <p role="status" className="mx-auto w-full max-w-3xl px-4 py-24 text-center text-base text-soft">
          의뢰 내용과 고른 항목이 맞는지 확인하고 있어요. 조금만 기다려 주세요…
        </p>
      );
    }
    const terms = quoteDepositTerms(quote);
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-8">
        <QuoteSheet answers={shown} aiFlagged={aiFlagged}>
          {terms && save.kind !== "error" && (
            <DepositBox quoteId={save.kind === "saved" ? save.id : undefined} clientName={String(answers.client_name ?? "")} phone={String(answers.phone ?? "")} terms={terms} />
          )}
        </QuoteSheet>
        <div className="mt-4">
          <SaveQuote state={save} onRetry={confirmAndSave} noPrice={quote.noPrice} />
          {save.kind === "saved" && photoSave.status !== "none" && (
            <p role="status" className="no-print px-5 text-sm text-soft">
              {photoSave.status === "uploading" && "레퍼런스 파일을 올리는 중이에요. 창을 닫지 말아 주세요."}
              {photoSave.status === "done" && `레퍼런스를 디자이너에게 보냈어요. (${countFiles(photos)})`}
              {photoSave.status === "failed" && (
                <>
                  파일 {photoSave.left.length}개를 올리지 못했어요.{" "}
                  <button onClick={() => uploadPhotos(save.id, photoSave.left)} className="underline underline-offset-4">
                    다시 올리기
                  </button>
                </>
              )}
            </p>
          )}
        </div>
        <div className="no-print mt-6 flex flex-wrap gap-3">
          <button
            onClick={() => setPhase("chat")}
            className="rounded-full border border-line px-5 py-2.5 text-sm hover:bg-tint"
          >
            답변 고치기
          </button>
          <button
            onClick={() => window.print()}
            className="rounded-full border border-line px-5 py-2.5 text-sm hover:bg-tint"
          >
            인쇄·PDF로 저장
          </button>
          <button onClick={restart} className="px-3 py-2.5 text-sm text-soft underline">
            처음부터 다시
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4">
      {/* 화면 아래에서 일렁이는 두 가지 파란 파도 (globals.css .chat-glow) */}
      <div aria-hidden className="chat-glow no-print">
        <Wave id="wave-back" color="#2f54ff" opacity={0.5} />
        <Wave id="wave-front" color="#36beff" opacity={0.36} />
      </div>

      {/* 진행률 */}
      <div className="sticky top-14 z-10 bg-background/90 py-4 backdrop-blur">
        <div className="flex items-center justify-between text-sm text-soft">
          <h1>견적 질문</h1>
          <span>{progress}%</span>
        </div>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-tint">
          <div
            className="h-full bg-accent transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="flex flex-col gap-3 pb-10">
        <Bot first>{GREETING}</Bot>

        {questions.map((q) => {
          const isCurrent = q === current;
          const answered = q.id in answers;
          if (!answered && !isCurrent) return null;
          // 의뢰서에서 채운 답은 마지막 요약에서 한 번에 보여줘요
          if (rfp.filled.includes(q.id)) return null;
          // 답을 고치는 중이면, 고치는 질문 뒤의 답은 잠시 숨겨요 (답은 그대로 남아 있어요)
          if (current && questions.indexOf(q) > questions.indexOf(current)) return null;
          return (
            <div key={q.id} ref={isCurrent ? currentRef : undefined} className={`flex flex-col gap-3 ${UNDER_HEADER}`}>
              <Bot strong={isCurrent}>
                {q.text}
                {q.id === "rfp_more" && <AskedList ids={[answers.rfp_asked ?? []].flat()} />}
              </Bot>
              {helps[q.id] && <Bot>{helps[q.id]}</Bot>}
              {answered && (
                <User onEdit={reading ? undefined : () => edit(q)}>{labelWithPhotos(q, answers, photos)}</User>
              )}
              {q.id === "request_note" && answered && rfp.status !== "none" && <Bot>{rfpMessage(rfp, answers)}</Bot>}
              {q.id === "rfp_more" && answered && rfp.more !== "none" && <Bot>{MORE_MESSAGE[rfp.more]}</Bot>}
              {isCurrent && (
                <AnswerInput
                  key={q.id}
                  question={q}
                  photos={photos}
                  onPhotos={setPhotos}
                  onAnswer={(v) => answer(q, v)}
                  onHelp={(text) => setHelps((prev) => ({ ...prev, [q.id]: text }))}
                  onStoryRetry={() => setHelps((prev) => ({ ...prev, [q.id]: STORY_RETRY }))}
                  storyRetried={helps[q.id] === STORY_RETRY}
                  onStoryUnclear={() => setAnswers((prev) => ({ ...prev, brand_story_unclear: "yes" }))}
                />
              )}
            </div>
          );
        })}

        {!current && !reading && (
          <div ref={currentRef} className={UNDER_HEADER}>
            <Summary answers={answers} questions={questions} photos={photos} onPhotos={setPhotos} onEdit={edit} onConfirm={confirmAndSave} />
          </div>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}

/** 레퍼런스 답에는 사진과 PDF 수도 함께 보여줘요 */
function labelWithPhotos(q: Question, answers: Answers, photos: Photo[]) {
  if (!q.photos || photos.length === 0) return answerLabel(q, answers[q.id]);
  return [answers[q.id], countFiles(photos)].filter(Boolean).join(", ");
}

/** 의뢰서에서 읽은 작업 이름들. 고객이 제대로 읽혔는지 바로 알 수 있어요 */
function readWorks(answers: Answers) {
  const known = OTHER_FROM.flatMap((id) => {
    const q = QUESTIONS.find((x) => x.id === id)!;
    return [answers[id] ?? []].flat().filter((v) => v !== "none" && v !== OTHER).map((v) => answerLabel(q, v));
  });
  return [...known.map((label) => label.replace(/\s*\(.*\)$/, "")), answers.other_work].filter(Boolean).join(", ");
}

function rfpMessage(rfp: Rfp, answers: Answers) {
  if (rfp.status === "reading") return "의뢰서를 읽고 있어요. 조금만 기다려 주세요…";
  if (rfp.status === "failed") return "의뢰서에서 필요한 내용을 찾지 못했어요. 몇 가지만 직접 여쭤볼게요.";
  return `의뢰서 잘 읽었어요. ${readWorks(answers)} 작업이 필요하시군요. 다르게 읽은 부분은 마지막에 고칠 수 있어요.`;
}

const MORE_MESSAGE = {
  reading: "답변을 읽고 있어요…",
  done: "고마워요, 답변을 반영했어요.",
  failed: "답변에서 필요한 내용을 찾지 못했어요. 꼭 필요한 것만 다시 여쭤볼게요.",
};

/** 의뢰서에 없어서 말로 물어보는 질문들 */
function AskedList({ ids }: { ids: string[] }) {
  return (
    <ul className="mt-3 list-disc space-y-1.5 pl-5 font-normal">
      {QUESTIONS.filter((q) => ids.includes(q.id)).map((q) => (
        <li key={q.id}>{q.ask ?? q.text}</li>
      ))}
    </ul>
  );
}

/** 위는 밝고 아래로 갈수록 옅어지는 물결 한 겹. 같은 모양이 두 번 이어져 있어요 */
function Wave({ id, color, opacity }: { id: string; color: string; opacity: number }) {
  return (
    <div>
      <svg viewBox="0 0 2400 300" preserveAspectRatio="none">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={color} stopOpacity={opacity} />
            <stop offset="1" stopColor={color} stopOpacity={opacity * 0.25} />
          </linearGradient>
        </defs>
        <path
          fill={`url(#${id})`}
          d="M0 120C200 20 400 20 600 120S1000 220 1200 120S1600 20 1800 120S2200 220 2400 120V300H0Z"
        />
      </svg>
    </div>
  );
}

// strong: 지금 답할 질문은 굵게 보여줘요
function Bot({
  children,
  first = false,
  strong = false,
}: {
  children: React.ReactNode;
  first?: boolean;
  strong?: boolean;
}) {
  return (
    <div className="flex max-w-[85%] items-start gap-2.5 self-start">
      {/* 프로필 사진 (public/chat-avatar.webp) */}
      <Image
        src="/chat-avatar.webp"
        alt=""
        width={36}
        height={36}
        className="mt-0.5 size-9 shrink-0 rounded-full ring-1 ring-white/15"
      />
      <div className="flex flex-col gap-1">
        {first && <p className="font-display text-xs font-semibold text-soft">소현 designer</p>}
        <div
          className={`rounded-2xl rounded-tl-sm bg-tint px-4 py-3 text-base leading-relaxed ${strong ? "font-semibold" : ""}`}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

function User({ children, onEdit }: { children: React.ReactNode; onEdit?: () => void }) {
  return (
    <div className="flex items-center gap-2 self-end">
      {onEdit && (
        <button onClick={onEdit} className="min-h-11 shrink-0 px-2 text-sm text-soft underline underline-offset-4 hover:text-foreground">
          수정
        </button>
      )}
      <div className="max-w-[80vw] rounded-2xl rounded-tr-sm bg-mine px-4 py-3 text-base leading-relaxed text-white sm:max-w-md">
        {children}
      </div>
    </div>
  );
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function AnswerInput({
  question: q,
  photos,
  onPhotos,
  onAnswer,
  onHelp,
  onStoryRetry,
  storyRetried,
  onStoryUnclear,
}: {
  question: Question;
  photos: Photo[];
  onPhotos: (photos: Photo[]) => void;
  onAnswer: (v: string | string[]) => void;
  onHelp: (text: string) => void;
  onStoryRetry: () => void;
  storyRetried: boolean;
  onStoryUnclear: () => void;
}) {
  const [text, setText] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [error, setError] = useState("");

  if (q.type === "date") return <StartDatePicker skipLabel={q.skipLabel} onAnswer={onAnswer} />;

  if (q.type === "single") {
    return (
      <div className="flex flex-wrap justify-end gap-2">
        {q.options!.map((o) => (
          <Chip key={o.value} onClick={() => (o.help ? onHelp(o.help) : onAnswer(o.value))}>
            {o.label}
          </Chip>
        ))}
      </div>
    );
  }

  if (q.type === "multi") {
    const toggle = (v: string) => {
      setPicked((prev) => {
        if (v === "none") return prev.includes("none") ? [] : ["none"];
        const base = prev.filter((x) => x !== "none");
        return base.includes(v) ? base.filter((x) => x !== v) : [...base, v];
      });
    };
    return (
      <div className="flex flex-col items-end gap-3">
        <div className="flex flex-wrap justify-end gap-2">
          {q.options!.map((o) => (
            <Chip key={o.value} active={picked.includes(o.value)} onClick={() => toggle(o.value)}>
              {o.label}
            </Chip>
          ))}
        </div>
        <button
          disabled={picked.length === 0}
          onClick={() => onAnswer(picked)}
          className="min-h-11 rounded-full bg-accent px-6 text-base font-semibold text-white disabled:bg-tint disabled:text-soft"
        >
          다음
        </button>
      </div>
    );
  }

  const submit = () => {
    const v = text.trim();
    if (!v && !(q.photos && photos.length > 0)) return setError(q.photos ? "파일을 올리거나 내용을 적어 주세요." : "내용을 적어 주세요.");
    if (q.maxLength && v.length > q.maxLength) {
      const n = (x: number) => x.toLocaleString("ko-KR");
      return setError(`${n(q.maxLength)}자까지 읽을 수 있어요. 지금은 ${n(v.length)}자예요. 작업 범위와 일정 부분만 남겨 주세요.`);
    }
    if (q.type === "email" && !EMAIL_RE.test(v)) return setError("이메일 형식을 확인해 주세요.");
    if (q.type === "tel" && !isPhone(v)) return setError(PHONE_ERROR);
    // 브랜드 소개가 너무 짧으면 한 번만 다시 묻고, 그래도 짧으면 받은 그대로 저장 (06 문서 3-6)
    if (q.id === "brand_story" && v.length < 10) {
      if (!storyRetried) {
        setText("");
        setError("");
        return onStoryRetry();
      }
      onStoryUnclear();
    }
    onAnswer(v);
  };

  return (
    <div className="flex flex-col items-end gap-2">
      {q.photos && (
        <div className="w-full max-w-md pb-1">
          <PhotoPicker photos={photos} onChange={onPhotos} />
        </div>
      )}
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="flex w-full max-w-md gap-2"
      >
        {q.multiline ? (
          <textarea
            ref={focusQuietly}
            rows={8}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setError("");
            }}
            placeholder={q.placeholder}
            aria-label={q.text}
            className="min-w-0 flex-1 resize-y rounded-xl bg-raised px-4 py-3 text-base text-foreground outline-none placeholder:text-soft focus:ring-2 focus:ring-[#6b95ff]"
          />
        ) : (
          <input
            ref={q.photos ? undefined : focusQuietly}
            type={q.type === "email" || q.type === "tel" ? q.type : "text"}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setError("");
            }}
            placeholder={q.placeholder}
            aria-label={q.text}
            className="min-h-12 min-w-0 flex-1 rounded-xl bg-raised px-4 text-base text-foreground outline-none placeholder:text-soft focus:ring-2 focus:ring-[#6b95ff]"
          />
        )}
        <button type="submit" className="min-h-12 self-end shrink-0 rounded-full bg-accent px-6 text-base font-semibold text-white">
          보내기
        </button>
      </form>
      {q.note && (
        <p className="w-full max-w-md text-xs text-soft">
          {q.note}{" "}
          {/* 답하던 내용이 사라지지 않게 새 창으로 열어요 */}
          <a href="/privacy" target="_blank" className="whitespace-nowrap underline underline-offset-4 hover:text-foreground">
            개인정보처리방침
          </a>
        </p>
      )}
      {q.skipLabel && !(q.photos && photos.length > 0) && (
        <button onClick={() => onAnswer("")} className="min-h-11 px-2 text-sm text-soft underline underline-offset-4 hover:text-foreground">
          {q.skipLabel}
        </button>
      )}
      {error && <p role="alert" className="text-sm font-semibold text-danger">{error}</p>}
    </div>
  );
}

function Chip({
  children,
  onClick,
  active,
}: {
  children: React.ReactNode;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-11 rounded-full px-5 py-2 text-base font-medium transition ${
        active
          ? "bg-foreground text-background"
          : "bg-raised hover:brightness-125"
      }`}
    >
      {children}
    </button>
  );
}

function Summary({
  answers,
  questions,
  photos,
  onPhotos,
  onEdit,
  onConfirm,
}: {
  answers: Answers;
  questions: Question[];
  photos: Photo[];
  onPhotos: (photos: Photo[]) => void;
  onEdit: (q: Question) => void;
  onConfirm: () => void;
}) {
  const name = String(answers.client_name ?? "");
  const shown = questions.filter((q) => !["client_name", "email", "phone", "request_note", "rfp_more"].includes(q.id));
  const answered = shown.filter((q) => q.id in answers);
  const more = shown.filter((q) => !(q.id in answers));
  return (
    <div className="flex flex-col gap-3">
      <Bot>{name} 님, 이렇게 이해했어요. 맞나요? 틀린 부분은 &lsquo;수정&rsquo;을 눌러 고칠 수 있어요.</Bot>
      <div className="rounded-2xl bg-tint p-5">
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-base">
          {answered.map((q) => (
            <div key={q.id} className="contents">
              <dt className="text-soft">{q.summaryLabel}</dt>
              <dd className="flex items-start justify-between gap-3">
                <span className="min-w-0 break-words">{labelWithPhotos(q, answers, photos)}</span>
                <button
                  onClick={() => onEdit(q)}
                  aria-label={`${q.summaryLabel} 수정`}
                  className="-my-2 min-h-11 shrink-0 px-2 text-sm text-soft underline underline-offset-4 hover:text-foreground"
                >
                  수정
                </button>
              </dd>
            </div>
          ))}
        </dl>
        {more.length > 0 && (
          <div className="mt-5 border-t border-line pt-4">
            <p className="mb-3 text-base">
              더 알려주실 내용이 있나요? <span className="text-sm text-soft">(없으면 넘어가도 돼요)</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {more.map((q) => (
                <button
                  key={q.id}
                  onClick={() => onEdit(q)}
                  className="min-h-11 rounded-full border border-line px-4 text-sm hover:bg-raised"
                >
                  {q.summaryLabel}
                </button>
              ))}
            </div>
          </div>
        )}
        {/* 레퍼런스는 먼저 묻지 않아서, 사진은 여기서 받아요 */}
        {!("references" in answers) && (
          <div className="mt-5 border-t border-line pt-4">
            <p className="mb-3 text-base">
              레퍼런스 사진·PDF <span className="text-sm text-soft">(없으면 넘어가도 돼요)</span>
            </p>
            <PhotoPicker photos={photos} onChange={onPhotos} />
          </div>
        )}
      </div>
      <button
        onClick={onConfirm}
        className="self-end min-h-12 rounded-full bg-accent px-6 text-base font-semibold text-white"
      >
        {calculateQuote(answers).noPrice ? "맞아요, 보낼게요" : "맞아요, 견적 받을게요"}
      </button>
    </div>
  );
}
