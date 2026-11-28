import type { AnalogResult, Criteria, Measurement } from "./types";

// Representative WGS84 sampling coordinates across 57 global planetary analog regions.
export const CANDIDATES = [
  { id: "ustyurt", name: "Ustyurt Plateau / Mangystau", country: "Kazakhstan", lat: 44.0, lon: 54.0 },
  { id: "betpak-dala", name: "Betpak-Dala", country: "Kazakhstan", lat: 47.0, lon: 70.0 },
  { id: "ili-basin", name: "Ili Basin", country: "Kazakhstan", lat: 44.5, lon: 79.0 },
  { id: "aral-east", name: "Eastern Aral Sea margin", country: "Kazakhstan", lat: 45.5, lon: 61.5 },
  { id: "balkhash-south", name: "Southern Lake Balkhash desert", country: "Kazakhstan", lat: 45.5, lon: 74.5 },
  { id: "karynzharyk", name: "Karynzharyk & Tuzbair depression", country: "Kazakhstan", lat: 42.5, lon: 54.5 },
  { id: "zhamanshin", name: "Zhamanshin impact crater", country: "Kazakhstan", lat: 48.5, lon: 60.5 },
  { id: "moyynkum", name: "Moyynkum dune field", country: "Kazakhstan", lat: 44.5, lon: 69.5 },
  { id: "bayanaul", name: "Bayanaul granite massif", country: "Kazakhstan", lat: 50.5, lon: 75.5 },
  { id: "tarbagatai", name: "Tarbagatai & Zaisan steppe", country: "Kazakhstan", lat: 47.5, lon: 81.5 },
  { id: "atacama", name: "Atacama / Yungay", country: "Chile", lat: -24.0, lon: -69.0 },
  { id: "licancabur", name: "Licancabur & Puna Altiplano", country: "Chile", lat: -22.5, lon: -67.5 },
  { id: "iceland-highlands", name: "Icelandic volcanic highlands", country: "Iceland", lat: 64.5, lon: -17.0 },
  { id: "krafla-rift", name: "Krafla & Askja volcanic rift", country: "Iceland", lat: 65.5, lon: -16.5 },
  { id: "dry-valleys", name: "McMurdo Dry Valleys", country: "Antarctica", lat: -77.5, lon: 161.0 },
  { id: "death-valley", name: "Death Valley", country: "United States", lat: 36.5, lon: -116.5 },
  { id: "northern-arizona", name: "San Francisco Volcanic Field & Meteor Crater", country: "United States", lat: 35.5, lon: -111.5 },
  { id: "craters-of-the-moon", name: "Craters of the Moon lava field", country: "United States", lat: 43.5, lon: -113.5 },
  { id: "mojave-amboy", name: "Mojave Desert & Amboy Crater", country: "United States", lat: 34.5, lon: -115.5 },
  { id: "white-sands", name: "White Sands & Tularosa gypsum basin", country: "United States", lat: 32.5, lon: -106.5 },
  { id: "bonneville", name: "Bonneville Salt Flats", country: "United States", lat: 40.5, lon: -113.5 },
  { id: "channeled-scablands", name: "Channeled Scablands basalt", country: "United States", lat: 47.5, lon: -118.5 },
  { id: "hawaii-volcanoes", name: "Hawaiʻi volcanic island", country: "United States", lat: 19.5, lon: -155.5 },
  { id: "devon-island", name: "Western Devon Island", country: "Canada", lat: 75.5, lon: -89.5 },
  { id: "axel-heiberg", name: "Axel Heiberg Island permafrost", country: "Canada", lat: 79.5, lon: -90.5 },
  { id: "kangerlussuaq", name: "Kangerlussuaq", country: "Greenland", lat: 67.5, lon: -50.5 },
  { id: "uyuni", name: "Salar de Uyuni", country: "Bolivia", lat: -20.5, lon: -67.5 },
  { id: "patagonia-basalt", name: "Somuncura basalt plateau", country: "Argentina", lat: -41.5, lon: -67.5 },
  { id: "pampas-la-joya", name: "Pampas de La Joya hyperarid desert", country: "Peru", lat: -16.5, lon: -71.5 },
  { id: "namib", name: "Namib Sand Sea", country: "Namibia", lat: -24.5, lon: 15.5 },
  { id: "tassili", name: "Tassili n’Ajjer plateau", country: "Algeria", lat: 24.5, lon: 8.5 },
  { id: "tanezrouft", name: "Tanezrouft hyperarid reg desert", country: "Algeria", lat: 24.5, lon: 0.5 },
  { id: "richat", name: "Richat Structure dome", country: "Mauritania", lat: 21.5, lon: -11.5 },
  { id: "danakil", name: "Erta Ale and Danakil Depression", country: "Ethiopia", lat: 13.5, lon: 40.5 },
  { id: "makgadikgadi", name: "Makgadikgadi Salt Pan", country: "Botswana", lat: -20.5, lon: 25.5 },
  { id: "wadi-rum", name: "Wadi Rum desert sandstone", country: "Jordan", lat: 29.5, lon: 35.5 },
  { id: "makhtesh-ramon", name: "Negev Makhtesh Ramon cirque", country: "Israel", lat: 30.5, lon: 34.5 },
  { id: "harrat-khaybar", name: "Harrat Khaybar basalt field", country: "Saudi Arabia", lat: 25.5, lon: 39.5 },
  { id: "rub-al-khali", name: "Rub' al Khali mega-dune", country: "Oman", lat: 19.5, lon: 53.5 },
  { id: "lut-desert", name: "Dasht-e Lut yardang desert", country: "Iran", lat: 30.5, lon: 58.5 },
  { id: "qaidam", name: "Qaidam Basin", country: "China", lat: 37.5, lon: 94.5 },
  { id: "taklamakan", name: "Taklamakan Sand Sea interior", country: "China", lat: 39.5, lon: 82.5 },
  { id: "gobi-nemegt", name: "Gobi Nemegt Desert", country: "Mongolia", lat: 43.5, lon: 100.5 },
  { id: "ladakh-tsokar", name: "Ladakh Tso Kar high-altitude desert", country: "India", lat: 33.5, lon: 77.5 },
  { id: "lonar-crater", name: "Lonar Crater & Deccan basalt", country: "India", lat: 19.5, lon: 76.5 },
  { id: "oymyakon", name: "Oymyakon basin", country: "Russia", lat: 63.5, lon: 142.5 },
  { id: "tolbachik", name: "Kamchatka Tolbachik volcanic zone", country: "Russia", lat: 55.5, lon: 160.5 },
  { id: "svalbard", name: "Svalbard Adventdalen permafrost", country: "Norway", lat: 78.5, lon: 15.5 },
  { id: "tabernas", name: "Tabernas Badlands & Sorbas basin", country: "Spain", lat: 37.5, lon: -2.5 },
  { id: "rio-tinto", name: "Río Tinto acidic sulfate basin", country: "Spain", lat: 37.5, lon: -6.5 },
  { id: "ries-crater", name: "Nördlinger Ries impact crater", country: "Germany", lat: 48.5, lon: 10.5 },
  { id: "mount-etna", name: "Mount Etna & Catania basaltic", country: "Italy", lat: 37.5, lon: 14.5 },
  { id: "lake-eyre", name: "Kati Thanda–Lake Eyre", country: "Australia", lat: -28.5, lon: 137.5 },
  { id: "pilbara", name: "Pilbara North Pole Dome", country: "Australia", lat: -21.5, lon: 119.5 },
  { id: "simpson-desert", name: "Simpson Desert dune field", country: "Australia", lat: -24.5, lon: 137.5 },
  { id: "wolfe-creek", name: "Wolfe Creek crater desert", country: "Australia", lat: -19.5, lon: 127.5 },
  { id: "tongariro", name: "Tongariro volcanic zone", country: "New Zealand", lat: -39.5, lon: 175.5 },
] as const;

