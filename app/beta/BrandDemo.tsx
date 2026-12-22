"use client";

import { useState } from "react";
import BrandPreview from "../studio/BrandPreview";
import MoriLogo from "./MoriLogo";

const COLORS = [
  { value: "#14b8a6", label: "청록" },
  { value: "#e4572e", label: "주황" },
  { value: "#8b5cf6", label: "보라" },
  { value: "#2f6bff", label: "파랑" },
];

/** 이름과 색을 바꾸면 고객이 볼 견적 화면이 바로 바뀌어요. 적은 내용은 어디에도 저장하지 않아요 */
export default function BrandDemo() {
  const [name, setName] = useState("");
  const [color, setColor] = useState(COLORS[0].value);
  const studio = name.trim() || "모리 스튜디오";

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
      {/* 채팅 화면이 또렷하게 보이도록 색 없는 회색 패널 위에 올리고, 안쪽 대표 색 빛도 옅게 해요 */}
      <div className="rounded-[1.75rem] bg-[#3a3d45] p-4 [--preview-glow:22%] sm:p-10">
        <BrandPreview name={name.trim() ? studio : <MoriLogo />} designer={studio} greeting={`안녕하세요, ${studio}입니다. 몇 가지만 답해 주시면 바로 견적서를 보여드릴게요.`} color={color} logo="" />
      </div>
    </div>
  );
}
