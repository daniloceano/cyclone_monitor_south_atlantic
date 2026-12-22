"use client";

/**
 * Languages of the site (front CM-12): Portuguese and English.
 *
 * One folder per language holds every visible text (i18n/en, i18n/pt); components
 * hold none. English defines the shape and TypeScript checks that Portuguese fills
 * it, so a missing translation fails the build instead of showing a hole.
 *
 * Which language is used, in this order: `lang` in the address (a shared link), the
 * reader's last choice (localStorage), the browser's language (Portuguese when it is
 * any variety of Portuguese, otherwise English). The static HTML is in English; the
 * choice is applied on the first effect in the browser.
 *
 * Numbers and dates follow the language (decimal comma in Portuguese) through the
 * formatters `f`; stored values are never changed.
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { en } from "./en";
import { pt } from "./pt";

export type Lang = "en" | "pt";
export type Messages = typeof en;

const MESSAGES: Record<Lang, Messages> = { en, pt };
const LOCALES: Record<Lang, string> = { en: "en-US", pt: "pt-BR" };
const STORAGE_KEY = "cyclone-monitor-lang";

export const isLang = (v: unknown): v is Lang => v === "en" || v === "pt";

function makeFormatters(lang: Lang) {
  const t = MESSAGES[lang].ui;
  const cache = new Map<string, Intl.NumberFormat>();
  const nf = (digits: number, grouping: boolean) => {
    const key = `${digits}|${grouping}`;
    let f = cache.get(key);
    if (!f) {
      f = new Intl.NumberFormat(LOCALES[lang], {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
        useGrouping: grouping,
      });
      cache.set(key, f);
    }
    return f;
  };
  /** Fixed number of decimals, no thousands separator. */
  const num = (v: number, digits = 2) => nf(digits, false).format(v);
  /** Counts, with thousands separator. */
  const int = (v: number) => nf(0, true).format(v);
  const pad = (v: number) => String(v).padStart(2, "0");
  return {
    num,
    int,
    /** "15 Mar 2001 06:00 UTC". Stored times have no zone and are UTC. */
    datetime(iso: string): string {
      const d = new Date(/(Z|[+-]\d\d:?\d\d)$/.test(iso) ? iso : `${iso}Z`);
      if (isNaN(d.getTime())) return iso;
      return `${pad(d.getUTCDate())} ${t.months[d.getUTCMonth()]} ${d.getUTCFullYear()} ${pad(
        d.getUTCHours()
      )}:${pad(d.getUTCMinutes())} UTC`;
    },
    lat: (v: number, digits = 2) => `${num(Math.abs(v), digits)}° ${v < 0 ? t.hemis.s : t.hemis.n}`,
    lon: (v: number, digits = 2) => `${num(Math.abs(v), digits)}° ${v < 0 ? t.hemis.w : t.hemis.e}`,
    /**
     * Central relative vorticity (850 hPa, T42). Stored as a magnitude, positive for
     * Southern-Hemisphere cyclones; the sign is not altered here.
     */
    vorticity: (v: number) => `${num(v, 3)} × 10⁻⁵ s⁻¹`,
    /** Value with its unit, or a dash when the cyclone has none. */
    value(v: number | undefined | null, info: { unit: string; decimals: number } | null): string {
      if (v === undefined || v === null || !Number.isFinite(v)) return "—";
      return `${num(v, info?.decimals ?? 2)} ${info?.unit ?? ""}`.trim();
    },
    duration(hours: number): string {
      const d = Math.floor(hours / 24);
      const h = hours % 24;
      if (d === 0) return `${h} h`;
      if (h === 0) return `${d} d`;
      return `${d} d ${h} h`;
    },
    month: (m: number) => t.months[m - 1] ?? String(m),
  };
}

export type Formatters = ReturnType<typeof makeFormatters>;

interface I18n {
  lang: Lang;
  setLang: (l: Lang) => void;
  /** Interface texts. */
  t: Messages["ui"];
  /** Every text group of the language (interface, About page, …). */
  m: Messages;
  f: Formatters;
}

const I18nContext = createContext<I18n | null>(null);

function initialLang(): Lang {
  const fromUrl = new URLSearchParams(window.location.search).get("lang");
  if (isLang(fromUrl)) return fromUrl;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (isLang(stored)) return stored;
  } catch {
    // Storage blocked (private browsing): fall through to the browser language.
  }
  return window.navigator.language?.toLowerCase().startsWith("pt") ? "pt" : "en";
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => setLangState(initialLang()), []);

  useEffect(() => {
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
    document.title = MESSAGES[lang].ui.siteName;
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      window.localStorage.setItem(STORAGE_KEY, l);
    } catch {
      // Storage blocked: the choice lasts for this visit only.
    }
    // Keep a shared address consistent with what is on screen.
    const url = new URL(window.location.href);
    if (url.searchParams.has("lang")) {
      url.searchParams.set("lang", l);
      window.history.replaceState(window.history.state, "", url);
    }
  }, []);

  const value = useMemo<I18n>(
    () => ({ lang, setLang, t: MESSAGES[lang].ui, m: MESSAGES[lang], f: makeFormatters(lang) }),
    [lang, setLang]
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n outside I18nProvider");
  return ctx;
}

/** Name coming from the data files, translated when the language has it. */
export const named = (table: Record<string, string>, key: string) => table[key] ?? key;
