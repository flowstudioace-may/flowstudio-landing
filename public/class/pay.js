/* 클래스 수강료 결제 (페이앱) [S9]
 * 신청이 접수되면 "결제하기" 버튼을 보여 주고, 누르면 페이앱 결제창이 열려요.
 * 페이앱 아이디(USERID)를 넣기 전에는 버튼이 나오지 않아요.
 * 결제가 들어왔는지, 금액이 맞는지는 페이앱 판매자 앱에서 확인해요. (D13)
 */
window.FlowPay = (() => {
  const USERID = 'flowstudioace'; // 페이앱 로그인 아이디 (비밀번호 아님, 결제창에 원래 보이는 값)
  const SDK = 'https://lite.payapp.kr/public/api/v2/payapp-lite.js';

  let sdk = null;
  const loadSdk = () => sdk ??= new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = SDK; s.async = true;
    s.onload = () => (window.PayApp ? ok() : fail());
    s.onerror = fail;
    document.head.append(s);
  });

  const won = n => n.toLocaleString('ko-KR') + '원';
  const esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

  /**
   * 결제 안내 상자를 box 안에 그려요.
   * item: { name: 상품 이름, price: 금액(원), note: 안내 한 줄 }
   * buyer: { name, tel, memo }  memo는 페이앱 기록에 남는 신청 내용
   */
  function offer(box, item, buyer) {
    if (!USERID || !box) return;
    const card = document.createElement('div');
    card.className = 'pay';
    card.innerHTML = `<p class="pay-t">바로 결제하고 자리를 잡을 수 있어요</p>
      <p class="pay-i"><span>${esc(item.name)}</span><b>${won(item.price)}</b></p>
      <button type="button" class="btn btn-p pay-b" disabled>결제창 준비 중…</button>
      <p class="pay-n">${esc(item.note)}</p>
      <p class="pay-e" aria-live="polite"></p>`;
    box.append(card);
    const btn = card.querySelector('.pay-b'), msg = card.querySelector('.pay-e');

    loadSdk().then(() => {
      btn.disabled = false; btn.textContent = `${won(item.price)} 결제하기`;
    }).catch(() => {
      btn.remove(); msg.textContent = '결제창을 불러오지 못했어요. 연락드릴 때 결제 링크를 보내 드릴게요.';
    });

    // 팝업 차단을 피하려면 버튼을 누른 그 순간에 바로 창을 열어야 해요
    btn.addEventListener('click', () => {
      window.PayApp.setDefault({ userid: USERID, shopname: 'FLOW STUDIO' }).call({
        goodname: item.name,
        price: String(item.price),
        recvphone: buyer.tel.replace(/\D/g, ''),
        // 문자 없이 바로 카드 결제 화면으로 가요. redirectpay를 빼면
        // "문자를 보내 드려요" 화면이 나오는데 smsuse가 n이라 문자가 안 가요.
        redirectpay: '1',
        smsuse: 'n',
        var1: buyer.name.slice(0, 50),
        var2: buyer.memo.slice(0, 200),
      });
    });
  }

  return { offer };
})();
