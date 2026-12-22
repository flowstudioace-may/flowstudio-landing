/** 예시로 지어낸 "모리 스튜디오"의 영문 로고. 색은 놓인 곳의 글자색을 따라가요 */
export default function MoriLogo() {
  return (
    <span role="img" aria-label="모리 스튜디오" className="inline-flex items-baseline gap-[0.45em] font-display text-[1.05rem] leading-none whitespace-nowrap">
      <span className="font-extrabold tracking-[-0.05em]">MORI</span>
      <span className="text-[0.62em] font-medium tracking-[0.24em]">STUDIO</span>
    </span>
  );
}
