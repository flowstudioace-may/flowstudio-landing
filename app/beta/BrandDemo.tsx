"use client";

import { useState } from "react";
import BrandPreview from "../studio/BrandPreview";
import { LOGO_ERROR, LOGO_TYPES, readLogo } from "../studio/readLogo";
import MoriLogo from "./MoriLogo";

const COLORS = [
  { value: "#14b8a6", label: "청록" },
  { value: "#e4572e", label: "주황" },
  { value: "#8b5cf6", label: "보라" },
  { value: "#2f6bff", label: "파랑" },
];

/** 이름, 로고, 색을 바꾸면 고객이 볼 견적 화면이 바로 바뀌어요. 로고도 이 브라우저 안에서만 읽고, 어디에도 보내거나 저장하지 않아요 */
export default function BrandDemo() {
  const [name, setName] = useState("");
  const [color, setColor] = useState(COLORS[0].value);
  const [logo, setLogo] = useState("");
  const [logoError, setLogoError] = useState("");
  const studio = name.trim() || "모리 스튜디오";

  const pickLogo = async (file?: File) => {
    if (!file) return;
    const data = await readLogo(file);
    setLogoError(data ? "" : LOGO_ERROR);
    if (data) setLogo(data);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:items-center">
      <div className="space-y-6">
        <label className="block">
          <span className="font-semibold">스튜디오 이름</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={20}
            placeholder="모리 스튜디오"
            className="mt-2 min-h-12 w-full rounded-xl bg-raised px-4 text-base outline-none focus-visible:ring-2 focus-visible:ring-[#6b95ff]"
          />
        </label>
        <div>
          <p className="font-semibold">로고 이미지</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
            <label className="inline-flex min-h-11 cursor-pointer items-center rounded-full bg-raised px-5 font-semibold transition hover:brightness-125 focus-within:ring-2 focus-within:ring-[#6b95ff]">
              {logo ? "다른 로고 고르기" : "로고 올리기"}
              <input
                type="file"
                accept={LOGO_TYPES}
                aria-describedby="demo-logo-note"
                onChange={(e) => {
                  pickLogo(e.target.files?.[0]);
                  // 뺐던 로고를 다시 골라도 바뀌게 비워 둬요
                  e.target.value = "";
                }}
                className="sr-only"
              />
            </label>
            {logo && (
              <button type="button" onClick={() => setLogo("")} className="min-h-11 text-sm text-soft underline underline-offset-4 hover:text-white">
                로고 빼기
              </button>
            )}
          </div>
          <p id="demo-logo-note" className="mt-2 text-sm text-soft">흰 바탕 위에 보여요. 진한 색 로고를 올려 주세요.</p>
          {logoError && <p role="alert" className="mt-1 text-sm text-danger">{logoError}</p>}
        </div>
        <fieldset>
          <legend className="font-semibold">대표 색</legend>
          <div className="mt-2 flex flex-wrap gap-3">
            {COLORS.map((c) => (
              <button
                key={c.value}
                type="button"
                aria-label={c.label}
                aria-pressed={c.value === color}
                onClick={() => setColor(c.value)}
                style={{ background: c.value }}
                className={`size-11 rounded-full outline-offset-4 ${c.value === color ? "outline-2 outline-white" : ""}`}
              />
            ))}
          </div>
        </fieldset>
      </div>
      {/* 뒤에 고른 대표 색이 은은하게 비치는 회색 유리 패널이에요. 채팅 화면은 또렷하게 보이도록 안쪽 빛을 옅게 해요 */}
      <div className="relative isolate">
        <div aria-hidden style={{ background: color }} className="absolute -right-4 -bottom-4 -z-10 size-1/2 rounded-full opacity-45 blur-3xl transition-colors duration-500" />
        <div className="rounded-[1.75rem] border border-white/20 bg-[#8b909c]/25 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-xl [--preview-glow:22%] sm:p-8">
          <BrandPreview name={name.trim() ? studio : logo ? "" : <MoriLogo />} designer={studio} greeting={`안녕하세요, ${studio}입니다. 몇 가지만 답해 주시면 바로 견적서를 보여드릴게요.`} color={color} logo={logo} />
        </div>
      </div>
    </div>
  );
}
