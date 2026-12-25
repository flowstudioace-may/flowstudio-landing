/** 글자를 복사해요. 브라우저가 막으면 예전 방식으로 한 번 더 해 봐요. 됐는지 알려줘요 */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const focused = document.activeElement as HTMLElement | null;
    const box = document.createElement("textarea");
    box.value = text;
    box.readOnly = true;
    box.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
    document.body.append(box);
    box.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {}
    box.remove();
    focused?.focus({ preventScroll: true });
    return ok;
  }
}
