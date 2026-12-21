import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BETA_QUOTES } from "@/lib/studio";
import PrivacyLink from "../PrivacyLink";
import BrandDemo from "./BrandDemo";

// 아직 공개 전이라 메뉴, 사이트맵, 검색에 넣지 않아요 (docs/decisions.md D38)
export const metadata: Metadata = {
  title: { absolute: "디자이너용 견적 챗봇 Beta" },
  description: "고객이 질문에 답하면 내 단가로 계산한 견적서가 바로 나와요. 지금은 무료 Beta예요.",
  robots: { index: false, follow: false },
};

const STEPS = [
  { title: "단가를 넣어요", body: "하루 단가와 작업별 공수일을 적어요. 로고, 대표 색, 인사말도 내 것으로 바꿔요." },
  { title: "링크를 보내요", body: "내 견적 주소가 생겨요. 문의한 고객에게 링크만 보내면 돼요." },
  { title: "견적을 확인해요", body: "고객이 답하면 견적서가 바로 나와요. 답변과 연락처는 내 대시보드에 모여요." },
];

const NOTES = [
  { title: `한 계정에 견적 ${BETA_QUOTES}건`, body: "직접 시험해 본 견적도 세요. 다 쓴 뒤에도 받은 견적은 계속 볼 수 있어요." },
  { title: "Beta 동안 무료", body: "나중에 유료로 바뀔 수 있어요. 미리 알리고, 동의 없이 결제하지 않아요." },
  { title: "결제는 직접", body: "챗봇은 예상 견적까지만 보여줘요. 계약과 결제는 고객과 직접 진행해 주세요." },
];

const CTA = "inline-flex min-h-12 items-center rounded-full bg-accent px-6 font-semibold text-white transition hover:bg-accent-hover";

/** [S14] 디자이너에게 보여주는 Beta 소개. FLOW STUDIO 고객용 화면과 따로 둬요 */
export default function BetaPage() {
  return (
    <main className="dark-page studio-page flex flex-1 flex-col">
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Image src="/logo-white.png" alt="FLOW STUDIO" width={143} height={81} priority className="h-8 w-auto" />
        <Link href="/login" className="inline-flex min-h-11 items-center text-sm font-semibold text-soft hover:text-foreground">
          로그인
        </Link>
      </header>

      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <section className="pt-20 pb-28 sm:pt-28">
          <h1 className="text-grad w-fit text-3xl leading-tight font-semibold tracking-tight sm:text-5xl sm:leading-tight">
            견적은 챗봇이 내고,
            <br />
            이름은 내 스튜디오로
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-soft">
            고객이 질문에 답하면 내 단가로 계산한 견적서가 바로 나와요. 로고와 색도 내 것으로 바꿀 수 있어요. 지금은 무료 Beta예요.
          </p>
          <Link href="/join" className={`${CTA} mt-8`}>
            무료로 시작하기
          </Link>
        </section>

        <section className="border-t border-line py-20">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">고객에게는 내 브랜드로 보여요</h2>
          <p className="mt-3 text-soft">이름과 색을 바꿔 보세요. 여기에 적은 내용은 저장하지 않아요.</p>
          <div className="mt-10">
            <BrandDemo />
          </div>
        </section>

        <section className="border-t border-line py-20">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">이렇게 써요</h2>
          <ol className="mt-10 grid gap-10 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <p className="font-display text-2xl font-semibold text-[#6b95ff]">{i + 1}</p>
                <h3 className="mt-3 text-xl font-semibold">{s.title}</h3>
                <p className="mt-2 leading-relaxed text-soft">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="border-t border-line py-20">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Beta에서 알아둘 점</h2>
          <dl className="mt-8 divide-y divide-line">
            {NOTES.map((n) => (
              <div key={n.title} className="py-5 md:grid md:grid-cols-[16rem_1fr] md:gap-6">
                <dt className="text-lg font-semibold">{n.title}</dt>
                <dd className="mt-1 leading-relaxed text-soft md:mt-0">{n.body}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <footer className="mt-auto border-t border-line">
        <div className="mx-auto flex max-w-6xl items-center gap-5 px-4 py-6 text-xs text-soft sm:px-6">
          <span>© FLOW STUDIO</span>
          <PrivacyLink className="py-2 font-semibold underline-offset-4 hover:text-foreground hover:underline" />
        </div>
      </footer>
    </main>
  );
}
