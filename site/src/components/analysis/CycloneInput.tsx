"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/i18n";

/** Field for the number of a cyclone; tells when there is none with it. */
export default function CycloneInput({
  value, onChange, known, label, testId,
}: {
  value: number | null;
  onChange: (id: number | null) => void;
  known: (id: number) => boolean;
  label: string;
  testId?: string;
}) {
  const { m } = useI18n();
  const [text, setText] = useState(value ? String(value) : "");
  // A number that comes from elsewhere (address, another button) replaces what was typed.
  useEffect(() => {
    if (value) setText(String(value));
  }, [value]);
  const complete = /^\d{8}$/.test(text);
  const unknown = complete && !known(Number(text));
  return (
    <div>
      <label className="inline-flex items-center gap-2 text-xs text-gray-600">
        {label}
        <input
          inputMode="numeric"
          value={text}
          placeholder="19880123"
          onChange={(e) => {
            const s = e.target.value.replace(/\D/g, "").slice(0, 8);
            setText(s);
            onChange(s.length === 8 && known(Number(s)) ? Number(s) : null);
          }}
          className="w-28 px-2 py-1 text-sm tabular-nums border border-gray-300 rounded bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
          data-testid={testId}
        />
      </label>
      {unknown && <p role="alert" className="text-xs text-red-700 mt-1">{m.analysis.compare.unknown}</p>}
    </div>
  );
}
