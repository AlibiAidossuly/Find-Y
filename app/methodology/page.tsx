import Link from "next/link";

const sources = [
  { name: "Mars Orbiter Laser Altimeter (MOLA)", detail: "Numerical terrain for Jezero, Gale, Elysium Planitia, Valles Marineris, Olympus Mons, Oxia Planum, Hellas Planitia and Mawrth Vallis.", url: "https://astrogeology.usgs.gov/search/map/mars_mgs_mola_dem_463m" },
  { name: "Lunar Orbiter Laser Altimeter (LOLA)", detail: "Numerical south-polar terrain for Haworth, Nobile, Cabeus, Malapert, Shoemaker, Amundsen and Faustini.", url: "https://pgda.gsfc.nasa.gov/products/90" },
  { name: "Copernicus DEM GLO-90", detail: "Earth terrain sampled across 57 analog regions at scales comparable with the selected planetary cells.", url: "https://copernicus-dem-90m.s3.amazonaws.com/readme.html" },
  { name: "NASA POWER, ESA WorldCover & GLiM v1.0", detail: "2001–2025 Earth regional air temperature, cold-month mean, precipitation, wind speed, bare ground cover and regional lithology classes.", url: "https://power.larc.nasa.gov/docs/services/api/temporal/climatology/" },
  { name: "NASA Mars Trek and Scientific Visualization Studio", detail: "Viking and LROC surface mosaics provide map context. The supplied geology previews are display layers.", url: "https://trek.nasa.gov/mars/" },
  { name: "NASA GIBS and NASA GSFC Scientific Visualization Studio", detail: "Blue Marble satellite imagery provides local and global Earth views. Map data credit: Reto Stöckli, NASA Goddard Space Flight Center and NASA Earth Observatory.", url: "https://svs.gsfc.nasa.gov/2915/" },
];

export default function MethodologyPage() {
  return <main className="atlas-page prose-page">
    <h1>Data sources</h1>
    <p>Explore published terrain measurements and compare a selected planetary cell with Earth patches across 57 global analog regions at matching ground scales.</p>
    <section><h2>How the comparison works</h2><p>The search compares P90 slope, local relief and detrended RMS roughness using weighted smooth log-normalized discrepancy, L2 profile distance and relief-to-roughness morphological consistency. This avoids clustering ties and differentiates distinct geological settings across the 0–100 scale. Elevation can filter the planetary map, where all values share a vertical reference. Planetary and Earth absolute elevations use different reference levels.</p></section>
    <section><h2>Coverage and limitations</h2><p>The explorer maps 292 Mars cells and 209 Moon cells (501 total across 16 survey zones). Earth comparison covers 57 prepared analog windows across 30 countries (10 in Kazakhstan and 47 worldwide), spanning 1,207 grid cells and over 3,300 scaled terrain patches. Twelve narrow lunar south-polar cells lack a matching Earth scale. Verify site suitability, lithology, and field access locally.</p></section>
    <section><h2>Source register</h2><ul className="source-list">{sources.map(source => <li key={source.name}><a href={source.url} target="_blank" rel="noreferrer">{source.name}</a><p>{source.detail}</p></li>)}</ul></section>
    <Link href="/explore" className="primary-action">Open the map</Link>
  </main>;
}