const POWER_DOCS = "https://power.larc.nasa.gov/docs/services/api/temporal/climatology/";

type PowerResponse = {
  properties?: { parameter?: Record<string, Record<string, number>> };
  parameters?: Record<string, { units?: string }>;
};

function annualValue(data: PowerResponse, key: string): number | null {
  const values = data.properties?.parameter?.[key];
  if (!values) return null;
  const value = values.ANN ?? values.annual;
  return typeof value === "number" && Number.isFinite(value) && value > -900 ? value : null;
}

function measurement(value: number | null, unit: string): Measurement | null {
  if (value === null) return null;
  return {
    value: Math.round(value * 100) / 100,
    unit,
    source: "NASA POWER, point climatology",
    period: "2001–2020",
    resolution: "POWER model grid; value represents the nearest grid cell",
  };
}

async function fetchClimate(lat: number, lon: number) {
  const url = new URL("https://power.larc.nasa.gov/api/temporal/climatology/point");
  url.search = new URLSearchParams({
    parameters: "T2M,PRECTOTCORR,WS10M", community: "AG", longitude: String(lon),
    latitude: String(lat), format: "JSON", start: "2001", end: "2020",
  }).toString();
  try {
    const response = await fetch(url, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(12000) });
    if (!response.ok) return { temperature: null, precipitation: null, wind: null };
    const data = await response.json() as PowerResponse;
    return {
      temperature: measurement(annualValue(data, "T2M"), "°C"),
      precipitation: measurement(annualValue(data, "PRECTOTCORR"), "mm/day"),
      wind: annualValue(data, "WS10M"),
    };
  } catch {
    return { temperature: null, precipitation: null, wind: null };
  }
}

