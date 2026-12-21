"use client";

export default function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="rounded-full border border-line px-5 py-2.5 text-sm hover:bg-tint"
    >
      인쇄·PDF로 저장
    </button>
  );
}
