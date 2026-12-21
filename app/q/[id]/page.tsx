import type { Metadata } from "next";
import { FLOW_STUDIO } from "@/lib/studio";
import SavedQuote from "../../quote/SavedQuote";

// 견적서에는 고객 이름이 들어 있어서 검색엔진에 나오지 않게 해요
export const metadata: Metadata = {
  title: "견적서",
  robots: { index: false, follow: false },
};

export default async function SavedQuotePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <main className="dark-page flex flex-1 flex-col">
      <SavedQuote id={id} studio={FLOW_STUDIO} />
    </main>
  );
}
