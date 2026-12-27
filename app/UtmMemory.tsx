"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { count, isCounted } from "@/lib/count";
import { rememberUtm } from "@/lib/utm";

/** 홍보 링크로 들어왔으면 어디서 왔는지 기억하고, 페이지를 연 횟수를 세요. 화면에는 아무것도 나오지 않아요 */
export default function UtmMemory() {
  const path = usePathname();
  useEffect(() => {
    rememberUtm(window.location.search);
    if (!isCounted(path)) return;
    count("visit");
    count("view", path);
  }, [path]);
  return null;
}
