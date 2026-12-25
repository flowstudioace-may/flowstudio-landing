import type { ReactNode } from "react";

export const INPUT = "mt-1.5 min-h-12 w-full rounded-xl border border-line bg-raised px-4 text-base outline-none focus:border-accent aria-invalid:border-danger";

type A11y = { id: string; "aria-invalid": boolean; "aria-describedby": string };

/** 이름, 칸, 안내가 한 묶음. 틀리면 안내 자리에 이유가 빨갛게 나와요 */
export default function Field({ name, label, note, error, good, onLeave, children }: { name: string; label: string; note?: string; error?: string; good?: boolean; onLeave?: () => void; children: (a11y: A11y) => ReactNode }) {
  const id = `join-${name}`;
  return (
    <div data-field={name} onBlur={onLeave}>
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": `${id}-note` })}
      <p id={`${id}-note`} aria-live="polite" className={`mt-1.5 min-h-5 text-sm ${error ? "font-medium text-danger" : good ? "font-medium text-accent-dark" : "text-soft"}`}>
        {error || note}
      </p>
    </div>
  );
}
