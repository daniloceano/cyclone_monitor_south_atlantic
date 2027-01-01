"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { InstitutionLogosBanner } from "@/components/InstitutionLogos";
import LanguageSwitch from "@/components/LanguageSwitch";
import { useI18n } from "@/i18n";
import type { AboutMessages } from "@/i18n/en/about";
import { loadCatalogueStats, loadSources } from "@/lib/dataLoader";
import { DOWNLOADS } from "@/lib/download";
import type { CatalogueStats, SourceEntry, SourcesRegistry } from "@/types/cyclone";

/** Registry keys shown in each group, in order (texts in i18n, about.groups). */
const SOURCE_GROUPS: { group: keyof AboutMessages["groups"]; keys: string[] }[] = [
  { group: "tracking", keys: ["catalogue", "tracking_method", "natural_earth", "genesis_regions"] },
  { group: "lec", keys: ["tracks_lec", "lec_method"] },
  { group: "cps", keys: ["cyclone_phase_space"] },
  {
    group: "phases",
    keys: ["lifecycle_phases", "explosive_deepening", "goes16_abi", "gridsat_b1", "era5", "era5_fields", "era5_ocean", "climate_modes", "sedimentary_basins"],
  },
  { group: "notable", keys: ["notable_navy", "notable_catarina", "notable_ibtracs", "cps_notable"] },
];

