import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loadStudio } from "@/lib/studio-load";
import { FLOW_SLUG } from "@/lib/studio";
import { loadWorkDays } from "@/lib/work-days";
import QuoteChat from "../../quote/QuoteChat";
import StudioFrame from "./StudioFrame";

// AI 적합성 검토를 기다릴 수 있게 서버 작업 시간을 넉넉히 둬요 (초)
export const maxDuration = 30;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const studio = await loadStudio((await params).slug).catch(() => null);
  const title = studio ? `${studio.name} 견적 받기` : "견적 받기";
  const description = "몇 가지 질문에 답하면 견적서를 바로 받을 수 있어요.";
  return {
    title: { absolute: title },
    description,
    // Beta 동안에는 링크를 받은 고객만 들어와요
    robots: { index: false, follow: false },
    openGraph: { type: "website", title, description, siteName: studio?.name ?? "견적", locale: "ko_KR", url: "./", images: [] },
    twitter: { card: "summary", images: [] },
  };
}

/** Beta 디자이너의 견적 챗봇 */
export default async function StudioQuotePage({ params }: Props) {
  const { slug } = await params;
  const studio = slug === FLOW_SLUG ? null : await loadStudio(slug);
  if (!studio) notFound();
  return (
    <StudioFrame studio={studio}>
      {studio.quotesLeft === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
          <h1 className="text-2xl font-semibold">지금은 새 견적을 받을 수 없어요</h1>
          {studio.email && (
            <p className="text-soft">
              작업 문의는{" "}
              <a href={`mailto:${studio.email}`} className="inline-block py-2 text-foreground underline underline-offset-4">
                {studio.email}
              </a>
              로 보내 주세요.
            </p>
          )}
        </div>
      ) : (
        <QuoteChat studio={studio} days={await loadWorkDays(slug)} />
      )}
    </StudioFrame>
  );
}
