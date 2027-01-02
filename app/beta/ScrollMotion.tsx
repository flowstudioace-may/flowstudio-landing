"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { formatWon } from "@/lib/pricing";

/**
 * /beta의 스크롤 움직임. 글자와 그림은 page.tsx와 Demo.tsx에 있고, 여기서는 data-* 이름표를 찾아 움직이기만 해요.
 * 화면 고정은 CSS sticky가 맡고, GSAP은 스크롤한 만큼 장면을 넘겨요.
 * 기기에서 "동작 줄이기"를 켜면 아무것도 움직이지 않고 모든 내용이 차례로 펼쳐져 있어요.
 */
export default function ScrollMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true }); // 휴대폰 주소창이 접힐 때 장면이 튀지 않게

    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(el);
      const stage = (name: string) => ({
        defaults: { ease: "power2.out" },
        scrollTrigger: { trigger: q(`[data-stage=${name}]`)[0], start: "top top", end: "bottom bottom", scrub: 0.5, invalidateOnRefresh: true },
      });
      const show = { autoAlpha: 1, y: 0, scale: 1 };

      // 0) 첫 화면: 큰 로고가 작아지며 메뉴의 FLOW STUDIO 로고 옆으로 들어가고, 배경 빛이 퍼진 뒤 카피가 차례로 떠올라요
      const fly = q("[data-logo-fly]")[0];
      const logo = fly.querySelector<HTMLElement>("[data-logo]")!;
      const GAP = 11; // 로고와 × 사이 간격. ×의 너비는 12px이에요
      const home = document.querySelector("header.site-chrome a")!;
      // 메뉴에 들어갔을 때의 배율과 위치. 움직이는 중에 다시 재도 값이 같게, 로고가 아니라 화면 가운데에서부터의 거리로 계산해요
      const scale = () => (innerWidth < 1024 ? 16 : 20) / parseFloat(getComputedStyle(logo).fontSize);
      const toX = () => home.getBoundingClientRect().right + GAP * 2 + 12 + (logo.offsetWidth * scale()) / 2 - fly.offsetWidth / 2;
      const toY = () => {
        const h = home.getBoundingClientRect();
        return h.top + h.height / 2 - (fly.offsetTop + fly.offsetHeight / 2);
      };
      gsap
        .timeline(stage("open"))
        .fromTo(q("[data-open-hint]"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.3 }, 0)
        .fromTo(logo, { x: 0, y: 0, scale: 1 }, { x: toX, y: toY, scale, duration: 1.5, ease: "power2.inOut" }, 0.1)
        // 메뉴 크기로 줄면 beta가 읽히지 않아서, 줄어드는 동안 beta만 키워요
        .fromTo(logo.querySelector(".beta-badge"), { scale: 1 }, { scale: 1.6, transformOrigin: "0% 35%", duration: 1.5, ease: "power2.inOut" }, 0.1)
        .fromTo(q("[data-logo-x]"), { x: () => home.getBoundingClientRect().right + GAP, opacity: 0, rotate: -90 }, { opacity: 1, rotate: 0, duration: 0.4 }, 1.4)
        .fromTo(q("[data-open-bg]"), { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 1.5 }, 0.4)
        .fromTo(q("[data-open-copy]"), { opacity: 0, y: 70, pointerEvents: "none" }, { opacity: 1, y: 0, pointerEvents: "auto", duration: 0.8, stagger: 0.22 }, 1.3)
        .to({}, { duration: 0.25 });

      // 1) 파도 띠의 글자가 옆으로 흘러요. 같은 글을 네 번 이어 써서, 한 번만큼 밀면 끊김 없이 이어져요
      const ribbon = q("[data-ribbon]")[0] as unknown as SVGTextPathElement;
      gsap.fromTo(ribbon, { attr: { startOffset: 0 } }, {
        attr: { startOffset: -ribbon.getComputedTextLength() / 4 },
        duration: 26,
        ease: "none",
        repeat: -1,
        // 화면에 보일 때만 움직여요
        scrollTrigger: { trigger: ribbon.ownerSVGElement, start: "top bottom", end: "bottom top", toggleActions: "play pause resume pause" },
      });

      // 2) 휴대폰 장면: 문의 → 질문 → 계산 → 견적서. 다음 화면이 아래에서 올라와 덮고, 그 안의 그림이 톡톡 나와요
      const steps = q("[data-step]");
      const dots = q("[data-dot]");
      const total = q("[data-total]")[0];
      const won = Number(total.dataset.total);
      const demo = gsap.timeline(stage("demo"));
      const STARTS = [0, 2.6, 5.6, 8.8]; // 단계가 시작하는 때

      q("[data-screen]").forEach((screen, i) => {
        if (i > 0) demo.fromTo(screen, { yPercent: 102 }, { yPercent: 0, duration: 0.9, ease: "power2.inOut" }, STARTS[i] - 0.45);
        const pops = screen.querySelectorAll("[data-pop]");
        demo.fromTo(pops, { autoAlpha: 0, y: 40, scale: 0.6 }, { ...show, duration: 0.6, ease: "back.out(1.7)", stagger: 0.18 }, STARTS[i] + 0.45);
      });
      const count = { n: 0 };
      demo.fromTo(count, { n: 0 }, { n: won, duration: 1.2, ease: "power1.inOut", onUpdate: () => void (total.textContent = formatWon(Math.round(count.n / 10_000) * 10_000)) }, STARTS[2] + 0.7);

      steps.forEach((s, i) => {
        if (i > 0) demo.fromTo(s, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.5 }, STARTS[i]);
        if (i < steps.length - 1) demo.to(s, { autoAlpha: 0, y: -40, duration: 0.4, ease: "power1.in" }, STARTS[i + 1] - 0.4);
      });

      demo
        .fromTo(q("[data-toast]"), { autoAlpha: 0, y: 24, scale: 0.9 }, { ...show, duration: 0.6 }, STARTS[3] + 1.1)
        .to({}, { duration: 1.4 });

      // 단계마다 배경색과 글자색을 함께 바꿔요. 첫 색은 앞 구간, 마지막 색은 다음 구간의 배경과 같아서 자연스럽게 이어져요
      const COLORS = [
        { "--bg": "#07080b", "--fg": "#ffffff" },
        { "--bg": "#1d4ed8", "--fg": "#ffffff" },
        { "--bg": "#cfdcff", "--fg": "#0b1330" },
        { "--bg": "#f4f6f8", "--fg": "#14161c" },
      ];
      const scene = q("[data-stage=demo]");
      COLORS.slice(1).forEach((c, i) =>
        demo.fromTo(scene, COLORS[i], { ...c, duration: 0.7, ease: "none", immediateRender: false }, STARTS[i + 1] - 0.45),
      );
      demo.to(q("[data-glow]"), { autoAlpha: 0, duration: 0.5 }, STARTS[1] - 0.45);

      // 지금 단계 표시
      const pager = q("[data-pager]")[0];
      const mark = () => {
        const now = STARTS.filter((s) => demo.time() >= s - 0.2).length - 1;
        pager.style.setProperty("--step", String(now));
        dots.forEach((d, i) => (i === now ? d.setAttribute("aria-current", "step") : d.removeAttribute("aria-current")));
      };
      demo.eventCallback("onUpdate", mark);
      mark();

      // 단계를 누르면 그 단계의 내용이 다 나온 곳으로 스크롤해요
      const jumps = dots.map((d, i) => {
        const go = () => {
          const st = demo.scrollTrigger!;
          const at = i < STARTS.length - 1 ? STARTS[i + 1] - 0.6 : demo.duration();
          window.scrollTo({ top: st.start + ((st.end - st.start) * at) / demo.duration() - 1, behavior: "smooth" });
        };
        d.addEventListener("click", go);
        return () => d.removeEventListener("click", go);
      });

      // 3) 아래쪽 문장들은 화면에 들어올 때 떠올라요
      q("[data-rise]").forEach((r) =>
        gsap.fromTo(r, { opacity: 0.12, y: 50 }, { opacity: 1, y: 0, ease: "none", scrollTrigger: { trigger: r, start: "top 92%", end: "top 58%", scrub: 0.4 } }),
      );

      return () => jumps.forEach((off) => off());
    });

    // 글꼴이 늦게 오면 말풍선 높이가 달라져서 한 번 더 재요
    let alive = true;
    document.fonts.ready.then(() => alive && ScrollTrigger.refresh());
    return () => {
      alive = false;
      mm.revert();
    };
  }, []);

  return <div ref={root}>{children}</div>;
}
