/**
 * Logos of the MASTER laboratory (IAG-USP) and of the project, shown in the top bar.
 *
 * Plain <img> on purpose: the static export cannot use the Next.js image optimiser,
 * and next/link-style base-path handling does not apply to <img>, so the base path
 * (e.g. /monitor on MASTER, empty on Vercel) is added here.
 */
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function InstitutionLogos() {
  return (
    <div className="hidden sm:flex items-center gap-3 flex-shrink-0">
      <img
        src={`${BASE}/logos/meteo-oceanografia.png`}
        alt="Metodologias em Meteo-Oceanografia aplicadas à indústria de O&G e energias renováveis"
        title="Metodologias em Meteo-Oceanografia aplicadas à indústria de O&G e energias renováveis"
        className="h-9 w-9"
      />
      <img
        src={`${BASE}/logos/master.png`}
        alt="MASTER — Meteorologia Aplicada a Sistemas de Tempo Regionais (IAG-USP)"
        title="MASTER — Meteorologia Aplicada a Sistemas de Tempo Regionais (IAG-USP)"
        className="h-8 w-auto"
      />
    </div>
  );
}
