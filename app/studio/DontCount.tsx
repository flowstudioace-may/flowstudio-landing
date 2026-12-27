"use client";

import { useEffect } from "react";
import { NO_COUNT_KEY } from "@/lib/count";

/** 운영자가 마이페이지를 연 브라우저는 방문 횟수에서 빼요 */
export default function DontCount() {
  useEffect(() => {
    try {
      localStorage.setItem(NO_COUNT_KEY, "1");
    } catch {}
  }, []);
  return null;
}
