export default function QuoteNotFound() {
  return (
    <main className="dark-page flex flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <h1 className="text-2xl font-bold">견적서를 찾을 수 없어요</h1>
      <p className="text-sm text-soft">링크 주소가 끝까지 복사됐는지 확인해 주세요.</p>
      <a
        href="/quote"
        className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-white"
      >
        새 견적 받기
      </a>
    </main>
  );
}
