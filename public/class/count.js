/* 방문과 신청 단계의 횟수만 세요 (docs/decisions.md D51). 누가 왔는지는 보내지 않아요.
 * 다른 페이지가 쓰는 lib/utm.ts, lib/count.ts와 같은 일을 해요. 한쪽을 고치면 같이 고쳐 주세요. */
(() => {
  const PAGE = document.currentScript.dataset.page;
  const read = k => { try { return JSON.parse(localStorage.getItem(k) ?? '{}') ?? {}; } catch { return {}; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 저장을 막아 둔 브라우저 */ } };

  // 홍보 링크로 왔으면 30일 동안 기억해요
  const q = new URLSearchParams(location.search);
  const parts = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].map(k => (q.get(k) ?? '').replace(/[^\p{L}\p{N}_.-]/gu, '').slice(0, 40));
  if (parts[0]) write('flow-utm', { utm: parts.join('/').replace(/\/+$/, ''), at: Date.now() });
  const saved = read('flow-utm');
  const source = Date.now() - saved.at < 30 * 24 * 60 * 60 * 1000 && typeof saved.utm === 'string' ? saved.utm : '';

  const sent = new Set();
  const count = window.flowCount = (step, page = PAGE) => {
    if (navigator.webdriver || location.hostname === 'localhost') return;
    try { if (localStorage.getItem('flow-no-count')) return; } catch { /* 저장을 막아 둔 브라우저 */ }
    const day = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
    const key = [step, page, source].join('|');
    const old = read('flow-counted'), keys = old.day === day && Array.isArray(old.keys) ? old.keys : [];
    if (sent.has(day + key) || keys.includes(key)) return;
    sent.add(day + key);
    write('flow-counted', { day, keys: [...keys, key] });
    navigator.sendBeacon?.('/api/count', JSON.stringify({ step, page, source }));
  };

  count('visit', '');
  count('view');
  document.getElementById('form')?.addEventListener('input', () => count('class_start'));
})();
