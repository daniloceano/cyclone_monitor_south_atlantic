"use client";

/** Choice of the phases of El Niño / La Niña and of SAM (lib/modes.ts), for the filter panel. */

import { useI18n } from "@/i18n";
import { toggleValue } from "@/lib/filters";
import { EL_NINO, LA_NINA, ModeCode } from "@/lib/modes";

export interface ModesControl {
  /** Months of the data in any of the given phases. */
  months: (codes: string[]) => number;
  /** Puts the first phases in group A and the second in group B, and keeps the other filters. */
  onCompare: (a: ModeCode[], b: ModeCode[]) => void;
}

const COMPARE: { key: "enso" | "sam"; a: ModeCode[]; b: ModeCode[] }[] = [
  { key: "enso", a: EL_NINO, b: LA_NINA },
  { key: "sam", a: ["sp"], b: ["sm"] },
];

export default function ModesFilter({ value, onChange, control }: { value: string[]; onChange: (v: string[]) => void; control: ModesControl }) {
  const { t, f } = useI18n();
  const a = t.filters.modes;
  const chip = (code: ModeCode) => (
    <button key={code} aria-pressed={value.includes(code)} onClick={() => onChange(toggleValue(value, code))} data-testid={`mode-${code}`}
      className={`flex-1 text-xs px-1.5 py-1 rounded leading-tight ${value.includes(code) ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
      {a.short[code]}
      <span className={`block text-[11px] ${value.includes(code) ? "text-white/80" : "text-gray-400"}`}>{a.months(f.int(control.months([code])))}</span>
    </button>
  );
  const all = (name: string, codes: ModeCode[]) => {
    const on = codes.every((c) => value.includes(c));
    return (
      <div className="flex items-center justify-between text-xs text-gray-700 mt-1.5 mb-0.5">
        <span className="font-medium">{name}</span>
        <button className="text-[11px] text-blue-700 hover:underline" aria-pressed={on} data-testid={`mode-all-${codes[0][0]}`}
          onClick={() => onChange([...value.filter((c) => !codes.includes(c as ModeCode)), ...(on ? [] : codes)])}>
          {on ? a.none : a.any}
        </button>
      </div>
    );
  };
  return (
    <div>
      <p className="text-[12px] text-gray-400 leading-tight">{a.note}</p>
      {all(a.nino, EL_NINO)}
      <div className="flex gap-1">{EL_NINO.map(chip)}</div>
      {all(a.nina, LA_NINA)}
      <div className="flex gap-1">{LA_NINA.map(chip)}</div>
      <div className="flex mt-1.5">{chip("en")}</div>
      <p className="text-xs font-medium text-gray-700 mt-2.5 mb-0.5">{a.sam}</p>
      <p className="text-[12px] text-gray-400 leading-tight mb-1">{a.samNote}</p>
      <div className="flex gap-1">{(["sp", "s0", "sm"] as const).map(chip)}</div>
      <p className="text-xs font-medium text-gray-700 mt-2.5 mb-1">{a.compare}</p>
      <div className="flex flex-col gap-1">
        {COMPARE.map((c) => (
          <button key={c.key} onClick={() => control.onCompare(c.a, c.b)} data-testid={`mode-compare-${c.key}`}
            className="text-xs text-left px-2 py-1 rounded border border-gray-300 hover:bg-gray-50 text-gray-700">
            {a.pairs[c.key]}
          </button>
        ))}
      </div>
    </div>
  );
}
