"use client";

import { useEffect } from "react";
import { rememberUtm } from "@/lib/utm";

/** 홍보 링크로 들어왔으면 어디서 왔는지 기억해요. 화면에는 아무것도 나오지 않아요 */
export default function UtmMemory() {
  useEffect(() => rememberUtm(window.location.search), []);
  return null;
}
