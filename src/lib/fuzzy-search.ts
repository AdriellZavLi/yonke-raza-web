import type { CatalogProduct } from "@/types/catalog";

const STOP_WORDS = new Set([
  "de",
  "del",
  "la",
  "las",
  "los",
  "el",
  "en",
  "para",
  "por",
  "con",
  "sin",
  "y",
  "o",
  "a",
  "un",
  "una",
  "al",
]);

/**
 * Grupos de sinónimos automotrices mexicanos (bidireccionales).
 * Cualquier término del grupo coincide con cualquier otro término del mismo grupo.
 */
const SYNONYM_GROUPS: string[][] = [
  ["izq", "izquierdo", "izquierda", "lh", "piloto", "conductor"],
  ["der", "derecho", "derecha", "rh", "copiloto", "pasajero"],
  ["del", "delantero", "delantera", "frente", "frontal"],
  ["tras", "trasero", "trasera", "atras", "posterior"],
  ["faro", "faros", "optica", "opticas", "unidad", "luz", "luces", "lupa"],
  ["calavera", "calaveras", "stop", "stops", "mica", "micas", "calabera", "calaberas"],
  ["niebla", "antiniebla", "neblinero", "neblineros", "faro niebla"],
  ["fascia", "fascias", "defensa", "defensas", "bumper", "parachoques"],
  ["cofre", "capo", "bonete"],
  ["salpicadera", "salpicaderas", "guardafango", "fender"],
  ["espejo", "espejos", "retrovisor", "retrovisores"],
  ["computadora", "ecu", "ecm", "pcm", "modulo", "centralita"],
  ["alternador", "alternadores"],
  ["marcha", "arranque", "motor de arranque"],
  ["amortiguador", "amortiguadores", "strut", "struts"],
  ["flecha", "flechas", "homocinetica", "semieje", "cv axle"],
  ["horquilla", "horquillas", "brazo", "muleta"],
  ["freno", "frenos", "caliper", "disco", "tambor", "balata", "booster"],
  ["switch", "encendido", "clausor", "cilindro", "ignicion"],
  ["vw", "volkswagen", "vocho"],
  ["chevy", "chevrolet", "gm"],
  ["dodge", "chrysler", "plymouth"],
  ["voyager", "caravan", "grand caravan", "town country"],
  ["cajuela", "compuerta", "porton", "tapa trasera"],
  ["puerta", "puertas", "portezuela"],
  ["radiador", "enfriamiento", "motoventilador", "ventilador"],
  ["transmision", "caja", "velocidades"],
  ["parrilla", "rejilla", "calandra"],
];

const SYNONYM_LOOKUP = new Map<string, Set<string>>();
for (const group of SYNONYM_GROUPS) {
  const normalizedGroup = group.map(normalizeText);
  const groupSet = new Set(normalizedGroup);
  for (const term of normalizedGroup) {
    const existing = SYNONYM_LOOKUP.get(term);
    if (existing) {
      for (const candidate of groupSet) existing.add(candidate);
    } else {
      SYNONYM_LOOKUP.set(term, new Set(groupSet));
    }
  }
}

