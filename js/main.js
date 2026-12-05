// FLOW STUDIO — interactions
// 연락처 이메일은 여기 한 곳만 바꾸면 사이트 전체에 반영됩니다.
const CONTACT_EMAIL = "hello@flowstudio.example";

(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // Year + email
  $("#year").textContent = new Date().getFullYear();
  const mail = $("#contactMail");
  mail.textContent = CONTACT_EMAIL;
  mail.href = `mailto:${CONTACT_EMAIL}`;

  // Header on scroll
  const header = $("#header");
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 24);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Mobile menu
  const toggle = $("#menuToggle");
  const nav = $("#nav");
  const setMenu = (open) => {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    document.body.style.overflow = open ? "hidden" : "";
  };
  toggle.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  $$("a", nav).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));

  // Reveal on scroll
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      }),
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el, i) => {
      if (el.closest(".hero")) el.style.transitionDelay = `${i * 90}ms`;
      io.observe(el);
    });
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }

  // Work filter
  const filters = $$(".filter");
  const cards = $$(".work-card");
  filters.forEach((btn) => btn.addEventListener("click", () => {
    filters.forEach((b) => { b.classList.toggle("is-active", b === btn); b.setAttribute("aria-selected", String(b === btn)); });
    const f = btn.dataset.filter;
    cards.forEach((c) => {
      const show = f === "all" || c.dataset.cat === f;
      c.classList.toggle("is-hidden", !show);
      if (show) c.classList.add("is-in");
    });
  }));

  // Count-up stats
  const counters = $$(".count");
  const countIO = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    const el = en.target, to = +el.dataset.to, dur = 1400, t0 = performance.now();
    const tick = (t) => {
      const p = Math.min((t - t0) / dur, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    countIO.unobserve(el);
  }), { threshold: 0.6 });
  counters.forEach((c) => countIO.observe(c));

  // Testimonials
  const quotes = $$(".quote");
  const dots = $$(".quote-dots button");
  let qi = 0, timer;
  const showQuote = (i) => {
    qi = i;
    quotes.forEach((q, k) => q.classList.toggle("is-active", k === i));
    dots.forEach((d, k) => d.classList.toggle("is-active", k === i));
  };
  const autoplay = () => { clearInterval(timer); timer = setInterval(() => showQuote((qi + 1) % quotes.length), 6000); };
  dots.forEach((d, i) => d.addEventListener("click", () => { showQuote(i); autoplay(); }));
  autoplay();

  // FAQ: one open at a time
  const faqs = $$(".faq-item");
  faqs.forEach((d) => d.addEventListener("toggle", () => {
    if (d.open) faqs.forEach((o) => o !== d && (o.open = false));
  }));

  // Contact form → opens the visitor's mail app with a pre-filled message
  const form = $("#contactForm");
  const note = $("#formNote");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    ["name", "email", "message"].forEach((id) => {
      const input = $(`#${id}`);
      const valid = input.value.trim() && (id !== "email" || /^\S+@\S+\.\S+$/.test(input.value));
      input.closest(".field").classList.toggle("has-error", !valid);
      if (!valid) ok = false;
    });
    if (!ok) {
      note.textContent = "이름, 올바른 이메일, 프로젝트 내용을 입력해 주세요.";
      note.classList.add("is-error");
      return;
    }
    const data = new FormData(form);
    const types = data.getAll("type").join(", ") || "-";
    const body = [
      `이름/회사: ${data.get("name")}`,
      `이메일: ${data.get("email")}`,
      `필요한 작업: ${types}`,
      `예산: ${data.get("budget") || "-"}`,
      "",
      data.get("message"),
    ].join("\n");
    const subject = `[프로젝트 문의] ${data.get("name")}`;
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    note.classList.remove("is-error");
    note.textContent = "메일 앱이 열렸어요. 내용을 확인하고 전송해 주세요!";
  });
})();
