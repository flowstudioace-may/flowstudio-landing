import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { POSTS, dateLabel, type Block } from "@/lib/posts";
import { SITE_URL } from "@/lib/site";

export function generateStaticParams() {
  // 글이 하나도 없으면 빌드가 멈춰서 빈 자리 주소를 하나 넘겨요. 열면 '없는 페이지'가 나와요 (Next.js 16 규칙)
  if (POSTS.length === 0) return [{ slug: "__placeholder__" }];
  return POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = POSTS.find((x) => x.slug === slug);
  if (!p) return {};
  return {
    title: p.title,
    description: p.summary,
    openGraph: {
      type: "article",
      siteName: "FLOW STUDIO",
      locale: "ko_KR",
      url: "./",
      publishedTime: p.date,
      images: [{ url: p.cover.src, width: p.cover.width, height: p.cover.height, alt: p.cover.alt }],
    },
  };
}

// 주소(slug)를 읽는 부분은 Suspense 안에 둬야 화면 이동이 바로바로 돼요 (Next.js 16 규칙)
export default function PostPage({ params }: PageProps<"/blog/[slug]">) {
  return (
    <main className="dark-page flex-1">
      <Suspense fallback={<div className="min-h-screen" />}>
        <PostDetail params={params} />
      </Suspense>
    </main>
  );
}

const IMG_SIZES = "(max-width: 672px) 100vw, 624px";

function BlockView({ block }: { block: Block }) {
  if (typeof block === "string") return <p className="mt-5">{block}</p>;
  if ("h" in block) return <h2 className="mt-12 text-xl font-semibold tracking-tight">{block.h}</h2>;
  if ("list" in block)
    return (
      <ul className="mt-5 grid list-disc gap-2 pl-5 marker:text-[#6b95ff]">
        {block.list.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    );
  if ("img" in block)
    return (
      <figure className="mt-8">
        <Image {...block.img} alt={block.img.alt} sizes={IMG_SIZES} className="h-auto w-full rounded-2xl" />
        {block.caption && <figcaption className="mt-3 text-sm leading-relaxed text-soft">{block.caption}</figcaption>}
      </figure>
    );
  const [head, ...rows] = block.rows;
  return (
    <table className="mt-6 w-full border-t border-line text-left text-sm">
      <thead className="text-soft">
        <tr className="border-b border-line">
          {head.map((c, i) => (
            <th key={i} scope="col" className="py-3 pr-3 font-normal last:pr-0">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r[0]} className="border-b border-line">
            {r.map((c, i) => (
              <td key={i} className="py-3 pr-3 last:pr-0">
                {c}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

async function PostDetail({ params }: { params: PageProps<"/blog/[slug]">["params"] }) {
  const { slug } = await params;
  const index = POSTS.findIndex((x) => x.slug === slug);
  if (index < 0) notFound();
  const p = POSTS[index];
  const next = POSTS[(index + 1) % POSTS.length];
  // 검색엔진에 "블로그 글"이라고 알려주는 정보 (화면에는 안 보여요)
  const article = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: p.title,
    description: p.summary,
    datePublished: p.date,
    url: `${SITE_URL}/blog/${p.slug}`,
    image: `${SITE_URL}${p.cover.src}`,
    author: { "@type": "Organization", name: "FLOW STUDIO", url: SITE_URL },
  };

  return (
    <div className="mx-auto max-w-2xl px-4 pb-28 pt-12 sm:px-6 md:pb-40 md:pt-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(article) }} />
      <Link href="/blog" className="inline-flex min-h-11 items-center text-sm text-soft transition hover:text-white">
        ← 블로그
      </Link>
      <article>
        <h1 className="mt-6 text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{p.title}</h1>
        <p className="mt-4 text-sm text-soft">
          {p.category} · <time dateTime={p.date}>{dateLabel(p.date)}</time>
        </p>
        <Image {...p.cover} alt={p.cover.alt} sizes={IMG_SIZES} priority className="mt-8 h-auto w-full rounded-2xl" />
        <div className="mt-10 leading-[1.8] text-white/90">
          {p.body.map((b, i) => (
            <BlockView key={i} block={b} />
          ))}
        </div>
      </article>

      <div className="mt-16 rounded-2xl bg-tint p-6 sm:p-8">
        <p className="text-xl font-semibold tracking-tight">내 프로젝트는 얼마일까요?</p>
        <p className="mt-2 text-soft">몇 가지 질문에 답하면 견적서가 바로 나와요.</p>
        <Link
          href="/quote"
          className="mt-5 inline-flex min-h-11 items-center rounded-full bg-white px-6 text-sm font-semibold text-[#07080b] transition hover:bg-white/85"
        >
          견적 받기
        </Link>
      </div>

      {next.slug !== p.slug && (
        <Link href={`/blog/${next.slug}`} className="group mt-12 block border-t border-line pt-8">
          <span className="text-sm text-soft">다음 글</span>
          <span className="mt-2 block text-xl font-semibold tracking-tight transition group-hover:text-[#6b95ff]">{next.title} →</span>
        </Link>
      )}
    </div>
  );
}