export const BRAND_PATTERNS: Array<{ label: string; aliases: string[] }> = [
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

const MODEL_DICTIONARY: string[] = [
  "Fiesta",
  "Focus",
  "Mustang",
  "Fusion",
  "Escape",
  "Explorer",
  "Ranger",
  "F-150",
  "EcoSport",
  "Chevy",
  "Aveo",
  "Spark",
  "Cruze",
  "Sonic",
  "Malibu",
  "Silverado",
  "Tahoe",
  "Equinox",
  "Jetta",
  "Golf",
  "Vento",
  "Polo",
  "Passat",
  "Beetle",
  "Tiguan",
  "Versa",
  "Sentra",
  "Tsuru",
  "Altima",
  "Maxima",
  "Tiida",
  "March",
  "Frontier",
  "NP300",
  "Kicks",
  "Platina",
  "Corolla",
  "Camry",
  "Yaris",
  "RAV4",
  "Tacoma",
  "Hilux",
  "Avanza",
  "Sienna",
  "Prius",
  "Mazda 2",
  "Mazda 3",
  "Mazda 6",
  "CX-3",
  "CX-5",
  "Rio",
  "Forte",
  "Sportage",
  "Sorento",
  "Soul",
  "Mirage",
  "Lancer",
  "Outlander",
  "L200",
  "Voyager",
  "Caravan",
  "Town & Country",
  "Journey",
  "Avenger",
  "Civic",
  "Accord",
  "CR-V",
  "Fit",
  "Ibiza",
  "Leon",
  "RAM 1500",
  "RAM 2500",
  "RAM 700",
];

const PART_TYPE_RULES: Array<{ label: string; keywords: string[] }> = [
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

export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function twoDigitToFullYear(num: number): number | null {
  if (num >= 80 && num <= 99) return 1900 + num;
  if (num >= 0 && num <= 30) return 2000 + num;
  return null;
}

/**
 * Extrae años individuales y rangos tipo `14-16`, `02-10` o `2014 2015 2016`.
 */
export function extractYears(rawText: string): number[] {
  const years = new Set<number>();

  // Rangos: 2014-2018 o 14-16
  const rangeRegex = /\b(\d{2}|\d{4})\s*[-–/]\s*(\d{2}|\d{4})\b/g;
  for (const match of rawText.matchAll(rangeRegex)) {
    const startRaw = Number(match[1]);
    const endRaw = Number(match[2]);
    const start = match[1] && match[1].length === 4 ? startRaw : twoDigitToFullYear(startRaw);
    const end = match[2] && match[2].length === 4 ? endRaw : twoDigitToFullYear(endRaw);
    if (start && end && end >= start && end - start <= 25) {
      for (let y = start; y <= end; y += 1) {
        if (y >= 1985 && y <= 2028) years.add(y);
      }
    }
  }

  // Años completos de 4 dígitos
  for (const match of rawText.matchAll(/\b(19[89]\d|20[0-2]\d)\b/g)) {
    const y = Number(match[1]);
    if (y >= 1985 && y <= 2028) years.add(y);
  }

  return Array.from(years).sort((a, b) => b - a);
}

export function extractCatalogMetadata(title: string) {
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
    models: models.length > 0 ? models : [],
    years,
    partTypes: partTypes.length > 0 ? partTypes : ["Autopartes generales"],
  };
}

export function tokenizeQuery(query: string): string[] {
  const normalized = normalizeText(query);
  if (!normalized) return [];

  const rawTokens = normalized.split(/\s+/).filter(Boolean);
  const expanded: string[] = [];

  for (const token of rawTokens) {
    if (STOP_WORDS.has(token) && rawTokens.length > 1) continue;
    // Convertir año corto aislado (ej. "15" -> "2015")
    if (/^\d{2}$/.test(token)) {
      const fullYear = twoDigitToFullYear(Number(token));
      if (fullYear) {
        expanded.push(String(fullYear));
        continue;
      }
    }
    expanded.push(token);
  }

  return expanded;
}

function levenshtein(a: string, b: string, maxDistance: number): number {
  if (Math.abs(a.length - b.length) > maxDistance) return maxDistance + 1;
  const prev = new Array<number>(b.length + 1);
  const curr = new Array<number>(b.length + 1);

  for (let j = 0; j <= b.length; j += 1) prev[j] = j;

  for (let i = 1; i <= a.length; i += 1) {
    curr[0] = i;
    let rowMin = curr[0];
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      const val = Math.min(
        (prev[j] ?? 0) + 1,
        (curr[j - 1] ?? 0) + 1,
        (prev[j - 1] ?? 0) + cost,
      );
      curr[j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDistance) return maxDistance + 1;
    for (let j = 0; j <= b.length; j += 1) prev[j] = curr[j] ?? 0;
  }

  return prev[b.length] ?? maxDistance + 1;
}

function scoreSingleCandidate(
  candidate: string,
  targetWords: string[],
  haystack: string,
): number {
  const exactWord = targetWords.includes(candidate);
  if (exactWord) return 10;

  // Para sinónimos o abreviaturas cortas (<= 4 letras), exigir inicio de palabra
  // para evitar falsos positivos dentro de otras palabras (ej. "del" en "modelo").
  if (candidate.length <= 4) {
    const prefix = targetWords.some((w) => w.startsWith(candidate));
    return prefix ? 8 : 0;
  }

  if (haystack.includes(candidate)) {
    const prefix = targetWords.some((w) => w.startsWith(candidate));
    if (prefix) return 8;
    return 6;
  }

  // Tolerancia a errores de dedo en palabras no numéricas de >= 4 letras
  if (/^\d+$/.test(candidate)) return 0;
  const maxDist = candidate.length >= 7 ? 2 : 1;

  for (const word of targetWords) {
    if (word.length < 4 || /^\d+$/.test(word)) continue;
    const dist = levenshtein(candidate, word, maxDist);
    if (dist === 1) return 5;
    if (dist === 2) return 3;
  }

  return 0;
}

/**
 * Calcula puntaje de relevancia laxa para un producto contra la consulta.
 * Devuelve `0` si el producto no coincide con la búsqueda.
 */
export function scoreCatalogProduct(
  product: CatalogProduct,
  query: string,
): number {
  const tokens = tokenizeQuery(query);
  if (tokens.length === 0) return 1;

  const haystack = normalizeText(product.searchText);
  const titleNorm = normalizeText(product.title);
  const targetWords = Array.from(new Set(haystack.split(/\s+/).filter(Boolean)));
  const titleWords = titleNorm.split(/\s+/).filter(Boolean);

  let totalScore = 0;
  let matchedCount = 0;

  for (const token of tokens) {
    const candidates = new Set<string>([token]);
    const synonyms = SYNONYM_LOOKUP.get(token);
    if (synonyms) {
      for (const syn of synonyms) candidates.add(syn);
    }

    let bestForToken = 0;
    for (const candidate of candidates) {
      const score = scoreSingleCandidate(candidate, targetWords, haystack);
      if (score > bestForToken) bestForToken = score;

      // Bonus si aparece directamente en el título principal
      if (titleNorm.includes(candidate) || titleWords.includes(candidate)) {
        bestForToken += 3;
      }
    }

    if (bestForToken > 0) {
      matchedCount += 1;
      totalScore += bestForToken;
    }
  }

  // Búsqueda laxa: si el usuario escribe 3+ palabras, exige al menos ~65% de aciertos
  // (ej. si puso un año aproximado o palabra extra, igual encuentra buenas opciones).
  const minRequired =
    tokens.length <= 2 ? tokens.length : Math.ceil(tokens.length * 0.65);

  if (matchedCount < minRequired) return 0;

  return totalScore + (matchedCount === tokens.length ? 8 : 0);
}
