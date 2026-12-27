import { BOND_FROM, OPTIONS, type OptionId, type Options } from "@/lib/contract";
import Switch from "./Switch";

/** 켜고 끄는 조항 목록. autoBond: 보증보험이 금액에 따라 저절로 켜지는 중인지 */
export default function OptionList({ options, autoBond, onChange }: { options: Options; autoBond?: boolean; onChange: (id: OptionId, on: boolean) => void }) {
  return (
    <ul className="divide-y divide-line">
      {OPTIONS.map((o) => (
        <li key={o.id}>
          <label className="flex cursor-pointer items-start justify-between gap-4 py-4">
            <span>
              <span className="font-semibold">{o.label}</span>
              <span className="mt-1 block text-sm leading-relaxed text-soft">{options[o.id] ? o.on : o.off}</span>
              {o.id === "bond" && autoBond && <span className="mt-1 block text-sm text-accent-dark">{(BOND_FROM / 10_000).toLocaleString("ko-KR")}만 원 이상이면 저절로 켜져요.</span>}
            </span>
            <Switch checked={options[o.id]} onChange={(e) => onChange(o.id, e.target.checked)} />
          </label>
        </li>
      ))}
    </ul>
  );
}
