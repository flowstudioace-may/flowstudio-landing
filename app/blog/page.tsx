import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { POSTS, dateLabel } from "@/lib/posts";

export const metadata: Metadata = {
  title: "블로그",
  description: "홈페이지 제작과 브랜딩을 맡기기 전에 알아 두면 좋은 이야기와 프리랜서 상식. 견적 계산 방법, 준비할 것, 계약과 세금을 적어요.",
};

export default function BlogPage() {
  return (
    <main className="dark-page flex-1">
      <div className="mx-auto max-w-6xl px-4 pb-28 pt-16 sm:px-6 md:pb-40 md:pt-24">
        <h1 className="font-display text-5xl font-bold tracking-[-0.04em] sm:text-7xl">BLOG</h1>
        <p className="mt-5 max-w-md text-soft">홈페이지와 브랜딩을 맡길 때, 그리고 혼자 일할 때 알아 두면 좋은 이야기를 적어요.</p>

        {POSTS.length === 0 && <p className="mt-14 border-t border-line pt-8 text-soft md:mt-20">아직 올린 글이 없어요.</p>}
        <ul hidden={POSTS.length === 0} className="mt-14 border-t border-line md:mt-20">
          {POSTS.map((p, i) => (
            <li key={p.slug} className="border-b border-line">
              <Link href={`/blog/${p.slug}`} className="group grid gap-5 py-8 md:grid-cols-[1fr_20rem] md:items-center md:gap-12 md:py-10">
                {/* 글 제목과 겹치는 내용이라 화면 읽기 프로그램에서는 건너뛰어요 */}
                <Image
                  src={p.cover.src}
                  alt=""
                  width={p.cover.width}
                  height={p.cover.height}
                  sizes="(max-width: 768px) 100vw, 320px"
                  priority={i === 0}
                  className="h-auto w-full rounded-2xl md:order-last"
                />
                <div className="max-w-2xl">
                  <p className="flex gap-3 text-sm text-soft">
                    <span className="font-semibold text-foreground">{p.category}</span>
                    <time dateTime={p.date}>{dateLabel(p.date)}</time>
                  </p>
                  <h2 className="mt-3 text-xl font-semibold leading-snug tracking-tight transition group-hover:text-[#6b95ff] sm:text-3xl">
                    {p.title}
                  </h2>
                  <p className="mt-3 leading-relaxed text-soft">{p.summary}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
