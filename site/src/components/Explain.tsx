"use client";

import { useI18n } from "@/i18n";
import type { Messages } from "@/i18n";

export type ExplainTopic = keyof Messages["explain"]["topics"];

/** "What am I seeing?" of one chart or layer: closed by default, text in i18n/explain. */
export default function Explain({
  topic,
  className = "",
  overlay = false,
}: {
  topic: ExplainTopic;
  className?: string;
  /** Text laid over what follows, for map cards that have no room to grow. */
  overlay?: boolean;
}) {
  const { m } = useI18n();
  return (
    <details className={`text-xs ${overlay ? "relative" : ""} ${className}`} data-testid={`explain-${topic}`}>
      <summary className="cursor-pointer select-none list-none [&::-webkit-details-marker]:hidden inline-flex items-center gap-1 text-blue-700 hover:underline">
        <span
          aria-hidden="true"
          className="w-4 h-4 rounded-full border border-blue-300 bg-blue-50 text-[11px] font-semibold flex items-center justify-center"
        >
          ?
        </span>
        {m.explain.title}
      </summary>
      <div
        className={`mt-1.5 space-y-1.5 rounded-md bg-blue-50 border border-blue-100 px-2.5 py-2 text-slate-700 leading-relaxed whitespace-normal ${
          overlay ? "absolute inset-x-0 top-full z-10 shadow-lg max-h-[40dvh] overflow-y-auto" : ""
        }`}
      >
        {m.explain.topics[topic].map((text) => (
          <p key={text}>{text}</p>
        ))}
      </div>
    </details>
  );
}
