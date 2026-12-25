/** 켜고 끄는 스위치. 계약서 쓰기 화면과 소개 페이지(/beta)의 예시가 같이 써요 */
export default function Switch(props: Omit<React.ComponentProps<"input">, "type" | "role" | "className">) {
  return (
    <input
      {...props}
      type="checkbox"
      role="switch"
      className="relative mt-0.5 h-7 w-12 shrink-0 cursor-pointer appearance-none rounded-full bg-foreground/25 transition before:absolute before:top-1 before:left-1 before:size-5 before:rounded-full before:bg-white before:shadow before:transition checked:bg-accent-dark checked:before:translate-x-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    />
  );
}
