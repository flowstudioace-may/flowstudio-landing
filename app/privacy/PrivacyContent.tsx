import { CONTACT_EMAIL as EMAIL, GOOGLE_LOGIN } from "@/lib/site";
import type { ReactNode } from "react";

// 개인정보처리방침 글. /privacy 화면과 모달(app/PrivacyLink.tsx)이 같이 써요. 실제 코드가 하는 일만 적어요. (docs/decisions.md D18)
// 개인정보를 받는 곳이나 보내는 곳이 바뀌면 이 글도 같이 고쳐요

// [가정] 운영자가 정하는 값
const EFFECTIVE_DATE = "2026년 12월 31일";
const KEEP_QUOTE = "견적을 받은 날부터 1년";
const KEEP_CLASS = "신청한 날부터 1년";
const KEEP_CONTRACT = "서명한 날부터 5년, 서명하지 않은 것은 만든 날부터 1년";
const KEEP_TESTER = "뽑히지 않은 분은 선정이 끝난 날부터 30일, 뽑힌 분은 베타테스트가 끝난 날부터 1년";


const COLLECT = [
  {
    where: "견적 챗봇",
    items: "이름 또는 회사명, 이메일, 전화번호, 고른 답변, 붙여넣은 의뢰서와 추가로 적은 내용, 레퍼런스 사진과 PDF(올린 경우)",
    why: "견적서를 만들어 보여드리고, 확정 견적을 안내하려고요. 전화번호는 견적과 일정을 안내할 때만 써요.",
    basis: "계약 전에 고객이 요청한 견적을 처리하기 위해 (개인정보 보호법 제15조 제1항 제4호)",
    keep: KEEP_QUOTE,
  },
  {
    where: "클래스 신청",
    items: "이름, 연락처, 관심 과정, 가능한 날짜(원데이클래스)",
    why: "신청을 확인하고 일정과 결제를 안내하려고요.",
    basis: "신청할 때 받은 동의 (같은 법 제15조 제1항 제1호)",
    keep: KEEP_CLASS,
  },
  {
    where: "디자이너 Beta 가입",
    items: `${GOOGLE_LOGIN ? "Google 계정의 이메일, 이름, 프로필 사진 주소(Google 로그인을 누르면 Google에서 받아요), 예전에 이메일로 가입한 계정은 비밀번호" : "이메일, 비밀번호"}(원래 글자로 되돌릴 수 없게 바꾼 값만 저장), 스튜디오와 디자이너 이름, 로고, 경력, 하루 단가, 작업별 공수일, 견적 조건`,
    why: "로그인하고, 내 견적 페이지를 보여주려고요. 스튜디오와 디자이너 이름, 로고, 경력, 견적 조건은 고객이 보는 견적 화면에 나와요.",
    basis: "가입한 서비스를 제공하기 위해 (같은 법 제15조 제1항 제4호)",
    keep: "탈퇴를 요청할 때까지",
  },
  {
    where: "베타테스터 신청",
    items: "이름, 이메일, 하는 작업과 경력, 견적을 보내는 횟수와 방법, 불편한 점과 원하는 기능, 인터뷰 참여 여부",
    why: "베타테스터를 뽑아 연락하고, 계정에 권한을 열고, 서비스를 고치려고요.",
    basis: "신청할 때 받은 동의 (같은 법 제15조 제1항 제1호)",
    keep: KEEP_TESTER,
  },
  {
    where: "계약서 전자서명",
    items: "계약서에 적은 내용(이름, 사업자등록번호, 주소, 연락처, 계좌번호), 이메일, 서명 그림, 서명 시각, IP 주소, 브라우저 정보",
    why: "계약을 맺고, 누가 언제 어떤 내용에 서명했는지 확인하려고요.",
    basis: "계약의 체결과 이행 (개인정보 보호법 제15조 제1항 제4호)",
    keep: KEEP_CONTRACT,
  },
  {
    where: "사이트 접속",
    items: "IP 주소",
    why: "AI 기능을 한꺼번에 너무 많이 쓰는 것을 막으려고요.",
    basis: "안정적인 운영을 위한 정당한 이익 (같은 법 제15조 제1항 제6호)",
    keep: "따로 저장하지 않아요. 서버 메모리에서 횟수만 잠깐 세요. 전자서명할 때의 IP 주소는 계약서와 함께 저장해요.",
  },
];

