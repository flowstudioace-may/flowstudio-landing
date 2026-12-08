// 공공 디자인 대가기준과 비교
// 출처: (사)한국디자인산업연합회 「2025년도 디자이너 등급별 노임단가 [2026년 적용분]」 (국가승인통계 제448001호)
//       https://www.dsninfo.or.kr/cost/standard.do?type=PRICE&category=WAGE (2026-12-05 확인)
// 근거 고시: 산업통상자원부 「산업디자인 개발의 대가 기준」 (고시 제2019-212호)
// 대가 = 직접인건비(노임단가 × 투입일수) + 직접경비 + 제경비(직접인건비의 110–120%) + 창작료((직접인건비 + 제경비)의 20–40%)
// 노임단가는 VAT 별도이고, 1인 1일 금액이에요.

export const WAGE_SOURCE = {
  publisher: "한국디자인산업연합회",
  title: "디자이너 등급별 노임단가",
  appliesTo: "2026년 적용분",
  url: "https://www.dsninfo.or.kr/cost/standard.do?type=PRICE&category=WAGE",
};

export type DesignField = "product" | "visual_bi" | "visual_eg" | "package" | "service";

export const FIELD_LABEL: Record<DesignField, string> = {
  product: "제품 디자인",
  visual_bi: "시각 디자인 (B.I)",
  visual_eg: "시각 디자인 (E.G)",
  package: "패키지 디자인",
  service: "서비스·경험 디자인",
};

export type DesignerGrade = "chief" | "special" | "senior" | "middle" | "junior" | "assistant";

export const GRADE_LABEL: Record<DesignerGrade, string> = {
  chief: "총괄디자이너",
  special: "특급디자이너",
  senior: "고급디자이너",
  middle: "중급디자이너",
  junior: "초급디자이너",
  assistant: "보조디자이너",
};

export const GRADE_YEARS: Record<DesignerGrade, string> = {
  chief: "실무경력 20년 이상",
  special: "실무경력 16–20년",
  senior: "실무경력 12–16년",
  middle: "실무경력 8–12년",
  junior: "실무경력 4–8년",
  assistant: "실무경력 1–4년",
};

/** 1인 1일 노임단가 (원, VAT 별도) — 2026년 적용분 */
export const WAGE_2026: Record<DesignField, Record<DesignerGrade, number>> = {
  product: { chief: 306_516, special: 265_163, senior: 222_309, middle: 219_399, junior: 193_221, assistant: 159_663 },
  visual_bi: { chief: 265_806, special: 256_527, senior: 224_887, middle: 184_033, junior: 172_960, assistant: 140_060 },
  visual_eg: { chief: 265_806, special: 256_527, senior: 224_887, middle: 184_033, junior: 172_960, assistant: 140_060 },
  package: { chief: 296_946, special: 292_002, senior: 233_466, middle: 191_081, junior: 164_893, assistant: 145_192 },
  service: { chief: 312_726, special: 290_559, senior: 249_111, middle: 235_391, junior: 177_672, assistant: 155_890 },
};

/** 제경비·창작료 비율 (고시 범위) */
export const OVERHEAD = { min: 1.1, max: 1.2 };
export const CREATIVE_FEE = { min: 0.2, max: 0.4 };
/** 직접인건비 → 대가 배수 (직접경비 제외): (1 + 제경비) × (1 + 창작료) */
export const STANDARD_MULTIPLIER = {
  min: (1 + OVERHEAD.min) * (1 + CREATIVE_FEE.min), // 2.52
  max: (1 + OVERHEAD.max) * (1 + CREATIVE_FEE.max), // 3.08
};

export const VAT_RATE = 0.1;

/** 실무 경력(년) → 등급. 학력·자격 기준은 반영하지 않아요 */
export function gradeFromYears(years: number): DesignerGrade {
  if (years >= 20) return "chief";
  if (years >= 16) return "special";
  if (years >= 12) return "senior";
  if (years >= 8) return "middle";
  if (years >= 4) return "junior";
  return "assistant";
}

export type StandardComparison = {
  grade: DesignerGrade;
  careerYears: number;
  /** 비교한 작업 일수 (별도 확인 항목 제외) */
  days: number;
  /** 대표 분야 (일수가 가장 많은 분야) */
  mainField: DesignField;
  /** 대표 분야의 하루 노임단가 */
  dayWage: number;
  /** 대표 분야의 하루 대가기준 금액 범위 (VAT 별도) */
  dayStandard: { min: number; max: number };
  /** 내 일단가 (VAT 별도) */
  myDayRate: number;
  /** 같은 일수를 대가기준으로 계산한 금액 범위 (VAT 별도, 직접경비 제외) */
  standardTotal: { min: number; max: number };
  /** 같은 일수를 내 일단가로 계산한 금액 (VAT 별도, 급행 할증 제외) */
  myTotal: number;
  /** 대가기준 최저값보다 몇 % 낮은지 (0–100). 높으면 음수 */
  percentBelowMin: number;
};

/**
 * 견적 항목들을 같은 일수로 공공 대가기준과 비교해요.
 * lines: 분야와 일수가 있는 항목만 계산 (별도 확인 항목은 빠짐)
 */
export function compareWithStandard(
  lines: { days: number | null; field: DesignField }[],
  dayRateVatIncluded: number,
  careerYears: number,
): StandardComparison | null {
  const grade = gradeFromYears(careerYears);
  const valid = lines.filter((l) => l.days !== null && l.days > 0) as { days: number; field: DesignField }[];
  const days = valid.reduce((s, l) => s + l.days, 0);
  if (days === 0) return null;

  const laborCost = valid.reduce((s, l) => s + l.days * WAGE_2026[l.field][grade], 0);
  const daysByField = new Map<DesignField, number>();
  valid.forEach((l) => daysByField.set(l.field, (daysByField.get(l.field) ?? 0) + l.days));
  const mainField = [...daysByField.entries()].sort((a, b) => b[1] - a[1])[0][0];
  const dayWage = WAGE_2026[mainField][grade];

  const myDayRate = Math.round(dayRateVatIncluded / (1 + VAT_RATE));
  const myTotal = days * myDayRate;
  const standardTotal = {
    min: laborCost * STANDARD_MULTIPLIER.min,
    max: laborCost * STANDARD_MULTIPLIER.max,
  };

  return {
    grade,
    careerYears,
    days,
    mainField,
    dayWage,
    dayStandard: { min: dayWage * STANDARD_MULTIPLIER.min, max: dayWage * STANDARD_MULTIPLIER.max },
    myDayRate,
    standardTotal,
    myTotal,
    percentBelowMin: Math.round((1 - myTotal / standardTotal.min) * 100),
  };
}
