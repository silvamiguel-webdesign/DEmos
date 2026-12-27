"use client";
import { useState } from "react";

type Point = { label: string; value: number; detail?: string };

/** Uma só série, uma só cor. Tem valor ao passar o rato ou focar, e tabela equivalente. */
export function BarChart({ title, unit, data, max }: { title: string; unit: [string, string]; data: Point[]; max?: number }) {
  const [active, setActive] = useState<number | null>(null);
  const top = max ?? Math.max(4, ...data.map((d) => d.value));
  const shown = active === null ? null : data[active];
  const text = (p: Point) => `${p.value} ${p.value === 1 ? unit[0] : unit[1]}`;
  return (
    <figure>
      <figcaption className="flex min-h-6 flex-wrap justify-between gap-x-4 text-sm">
        <span className="font-semibold text-navy">{title}</span>
        <span aria-live="polite" className="text-muted">
          {shown ? <><strong className="text-ink">{text(shown)}</strong> · {shown.detail ?? shown.label}</> : null}
        </span>
      </figcaption>
      <div className="mt-3 flex gap-2">
        <div aria-hidden className="flex h-40 flex-col justify-between text-right text-xs text-muted tabular-nums"><span>{top}</span><span>0</span></div>
        <div className="min-w-0 flex-1">
          <div className="flex h-40 items-stretch justify-start border-t border-b border-line" onMouseLeave={() => setActive(null)}>
            {data.map((d, i) => (
              <button
                key={i}
                type="button"
                aria-label={`${d.detail ?? d.label}: ${text(d)}`}
                onMouseEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                onClick={() => setActive(i)}
                className="flex max-w-16 flex-1 items-end justify-center px-px focus-visible:outline-offset-[-3px]"
              >
                <span
                  className={`block w-full max-w-6 rounded-t-[4px] ${active === null || active === i ? "bg-electric" : "bg-electric/45"}`}
                  style={{ height: `${(Math.min(d.value, top) / top) * 100}%` }}
                />
              </button>
            ))}
          </div>
          {data.length > 1 ? (
            <div aria-hidden className="mt-1.5 flex justify-between text-xs text-muted"><span>{data[0]!.label}</span><span>{data.at(-1)!.label}</span></div>
          ) : null}
        </div>
      </div>
      <details className="mt-3 text-sm">
        <summary className="text-muted hover:text-navy">Ver em tabela</summary>
        <div className="mt-2 max-h-56 overflow-auto">
          <table className="w-full text-left">
            <tbody>
              {data.map((d, i) => (
                <tr key={i} className="border-t border-line"><td className="py-1.5 pr-4">{d.detail ?? d.label}</td><td className="py-1.5 text-right tabular-nums">{d.value}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
