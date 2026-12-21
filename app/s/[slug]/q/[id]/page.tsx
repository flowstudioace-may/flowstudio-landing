import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FLOW_SLUG } from "@/lib/studio";
import { loadStudio } from "@/lib/studio-load";
import SavedQuote from "../../../../quote/SavedQuote";
import StudioFrame from "../../StudioFrame";

export const metadata: Metadata = {
  title: { absolute: "견적서" },
  robots: { index: false, follow: false },
  openGraph: { title: "견적서", siteName: "견적", images: [] },
  twitter: { card: "summary", images: [] },
};

/** Beta 디자이너가 보낸, 저장된 견적서 */
export default async function StudioSavedQuotePage({ params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await params;
  const studio = slug === FLOW_SLUG ? null : await loadStudio(slug);
  if (!studio) notFound();
  return (
    <StudioFrame studio={studio}>
      <SavedQuote id={id} studio={studio} />
    </StudioFrame>
  );
}
