import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "페이지를 찾을 수 없어요" };

/** 없는 주소로 들어왔을 때 */
export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <h1 className="text-2xl font-bold">페이지를 찾을 수 없어요</h1>
      <p className="text-soft">주소가 바뀌었거나 끝까지 복사되지 않았을 수 있어요.</p>
      <Link href="/" className="inline-flex min-h-12 items-center rounded-full bg-accent-dark px-6 font-semibold text-white hover:bg-accent">
        홈으로 가기
      </Link>
    </main>
  );
}
