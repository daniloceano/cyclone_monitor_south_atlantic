"use client";

import { useState } from "react";
import { useI18n } from "@/i18n";
import { DOWNLOADS } from "@/lib/download";

/** Button that prepares a file, says so meanwhile and tells when it fails. Nothing while DOWNLOADS is off. */
export default function DownloadButton({
  label, title, onDownload, disabled = false, testId,
}: {
  label: string;
  title?: string;
  onDownload: () => Promise<void>;
  disabled?: boolean;
  testId?: string;
}) {
  const { m } = useI18n();
  const [state, setState] = useState<"idle" | "working" | "failed">("idle");
  const run = async () => {
    setState("working");
    try {
      await onDownload();
      setState("idle");
    } catch {
      setState("failed");
    }
  };
  if (!DOWNLOADS) return null;
  return (
    <span className="inline-flex flex-col gap-1">
      <button
        onClick={run}
        disabled={disabled || state === "working"}
        title={title}
        className="px-2 py-1 text-xs rounded border border-blue-200 text-blue-700 bg-white hover:bg-blue-50 disabled:opacity-50 text-left"
        data-testid={testId}
      >
        {/* Drawn, not a character: some fonts do not have the arrow. */}
        <svg viewBox="0 0 16 16" className="inline w-3.5 h-3.5 -mt-0.5 mr-1" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M8 2v8M4.5 7 8 10.5 11.5 7M3 13.5h10" />
        </svg>
        {state === "working" ? m.analysis.actions.working : label}
      </button>
      {state === "failed" && <span role="alert" className="text-xs text-red-700">{m.analysis.actions.failed}</span>}
    </span>
  );
}
