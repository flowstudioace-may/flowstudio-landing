"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NAV } from "@/lib/nav";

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
  const [ddOpen, setDdOpen] = useState(false); // PC: 클래스 하위 메뉴
  const [mOpen, setMOpen] = useState(false); // 모바일: 전체 메뉴
  const ddRef = useRef<HTMLDivElement>(null);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  // 바깥을 누르거나 ESC를 누르면 하위 메뉴 닫기
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ddRef.current && !ddRef.current.contains(e.target as Node)) setDdOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDdOpen(false);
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
    setDdOpen(false);
    setMOpen(false);
  };

  return (
    <header className="no-print sticky top-0 z-30 border-b border-line bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link href="/" onClick={closeAll} className="shrink-0 text-sm font-bold tracking-[0.2em]">
          FLOW STUDIO
        </Link>

        {/* PC 메뉴 */}
        <nav aria-label="주요 메뉴" className="hidden items-center gap-8 text-sm md:flex">
          {NAV.map((item) =>
            item.children ? (
              <div
                key={item.label}
                ref={ddRef}
                className="group relative"
                onMouseEnter={() => setDdOpen(true)}
                onMouseLeave={() => setDdOpen(false)}
              >
                <button
                  type="button"
                  aria-expanded={ddOpen}
                  aria-controls="dd-class"
                  onClick={() => setDdOpen((v) => !v)}
                  className={`flex items-center gap-1.5 py-4 transition ${
                    ddOpen ? "text-accent" : "text-soft hover:text-foreground"
                  }`}
                >
                  {item.label}
                  <Chevron open={ddOpen} />
                </button>
                <div
                  id="dd-class"
                  className={`absolute left-1/2 top-full -translate-x-1/2 transition duration-200 ${
                    ddOpen ? "visible translate-y-0 opacity-100" : "invisible translate-y-1 opacity-0"
                  }`}
                >
                  <div className="min-w-60 overflow-hidden rounded-2xl bg-white py-2 text-[#252525] shadow-[0_18px_40px_-12px_rgba(7,8,11,0.28)] ring-1 ring-black/5">
                    {item.children.map((c) => (
                      <a
                        key={c.href}
                        href={c.href}
                        onClick={closeAll}
                        className="grid gap-0.5 px-5 py-3 font-semibold whitespace-nowrap transition hover:text-accent"
                      >
                        {c.label}
                        <small className="text-xs font-medium text-[#252525]/55">{c.desc}</small>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            ) : item.href === "/quote" ? (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className="rounded-full bg-accent px-4 py-2 font-semibold text-white transition hover:bg-accent-hover"
              >
                {item.label}
              </Link>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`py-4 transition ${
                  isActive(item.href) ? "font-semibold text-accent" : "text-soft hover:text-foreground"
                }`}
              >
                {item.label}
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
        className={`absolute inset-x-0 top-full overflow-hidden border-line bg-background px-4 transition-all duration-300 md:hidden ${
          mOpen ? "max-h-[80vh] border-y pb-6 opacity-100 shadow-lg" : "invisible max-h-0 opacity-0"
        }`}
      >
        {NAV.map((item) =>
          item.children ? (
            <div key={item.label} className="border-b border-line py-2">
              <p className="pt-2 text-xs font-semibold text-soft">{item.label}</p>
              {item.children.map((c) => (
                <a key={c.href} href={c.href} onClick={closeAll} className="block py-3 pl-3 font-medium">
                  {c.label}
                </a>
              ))}
            </div>
          ) : item.href === "/quote" ? (
            <Link
              key={item.href}
              href={item.href}
              onClick={closeAll}
              className="mt-5 block rounded-full bg-accent py-3.5 text-center font-semibold text-white"
            >
              {item.label}
            </Link>
          ) : (
            <Link
              key={item.href}
              href={item.href}
              onClick={closeAll}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`block border-b border-line py-4 font-semibold ${isActive(item.href) ? "text-accent" : ""}`}
            >
              {item.label}
            </Link>
          ),
        )}
      </nav>
    </header>
  );
}
