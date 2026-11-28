"use client";

import Link from "next/link";
import { ArrowLeft, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useExplorer } from "@/components/ExplorerProvider";
import {
  coordinates, formatSimilarity, metricLabel, scienceRequest,
  type DiscoveryCellDetails, type EarthCandidate, type EarthRegion,
} from "@/lib/science-api";

const skippedReasons: Record<string, string> = {
  incompatible_datum: "different vertical reference",
  unsupported_feature: "comparison data unavailable",
  missing_target_measurement: "measurement missing from selected cell",
  unsupported_scale: "no Earth data at a comparable scale",
};

const GLIM_LABELS: Record<string, string> = {
  ev: "Evaporites",
  mt: "Metamorphic rocks",
  pa: "Acid plutonic rocks",
  pb: "Basic plutonic rocks",
  pi: "Intermediate plutonic rocks",
  py: "Pyroclastic volcanics",
  sc: "Carbonate sedimentary rocks",
  sm: "Mixed sedimentary rocks",
  ss: "Siliciclastic sedimentary rocks",
  su: "Unconsolidated sediments",
  va: "Acid volcanic rocks",
  vb: "Basic volcanic (basalt) rocks",
  vi: "Intermediate volcanic rocks",
};

const ENV_DISPLAY: { feature: string; label: string; format: (val: number | string, unit: string) => string }[] = [
  { feature: "air_temperature_mean_c", label: "Annual mean air temp.", format: val => `${Number(val).toFixed(1)} °C` },
  { feature: "coldest_month_mean_air_temperature_c", label: "Coldest month mean", format: val => `${Number(val).toFixed(1)} °C` },
  { feature: "mean_precipitation_mm_day", label: "Mean precipitation", format: val => `${Number(val).toFixed(2)} mm/day` },
  { feature: "mean_wind_speed_10m_m_s", label: "10 m wind speed", format: val => `${Number(val).toFixed(2)} m/s` },
  { feature: "elevation_m", label: "Mean elevation (EGM2008)", format: val => `${Math.round(Number(val)).toLocaleString("en")} m` },
  { feature: "bare_cover_pct", label: "Bare / sparse cover", format: val => `${Number(val).toFixed(1)}%` },
  { feature: "earth_lithology_class", label: "GLiM rock class", format: val => {
    const code = String(val);
    return GLIM_LABELS[code] ? `${code} · ${GLIM_LABELS[code]}` : code;
  } },
];

function locationName(candidate: EarthCandidate, regions: EarthRegion[]) {
  const region = regions.find(item => item.id === candidate.region_id);
  return region
    ? region.name.replace(`${region.country}, `, "").replace(/ window$/i, "")
    : candidate.region_id.replaceAll("-", " ").replace(/\b\w/g, letter => letter.toUpperCase());
}

