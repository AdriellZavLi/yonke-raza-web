import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const OUTPUT_JSON = path.join(ROOT_DIR, "src", "data", "mercadolibre.generated.json");
const API_FETCH_TIMEOUT_MS = 15_000;
const ALLOWED_ML_LINK_HOSTS = ["mercadolibre.com.mx", "mercadolibre.com"];
const ALLOWED_ML_IMAGE_HOSTS = ["mlstatic.com"];

function sanitizeHttpsUrl(raw, allowedHostSuffixes) {
  if (typeof raw !== "string" || !raw.trim()) return undefined;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== "https:") return undefined;
    if (parsed.username || parsed.password) return undefined;
    const host = parsed.hostname.toLowerCase();
    const allowed = allowedHostSuffixes.some(
      (suffix) => host === suffix || host.endsWith(`.${suffix}`),
    );
    return allowed ? parsed.toString() : undefined;
  } catch {
    return undefined;
  }
}

const BRAND_PATTERNS = [
  { label: "RAM", aliases: ["ram"] },
  { label: "Mazda", aliases: ["mazda", "mazda2", "mazda3", "mazda6", "cx-3", "cx-5", "cx-9"] },
  { label: "KIA", aliases: ["kia", "rio", "forte", "optima", "sportage", "sorento", "soul"] },
  { label: "Ford", aliases: ["ford", "fiesta", "focus", "mustang", "fusion", "escape", "explorer", "ranger", "f-150", "f150", "ecosport"] },
  { label: "Chevrolet", aliases: ["chevrolet", "chevy", "aveo", "spark", "cruze", "sonic", "malibu", "silverado", "tahoe", "suburban", "equinox"] },
  { label: "Volkswagen", aliases: ["volkswagen", "vw", "jetta", "golf", "vento", "polo", "passat", "beetle", "tiguan"] },
  { label: "Nissan", aliases: ["nissan", "versa", "sentra", "tsuru", "altima", "maxima", "tiida", "march", "frontier", "np300", "kicks", "rogue", "platina"] },
  { label: "Toyota", aliases: ["toyota", "corolla", "camry", "yaris", "rav4", "tacoma", "hilux", "avanza", "sienna", "prius"] },
  { label: "Mitsubishi", aliases: ["mitsubishi", "mirage", "lancer", "outlander", "l200", "montero"] },
  { label: "Chrysler / Dodge", aliases: ["chrysler", "dodge", "voyager", "caravan", "town & country", "journey", "avenger", "neon"] },
  { label: "Honda", aliases: ["honda", "civic", "accord", "cr-v", "crv", "fit", "hr-v", "city", "odyssey"] },
  { label: "Hyundai", aliases: ["hyundai", "i10", "accent", "elantra", "tucson", "santa fe", "creta"] },
  { label: "Jeep", aliases: ["jeep", "cherokee", "wrangler", "compass", "patriot", "renegade"] },
  { label: "Seat", aliases: ["seat", "ibiza", "leon", "toledo"] },
  { label: "BMW", aliases: ["bmw"] },
];

const MODEL_DICTIONARY = [
  "Fiesta", "Focus", "Mustang", "Fusion", "Escape", "Explorer", "Ranger", "F-150", "EcoSport",
  "Chevy", "Aveo", "Spark", "Cruze", "Sonic", "Malibu", "Silverado", "Tahoe", "Equinox",
  "Jetta", "Golf", "Vento", "Polo", "Passat", "Beetle", "Tiguan",
  "Versa", "Sentra", "Tsuru", "Altima", "Maxima", "Tiida", "March", "Frontier", "NP300", "Kicks", "Platina",
  "Corolla", "Camry", "Yaris", "RAV4", "Tacoma", "Hilux", "Avanza", "Sienna", "Prius",
  "Mazda 2", "Mazda 3", "Mazda 6", "CX-3", "CX-5",
  "Rio", "Forte", "Sportage", "Sorento", "Soul",
  "Mirage", "Lancer", "Outlander", "L200",
  "Voyager", "Caravan", "Town & Country", "Journey", "Avenger",
  "Civic", "Accord", "CR-V", "Fit", "Ibiza", "Leon",
  "RAM 1500", "RAM 2500", "RAM 700",
];

