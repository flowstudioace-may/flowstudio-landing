import type { ReactNode } from "react";
import { brandStyle } from "@/lib/brand";
import type { Studio } from "@/lib/studio";
import PrivacyLink from "../../PrivacyLink";

/** Beta 디자이너의 견적 화면 틀. 디자이너의 로고, 이름, 대표 색으로 보여줘요 */
export default function StudioFrame({ studio, children }: { studio: Studio; children: ReactNode }) {
  return (
    <main style={brandStyle(studio.color)} className="dark-page studio-page relative isolate flex flex-1 flex-col">
      <header className="no-print sticky top-0 z-30 border-b border-line bg-background/85 backdrop-blur">
        <a href={`/s/${studio.slug}`} className="flex h-14 items-center gap-3 px-4 sm:px-6">
          {studio.logo && (
            <span className="grid h-9 place-items-center rounded-lg bg-white px-2">
              {/* eslint-disable-next-line @next/next/no-img-element -- DB에 저장된 작은 그림이에요 */}
              <img src={studio.logo} alt="" className="h-6 max-w-28 object-contain" />
            </span>
          )}
          <span className="min-w-0 truncate font-bold">{studio.name}</span>
        </a>
      </header>
      {children}
      <footer className="no-print border-t border-line">
        <div className="mx-auto max-w-3xl space-y-1 px-4 py-6 text-xs leading-relaxed text-soft">
          <p>
            적어 주신 내용은 {studio.name}에서 확인해요.{studio.email && ` 문의: ${studio.email}`}
          </p>
          <p>
            FLOW STUDIO가 만든 견적 도구 FAIRQUOTE(Beta)를 쓰고, 입력한 내용은 FLOW STUDIO가 맡아서 보관해요.{" "}
            <PrivacyLink className="inline-block py-2 font-semibold underline underline-offset-4 hover:text-foreground" />
          </p>
        </div>
      </footer>
    </main>
  );
}