export default function AboutPage() {
  const { t, m } = useI18n();
  const a = m.about;
  // Provenance is rendered from data/metadata/sources.json rather than written
  // out here, so a DOI cannot be corrected in the registry and stay wrong on
  // this page.
  const [sources, setSources] = useState<SourcesRegistry | null>(null);
  useEffect(() => {
    loadSources().then(setSources);
  }, []);
  // Both parts stay in the page (search, printing, no JavaScript); the address keeps the open one.
  const [view, setView] = useState<"data" | "methods">("data");
  useEffect(() => {
    const read = () => {
      const h = window.location.hash;
      if (h === "#methods") setView("methods");
      else if (h === "#data" || h === "#catalogue") setView("data");
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  const part = (v: typeof view) => (view === v ? "space-y-12" : "hidden print:block print:space-y-12");

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Header */}
      <header className="flex-shrink-0 h-12 bg-white border-b border-gray-200 flex items-center px-4 gap-4 z-10 shadow-sm">
        <div className="flex items-center gap-2 min-w-0">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="w-5 h-5 text-blue-600 flex-shrink-0"
          >
            <path strokeLinecap="round" d="M12 3C7 3 3 7 3 12s4 9 9 9 9-4 9-9" />
            <path strokeLinecap="round" d="M12 7.5C9.5 7.5 7.5 9.5 7.5 12S9.5 16.5 12 16.5" />
            <circle cx="12" cy="12" r="1.5" />
          </svg>
          <span className="text-sm font-semibold text-gray-900 truncate">
            {t.siteName}
          </span>
        </div>

        <div className="flex-1" />

        <nav className="flex items-center gap-4 text-sm">
          <Link
            href="/"
            className="text-gray-500 hover:text-gray-700 transition whitespace-nowrap"
          >
            {a.back}
          </Link>
          <Link href="/analysis" className="hidden sm:inline text-gray-500 hover:text-gray-700 transition">
            {m.analysis.title}
          </Link>
          <span className="text-blue-600 font-medium">{a.here}</span>
          <LanguageSwitch />
        </nav>
      </header>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-6 py-10 space-y-12">
          {/* Institutions (logos at the top of the page, visible on every screen size) */}
          <InstitutionLogosBanner />

          {/* Title section */}
          <section className="text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-3">{a.title}</h1>
            <p className="text-gray-600 max-w-2xl mx-auto">{a.intro}</p>
          </section>

          <div className="flex justify-center gap-2 print:hidden" role="tablist">
            {(["data", "methods"] as const).map((v) => (
              <button
                key={v}
                role="tab"
                aria-selected={view === v}
                onClick={() => {
                  setView(v);
                  window.history.replaceState(null, "", `#${v}`);
                }}
                className={`px-6 py-2 text-sm font-medium rounded-md border transition ${
                  view === v ? "bg-blue-600 text-white border-blue-600" : "bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
                }`}
                data-testid={`about-${v}`}
              >
                {a.views[v]}
              </button>
            ))}
          </div>

          <div className={part("data")}>
          {/* Data Sources */}
          <section>
            <SectionTitle className="mb-2">{a.sourcesTitle}</SectionTitle>
            <p className="text-sm text-gray-500 mb-4">
              {a.sourcesIntro((text) => (
                <a href="#references" className="text-blue-600 hover:underline">
                  {text}
                </a>
              ))}
            </p>
            <div className="space-y-3">
              {SOURCE_GROUPS.map(({ group, keys }) => (
                <DataSourceGroup
                  key={group}
                  title={a.groups[group].title}
                  lead={a.groups[group].lead}
                  entries={keys.map((key) => ({
                    key,
                    label: a.entries[key] ?? key,
                    entry: sources?.sources?.[key] ?? null,
                  }))}
                />
              ))}
            </div>
          </section>

          {/* Catalogue and coverage (front CM-04) */}
          <CatalogueCoverage />
          </div>

          <div className={part("methods")}>
          <section>
            <SectionTitle>{a.extra.use.title}</SectionTitle>
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-5 text-sm text-gray-700 leading-relaxed" data-testid="site-use">
              {a.extra.use.content}
            </div>
          </section>

          <section>
            <SectionTitle className="mb-2">{a.extra.choices.title}</SectionTitle>
            <p className="text-sm text-gray-500 mb-4">{a.extra.choices.intro}</p>
            <div className="bg-white border border-gray-200 rounded-lg overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="hidden sm:table-header-group bg-gray-50 border-b border-gray-200">
                  <tr>
                    {a.extra.choices.columns.map((c) => (
                      <th key={c} className="text-left font-medium text-gray-600 px-4 py-2">{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-700">
                  {/* On a phone the three cells of a choice go one below the other. */}
                  {a.extra.choices.rows.map(([subject, choice, why]) => (
                    <tr key={subject} className="block sm:table-row align-top py-2 sm:py-0">
                      <th className="block sm:table-cell text-left font-medium text-gray-900 px-4 py-0.5 sm:py-2 sm:w-1/5">{subject}</th>
                      <td className="block sm:table-cell px-4 py-0.5 sm:py-2 sm:w-2/5">{choice}</td>
                      <td className="block sm:table-cell px-4 py-0.5 sm:py-2 text-gray-500">{why}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Methodology */}
          <section>
            <SectionTitle className="mb-2">{a.methodTitle}</SectionTitle>
            <p className="text-sm text-gray-500 mb-4">{a.methodIntro}</p>
            <div className="space-y-3">
              {[...a.extra.cards.filter((c) => DOWNLOADS || !c.download), ...a.methods].map((card) => (
                <Collapsible key={card.title} title={card.title}>
                  <div className="text-gray-600 text-sm leading-relaxed">{card.content}</div>
                </Collapsible>
              ))}
            </div>
          </section>

          {/* Limitations */}
          <section>
            <SectionTitle>{a.limitsTitle}</SectionTitle>
            <div className="bg-white border border-gray-200 rounded-lg p-5">
              <ul className="space-y-3 text-sm text-gray-700">
                {a.limits.map((item, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-gray-400">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
          </div>

          {/* References. Bibliographic data is not translated. */}
          <section id="references">
            <SectionTitle>{a.referencesTitle}</SectionTitle>
            <div className="bg-white border border-gray-200 rounded-lg p-5 space-y-4 text-sm">
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                {a.refDatasets}
              </p>
              <Reference
                authors="Couto de Souza, D., & Gramcianinov, C. B."
                year="2025"
                title="Southwestern Atlantic Cyclone Tracks and Semi-Lagrangian LEC diagnostics (1979–2020) [Data set]"
                journal="Zenodo"
                doi="10.5281/zenodo.18133432"
              />
              <Reference
                authors="Gramcianinov, C. B., Campos, R. M., de Camargo, R., Hodges, K. I., Guedes Soares, C., & Peliz, Á."
                year="2020"
                title="Atlantic extratropical cyclone tracks in 41 years of ERA5 and CFSR/CFSv2 databases, V4 [Data set]"
                journal="Mendeley Data"
                doi="10.17632/kwcvfr52hp.4"
              />

              <p className="text-xs font-medium uppercase tracking-wide text-gray-400 pt-2">
                {a.refMethods}
              </p>
              <Reference
                authors="Couto de Souza, D., da Silva Dias, P. L., Gramcianinov, C. B., & de Camargo, R."
                year="2024"
                title="New perspectives on South Atlantic storm track through an automatic method for detecting extratropical cyclones' lifecycle"
                journal="International Journal of Climatology"
                volume="44(10)"
                pages="3568–3588"
                doi="10.1002/joc.8566"
              />
              <Reference
                authors="De Souza, D. C., Silva Dias, P. L. D., Gramcianinov, C. B., & Camargo, R."
                year="2025"
                title="Lorenz Energy Cycle Climatology for the Southwestern Atlantic Cyclones"
                journal="Climate Dynamics"
                volume="63(11)"
                pages="1–26"
                doi="10.1007/s00382-024-07555-z"
              />
              <Reference
                authors="de Souza, D. C., da Silva Dias, P. L., Gramcianinov, C. B., & de Camargo, R."
                year="2025"
                title="Cyclophaser: A Python package for detecting extratropical cyclone life cycles"
                journal="Journal of Open Source Software"
                volume="10(108)"
                pages="7363"
                doi="10.21105/joss.07363"
              />
              <Reference
                authors="Gramcianinov, C. B., Hodges, K. I., & Camargo, R."
                year="2019"
                title="The properties and genesis environments of South Atlantic cyclones"
                journal="Climate Dynamics"
                volume="53(7)"
                pages="4115–4140"
                doi="10.1007/s00382-019-04778-7"
              />
              <Reference
                authors="Gramcianinov, C. B., Campos, R. M., de Camargo, R., Hodges, K. I., Guedes Soares, C., & Peliz, Á."
                year="2020"
                title="Atlantic extratropical cyclone tracks in 41 years of ERA5 and CFSR/CFSv2 databases"
                journal="Mendeley Data, V4"
                doi="10.17632/kwcvfr52hp.4"
              />
              <Reference
                authors="Hodges, K. I."
                year="1999"
                title="Adaptive constraints for feature tracking"
                journal="Monthly Weather Review"
                volume="127(6)"
                pages="1362–1373"
                doi="10.1175/1520-0493(1999)127<1362:ACFFT>2.0.CO;2"
              />
              <Reference
                authors="Lim, E.-P., & Simmonds, I."
                year="2002"
                title="Explosive cyclone development in the Southern Hemisphere and a comparison with Northern Hemisphere events"
                journal="Monthly Weather Review"
                volume="130(9)"
                pages="2188–2209"
                doi="10.1175/1520-0493(2002)130<2188:ECDITS>2.0.CO;2"
              />
              <Reference
                authors="Sanders, F., & Gyakum, J. R."
                year="1980"
                title="Synoptic-dynamic climatology of the “bomb”"
                journal="Monthly Weather Review"
                volume="108(10)"
                pages="1589–1606"
                doi="10.1175/1520-0493(1980)108<1589:SDCOT>2.0.CO;2"
              />
              <Reference
                authors="Lorenz, E. N."
                year="1955"
                title="Available potential energy and the maintenance of the general circulation"
                journal="Tellus"
                volume="7(2)"
                pages="157–167"
                doi="10.3402/tellusa.v7i2.8796"
              />
              <Reference
                authors="Hart, R. E."
                year="2003"
                title="A cyclone phase space derived from thermal wind and thermal asymmetry"
                journal="Monthly Weather Review"
                volume="131(4)"
                pages="585–616"
                doi="10.1175/1520-0493(2003)131<0585:ACPSDF>2.0.CO;2"
              />
              <Reference
                authors="Gozzo, L. F., da Rocha, R. P., Reboita, M. S., & Sugahara, S."
                year="2014"
                title="Subtropical cyclones over the southwestern South Atlantic: Climatological aspects and case study"
                journal="Journal of Climate"
                volume="27(22)"
                pages="8543–8562"
                doi="10.1175/JCLI-D-14-00149.1"
              />
              <Reference
                authors="Guishard, M. P., Evans, J. L., & Hart, R. E."
                year="2009"
                title="Atlantic subtropical storms. Part II: Climatology"
                journal="Journal of Climate"
                volume="22(13)"
                pages="3574–3594"
                doi="10.1175/2008JCLI2346.1"
              />
              <Reference
                authors="Gramcianinov, C. B., Campos, R. M., de Camargo, R., Hodges, K. I., Guedes Soares, C., & da Silva Dias, P. L."
                year="2020"
                title="Analysis of Atlantic extratropical storm tracks characteristics in 41 years of ERA5 and CFSR/CFSv2 databases"
                journal="Ocean Engineering"
                volume="216C"
                pages="108111"
                doi="10.1016/j.oceaneng.2020.108111"
              />
              <Reference
                authors="Hersbach, H., Bell, B., Berrisford, P., Hirahara, S., Horányi, A., Muñoz-Sabater, J., et al."
                year="2020"
                title="The ERA5 global reanalysis"
                journal="Quarterly Journal of the Royal Meteorological Society"
                volume="146(730)"
                pages="1999–2049"
                doi="10.1002/qj.3803"
              />
              <Reference
                authors="Rasp, S., Hoyer, S., Merose, A., Langmore, I., Battaglia, P., Russell, T., et al."
                year="2024"
                title="WeatherBench 2: A benchmark for the next generation of data-driven global weather models"
                journal="Journal of Advances in Modeling Earth Systems"
                volume="16"
                pages="e2023MS004019"
                doi="10.1029/2023MS004019"
              />
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400 pt-2">
                {a.refColours}
              </p>
              <Reference
                authors="Crameri, F."
                year="2018"
                title="Scientific colour maps (Version 9.0) [Software]"
                journal="Zenodo"
                doi="10.5281/zenodo.1243862"
              />
              <Reference
                authors="Crameri, F., Shephard, G. E., & Heron, P. J."
                year="2020"
                title="The misuse of colour in science communication"
                journal="Nature Communications"
                volume="11"
                pages="5444"
                doi="10.1038/s41467-020-19160-7"
              />
            </div>
            {a.refNotes.map((note, i) => (
              <p key={i} className="text-xs text-gray-400 mt-3 leading-relaxed">
                {note}
              </p>
            ))}
          </section>

          {/* Footer */}
          <footer className="text-center text-xs text-gray-400 pt-8 pb-4">
            <p>
              {a.footer}
            </p>
            <p className="mt-1">
              {a.code}{" "}
              <a
                href="https://github.com/daniloceano/cyclone_monitor_south_atlantic"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-500 hover:text-blue-600 transition"
              >
                GitHub
              </a>
            </p>
          </footer>
        </div>
      </main>
    </div>
  );
}

// ─── Components ────────────────────────────────────────────────────────────────

/**
 * One thematic group of sources.
 *
 * Grouping is the point: several entries here share an origin (the tracks and
 * the energetics ship in one archive; the two wind heights are companion
 * releases by one author), and listing them as independent "sources" implied a
 * provenance that does not exist. The lead paragraph says what the information
 * is, where it comes from and what was done to it; the rows below carry the
 * formal identifiers.
 *
 * Every row is rendered from the provenance registry, so the DOIs on this page
 * cannot drift from the ones the pipeline records.
 */
function DataSourceGroup({
  title,
  lead,
  entries,
}: {
  title: string;
  lead: React.ReactNode;
  entries: { key: string; label: string; entry: SourceEntry | null }[];
}) {
  const { lang, m } = useI18n();
  const a = m.about;
  const present = entries.filter((e) => e.entry !== null);
  const anyPending = present.some((e) => e.entry?.pending);

  return (
    <Collapsible
      title={title}
      className={anyPending ? "border-amber-300" : "border-gray-200"}
      aside={
        <>
          {anyPending && (
            <span className="text-[12px] font-semibold uppercase tracking-wide
                             bg-amber-100 text-amber-800 border border-amber-300 rounded px-1.5 py-0.5">
              {a.unpublished}
            </span>
          )}
          {present.length > 0 && (
            <span className="text-xs text-gray-400">
              {a.sourceCount(present.length)}
            </span>
          )}
        </>
      }
    >
      <div className="text-gray-600 text-sm mb-4 leading-relaxed">{lead}</div>

      {present.length === 0 ? (
        <p className="text-sm text-gray-400 italic">{a.loadingSources}</p>
      ) : (
        <dl className="space-y-2.5 border-t border-gray-100 pt-3">
          {present.map(({ key, label, entry }) => (
            <div key={key} className="text-sm">
              <dt className="text-xs font-medium uppercase tracking-wide text-gray-400">
                {label}
              </dt>
              <dd className="text-gray-700">
                <span className="italic">{entry!.name}</span>
                {entry!.authors && entry!.authors.length > 0 && (
                  <span className="text-gray-500">
                    {" "}— {entry!.authors.join("; ")}
                    {entry!.year ? ` (${entry!.year})` : ""}
                  </span>
                )}
                {entry!.doi ? (
                  <>
                    {" "}
                    <a
                      href={entry!.url ?? `https://doi.org/${entry!.doi}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline whitespace-nowrap"
                    >
                      {entry!.doi}
                    </a>
                  </>
                ) : entry!.pending ? (
                  /* Unpublished: flag it, because the data cannot be obtained
                     from a public download and the result is not yet citable. */
                  <span className="block mt-1 text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-1.5 text-xs">
                    <span className="font-medium">{a.noDoi}</span>{" "}
                    {(lang === "en" && entry!.pending_note) || a.noDoiNote}
                  </span>
                ) : entry!.url ? (
                  /* Published but not DOI-minted — e.g. an agency data portal.
                     A link is the right identifier; the amber warning is not. */
                  <>
                    {" "}
                    <a
                      href={entry!.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline break-all"
                    >
                      {entry!.url.replace(/^https?:\/\//, "")}
                    </a>
                  </>
                ) : null}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </Collapsible>
  );
}

/**
 * Card that opens and closes (data groups: Danilo, 2026-12-18, front CM-09; methods:
 * 2026-12-24, front CM-16). A native <details> keeps every text in the page, for search,
 * printing and readers without JavaScript; only the visibility changes.
 */
function Collapsible({
  title,
  aside,
  className = "border-gray-200",
  children,
}: {
  title: string;
  aside?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <details className={`group bg-white border rounded-lg ${className}`}>
      <summary className="flex items-center justify-between gap-3 px-5 py-3.5 cursor-pointer select-none list-none [&::-webkit-details-marker]:hidden hover:bg-gray-50 rounded-lg">
        <span className="flex items-center gap-2">
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            className="w-4 h-4 flex-shrink-0 text-gray-400 transition-transform group-open:rotate-90"
          >
            <path d="M7 5l6 5-6 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <h3 className="font-semibold text-gray-900">{title}</h3>
        </span>
        {aside && <span className="flex items-center gap-2 flex-shrink-0">{aside}</span>}
      </summary>
      <div className="px-5 pb-5">{children}</div>
    </details>
  );
}

function SectionTitle({
  children,
  className = "mb-4",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h2 className={`text-xl font-semibold text-gray-900 border-b border-gray-200 pb-2 ${className}`}>
      {children}
    </h2>
  );
}

function Reference({
  authors,
  year,
  title,
  journal,
  volume,
  pages,
  doi,
}: {
  authors: string;
  year: string;
  title: string;
  journal: string;
  volume?: string;
  pages?: string;
  doi: string;
}) {
  return (
    <p className="text-gray-700 leading-relaxed">
      {authors} ({year}). {title}. <em>{journal}</em>
      {volume && `, ${volume}`}
      {pages && `, ${pages}`}.{" "}
      <a
        href={`https://doi.org/${doi}`}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-600 hover:underline"
      >
        https://doi.org/{doi}
      </a>
    </p>
  );
}

/**
 * What the catalogue contains and what each layer covers. Every number comes from
 * catalogue_stats.json, written with the data, so nothing here goes stale.
 */
function CatalogueCoverage() {
  const { m, f } = useI18n();
  const c = m.about.catalogue;
  const [stats, setStats] = useState<CatalogueStats | null>(null);
  useEffect(() => {
    loadCatalogueStats().then(setStats);
  }, []);
  const n = stats?.total_tracks ?? 0;
  const fmt = (v: number | undefined) => f.int(v ?? 0);
  const pct = (v: number | undefined) =>
    n > 0 ? `${fmt(v)} (${f.num(((v ?? 0) / n) * 100, 1)} %)` : "—";
  const row = (key: keyof typeof c.rows, count: string, step: string) => [
    c.rows[key][0],
    count,
    step,
    c.rows[key][1],
  ];
  const rows: string[][] = stats
    ? [
        row("track", pct(n), c.hourly),
        row("phases", pct(stats.with_phases), c.hourly),
        ...(stats.with_satellite ? [row("satellite", pct(stats.with_satellite), c.satelliteStep)] : []),
        row("lec", c.notShown, c.threeHourly),
        row("cps", pct(stats.with_cps), c.threeHourly),
        row("wind10", pct(stats.with_wind10), c.hourly),
      ]
    : [];
  return (
    <section id="catalogue">
      <SectionTitle>{c.title}</SectionTitle>
      <div className="text-gray-600 text-sm mb-4 leading-relaxed space-y-2">
        <p>
          {c.intro((text) => (
            <a
              href="https://github.com/daniloceano/south-atlantic-cyclone-catalogue"
              className="text-blue-600 hover:underline"
            >
              {text}
            </a>
          ))}
        </p>
        {stats && (
          <p>
            {c.build({
              total: fmt(n),
              first: stats.genesis_years[0],
              last: stats.genesis_years[1],
              ocean: fmt(stats.touches_south_atlantic),
              continent: fmt(stats.genesis_on_continent),
              both: fmt(stats.both_criteria),
              linked: fmt(stats.linked_old),
              step: stats.map_line_step_hours,
            })}
          </p>
        )}
      </div>
      {stats && (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  {c.columns.map((label) => (
                    <th key={label} className="text-left font-medium text-gray-600 px-4 py-2">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700">
                {rows.map((cells) => (
                  <tr key={cells[0]}>
                    {cells.map((cell, i) => (
                      <td key={i} className="px-4 py-2">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
