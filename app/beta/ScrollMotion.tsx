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

      // 1) 첫 장면: 값을 깎는 문의 → 챗봇의 답 → 제목
      gsap
        .timeline(stage("open"))
        .to(q("[data-hook]"), { autoAlpha: 0, y: -24, duration: 0.5 }, 0.3)
        .fromTo(q("[data-reply-name]"), { autoAlpha: 0, y: 24 }, { ...show, duration: 0.5 }, 0.8)
        .fromTo(q("[data-typing]"), { autoAlpha: 0, y: 24 }, { ...show, duration: 0.5 }, 1)
        .to(q("[data-typing]"), { autoAlpha: 0, duration: 0.2 }, 2)
        .fromTo(q("[data-reply]"), { autoAlpha: 0, y: 40, scale: 0.9, transformOrigin: "0% 100%" }, { ...show, duration: 0.9 }, 2)
        .to(q("[data-talk]"), { y: () => -innerHeight * 0.5, autoAlpha: 0, duration: 1.4, ease: "power1.in" }, 4)
        .fromTo(q("[data-title] > *"), { autoAlpha: 0, y: 70 }, { ...show, duration: 1.1, stagger: 0.22 }, 5)
        .to({}, { duration: 1.2 });

      // 2) 휴대폰 장면: 문의 → 질문 → 계산 → 견적서
      const view = q("[data-chat-view]")[0];
      const list = q("[data-chat]")[0];
      const msgs = q("[data-msg]");
      const steps = q("[data-step]");
      const dots = q("[data-dot]");
      const total = q("[data-total]")[0];
      const won = Number(total.dataset.total);
      // 새 말풍선이 늘 화면 아래에 보이게, 대화를 그만큼 위로 올려요
      const lift = (m: HTMLElement) => () => -Math.max(0, m.offsetTop + m.offsetHeight + 16 - view.clientHeight);

      const demo = gsap.timeline(stage("demo"));
      const STARTS = [0, 2.2, 6.4, 9.6]; // 단계가 시작하는 때
      let t = 0.5;
      msgs.forEach((m) => {
        const step = Number(m.dataset.msg);
        t = Math.max(t, STARTS[step] + 0.4);
        demo.fromTo(m, { autoAlpha: 0, y: 28, scale: 0.95 }, { ...show, duration: 0.5 }, t).to(list, { y: lift(m), duration: 0.5 }, t);
        t += 0.85;
      });
      const count = { n: 0 };
      demo.fromTo(count, { n: 0 }, { n: won, duration: 1.5, ease: "power1.inOut", onUpdate: () => void (total.textContent = formatWon(Math.round(count.n / 10_000) * 10_000)) }, STARTS[2] + 0.9);

      steps.forEach((s, i) => {
        if (i > 0) demo.fromTo(s, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.5 }, STARTS[i]);
        if (i < steps.length - 1) demo.to(s, { autoAlpha: 0, y: -40, duration: 0.4, ease: "power1.in" }, STARTS[i + 1] - 0.4);
      });

      demo
        .to(q("[data-phone]"), { scale: 0.92, opacity: 0.16, duration: 1 }, STARTS[3] + 0.2)
        .fromTo(q("[data-sheet]"), { autoAlpha: 0, yPercent: 45, scale: 0.55, rotation: -7 }, { autoAlpha: 1, yPercent: 0, scale: 1, rotation: 0, duration: 1.2, ease: "power3.out" }, STARTS[3] + 0.2)
        .fromTo(q("[data-toast]"), { autoAlpha: 0, y: -30, scale: 0.9 }, { ...show, duration: 0.6 }, STARTS[3] + 1.6)
        .to({}, { duration: 1.4 });

      // 지금 단계 표시
      const mark = () => {
        const now = STARTS.filter((s) => demo.time() >= s - 0.2).length - 1;
        // PC용과 휴대폰용 표시가 하나씩 있어서, 단계 수로 나눠 세요
        dots.forEach((d, i) => (d.dataset.on = String(i % steps.length === now)));
      };
      demo.eventCallback("onUpdate", mark);
      mark();

      // 3) 아래쪽 문장들은 화면에 들어올 때 떠올라요
      q("[data-rise]").forEach((r) =>
        gsap.fromTo(r, { opacity: 0.12, y: 50 }, { opacity: 1, y: 0, ease: "none", scrollTrigger: { trigger: r, start: "top 92%", end: "top 58%", scrub: 0.4 } }),
      );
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
