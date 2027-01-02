"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV, type NavItem } from "@/lib/nav";

/** 스크립트체에 그라데이션을 넣은 Beta 뱃지. 색은 globals.css의 .beta-badge */
const BetaBadge = () => <span className="beta-badge">beta</span>;

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      width="10"
      height="6"
      viewBox="0 0 10 6"
      aria-hidden
      className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
    >
      <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function SiteHeader() {
  const pathname = usePathname();
  const [dd, setDd] = useState(""); // PC: 열린 하위 메뉴 이름. 없으면 ""
  const [mOpen, setMOpen] = useState(false); // 모바일: 전체 메뉴

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

  const groupOn = (item: NavItem) => [...(item.children ?? []).map((c) => c.href), ...(item.children ? (item.under ?? []) : [])].some(isActive);

  // 바깥을 누르거나 ESC를 누르면 하위 메뉴 닫기
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!(e.target as Element).closest?.("[data-dd]")) setDd("");
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDd("");
        setMOpen(false);
      }
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const closeAll = () => {
    setDd("");
    setMOpen(false);
  };

  // 모바일 메뉴를 펼치면 떠 있는 버튼(견적 받기 z-40, 무료로 써보기 z-30)보다 위로 올려요
  return (
    <header className={`site-chrome no-print sticky top-0 ${mOpen ? "z-50" : "z-30"} border-b border-line bg-background/85 backdrop-blur`}>
      {/* 폭 제한 없이 양옆 여백만 둬요 → 로고가 첫 화면 글자들과 같은 왼쪽 선(키라인)에 맞춰져요 */}
      <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" onClick={closeAll} aria-label="FLOW STUDIO 홈" className="shrink-0">
          {/* 흰색 로고. 밝은 화면(어두운 테마가 아닌 곳)에서는 검게 뒤집어 보여요 */}
          <Image
            src="/logo-white.png"
            alt="FLOW STUDIO"
            width={143}
            height={81}
            priority
            className="h-8 w-auto site-logo"
          />
        </Link>

        {/* PC 메뉴 */}
        <nav aria-label="주요 메뉴" className="hidden items-center gap-1 text-sm md:flex">
          {NAV.map((item, i) =>
            item.children ? (
              <div
                key={item.label}
                data-dd
                className="group relative"
                onPointerEnter={(e) => e.pointerType === "mouse" && setDd(item.label)}
                onPointerLeave={(e) => e.pointerType === "mouse" && setDd("")}
              >
                <button
                  type="button"
                  aria-expanded={dd === item.label}
                  aria-controls={`dd-${i}`}
                  // 마우스는 올리기만 해도 열려 있어서, 눌러도 닫지 않아요
                  onClick={(e) => setDd(dd === item.label && (e.nativeEvent as PointerEvent).pointerType !== "mouse" ? "" : item.label)}
                  className={`relative isolate flex h-14 items-center gap-1.5 px-3 whitespace-nowrap transition before:absolute before:inset-x-0 before:inset-y-2.5 before:-z-10 before:rounded-full hover:before:bg-foreground/10 ${
                    groupOn(item) ? "font-bold text-nav-on" : dd === item.label ? "text-nav-on" : "text-soft hover:text-foreground"
                  }`}
                >
                  {item.label}
                  {item.beta && <BetaBadge />}
                  <Chevron open={dd === item.label} />
                </button>
                <div
                  id={`dd-${i}`}
                  className={`absolute right-0 top-full transition duration-200 ${
                    dd === item.label ? "visible translate-y-0 opacity-100" : "invisible translate-y-1 opacity-0"
                  }`}
                >
                  <div className="min-w-60 overflow-hidden rounded-2xl bg-white py-2 text-[#252525] shadow-[0_18px_40px_-12px_rgba(7,8,11,0.28)] ring-1 ring-black/5">
                    {item.children.map((c) => (
                      <a
                        key={c.href}
                        href={c.href}
                        onClick={closeAll}
                        aria-current={isActive(c.href) ? "page" : undefined}
                        className="grid gap-0.5 px-5 py-3 font-semibold whitespace-nowrap transition hover:bg-[#eef1ff] hover:text-accent aria-[current]:text-accent-dark"
                      >
                        {c.label}
                        <small className="text-xs font-medium text-[#252525]/55">{c.desc}</small>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`relative isolate flex h-14 items-center gap-1.5 px-3 whitespace-nowrap transition before:absolute before:inset-x-0 before:inset-y-2.5 before:-z-10 before:rounded-full hover:before:bg-foreground/10 ${
                  isActive(item.href) ? "font-bold text-nav-on" : "text-soft hover:text-foreground"
                }`}
              >
                {item.label}
                {item.beta && <BetaBadge />}
              </Link>
            ),
          )}
        </nav>

        {/* 모바일 햄버거 버튼 */}
        <button
          type="button"
          aria-label={mOpen ? "메뉴 닫기" : "메뉴 열기"}
          aria-expanded={mOpen}
          aria-controls="mnav"
          onClick={() => setMOpen((v) => !v)}
          className="flex h-11 w-11 flex-col items-center justify-center gap-[5px] md:hidden"
        >
          <i className={`block h-0.5 w-5 rounded bg-current transition ${mOpen ? "translate-y-[7px] rotate-45" : ""}`} />
          <i className={`block h-0.5 w-5 rounded bg-current transition ${mOpen ? "opacity-0" : ""}`} />
          <i className={`block h-0.5 w-5 rounded bg-current transition ${mOpen ? "-translate-y-[7px] -rotate-45" : ""}`} />
        </button>
      </div>

      {/* 모바일 메뉴 (하위 메뉴까지 펼쳐서 보여줘요) */}
      <nav
        id="mnav"
        aria-label="모바일 메뉴"
        className={`absolute inset-x-0 top-full border-line bg-background px-4 transition-all duration-300 md:hidden ${
          mOpen ? "max-h-[calc(100dvh-3.5rem)] overflow-y-auto border-y pb-6 opacity-100 shadow-lg" : "invisible max-h-0 overflow-hidden opacity-0"
        }`}
      >
        {NAV.map((item) =>
          item.children ? (
            <div key={item.label} className="border-b border-line py-2">
              <p className="flex items-center gap-1.5 pt-2 text-xs font-semibold text-soft">
                {item.label}
                {item.beta && <BetaBadge />}
              </p>
              {item.children.map((c) => (
                <a key={c.href} href={c.href} onClick={closeAll} aria-current={isActive(c.href) ? "page" : undefined} className="block py-3 pl-3 font-medium aria-[current]:font-bold aria-[current]:text-nav-on">
                  {c.label}
                </a>
              ))}
            </div>
          ) : (
            <Link
              key={item.href}
              href={item.href}
              onClick={closeAll}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`flex items-center gap-2 border-b border-line py-4 font-semibold ${isActive(item.href) ? "text-nav-on" : ""}`}
            >
              {item.label}
              {item.beta && <BetaBadge />}
            </Link>
          ),
        )}
      </nav>
    </header>
  );
}
