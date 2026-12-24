// 클래스 페이지의 개인정보처리방침 링크를 모달로 열어요. 내용은 /privacy 화면을 그대로 보여줘요.
// 이 파일을 못 불러오면 링크가 원래대로 /privacy를 열어요.
(() => {
  const style = document.createElement("style");
  style.textContent = `
.privacy-pv{box-sizing:border-box;border:1px solid rgba(255,255,255,.4);-webkit-backdrop-filter:blur(40px) saturate(1.4);backdrop-filter:blur(40px) saturate(1.4);padding:0;margin:auto;width:100%;max-width:768px;height:100dvh;max-height:none;overflow:hidden;background:linear-gradient(160deg,rgba(255,255,255,.16),rgba(255,255,255,.04) 45%),rgba(7,8,11,.7);color:#fff}
.privacy-pv::backdrop{background:rgba(0,0,0,.4)}
.privacy-pv-in{display:flex;flex-direction:column;height:100%}
.privacy-pv-bar{display:flex;justify-content:flex-end;padding:8px 12px;border-bottom:1px solid rgba(255,255,255,.15)}
.privacy-pv-bar button{min-height:44px;padding:0 16px;border:0;border-radius:999px;background:none;color:#fff;font:600 16px/1 inherit;font-family:inherit;cursor:pointer}
.privacy-pv-bar button:hover{background:#222836}
.privacy-pv iframe{flex:1;width:100%;border:0;background:none;color-scheme:dark}
html:has(.privacy-pv[open]){overflow:hidden}
@media(min-width:640px){.privacy-pv{height:86dvh;border-radius:24px}}`;
  document.head.append(style);

  let dialog;
  const build = () => {
    dialog = document.createElement("dialog");
    dialog.className = "privacy-pv";
    dialog.setAttribute("aria-label", "개인정보처리방침");
    dialog.innerHTML = '<div class="privacy-pv-in"><div class="privacy-pv-bar"><button type="button">닫기</button></div><iframe title="개인정보처리방침"></iframe></div>';
    const frame = dialog.querySelector("iframe");
    frame.addEventListener("load", () => {
      // 모달 안에서는 메뉴, 푸터, 견적 버튼을 숨겨요
      const hide = frame.contentDocument.createElement("style");
      hide.textContent = "html{color-scheme:dark;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.35) transparent}html,body,main{background:none!important}.bg-tint{background:rgba(255,255,255,.08)!important}body>:not(main){display:none!important}";
      frame.contentDocument.head.append(hide);
    });
    frame.src = "/privacy";
    dialog.querySelector("button").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => e.target === dialog && dialog.close());
    document.body.append(dialog);
  };

  document.addEventListener("click", (e) => {
    const link = e.target.closest?.('a[href="/privacy"]');
    if (!link || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    if (!dialog) build();
    dialog.showModal();
  });
})();