const PROCESSORS = [
  { name: "Supabase Pte. Ltd.", work: "견적 내용, 레퍼런스 사진, PDF, 클래스 신청 내용, 디자이너 계정과 설정 저장 (서울에 있는 서버)" },
  { name: "Vercel Inc.", work: "사이트 운영과 요청 처리" },
  { name: "Resend", work: "전자서명 링크, 인증번호, 서명 완료 메일 발송" },
  { name: "OpenAI OpCo, LLC", work: "붙여넣은 의뢰서 분석" },
  { name: "Tally BV", work: "베타테스터 신청 양식 운영과 신청 내용 저장 (유럽에 있는 서버)" },
  { name: "(주)유디아이디 (페이앱)", work: "클래스 수강료와 작업 예약금 결제. 예약금을 결제할 때 적은 이름과 휴대폰 번호는 저장하지 않고 페이앱으로만 보내요" },
];

const OVERSEAS = [
  {
    name: "OpenAI OpCo, LLC",
    contact: "privacy@openai.com",
    country: "미국",
    items: "붙여넣은 의뢰서, 추가로 적은 내용, 고른 항목. 이름, 이메일, 전화번호 칸과 레퍼런스 사진, PDF는 보내지 않고, 글 속 이메일과 전화번호는 가려서 보내요.",
    when: "의뢰서를 붙여넣고 보내거나 견적을 저장할 때 암호화된 통신으로 보내요.",
    keep: "의뢰서 분석에 쓰고, 악용을 막기 위한 기록으로 최대 30일 보관해요. 법이나 안전 문제로 더 필요하면 길어질 수 있어요. AI 학습에는 쓰지 않아요.",
    refuse: "의뢰서를 붙여넣지 않고 질문에 답하면 보내지 않아요. 견적은 똑같이 받을 수 있어요.",
  },
  {
    name: "Vercel Inc.",
    contact: "privacy@vercel.com",
    country: "미국",
    items: "챗봇과 클래스 신청서에 입력한 내용, 레퍼런스 사진, IP 주소",
    when: "사이트에 접속하거나 챗봇, 클래스 신청서에서 내용을 보낼 때 암호화된 통신으로 보내요.",
    keep: "사이트를 보여드리고 요청을 처리하는 데 써요. 견적과 신청 내용은 처리하는 동안만 거쳐 가요. 접속 기록은 Vercel의 정책에 따라 보관돼요.",
    refuse: "챗봇이나 신청서 대신 이메일로 문의해 주세요. 이 경우 견적서를 바로 보거나 사이트에서 바로 신청할 수는 없어요.",
  },
  {
    name: "Resend",
    contact: "https://resend.com/legal/privacy-policy",
    country: "미국",
    items: "받는 사람 이메일, 메일 제목과 내용(스튜디오 이름, 서명 링크, 인증번호)",
    when: "전자서명 메일을 보낼 때 암호화된 통신으로 보내요.",
    keep: "메일을 보내고 발송 기록을 남기는 데 써요. 보관 기간은 Resend의 정책을 따라요.",
    refuse: "전자서명 대신 종이나 PDF로 서명해 주세요.",
  },
  {
    name: "Tally BV",
    contact: "hello@tally.so",
    country: "벨기에",
    items: "베타테스터 신청서에 적은 내용",
    when: "신청서를 보낼 때 암호화된 통신으로 보내요.",
    keep: `신청 내용을 받아 보관하는 데 써요. ${KEEP_TESTER} 보관해요.`,
    refuse: "신청서를 보내지 않으면 돼요. 이 경우 베타테스터로 신청할 수 없지만, FAIRQUOTE Beta는 그대로 쓸 수 있어요.",
  },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-14">
      <h2 className="text-xl font-bold">{title}</h2>
      <div className="mt-4 space-y-4 leading-relaxed text-soft">{children}</div>
    </section>
  );
}

