"use client";

import { useI18n } from "@/i18n";
import { LETTER_PHASE, PhaseLetter } from "@/lib/analysis";
import { PHASE_COLORS } from "@/types/cyclone";

/** Phases of life in order ("IGMD"), as coloured boxes with the names on hover. */
export default function Sequence({ code, wrap = false }: { code: string; wrap?: boolean }) {
  const { t } = useI18n();
  const names = [...code].map((l) => t.phases[LETTER_PHASE[l as PhaseLetter]]);
  return (
    <span className={`inline-flex gap-0.5 ${wrap ? "flex-wrap" : ""}`} title={names.join(" → ")} role="img" aria-label={names.join(", ")}>
      {[...code].map((l, i) => (
        <span key={i} className="w-3.5 h-3.5 rounded-sm border border-black/10" style={{ background: PHASE_COLORS[LETTER_PHASE[l as PhaseLetter]] }} />
      ))}
    </span>
  );
}
