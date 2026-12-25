/** FAIRQUOTE 로고 글자. 크기와 색은 놓인 곳을 따라가요 */
export default function Wordmark() {
  return <span className="font-display font-extrabold tracking-[-0.045em]">FAIRQUOTE</span>;
}

/** 글 안의 FAIRQUOTE를 로고 글자로 바꿔요 */
export const withWordmark = (text: string) => text.split("FAIRQUOTE").flatMap((t, i) => (i ? [<Wordmark key={i} />, t] : [t]));