const PART_TYPE_RULES = [
  { label: "Faros", keywords: ["faro", "faros", "optica", "unidad"] },
  { label: "Calaveras", keywords: ["calavera", "calaveras", "stop", "mica"] },
  { label: "Faros de Niebla", keywords: ["niebla", "neblinero", "antiniebla"] },
  { label: "Alternadores", keywords: ["alternador"] },
  { label: "Computadoras (ECU)", keywords: ["computadora", "ecu", "ecm", "pcm", "modulo", "bcm", "tcm"] },
  { label: "Switch de Encendido", keywords: ["switch", "encendido", "ignicion"] },
  { label: "Marchas", keywords: ["marcha", "arranque"] },
  { label: "Amortiguadores", keywords: ["amortiguador", "strut"] },
  { label: "Suspensión y Dirección", keywords: ["suspension", "horquilla", "direccion", "cremallera", "mango", "maza", "rotula", "terminal"] },
  { label: "Frenos", keywords: ["freno", "disco", "caliper", "tambor", "booster"] },
  { label: "Flechas Homocinéticas", keywords: ["flecha", "homocinetica", "semieje"] },
  { label: "Defensas / Fascias", keywords: ["defensa", "fascia", "bumper", "alma fascia"] },
  { label: "Cofres", keywords: ["cofre", "capo"] },
  { label: "Salpicaderas", keywords: ["salpicadera", "guardafango"] },
  { label: "Puertas y Cajuelas", keywords: ["puerta", "cajuela", "compuerta", "activador"] },
  { label: "Espejos", keywords: ["espejo", "retrovisor"] },
  { label: "Parrillas", keywords: ["parrilla", "rejilla"] },
  { label: "Motor y Transmisión", keywords: ["motor", "transmision", "caja", "cabeza", "soporte", "radiador", "ventilador"] },
  { label: "Interiores y Accesorios", keywords: ["interior", "asiento", "tablero", "consola", "volante", "manija", "cluster"] },
];

