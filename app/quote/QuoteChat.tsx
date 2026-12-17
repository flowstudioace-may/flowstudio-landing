"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { depositTerms } from "@/lib/deposit";
import { calculateQuote, type Answers } from "@/lib/pricing";
import { activeQuestions, answerLabel, type Question } from "@/lib/questions";
import type { TossPublic } from "@/lib/toss";
import DepositBox from "./DepositBox";
import QuoteSheet from "./QuoteSheet";
import SaveQuote, { type SaveState } from "./SaveQuote";
import { saveQuote } from "./actions";

const GREETING =
  "안녕하세요, 소현 designer예요. 몇 가지만 답해 주시면 바로 견적서를 보여드릴게요. 이 대화는 정해진 질문 순서대로 진행돼요.";

const STORY_RETRY = "조금만 더 알려주세요. 누구를 위한, 어떤 느낌의 브랜드인지 적어 주시면 시안 방향을 잡기 좋아요.";

type Phase = "chat" | "quote";

export default function QuoteChat({ toss }: { toss: TossPublic | null }) {
  const [answers, setAnswers] = useState<Answers>({});
  const [helps, setHelps] = useState<Record<string, string>>({});
  const [phase, setPhase] = useState<Phase>("chat");
  const [save, setSave] = useState<SaveState>({ kind: "saving" });
  // 마지막으로 저장한 답변. 답을 안 바꾸고 다시 확인하면 같은 링크를 그대로 써요.
  const lastSaved = useRef<{ key: string; id: string } | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const questions = activeQuestions(answers);
  const current = questions.find((q) => !(q.id in answers));
  const answeredCount = questions.filter((q) => q.id in answers).length;
  const progress = Math.round((answeredCount / questions.length) * 100);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [answers, helps, phase]);

  const answer = (q: Question, value: string | string[]) => {
    setAnswers((prev) => ({ ...prev, [q.id]: value }));
  };

  const edit = (q: Question) => {
    setPhase("chat");
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[q.id];
      if (q.id === "brand_story") delete next.brand_story_unclear;
      return next;
    });
    setHelps((prev) => {
      const next = { ...prev };
      delete next[q.id];
      return next;
    });
  };

  // [S6] "맞아요"를 누르면 견적서를 보여주면서 저장해요
  const confirmAndSave = async () => {
    setPhase("quote");
    const key = JSON.stringify(answers);
    if (lastSaved.current?.key === key) {
      setSave({ kind: "saved", id: lastSaved.current.id });
      return;
    }
    setSave({ kind: "saving" });
    const result = await saveQuote(answers);
    if (result.ok) {
      lastSaved.current = { key, id: result.id };
      setSave({ kind: "saved", id: result.id });
    } else {
      setSave({ kind: "error", message: result.message });
    }
  };

  const restart = () => {
    setAnswers({});
    setHelps({});
    setPhase("chat");
  };

  if (phase === "quote") {
    const terms = depositTerms(calculateQuote(answers).total);
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-8">
        <QuoteSheet answers={answers}>
          {toss && terms && save.kind !== "error" && (
            <DepositBox quoteId={save.kind === "saved" ? save.id : undefined} terms={terms} toss={toss} />
          )}
        </QuoteSheet>
        <div className="mt-4">
          <SaveQuote state={save} onRetry={confirmAndSave} />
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
          <span>견적 질문</span>
          <span>{current ? `${progress}%` : "100%"}</span>
        </div>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-tint">
          <div
            className="h-full bg-accent transition-all duration-500"
            style={{ width: `${current ? progress : 100}%` }}
          />
        </div>
      </div>

      <div className="flex flex-col gap-3 pb-10">
        <Bot first>{GREETING}</Bot>

        {questions.map((q) => {
          const isCurrent = q === current;
          const answered = q.id in answers;
          if (!answered && !isCurrent) return null;
          // 답을 고치는 중이면, 고치는 질문 뒤의 답은 잠시 숨겨요 (답은 그대로 남아 있어요)
          if (current && questions.indexOf(q) > questions.indexOf(current)) return null;
          return (
            <div key={q.id} className="flex flex-col gap-3">
              <Bot strong={isCurrent}>{q.text}</Bot>
              {helps[q.id] && <Bot>{helps[q.id]}</Bot>}
              {answered && (
                <User onEdit={() => edit(q)}>{answerLabel(q, answers[q.id])}</User>
              )}
              {isCurrent && (
                <AnswerInput
                  key={q.id}
                  question={q}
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

        {!current && (
          <Summary answers={answers} questions={questions} onConfirm={confirmAndSave} />
        )}
        <div ref={bottomRef} />
      </div>
    </div>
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

function User({ children, onEdit }: { children: React.ReactNode; onEdit: () => void }) {
  return (
    <div className="flex items-center gap-2 self-end">
      <button onClick={onEdit} className="min-h-11 shrink-0 px-2 text-sm text-soft underline underline-offset-4 hover:text-foreground">
        수정
      </button>
      <div className="max-w-[80vw] rounded-2xl rounded-tr-sm bg-mine px-4 py-3 text-base leading-relaxed text-white sm:max-w-md">
        {children}
      </div>
    </div>
  );
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function AnswerInput({
  question: q,
  onAnswer,
  onHelp,
  onStoryRetry,
  storyRetried,
  onStoryUnclear,
}: {
  question: Question;
  onAnswer: (v: string | string[]) => void;
  onHelp: (text: string) => void;
  onStoryRetry: () => void;
  storyRetried: boolean;
  onStoryUnclear: () => void;
}) {
  const [text, setText] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [error, setError] = useState("");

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
    if (!v) return setError("내용을 적어 주세요.");
    if (q.type === "email" && !EMAIL_RE.test(v)) return setError("이메일 형식을 확인해 주세요.");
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
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="flex w-full max-w-md gap-2"
      >
        <input
          autoFocus
          type={q.type === "email" ? "email" : "text"}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setError("");
          }}
          placeholder={q.placeholder}
          aria-label={q.text}
          className="min-h-12 min-w-0 flex-1 rounded-xl bg-raised px-4 text-base text-foreground outline-none placeholder:text-soft focus:ring-2 focus:ring-[#6b95ff]"
        />
        <button type="submit" className="min-h-12 shrink-0 rounded-full bg-accent px-6 text-base font-semibold text-white">
          보내기
        </button>
      </form>
      {q.skipLabel && (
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
  onConfirm,
}: {
  answers: Answers;
  questions: Question[];
  onConfirm: () => void;
}) {
  const name = String(answers.client_name ?? "");
  return (
    <div className="flex flex-col gap-3">
      <Bot>{name} 님, 이렇게 이해했어요. 맞나요? 틀린 부분은 위 답변의 &lsquo;수정&rsquo;을 눌러 고칠 수 있어요.</Bot>
      <div className="rounded-2xl bg-tint p-5">
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-base">
          {questions
            .filter((q) => q.id !== "client_name" && q.id !== "email")
            .map((q) => (
              <div key={q.id} className="contents">
                <dt className="text-soft">{q.summaryLabel}</dt>
                <dd>{answerLabel(q, answers[q.id])}</dd>
              </div>
            ))}
        </dl>
      </div>
      <button
        onClick={onConfirm}
        className="self-end min-h-12 rounded-full bg-accent px-6 text-base font-semibold text-white"
      >
        맞아요, 견적 받을게요
      </button>
    </div>
  );
}
