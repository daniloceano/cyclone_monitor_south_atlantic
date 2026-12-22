"use client";

import { useI18n } from "@/i18n";

/** Visible Portuguese / English switch; the choice is remembered (see i18n). */
export default function LanguageSwitch() {
  const { lang, setLang, t } = useI18n();
  return (
    <div
      className="flex items-center rounded-md border border-gray-200 bg-gray-50 p-0.5 flex-shrink-0"
      role="group"
      aria-label={t.language}
      data-testid="language-switch"
    >
      {(["pt", "en"] as const).map((l) => (
        <button
          key={l}
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          lang={l === "pt" ? "pt-BR" : "en"}
          title={l === "pt" ? "Português" : "English"}
          className={`px-2 py-1 text-xs rounded transition ${
            lang === l
              ? "bg-white text-gray-900 shadow-sm font-medium"
              : "text-gray-500 hover:text-gray-800"
          }`}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
