"use client";

/**
 * Side panel of the gallery of notable cyclones (front CM-12): the list of cases, or one
 * case with its text, published values and source.
 */

import { useMemo } from "react";
import { CASE_STUDIES, NotableCase, NotableData, caseExtremes, classStyle, useNotableCps } from "@/lib/notable";
import { CPS_CLASS_COLORS } from "@/types/cyclone";
import { useI18n } from "@/i18n";
import Explain from "./Explain";
import HartPhaseDiagram from "./HartPhaseDiagram";

interface Props {
  data: NotableData | null;
  failed: boolean;
  selected: NotableCase | null;
  index: number;
  /** Last date of the catalogue, to say which cases are later than it. */
  catalogueEnd: string;
  onSelect: (c: NotableCase | null) => void;
  onPick: (i: number) => void;
  /** Search the catalogue near this case. */
  onFind: (c: NotableCase) => void;
}

export default function NotableCasesPanel(props: Props) {
  const { data, failed, selected, onSelect } = props;
  const t = useI18n().m.cases;
  if (failed) return <p className="p-4 text-sm text-red-700">{t.failed}</p>;
  if (!data) return <p className="p-4 text-sm text-gray-500">{t.loading}</p>;
  if (selected) return <CaseDetail {...props} data={data} c={selected} />;

  return (
    <div className="p-4" data-testid="case-list">
      <p className="text-sm text-gray-700 leading-relaxed">{t.intro}</p>
      <p className="mt-1 text-xs text-gray-500">{t.separate}</p>
      <Explain topic="cases" className="mt-2" />
      <ul className="mt-3 divide-y divide-gray-100 border-y border-gray-100">
        {data.cases.map((c) => (
          <li key={c.id}>
            <button
              onClick={() => onSelect(c)}
              className="w-full text-left py-2 px-1 hover:bg-blue-50 transition flex items-center gap-3"
            >
              <ClassStrip c={c} />
              <span className="flex-1 text-sm font-medium text-gray-900">{c.name}</span>
              <span className="text-xs text-gray-500 tabular-nums">{c.year}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The published classes in order, as a small coloured strip. */
function ClassStrip({ c }: { c: NotableCase }) {
  return (
    <span className="flex w-14 h-2.5 rounded overflow-hidden flex-shrink-0" aria-hidden="true">
      {c.points.map((p, i) => (
        <span key={i} className="flex-1" style={{ background: classStyle(p.c).color }} />
      ))}
    </span>
  );
}

function CaseDetail({
  data,
  c,
  index,
  catalogueEnd,
  onSelect,
  onPick,
  onFind,
}: Props & { data: NotableData; c: NotableCase }) {
  const { m, f } = useI18n();
  const t = m.cases;
  const text = t.texts[c.id];
  const source = data.sources[c.source];
  const { wind, pressure } = caseExtremes(c);
  const first = c.points[0];
  const last = c.points[c.points.length - 1];
  const later = first.t > catalogueEnd;
  const cps = useNotableCps(true);
  const phase = useMemo(() => {
    const published = new Set(c.points.map((p) => p.t));
    return (cps.data?.[c.id] ?? []).map((p) => ({
      date: p.t,
      cps_B: p.b,
      cps_VTL: p.l,
      cps_VTU: p.u,
      cps_class: p.c,
      cps_original: published.has(p.t),
    }));
  }, [cps.data, c]);
  const cpsClass = new Map(phase.map((p) => [p.date, p.cps_class]));
  /** Published knots, also in km/h for readers outside meteorology. */
  const windText = t.knots(
    wind.wind,
    wind.wind
      .split("/")
      .map((v) => f.num(Math.round((Number(v) * 1.852) / 5) * 5, 0))
      .join("/")
  );

  return (
    <div className="p-4 space-y-4 text-sm" data-testid="case-detail">
      <div>
        <button onClick={() => onSelect(null)} className="text-xs text-blue-700 hover:underline">
          {t.back}
        </button>
        <h2 className="mt-1 text-lg font-semibold text-gray-900">
          {c.name} <span className="font-normal text-gray-500">({c.year})</span>
        </h2>
      </div>

      {text && <p className="text-gray-800 leading-relaxed">{text.text}</p>}
      <Explain topic="cases" />
      {text?.debate && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
          <h3 className="text-xs font-semibold text-amber-900">{t.debate}</h3>
          <p className="mt-0.5 text-xs text-amber-950 leading-relaxed">{text.debate}</p>
        </div>
      )}

      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
        <dt className="text-gray-500">{t.period}</dt>
        <dd className="text-gray-900">
          {f.datetime(first.t)} – {f.datetime(last.t)}
        </dd>
        <dt className="text-gray-500">{t.maxWind}</dt>
        <dd className="text-gray-900">{windText}</dd>
        <dt className="text-gray-500">{t.minPressure}</dt>
        <dd className="text-gray-900">{pressure ? `${pressure.p} hPa` : t.noPressure}</dd>
      </dl>

      <div className="border border-gray-200 rounded-lg px-3 py-2 text-xs text-gray-600 space-y-2">
        <p>{t.layers}</p>
        {later ? (
          <p>{t.afterCatalogue(f.datetime(catalogueEnd).split(" ").slice(0, 3).join(" "))}</p>
        ) : (
          <>
            <button
              onClick={() => onFind(c)}
              className="w-full rounded-md bg-blue-600 hover:bg-blue-700 text-white font-medium px-3 py-2 transition"
              data-testid="case-find"
            >
              {t.find}
            </button>
            <p className="text-gray-500">{t.findNote}</p>
          </>
        )}
      </div>

      <div>
        <h3 className="text-xs font-semibold text-gray-700">
          {t.table} <span className="font-normal text-gray-500">({t.positions(String(c.points.length))})</span>
        </h3>
        <div className="mt-1 max-h-72 overflow-auto border border-gray-200 rounded-lg">
          <table className="w-full text-[11px] tabular-nums">
            <thead className="sticky top-0 bg-gray-50 text-gray-500 text-left">
              <tr>
                <th className="px-1.5 py-1 font-medium">{t.columns.time}</th>
                <th className="px-1.5 py-1 font-medium">{t.columns.cls}</th>
                <th className="px-1.5 py-1 font-medium">{t.columns.cps}</th>
                <th className="px-1.5 py-1 font-medium text-right">{t.columns.wind}</th>
                <th className="px-1.5 py-1 font-medium text-right">{t.columns.pressure}</th>
              </tr>
            </thead>
            <tbody>
              {c.points.map((p, i) => (
                <tr
                  key={p.t}
                  onClick={() => onPick(i)}
                  className={`cursor-pointer border-t border-gray-100 ${
                    i === index ? "bg-blue-100" : "hover:bg-gray-50"
                  }`}
                >
                  <td className="px-1.5 py-1 whitespace-nowrap">
                    {f.datetime(p.t).replace(/ \d{4} /, " ").replace(/ UTC$/, "")}
                  </td>
                  <td className="px-1.5 py-1" title={t.original(p.orig)}>
                    <span style={{ color: classStyle(p.c).color }}>●</span> {t.classes[p.c]}
                  </td>
                  <td className="px-1.5 py-1 whitespace-nowrap">
                    <CpsClass name={cpsClass.get(p.t)} />
                  </td>
                  <td className="px-1.5 py-1 text-right">{p.wind}</td>
                  <td className="px-1.5 py-1 text-right">{p.p ?? "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-1 text-[11px] text-gray-500 leading-snug">
          {c.source === "notable_navy" ? t.windowNavy : t.windowOther} {t.cps.column}
        </p>
      </div>

      <div data-testid="case-cps">
        <h3 className="text-xs font-semibold text-gray-700">{t.cps.title}</h3>
        <p className="mt-0.5 mb-1 text-xs text-gray-600 leading-relaxed">{t.cps.lead}</p>
        <Explain topic="cps" className="mb-2" />
        {cps.failed ? (
          <p className="text-xs text-red-700">{t.cps.failed}</p>
        ) : (
          cps.data && (
            <HartPhaseDiagram
              timesteps={phase}
              selectedTimestep={c.points[index] ? { date: c.points[index].t } : null}
              onTimestepSelect={(p) => {
                const i = c.points.findIndex((q) => q.t === p.date);
                if (i >= 0) onPick(i);
              }}
              labels={t.cps.labels}
            />
          )
        )}
        <p className="mt-1 text-[11px] text-gray-500 leading-snug">{t.cps.method}</p>
      </div>

      <div className="text-xs text-gray-600 space-y-1">
        <h3 className="font-semibold text-gray-700">{t.source}</h3>
        <p>
          {source.authors?.join("; ")}
          {source.year ? ` (${source.year})` : ""}. <span className="italic">{t.sourceNames[c.source] ?? source.name}</span>. {t.locator(c.locator)}.{" "}
          <a href={c.url} target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:underline">
            {t.openSource}
          </a>
          {source.doi && <Doi doi={source.doi} />}
        </p>
        {CASE_STUDIES[c.id] && (
          <p>
            <span className="font-semibold text-gray-700">{t.studies}:</span>{" "}
            {CASE_STUDIES[c.id].map((s, i) => (
              <span key={s.doi}>
                {i > 0 && "; "}
                <a
                  href={`https://doi.org/${s.doi}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-700 hover:underline"
                >
                  {s.label}
                </a>
              </span>
            ))}
          </p>
        )}
        <p className="text-gray-500">{t.separate}</p>
      </div>
    </div>
  );
}

/** Class of the phase space at one published time; a dash when B could not be computed. */
function CpsClass({ name }: { name?: string }) {
  const { t, m } = useI18n();
  if (!name) return <>–</>;
  return (
    <>
      <span style={{ color: CPS_CLASS_COLORS[name] }}>●</span> {name === "unclassified" ? m.cases.cps.none : t.cpsStates[name]}
    </>
  );
}

const Doi = ({ doi }: { doi: string }) => (
  <>
    {" · "}
    <a
      href={`https://doi.org/${doi}`}
      target="_blank"
      rel="noopener noreferrer"
      className="text-blue-700 hover:underline"
    >
      doi:{doi}
    </a>
  </>
);