function SiteImage({ candidate, name }: { candidate: EarthCandidate; name: string }) {
  const [imageState, setImageState] = useState<"loading" | "ready" | "missing">("loading");
  const { lat, lon } = candidate.patch.point;
  return <figure className="earth-figure">
    <div className="earth-frame" data-image-state={imageState}>
      {/* The NASA mosaic is served by our existing image route. Its tile may be unavailable. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/api/earth-imagery?lat=${lat}&lon=${lon}`} alt={`Blue Marble satellite view surrounding ${name}`} onLoad={() => setImageState("ready")} onError={() => setImageState("missing")} />
      {imageState === "ready" ? <span className="earth-crosshair" aria-hidden="true" /> :
        <div className="earth-overview" role="img" aria-label={`Global Earth overview showing ${coordinates(candidate.patch.point)}`}>
          <span className="earth-marker" aria-hidden="true" style={{ left: `${(lon + 180) / 3.6}%`, top: `${(90 - lat) / 1.8}%` }} />
        </div>}
    </div>
    <figcaption><span>{coordinates(candidate.patch.point)}</span><span>{imageState === "ready" ? "NASA GIBS / Local mosaic" : "NASA SVS / Global overview"}</span></figcaption>
  </figure>;
}

export default function ResultsPage() {
  const { comparison } = useExplorer();
  const [regions, setRegions] = useState<EarthRegion[]>([]);
  const [index, setIndex] = useState(0);
  const [filterText, setFilterText] = useState("");
  const [countryFilter, setCountryFilter] = useState("all");
  const [cellDetails, setCellDetails] = useState<DiscoveryCellDetails | null>(null);
  const swipeStart = useRef<number | null>(null);

  const candidates = comparison?.candidates ?? [];
  const onePerRegion = new Set(candidates.map(c => c.region_id)).size === candidates.length;
  const allScores = candidates.map(c => c.similarity_index);

  const countries = Array.from(new Set(
    candidates.map(c => regions.find(r => r.id === c.region_id)?.country).filter((c): c is string => Boolean(c)),
  )).sort();

  const needle = filterText.trim().toLowerCase();
  const visibleEntries = candidates
    .map((item, rawIdx) => ({ item, rawIdx }))
    .filter(({ item }) => {
      const region = regions.find(r => r.id === item.region_id);
      if (countryFilter !== "all" && region?.country !== countryFilter) return false;
      if (!needle) return true;
      const label = `${locationName(item, regions)} ${region?.country ?? ""} ${item.region_id}`.toLowerCase();
      return label.includes(needle);
    });

  const selectedIndex = index < candidates.length ? index : 0;
  const candidate = candidates[selectedIndex];

  useEffect(() => {
    const controller = new AbortController();
    scienceRequest<EarthRegion[]>("regions", { signal: controller.signal }).then(setRegions).catch(() => {});
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!candidate) {
      setCellDetails(null);
      return;
    }
    const controller = new AbortController();
    scienceRequest<DiscoveryCellDetails>(`cell?id=${encodeURIComponent(candidate.patch.cell_id)}`, { signal: controller.signal })
      .then(setCellDetails)
      .catch(() => {
        if (!controller.signal.aborted) setCellDetails(null);
      });
    return () => controller.abort();
  }, [candidate]);

  if (!comparison) return <main className="atlas-page results-empty"><h1>Earth analogs</h1><p>Select a measured cell on Mars or the Moon to compare its terrain with Earth.</p><Link className="primary-action" href="/explore">Open the explorer</Link></main>;
  const world = comparison.target.body === "mars" ? "Mars" : "Moon";
  if (!candidate) return <main className="atlas-page results-empty"><Link className="text-link" href="/explore"><ArrowLeft size={16} /> Back to the map</Link><h1>No comparable Earth patches</h1><p>The selected Earth search area has no comparable patches for this {world} cell.</p>{comparison.skipped_features.length > 0 && <ul>{comparison.skipped_features.map(item => <li key={item.feature}>{metricLabel(item.feature)} ({skippedReasons[item.reason] ?? item.reason})</li>)}</ul>}</main>;

  const region = regions.find(item => item.id === candidate.region_id);
  const name = locationName(candidate, regions);
  const measurements = cellDetails?.cell.id === candidate.patch.cell_id ? cellDetails.cell.measurements : [];

  function move(direction: number) {
    const pool = visibleEntries.length ? visibleEntries : candidates.map((item, rawIdx) => ({ item, rawIdx }));
    const currentPos = pool.findIndex(entry => entry.rawIdx === selectedIndex);
    const nextPos = currentPos === -1 ? 0 : (currentPos + direction + pool.length) % pool.length;
    setIndex(pool[nextPos].rawIdx);
  }

  return <main className="atlas-page earth-results">
    <header className="atlas-heading"><div><h1>Earth analogs</h1><p>{world} at {coordinates(comparison.target.point)} · {comparison.compared_earth_cells} Earth patches compared · {candidates.length} ranked</p></div><Link className="text-link" href="/explore"><ArrowLeft size={16} /> Back to the map</Link></header>
    <div className="earth-grid">
      <section className="earth-visual" aria-label="Candidate imagery and navigation" onTouchStart={event => { swipeStart.current = event.touches[0].clientX; }} onTouchCancel={() => { swipeStart.current = null; }} onTouchEnd={event => {
        if (swipeStart.current === null) return;
        const delta = event.changedTouches[0].clientX - swipeStart.current;
        swipeStart.current = null;
        if (Math.abs(delta) > 55) move(delta > 0 ? -1 : 1);
      }}>
        <SiteImage key={candidate.patch.cell_id} candidate={candidate} name={name} />
        <div className="candidate-nav">
          <span>{onePerRegion ? `Region ${selectedIndex + 1} of ${candidates.length} · Best patch per region` : `Patch ${selectedIndex + 1} of ${candidates.length} · Ranked worldwide`}</span>
          <div><button type="button" aria-label="Previous candidate" disabled={candidates.length < 2} onClick={() => move(-1)}><ChevronLeft size={20} /></button><button type="button" aria-label="Next candidate" disabled={candidates.length < 2} onClick={() => move(1)}><ChevronRight size={20} /></button></div>
        </div>
        {candidates.length > 6 && (
          <div className="candidate-filters">
            <input type="search" aria-label="Filter Earth locations" placeholder={`Search ${candidates.length} ranked locations…`} value={filterText} onChange={event => setFilterText(event.target.value)} />
            {countries.length > 1 && (
              <select aria-label="Filter results by country" value={countryFilter} onChange={event => setCountryFilter(event.target.value)}>
                <option value="all">All countries ({countries.length})</option>
                {countries.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            )}
          </div>
        )}
        <ol className="candidate-list">
          {visibleEntries.length ? visibleEntries.map(({ item, rawIdx }) => {
            const r = regions.find(x => x.id === item.region_id);
            return (
              <li key={item.patch.cell_id}>
                <button type="button" aria-pressed={rawIdx === selectedIndex} onClick={() => setIndex(rawIdx)}>
                  <span>
                    {String(rawIdx + 1).padStart(2, "0")}. {locationName(item, regions)}
                    <small>{r?.country ? `${r.country} · ` : ""}{coordinates(item.patch.point)}</small>
                  </span>
                  <span className="candidate-score">{formatSimilarity(item.similarity_index, allScores)}</span>
                </button>
              </li>
            );
          }) : <li className="candidate-empty">No ranked locations match “{filterText}”.</li>}
        </ol>
      </section>
      <section className="earth-details" aria-label="Selected candidate evidence" key={candidate.patch.cell_id}>
        <p className="candidate-country">{region?.country ?? "Earth analog"}</p><h2>{name}</h2>
        <div className="similarity"><div><span>Terrain similarity</span><strong>{formatSimilarity(candidate.similarity_index, allScores)}<small> / 100</small></strong></div><p>Based on weighted terrain geometry and relief-roughness aspect at comparable ground scales.</p></div>
        <table className="comparison-table"><thead><tr><th scope="col">Measurement</th><th scope="col">{world}</th><th scope="col">Earth</th><th scope="col">Difference</th></tr></thead><tbody>{candidate.comparisons.map(item => {
          const unit = item.target.unit === "deg" ? "°" : ` ${item.target.unit}`;
          const format = (value: number) => `${value.toLocaleString("en", { maximumFractionDigits: 2 })}${unit}`;
          return <tr key={item.target.feature}><th scope="row">{metricLabel(item.target.feature)}</th><td>{format(item.target.value)}</td><td>{format(item.earth_value)}</td><td>{format(item.absolute_difference)}</td></tr>;
        })}</tbody></table>
        {measurements.length > 0 && (
          <div className="env-summary" aria-label="Earth site environmental profile">
            <h3>Earth site profile (NASA POWER · Copernicus · WorldCover · GLiM)</h3>
            <dl>
              {ENV_DISPLAY.flatMap(spec => {
                const row = measurements.find(m => m.feature === spec.feature);
                return row ? [<div key={spec.feature}><dt>{spec.label}</dt><dd>{spec.format(row.value, row.unit)}</dd></div>] : [];
              })}
            </dl>
          </div>
        )}
        <details className="result-detail" open><summary>Scientific limitations</summary><ul>{comparison.limitations.map(line => <li key={line}>{line}</li>)}</ul>{comparison.skipped_features.length > 0 && <p>Unavailable: {comparison.skipped_features.map(item => metricLabel(item.feature)).join(", ")}.</p>}</details>
        <div className="result-sources"><h3>Data sources</h3>{comparison.sources.map(source => <a href={source.url} target="_blank" rel="noreferrer" key={source.id}>{source.title}<ArrowUpRight size={15} /></a>)}</div>
      </section>
    </div>
  </main>;
}
