import type { CSSProperties } from "react";
import { isColor } from "./studio";

// 디자이너의 대표 색 하나로 견적 화면의 색을 만들어요.
// 흰 글자가 읽히고 어두운 배경에서도 버튼이 보이게, 버튼 색은 밝기를 조금 맞춰요. 물결에는 고른 색을 그대로 써요

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (c: number[]) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
/** 사람 눈에 보이는 밝기 (WCAG 상대 휘도) */
function luminance(c: number[]) {
  const [r, g, b] = c.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** 흰 글자와 4.5:1, 어두운 바탕과 3:1 이상 차이 나는 버튼 색 */
export function buttonColor(hex: string) {
  let c = channels(hex);
  for (let i = 0; i < 60 && luminance(c) > 0.18; i++) c = c.map((v) => v * 0.96);
  for (let i = 0; i < 60 && luminance(c) < 0.115; i++) c = c.map((v) => v + (255 - v) * 0.04);
  return toHex(c);
}

export function brandStyle(color: string | null): CSSProperties | undefined {
  if (!color || !isColor(color)) return undefined;
  const button = buttonColor(color);
  return {
    "--accent": button,
    "--accent-hover": `color-mix(in srgb, ${button} 85%, white)`,
    "--accent-dark": button,
    "--mine": button,
    "--ring": `color-mix(in srgb, ${button} 60%, white)`,
    "--background-tint": `color-mix(in srgb, ${color} 10%, #23252b)`,
    "--raised": `color-mix(in srgb, ${color} 14%, #393c45)`,
    "--paper-tint": `color-mix(in srgb, ${color} 10%, white)`,
    "--wave-back": color,
    "--wave-front": `color-mix(in srgb, ${color} 65%, white)`,
  } as CSSProperties;
}
