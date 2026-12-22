/**
 * Logos of the MASTER laboratory (IAG-USP) and of the project, shown in the top bar.
 *
 * Plain <img> on purpose: the static export cannot use the Next.js image optimiser,
 * and next/link-style base-path handling does not apply to <img>, so the base path
 * (e.g. /monitor on MASTER, empty in local development) is added here.
 */
import { useI18n } from "@/i18n";

/* eslint-disable @next/next/no-img-element -- static export: no image optimiser */
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const PROJECT = {
  src: `${BASE}/logos/meteo-oceanografia.png`,
  name: "Metodologias em Meteo-Oceanografia aplicadas à indústria de O&G e energias renováveis",
};
const LAB = {
  src: `${BASE}/logos/master.png`,
  name: "MASTER — Meteorologia Aplicada a Sistemas de Tempo Regionais (IAG-USP)",
};

export default function InstitutionLogos() {
  return (
    <div className="hidden sm:flex items-center gap-3 flex-shrink-0">
      <img
        src={PROJECT.src}
        alt={PROJECT.name}
        title={PROJECT.name}
        className="h-9 w-9"
      />
      <img
        src={LAB.src}
        alt={LAB.name}
        title={LAB.name}
        className="h-8 w-auto"
      />
    </div>
  );
}

/** Larger logos with names, for the top of the About page. */
export function InstitutionLogosBanner() {
  const { t } = useI18n();
  return (
    <section
      aria-label={t.institutions}
      className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-12"
    >
      {[PROJECT, LAB].map((logo) => (
        <figure key={logo.src} className="flex flex-col items-center gap-2 max-w-xs text-center">
          <img src={logo.src} alt={logo.name} className="h-20 w-auto" />
          <figcaption className="text-sm text-gray-600">{logo.name}</figcaption>
        </figure>
      ))}
    </section>
  );
}