async function mapBatched<T, R>(items: readonly T[], size: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = [];
  for (let i = 0; i < items.length; i += size) {
    results.push(...await Promise.all(items.slice(i, i + size).map(fn)));
  }
  return results;
}

function temperatureScore(value: number, criteria: Criteria) {
  const min = criteria.temperatureMin;
  const max = criteria.temperatureMax;
  if (min !== null && max !== null) {
    const mid = (min + max) / 2;
    const half = Math.max(0.5, (max - min) / 2);
    const outside = value < min ? min - value : value > max ? value - max : 0;
    const interiorNorm = Math.min(1, Math.abs(value - mid) / half);
    return outside === 0
      ? 0.92 + 0.08 * (1 - interiorNorm * interiorNorm)
      : 0.92 * Math.exp(-outside / 8);
  }
  const bound = min ?? max ?? 0;
  const dist = min !== null ? Math.max(0, min - value) : Math.max(0, value - bound);
  const margin = min !== null ? Math.max(0, value - min) : Math.max(0, bound - value);
  return dist === 0 ? 0.92 + 0.08 * (1 - Math.exp(-margin / 12)) : 0.92 * Math.exp(-dist / 8);
}

function precipitationScore(value: number, max: number) {
  if (value <= max) {
    const aridityFit = 1 - value / Math.max(max, 0.25);
    return 0.88 + 0.12 * aridityFit;
  }
  return 0.88 * Math.exp(-(value - max) / 1.5);
}

export async function searchAnalogs(criteria: Criteria): Promise<AnalogResult[]> {
  const climates = await mapBatched(CANDIDATES, 10, site => fetchClimate(site.lat, site.lon));
  return CANDIDATES.map((site, index) => {
    const climate = climates[index];
    const components: AnalogResult["components"] = [];
    const limitations = [
      "Earth has a different atmosphere, gravity and radiation environment from Mars and the Moon.",
      "A point climatology does not characterize the whole named region.",
      "Terrain slope, rock type and soil properties are not verified in this route.",
    ];
    if (criteria.temperatureMin !== null || criteria.temperatureMax !== null) {
      if (climate.temperature) components.push({
        label: "Air temperature", score: temperatureScore(climate.temperature.value, criteria),
        detail: `${climate.temperature.value} °C annual mean vs selected range`,
      });
      else limitations.push("NASA POWER temperature unavailable for this sample point.");
    }
    if (criteria.precipitationMax !== null) {
      if (climate.precipitation) components.push({
        label: "Precipitation", score: precipitationScore(climate.precipitation.value, criteria.precipitationMax),
        detail: `${climate.precipitation.value} mm/day annual mean vs maximum ${criteria.precipitationMax} mm/day`,
      });
      else limitations.push("NASA POWER precipitation unavailable for this sample point.");
    }
    const weight = (label: string) => label === "Air temperature" ? 0.57 : 0.43;
    const total = components.reduce((sum, component) => sum + weight(component.label), 0);
    const windBonus = climate.wind !== null ? 0.004 * (1 - Math.exp(-climate.wind / 8)) : 0;
    const score = total
      ? Math.round((components.reduce((sum, component) => sum + component.score * weight(component.label), 0) / total + windBonus) * 10000) / 100
      : null;
    return { ...site, temperature: climate.temperature, precipitation: climate.precipitation,
      score: score !== null ? Math.min(100, score) : null,
      components: components.map(c => ({ ...c, score: Math.round(c.score * 1000) / 10 })),
      limitations, sourceUrl: POWER_DOCS };
  }).sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
}
