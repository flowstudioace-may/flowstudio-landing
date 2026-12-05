import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-20 text-center">
      <p className="text-xs tracking-[0.3em] text-soft">FLOW STUDIO</p>
      <h1 className="mt-4 text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
        몇 가지만 답하면
        <br />
        견적서가 바로 나와요
      </h1>
      <p className="mt-5 max-w-md text-soft">
        무엇이 필요한지 정리가 안 되어 있어도 괜찮아요. 질문에 답하다 보면 범위가 정리되고, 작업 일수 기준으로 계산한 견적서를 받을 수 있어요.
      </p>
      <Link
        href="/quote"
        className="mt-10 rounded-full bg-accent px-8 py-4 font-semibold text-white transition hover:bg-accent-hover"
      >
        견적 받기
      </Link>
      <p className="mt-4 text-xs text-soft">약 3–5분 걸려요</p>
    </main>
  );
}
