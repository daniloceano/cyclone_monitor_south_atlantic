"use client";

import { useState } from "react";
import Link from "next/link";

import InstitutionLogos from "@/components/InstitutionLogos";
import LanguageSwitch from "@/components/LanguageSwitch";
import { useI18n } from "@/i18n";

import type { DisplayVariable, DisplayVariableInfo } from "@/types/cyclone";

interface HeaderProps {
  displayVariable: DisplayVariable;
  availableVariables: DisplayVariable[];
  displayVariables: Partial<Record<DisplayVariable, DisplayVariableInfo>>;
  onDisplayVariableChange: (v: DisplayVariable) => void;
  /** Address that opens exactly this view. */
  getLink: () => string;
  /** Larger text, for a projector. */
  large: boolean;
  onLargeChange: (v: boolean) => void;
  /** Which page this header is on, and the address of the other one with the same filters. */
  page: "map" | "analysis";
  otherHref: string;
}

/**
 * Top bar. The display-variable selector sits here, in the space the period and
 * track count used to occupy, because it governs the whole view: the colour of
 * every track and the intensity filter follow from it.
 */
export default function Header({
  displayVariable,
  availableVariables,
  displayVariables,
  onDisplayVariableChange,
  getLink,
  large,
  onLargeChange,
  page,
  otherHref,
}: HeaderProps) {
  const { t, m } = useI18n();
  return (
    <header className="ui-scale flex-shrink-0 min-h-12 bg-white border-b border-gray-200 flex flex-wrap md:flex-nowrap items-center px-3 md:px-4 gap-x-3 md:gap-x-4 gap-y-1 py-1 md:py-0 z-10 shadow-sm">
      {/* Title */}
      <div className="flex items-center gap-2 min-w-0 sm:flex-1 md:flex-initial">
        {/* Spiral icon */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="w-5 h-5 text-blue-600 flex-shrink-0"
        >
          <path strokeLinecap="round" d="M12 3C7 3 3 7 3 12s4 9 9 9 9-4 9-9" />
          <path
            strokeLinecap="round"
            d="M12 7.5C9.5 7.5 7.5 9.5 7.5 12S9.5 16.5 12 16.5"
          />
          <circle cx="12" cy="12" r="1.5" />
        </svg>
        <span className="hidden sm:inline text-sm font-semibold text-gray-900 truncate">
          {t.siteName}
        </span>
      </div>

      {/* ── Display variable ──────────────────────────────────────────────── */}
      <div className="flex items-center gap-2 min-w-0 ">
        <span className="hidden lg:block text-xs text-gray-400 flex-shrink-0">
          {t.header.display}
        </span>
        <div
          className="flex items-center rounded-md border border-gray-200 bg-gray-50 p-0.5"
          role="group"
          aria-label={t.header.displayVariable}
        >
          {availableVariables.map((v) => {
            const info = displayVariables?.[v];
            const active = v === displayVariable;
            return (
              <button
                key={v}
                onClick={() => onDisplayVariableChange(v)}
                aria-pressed={active}
                title={
                  info
                    ? t.header.colourBy(t.vars[info.field].label, info.unit)
                    : undefined
                }
                className={`px-2.5 py-1 text-xs rounded transition whitespace-nowrap ${
                  active
                    ? "bg-white text-gray-900 shadow-sm font-medium"
                    : "text-gray-500 hover:text-gray-800"
                }`}
              >
                {/* Full name where there is room, short form on narrow screens */}
                <span className={large ? "hidden" : "hidden xl:inline"}>{info ? t.vars[info.field].label : v}</span>
                <span className={large ? "" : "xl:hidden"}>{info ? t.vars[info.field].short : v}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex-1" />

      <ShareButton getLink={getLink} />

      <button
        onClick={() => onLargeChange(!large)}
        aria-pressed={large}
        title={large ? t.header.normalText : t.header.largeText}
        aria-label={large ? t.header.normalText : t.header.largeText}
        className={`hidden md:block px-2 py-1 text-xs rounded border transition ${
          large ? "bg-blue-600 text-white border-blue-600" : "text-gray-600 border-gray-200 hover:bg-gray-50"
        }`}
        data-testid="large-text"
      >
        A+
      </button>

      {/* On a phone the pages take a line of their own. */}
      <nav className="order-last md:order-none basis-2/3 grow md:grow-0 md:basis-auto flex items-center -ml-2 md:ml-0 text-xs whitespace-nowrap">
        {(["map", "analysis"] as const).map((x) => {
          const label = x === "map" ? t.header.map : m.analysis.title;
          return x === page ? (
            <span key={x} aria-current="page" className="font-medium text-blue-700 px-2 py-1">
              {label}
            </span>
          ) : (
            <Link key={x} href={otherHref} className="text-gray-600 hover:text-blue-600 transition px-2 py-1 rounded hover:bg-gray-50" data-testid={`go-${x}`}>
              {label}
            </Link>
          );
        })}
        <Link href="/about" className="text-gray-600 hover:text-blue-600 transition px-2 py-1 rounded hover:bg-gray-50">
          {t.header.about}
        </Link>
      </nav>

      <div className="order-last md:order-none">
        <LanguageSwitch />
      </div>
      <InstitutionLogos />
    </header>
  );
}

/** Copies the direct link. Where the browser blocks the clipboard, says so. */
function ShareButton({ getLink }: { getLink: () => string }) {
  const { t } = useI18n();
  const [result, setResult] = useState<"done" | "fail" | null>(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(getLink());
      setResult("done");
    } catch {
      setResult("fail");
    }
    setTimeout(() => setResult(null), 3000);
  };
  return (
    <button
      onClick={copy}
      title={t.header.shareHint}
      className="px-2 py-1 text-xs rounded border border-gray-200 text-gray-600 hover:bg-gray-50 transition whitespace-nowrap"
      data-testid="copy-link"
    >
      {result === "done" ? t.header.shareDone : result === "fail" ? t.header.shareFail : t.header.share}
    </button>
  );
}