function normalizeText(value) {
  return String(value)
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function twoDigitToFullYear(num) {
  if (num >= 80 && num <= 99) return 1900 + num;
  if (num >= 0 && num <= 30) return 2000 + num;
  return null;
}

function extractYears(rawText) {
  const years = new Set();
  const rangeRegex = /\b(\d{2}|\d{4})\s*[-–/]\s*(\d{2}|\d{4})\b/g;
  for (const match of rawText.matchAll(rangeRegex)) {
    const start = match[1].length === 4 ? Number(match[1]) : twoDigitToFullYear(Number(match[1]));
    const end = match[2].length === 4 ? Number(match[2]) : twoDigitToFullYear(Number(match[2]));
    if (start && end && end >= start && end - start <= 25) {
      for (let y = start; y <= end; y += 1) {
        if (y >= 1985 && y <= 2028) years.add(y);
      }
    }
  }
  for (const match of rawText.matchAll(/\b(19[89]\d|20[0-2]\d)\b/g)) {
    const y = Number(match[1]);
    if (y >= 1985 && y <= 2028) years.add(y);
  }
  return Array.from(years).sort((a, b) => b - a);
}

function extractMetadata(title) {
  const normalized = normalizeText(title);
  const padded = ` ${normalized} `;

  const brands = BRAND_PATTERNS.filter((b) =>
    b.aliases.some((alias) => padded.includes(` ${normalizeText(alias)} `)),
  ).map((b) => b.label);

  const models = MODEL_DICTIONARY.filter((model) =>
    padded.includes(` ${normalizeText(model)} `),
  );

  const years = extractYears(title);

  const partTypes = PART_TYPE_RULES.filter((rule) =>
    rule.keywords.some((kw) => normalized.includes(normalizeText(kw))),
  ).map((rule) => rule.label);

  return {
    brands: brands.length > 0 ? brands : ["Multimarca"],
    models,
    years,
    partTypes: partTypes.length > 0 ? partTypes : ["Autopartes generales"],
  };
}

function mapMercadoLibreItem(raw) {
  const title = String(raw.title ?? "").trim();
  const meta = extractMetadata(title);
  const rawThumb =
    raw.pictures?.[0]?.secure_url ||
    raw.pictures?.[0]?.url ||
    raw.thumbnail ||
    "";
  const candidateImage = String(rawThumb)
    .replace(/^http:\/\//i, "https://")
    .replace(/-I\.jpg$/i, "-O.jpg");
  const image =
    sanitizeHttpsUrl(candidateImage, ALLOWED_ML_IMAGE_HOSTS) ??
    "/images/banner-carroceria.jpeg";

  const condition = raw.condition === "new" ? "Nueva" : "Usada";
  const sku = String(raw.id ?? "").trim();

  return {
    id: `ml-${sku}`,
    title,
    price: typeof raw.price === "number" ? raw.price : null,
    currency: "MXN",
    condition,
    source: "mercadolibre",
    sourceUrl: sanitizeHttpsUrl(raw.permalink, ALLOWED_ML_LINK_HOSTS),
    sku,
    image,
    imageAlt: title,
    brands: meta.brands,
    models: meta.models,
    years: meta.years,
    partTypes: meta.partTypes,
    searchText: normalizeText(
      `${title} ${sku} ${condition} ${meta.brands.join(" ")} ${meta.models.join(" ")} ${meta.partTypes.join(" ")} ${meta.years.join(" ")}`,
    ),
    stock: typeof raw.available_quantity === "number" ? raw.available_quantity : undefined,
  };
}

async function loadEnvFile(filename) {
  try {
    const raw = await readFile(path.join(ROOT_DIR, filename), "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIndex = trimmed.indexOf("=");
      if (eqIndex <= 0) continue;
      const key = trimmed.slice(0, eqIndex).trim();
      let val = trimmed.slice(eqIndex + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (!(key in process.env)) {
        process.env[key] = val;
      }
    }
  } catch {
    // Archivo opcional.
  }
}

async function resolveAccessToken() {
  const directToken = process.env.ML_ACCESS_TOKEN?.trim();
  const clientId = process.env.ML_CLIENT_ID?.trim();
  const clientSecret = process.env.ML_CLIENT_SECRET?.trim();
  const refreshToken = process.env.ML_REFRESH_TOKEN?.trim();

  if (clientId && clientSecret && refreshToken) {
    const body = new URLSearchParams({
      grant_type: "refresh_token",
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
    });
    const res = await fetch("https://api.mercadolibre.com/oauth/token", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body,
      signal: AbortSignal.timeout(API_FETCH_TIMEOUT_MS),
    });
    const data = await res.json();
    if (!res.ok || !data.access_token) {
      throw new Error(`No se pudo renovar el token OAuth de Mercado Libre (HTTP ${res.status}): ${data.message ?? data.error ?? "error desconocido"}`);
    }
    return data.access_token;
  }

  if (directToken) return directToken;
  return null;
}

async function runSelfTest() {
  const samples = [
    {
      id: "MLM3077058551",
      title: "Faro Izq Ford Fiesta 14-16 Depo Nuevo",
      price: 1650,
      condition: "new",
      permalink: "https://articulo.mercadolibre.com.mx/MLM-3077058551",
      available_quantity: 2,
    },
    {
      id: "MLM9999999999",
      title: "Computadora Ecu Chevy 02-04 Usada",
      price: 1850,
      condition: "used",
      permalink: "https://articulo.mercadolibre.com.mx/MLM-9999999999",
      available_quantity: 1,
    },
  ];
  const mapped = samples.map(mapMercadoLibreItem);
  console.log("Self-test de parser de Mercado Libre OK:");
  console.log(JSON.stringify(mapped, null, 2));

  if (!mapped[0].brands.includes("Ford")) throw new Error("No detectó Ford");
  if (!mapped[0].models.includes("Fiesta")) throw new Error("No detectó Fiesta");
  if (!mapped[0].years.includes(2015)) throw new Error("No expandió rango 14-16");
  if (!mapped[1].brands.includes("Chevrolet")) throw new Error("No detectó Chevrolet desde Chevy");
  if (!mapped[1].years.includes(2003)) throw new Error("No expandió rango 02-04");

  const untrustedItem = mapMercadoLibreItem({
    id: "MLM0000000001",
    title: "Faro Nissan Versa 2020",
    price: 900,
    condition: "used",
    permalink: "javascript:alert(1)",
    thumbnail: "https://evil.example/fake.jpg",
  });
  if (untrustedItem.sourceUrl !== undefined) {
    throw new Error(`permalink inseguro no fue bloqueado: ${untrustedItem.sourceUrl}`);
  }
  if (untrustedItem.image !== "/images/banner-carroceria.jpeg") {
    throw new Error(`thumbnail inseguro no cayó al fallback: ${untrustedItem.image}`);
  }

  const untrustedHostItem = mapMercadoLibreItem({
    id: "MLM0000000002",
    title: "Faro Nissan Versa 2020",
    permalink: "https://evil.example/x",
  });
  if (untrustedHostItem.sourceUrl !== undefined) {
    throw new Error(`dominio externo no fue bloqueado: ${untrustedHostItem.sourceUrl}`);
  }
}

async function main() {
  if (process.argv.includes("--self-test")) {
    await runSelfTest();
    return;
  }

  await loadEnvFile(".env.local");
  await loadEnvFile(".env");

  const sellerId = process.env.ML_USER_ID?.trim() || "2668902757";
  const accessToken = await resolveAccessToken();

  if (!accessToken) {
    console.error(
      [
        "Faltan credenciales de Mercado Libre Developers.",
        "Configura ML_CLIENT_ID, ML_CLIENT_SECRET y ML_REFRESH_TOKEN (o ML_ACCESS_TOKEN) en:",
        "  - .env.local (local), o",
        "  - GitHub Repository Secrets (cronjob).",
      ].join("\n"),
    );
    process.exitCode = 1;
    return;
  }

  const headers = { Authorization: `Bearer ${accessToken}` };
  const allIds = [];
  let offset = 0;
  const limit = 50;

  while (true) {
    const searchUrl = `https://api.mercadolibre.com/users/${encodeURIComponent(sellerId)}/items/search?status=active&limit=${limit}&offset=${offset}`;
    const res = await fetch(searchUrl, {
      headers,
      signal: AbortSignal.timeout(API_FETCH_TIMEOUT_MS),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(`Error listando publicaciones ML (HTTP ${res.status}): ${data.message ?? data.error ?? "error"}`);
    }
    const batch = Array.isArray(data.results) ? data.results : [];
    allIds.push(...batch);
    const total = Number(data.paging?.total ?? batch.length);
    offset += limit;
    if (offset >= total || batch.length === 0 || allIds.length >= 1000) break;
  }

  console.log(`Publicaciones activas encontradas en ML (${sellerId}): ${allIds.length}`);

  const items = [];
  for (let i = 0; i < allIds.length; i += 20) {
    const chunk = allIds.slice(i, i + 20);
    const detailsUrl = `https://api.mercadolibre.com/items?ids=${chunk.join(",")}&attributes=id,title,price,condition,permalink,pictures,thumbnail,available_quantity`;
    const res = await fetch(detailsUrl, {
      headers,
      signal: AbortSignal.timeout(API_FETCH_TIMEOUT_MS),
    });
    const rows = await res.json();
    if (!res.ok || !Array.isArray(rows)) {
      console.warn(`Advertencia: lote ${i / 20 + 1} devolvió HTTP ${res.status}`);
      continue;
    }
    for (const row of rows) {
      if (row.code === 200 && row.body) {
        items.push(mapMercadoLibreItem(row.body));
      }
    }
  }

  const output = {
    syncedAt: new Date().toISOString(),
    sellerId,
    items,
  };

  await writeFile(OUTPUT_JSON, `${JSON.stringify(output, null, 2)}\n`, "utf8");
  console.log(`Sincronización ML completa: ${items.length} artículo(s) guardados en ${OUTPUT_JSON}`);
}

main().catch((error) => {
  console.error(
    "Fallo en sync-mercadolibre:",
    error instanceof Error ? error.message : String(error),
  );
  process.exitCode = 1;
});