function Card({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <div className="rounded-2xl bg-tint p-5 sm:p-6">
      <h3 className="font-bold text-foreground">{title}</h3>
      <dl className="mt-3 space-y-3 text-sm sm:space-y-2">
        {rows.map(([k, v]) => (
          <div key={k} className="sm:grid sm:grid-cols-[7rem_1fr] sm:gap-4">
            <dt className="font-semibold text-foreground">{k}</dt>
            <dd className="min-w-0 break-words">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

const mail = (
  <a href={`mailto:${EMAIL}`} className="text-foreground underline underline-offset-4">
    {EMAIL}
  </a>
);

export default function PrivacyContent() {
  return (
    <article>
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">개인정보처리방침</h1>
      <p className="mt-5 leading-relaxed text-soft">
        FLOW STUDIO(플로우스튜디오)는 견적과 클래스 신청에 필요한 개인정보만 받아요. 어떤 정보를 왜 받고, 어디에 맡기는지 알려드려요.
      </p>
      <p className="mt-2 text-sm text-soft">시행일: {EFFECTIVE_DATE}</p>

      <Section title="1. 받는 정보와 보관 기간">
        {COLLECT.map((c) => (
          <Card
            key={c.where}
            title={c.where}
            rows={[
              ["받는 정보", c.items],
              ["쓰는 이유", c.why],
              ["근거", c.basis],
              ["보관 기간", c.keep],
            ]}
          />
        ))}
        <p>
          주소가 /s/로 시작하는 견적 페이지는 FLOW STUDIO의 견적 도구 FAIRQUOTE(Beta)를 쓰는 다른 디자이너의 페이지예요. 여기에 적은 내용은 그 디자이너가 받아서 쓰고, FLOW STUDIO는 그 디자이너를 대신해 보관하고 처리해요. FLOW STUDIO의 작업 안내에는 쓰지 않아요. 견적 페이지마다 시작한 횟수를 세는데, 누가 시작했는지는 남기지 않아요.
        </p>
        <p>의뢰서는 붙여넣은 그대로 저장해요.</p>
        <p>레퍼런스 사진은 용량을 줄여서 저장하고, 촬영 위치 같은 숨은 정보는 빼요. PDF는 고객님이 올린 그대로 저장해요. 다른 사람의 얼굴이나 개인정보가 보이는 파일은 올리지 말아 주세요.</p>
        <p>
          계약하거나 결제하면 전자상거래법 시행령 제6조에 따라 계약·청약철회 기록과 대금결제·공급 기록은 5년, 소비자 불만·분쟁처리 기록은 3년 동안 보관해요.
        </p>
      </Section>

      <Section title="2. 삭제하는 방법">
        <p>보관 기간이 끝나거나 더 필요하지 않으면 지체 없이 삭제해요. 저장된 견적과 신청 기록을 되살릴 수 없게 지워요.</p>
        <p>법에 따라 더 보관해야 하는 기록은 다른 정보와 나눠서 보관하고, 그 목적으로만 써요.</p>
      </Section>

      <Section title="3. 다른 사람에게 제공하는지">
        <p>개인정보를 팔거나 다른 회사의 목적으로 제공하지 않아요. 법에 따라 꼭 제공해야 할 때만 예외예요.</p>
        <p>
          저장된 견적서는 링크를 아는 사람이면 누구나 볼 수 있어요. 견적서에는 이름이나 회사명이 들어 있으니, 링크는 필요한 분에게만 보내 주세요.
        </p>
      </Section>

      <Section title="4. 일을 맡기는 곳">
        <p>사이트를 운영하는 데 필요한 일을 아래 회사에 맡겨요.</p>
        <ul className="space-y-3 rounded-2xl bg-tint p-5 text-sm sm:p-6">
          {PROCESSORS.map((p) => (
            <li key={p.name} className="sm:grid sm:grid-cols-[13rem_1fr] sm:gap-4">
              <span className="block font-semibold text-foreground">{p.name}</span>
              <span className="block">{p.work}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="5. 해외로 보내는 정보">
        <p>
          견적과 신청을 처리하려고 일부 정보를 해외에 있는 회사로 보내요. 근거는 개인정보 보호법 제28조의8 제1항 제3호예요.
        </p>
        {OVERSEAS.map((o) => (
          <Card
            key={o.name}
            title={o.name}
            rows={[
              ["연락처", o.contact],
              ["나라", o.country],
              ["보내는 정보", o.items],
              ["시기와 방법", o.when],
              ["목적과 기간", o.keep],
              ["거부하는 방법", o.refuse],
            ]}
          />
        ))}
      </Section>

      <Section title="6. 내 정보를 보고 고치고 지우는 방법">
        <p>
          내 정보를 보여 달라고 하거나, 고치거나 지우거나, 그만 쓰라고 요청할 수 있어요. 동의한 내용은 언제든 취소할 수 있어요. {mail}로 알려 주세요.
        </p>
        <p>다른 디자이너의 견적 페이지에 적은 내용은 그 페이지에 나온 문의 이메일로 알려 주세요. FLOW STUDIO로 보내도 그 디자이너에게 전해 드려요.</p>
        <p>본인이 맞는지 확인한 뒤 처리해요. 법정대리인이나 위임받은 분도 요청할 수 있어요.</p>
      </Section>

      <Section title="7. 쿠키와 자동으로 모이는 정보">
        <p>광고 쿠키나 외부 분석 도구는 쓰지 않아요. 로그인 쿠키는 디자이너가 로그인할 때만 써요.</p>
        <p>
          어떤 페이지가 도움이 되는지 보려고, 페이지를 연 횟수와 견적, 가입, 클래스 신청, 계약서 양식 저장이 어느 단계까지 갔는지 횟수만 직접 세요. 날짜, 페이지, 홍보 링크별 횟수로만 저장하고, 이름이나 IP 주소처럼 누구인지 알 수 있는 내용은 함께 남기지 않아요. 같은 날 두 번 세지 않으려고 이미 센 페이지를 브라우저에 기억해요. 다른 디자이너의 견적 페이지(/s/)는 이렇게 세지 않아요.
        </p>
        <p>
          홍보 링크로 들어오면 어디서 왔는지(예: 인스타그램 프로필)를 브라우저에 30일 동안 기억해요. 견적을 저장하거나 가입할 때, 그리고 위의 횟수를 셀 때 그 내용만 함께 저장해서, 어떤 홍보가 도움이 됐는지 볼 때 써요. 다른 사이트에서 무엇을 했는지는 알 수 없어요.
        </p>
        <p>
          견적 챗봇에서 쓰던 내용(이름, 이메일, 전화번호, 의뢰서 포함)은 나중에 이어서 쓸 수 있게 고객님의 브라우저에만 저장해요. 견적을 저장하거나 새로 시작하면 지워요. 7일이 지난 내용은 쓰지 않고, 다음에 챗봇을 열 때 지워요. 여러 사람이 쓰는 컴퓨터라면 브라우저에서 사이트 데이터를 지워 주세요.
        </p>
        <p>
          디자이너가 마이페이지에서 쓰는 계약서 내용(회사명, 대표자명, 사업자등록번호, 주소, 연락처, 입금 계좌, 직접 고친 문장)과 PDF는 우리 서버로 보내지 않고 그 디자이너의 브라우저에만 저장해요. 계약서 화면의 &lsquo;적은 내용 지우기&rsquo;를 누르면 지워져요. 주소 찾기를 누르면 카카오 우편번호 서비스가 열리고, 찾는 주소와 IP 주소가 카카오에 전달돼요.
        </p>
        <p>
          클래스 페이지는 마지막으로 본 과정을 브라우저에 기억해 둬요. 브라우저 설정에서 사이트 데이터를 지우면 없어져요. 글꼴과 화면 효과를 jsDelivr, unpkg, Google Fonts에서 불러와서, 이때 IP 주소가 그 회사에 전달될 수 있어요. 브라우저에서 외부 콘텐츠를 막으면 전달되지 않지만 화면이 다르게 보일 수 있어요.
        </p>
      </Section>

      <Section title="8. 안전하게 지키는 방법">
        <ul className="list-disc space-y-2 pl-5">
          <li>사이트와 주고받는 내용은 암호화해요(HTTPS).</li>
          <li>견적과 클래스 신청 내용은 암호화해서 저장하는 서비스(Supabase)에 보관해요.</li>
          <li>견적 목록, 클래스 신청 내용, 레퍼런스 사진과 PDF는 그 견적이나 신청을 받은 디자이너만 로그인해서 볼 수 있어요. 문제를 고치거나 삭제 요청을 처리할 때는 FLOW STUDIO 운영자가 볼 수 있어요.</li>
          <li>견적서 링크에는 추측하기 어려운 긴 번호를 쓰고, 검색에 나오지 않게 해요.</li>
          <li>의뢰서 속 이메일과 전화번호는 자동으로 가린 뒤 AI에 보내요. 형식이 특이하면 가려지지 않을 수 있어요.</li>
        </ul>
      </Section>

      <Section title="9. 개인정보 보호책임자">
        <Card
          title="김소현 (대표)"
          rows={[
            ["이메일", EMAIL],
            ["상호", "플로우스튜디오 (사업자등록번호 353-47-01117)"],
            ["주소", "경기도 안양시 만안구 삼덕로 43"],
          ]}
        />
      </Section>
    </article>
  );
}
