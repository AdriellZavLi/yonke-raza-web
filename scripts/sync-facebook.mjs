import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const OUTPUT_JSON = path.join(ROOT_DIR, "src", "data", "vehicles.generated.json");
const IMAGES_DIR = path.join(ROOT_DIR, "public", "images", "despiece");
const FALLBACK_IMAGE = "/images/banner-carroceria.jpeg";

const KNOWN_BRANDS = [
  { label: "Chrysler / Dodge", patterns: ["chrysler", "dodge", "voyager", "town & country", "caravan", "journey", "avenger", "neon"] },
  { label: "Volkswagen", patterns: ["volkswagen", "vw", "jetta", "golf", "vento", "polo", "passat", "beetle", "tiguan"] },
  { label: "Chevrolet", patterns: ["chevrolet", "chevy", "aveo", "spark", "cruze", "sonic", "malibu", "silverado", "tahoe", "suburban", "equinox"] },
  { label: "Ford", patterns: ["ford", "fiesta", "focus", "mustang", "fusion", "escape", "explorer", "f-150", "f150", "ranger", "ecosport"] },
  { label: "Nissan", patterns: ["nissan", "versa", "sentra", "tsuru", "altima", "maxima", "tiida", "march", "frontier", "np300", "kicks", "rogue"] },
  { label: "Toyota", patterns: ["toyota", "corolla", "camry", "yaris", "rav4", "tacoma", "hilux", "avanza", "sienna", "prius"] },
  { label: "Mazda", patterns: ["mazda", "mazda2", "mazda3", "mazda6", "cx-3", "cx-5", "cx-9"] },
  { label: "KIA", patterns: ["kia", "rio", "forte", "optima", "sportage", "sorento", "soul"] },
  { label: "RAM", patterns: ["ram", "ram 1500", "ram 2500", "ram 700"] },
  { label: "Mitsubishi", patterns: ["mitsubishi", "mirage", "lancer", "outlander", "l200", "montero"] },
  { label: "Honda", patterns: ["honda", "civic", "accord", "cr-v", "crv", "fit", "hr-v", "city", "odyssey"] },
  { label: "Hyundai", patterns: ["hyundai", "i10", "accent", "elantra", "tucson", "santa fe", "creta"] },
  { label: "Jeep", patterns: ["jeep", "cherokee", "grand cherokee", "wrangler", "compass", "patriot", "renegade"] },
  { label: "GMC", patterns: ["gmc", "sierra", "yukon", "acadia", "terrain"] },
  { label: "BMW", patterns: ["bmw"] },
  { label: "Seat", patterns: ["seat", "ibiza", "leon", "toledo"] },
  { label: "Suzuki", patterns: ["suzuki", "swift", "ignis", "vitara"] },
  { label: "Renault", patterns: ["renault", "duster", "logan", "sandero", "kwid"] },
  { label: "Peugeot", patterns: ["peugeot", "206", "207", "208", "301", "2008", "3008"] },
];

const SYSTEM_KEYWORDS = [
  { label: "Motor y transmisión", keywords: ["motor", "transmision", "caja", "radiador", "cabeza", "soporte"] },
  { label: "Suspensión, dirección y frenos", keywords: ["suspension", "amortiguador", "freno", "direccion", "flecha", "horquilla", "disco", "caliper"] },
  { label: "Eléctrico y electrónico", keywords: ["electrico", "electronico", "alternador", "marcha", "computadora", "ecu", "modulo", "switch", "arnes", "sensor"] },
  { label: "Carrocería", keywords: ["carroceria", "puerta", "cofre", "defensa", "fascia", "salpicadera", "cajuela", "espejo", "parrilla"] },
  { label: "Iluminación", keywords: ["faro", "calavera", "luz", "luces", "depo", "niebla", "iluminacion"] },
  { label: "Interiores y accesorios", keywords: ["interior", "asiento", "tablero", "consola", "volante", "manija", "accesorio", "cluster"] },
];

function stripDiacritics(value) {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}

function stripEmojisAndInvisibles(value) {
  return value
    .replace(/[\u200B-\u200F\u202A-\u202E\u2060]/g, "")
    .replace(/\uFE0E|\uFE0F/g, "")
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function toTitleCaseIfShouting(value) {
  const letters = value.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g, "");
  if (letters.length === 0) return value;
  const upperRatio =
    (value.replace(/[^A-ZÁÉÍÓÚÜÑ]/g, "").length) / letters.length;
  if (upperRatio < 0.75) return value;
  return value
    .toLowerCase()
    .replace(/(^|[\s\-/(])([a-záéíóúüñ])/g, (_, sep, ch) => `${sep}${ch.toUpperCase()}`)
    .replace(/\b(\d+(?:\.\d+)?)(l)\b/g, "$1L")
    .replace(/\bV(\d+)\b/gi, "V$1")
    .replace(/\b(De|Del|La|Las|Los|Para|Por|En|Con|Y)\b/g, (word, _, offset) =>
      offset === 0 ? word : word.toLowerCase(),
    );
}

function slugify(value) {
  return stripDiacritics(value)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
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
    // El archivo .env puede no existir; ignorar.
  }
}

function detectBrand(normalizedText) {
  for (const brand of KNOWN_BRANDS) {
    for (const pattern of brand.patterns) {
      const escaped = pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(`\\b${escaped}\\b`, "i");
      if (regex.test(normalizedText)) {
        return brand.label;
      }
    }
  }
  return "Vehículo en patio";
}

function detectYears(text) {
  const matches = text.match(/\b(19[89]\d|20[0-3]\d)\b/g);
  if (!matches || matches.length === 0) {
    return "Consultar año / versión";
  }
  const unique = Array.from(new Set(matches));
  return unique.length === 1 ? `Modelo ${unique[0]}` : `Modelos ${unique.join(" / ")}`;
}

function detectSystems(normalizedText) {
  const detected = SYSTEM_KEYWORDS.filter((item) =>
    item.keywords.some((kw) => normalizedText.includes(kw)),
  ).map((item) => item.label);

  if (detected.length > 0) return detected;
  return [
    "Motor y transmisión",
    "Suspensión y frenos",
    "Carrocería e iluminación",
    "Eléctrico e interiores",
  ];
}

function detectBodyStyle(normalizedText) {
  if (normalizedText.includes("pickup") || normalizedText.includes("camioneta")) {
    return "Camioneta / Pickup";
  }
  if (normalizedText.includes("minivan") || normalizedText.includes("van")) {
    return "Minivan";
  }
  if (normalizedText.includes("suv")) {
    return "SUV";
  }
  if (normalizedText.includes("hatchback")) {
    return "Hatchback";
  }
  if (normalizedText.includes("sedan")) {
    return "Sedán";
  }
  return "Unidad en patio";
}

function extractTitle(message, brand) {
  const lines = message
    .split(/\r?\n/)
    .map((line) => stripEmojisAndInvisibles(line.replace(/#[\p{L}\p{N}_-]+/gu, "")))
    .map((line) => line.replace(/^[¡!¿?\s*\-•–—:]+|[!¡¿?\s\-•–—:]+$/g, "").trim())
    .filter((line) => line.length >= 3);

  let title = lines[0] ?? brand;

  // Quitar frases promocionales frecuentes al inicio
  title = title
    .replace(
      /^(?:últimas|ultimas)\s+piezas\s+(?:de\s+)?(?:este|esta|estos|estas)?\s*/i,
      "",
    )
    .replace(/^(?:refacciones|autopartes|piezas)\s+(?:de|para)?\s*/i, "")
    .replace(/^en\s+despiece\s*(?:de|para)?\s*/i, "")
    .trim();

  // Quitar sufijos promocionales frecuentes al final
  title = title
    .replace(/\s*[–—\-|·]\s*(?:venta\s+por\s+partes?|por\s+partes?|en\s+despiece|disponibles?)\s*$/i, "")
    .replace(/\s+(?:venta\s+por\s+partes?|en\s+despiece)\s*$/i, "")
    .trim();

  // Quitar la marca al inicio si ya viene en `brand` (ej. "Chrysler", "Dodge", "Ford")
  if (brand !== "Vehículo en patio") {
    const brandTokens = brand
      .split("/")
      .map((part) => part.trim())
      .filter(Boolean);
    for (const token of brandTokens) {
      const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const prefixRegex = new RegExp(`^${escaped}\\b[\\s\\-:/]*`, "i");
      if (prefixRegex.test(title)) {
        const stripped = title.replace(prefixRegex, "").trim();
        if (stripped.length >= 2) {
          title = stripped;
          break;
        }
      }
    }
  }

  title = title.replace(/^[¡!¿?\s*\-•–—:]+|[!¡¿?\s\-•–—:]+$/g, "").trim();
  title = toTitleCaseIfShouting(title || brand);

  if (title.length > 70) {
    const cut = title.slice(0, 70);
    const lastSpace = cut.lastIndexOf(" ");
    title = (lastSpace > 20 ? cut.slice(0, lastSpace) : cut).trim();
  }

  return title;
}

function buildSummary(message) {
  const cleaned = stripEmojisAndInvisibles(
    message.replace(/#[\p{L}\p{N}_-]+/gu, ""),
  )
    .replace(/\s+/g, " ")
    .trim();
  if (cleaned.length <= 180) return cleaned;
  const cut = cleaned.slice(0, 177);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 100 ? cut.slice(0, lastSpace) : cut).trimEnd()}...`;
}

function collectImageUrls(post) {
  const urls = new Set();
  if (typeof post.full_picture === "string" && post.full_picture.startsWith("http")) {
    urls.add(post.full_picture);
  }
  const attachments = post.attachments?.data ?? [];
  for (const att of attachments) {
    const mediaSrc = att?.media?.image?.src;
    if (typeof mediaSrc === "string" && mediaSrc.startsWith("http")) {
      urls.add(mediaSrc);
    }
    const subItems = att?.subattachments?.data ?? [];
    for (const sub of subItems) {
      const subSrc = sub?.media?.image?.src;
      if (typeof subSrc === "string" && subSrc.startsWith("http")) {
        urls.add(subSrc);
      }
    }
  }
  return Array.from(urls);
}

function parsePostToVehicle(post, imagePaths) {
  const message = String(post.message ?? "").trim();
  const normalized = stripDiacritics(message);
  const brand = detectBrand(normalized);
  const yearsLabel = detectYears(message);
  const model = extractTitle(message, brand);
  const status =
    normalized.includes("ultimas piezas") || normalized.includes("ultima pieza")
      ? "Últimas piezas"
      : "En despiece";
  const bodyStyle = detectBodyStyle(normalized);
  const availableSystems = detectSystems(normalized);
  const postIdParts = String(post.id ?? "").split("_");
  const shortId = postIdParts.pop() ?? String(Date.now());
  const ownerId = postIdParts.join("_");
  const canonicalSourceUrl =
    ownerId && /^\d+$/.test(ownerId) && /^\d+$/.test(shortId)
      ? `https://www.facebook.com/${ownerId}/posts/${shortId}`
      : typeof post.permalink_url === "string"
        ? post.permalink_url
        : undefined;
  const slugBase = slugify(`${brand}-${model}`) || "vehiculo";
  const slug = `${slugBase}-${shortId.slice(-6)}`.replace(/[^a-z0-9-]/g, "");

  return {
    slug,
    brand,
    model,
    yearsLabel,
    bodyStyle,
    status,
    summary: buildSummary(message),
    availableSystems,
    highlightNote: "Publicación sincronizada desde Facebook. Confirma existencia y precio por WhatsApp.",
    image: imagePaths[0] ?? FALLBACK_IMAGE,
    imageAlt: `${brand} ${model} en despiece — Yonke Raza Torreón`,
    source: "facebook",
    sourceUrl: canonicalSourceUrl,
    publishedAt: typeof post.created_time === "string" ? post.created_time : undefined,
    ...(imagePaths.length > 1 ? { galleryImages: imagePaths } : {}),
  };
}

function extensionFromContentType(contentType) {
  if (!contentType) return ".jpg";
  if (contentType.includes("png")) return ".png";
  if (contentType.includes("webp")) return ".webp";
  return ".jpg";
}

async function fetchImageBuffer(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} al descargar imagen`);
  }
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.startsWith("image/")) {
    throw new Error(`Contenido no válido (${contentType})`);
  }
  const ext = extensionFromContentType(contentType);
  const buffer = Buffer.from(await response.arrayBuffer());
  const hash = createHash("sha256").update(buffer).digest("hex");
  return { buffer, ext, hash };
}

async function cleanupOrphanImages(keptFileNames) {
  try {
    const existing = await readdir(IMAGES_DIR);
    for (const file of existing) {
      if (!keptFileNames.has(file)) {
        await unlink(path.join(IMAGES_DIR, file));
      }
    }
  } catch {
    // Carpeta nueva o vacía.
  }
}

async function runSelfTest() {
  const samplePost = {
    id: "1399078959961851_987654321",
    message:
      "¡Últimas piezas de este Ford Fiesta 2016 Hatchback!\nMotor y transmisión, suspensión, frenos, puertas, faros e interiores disponibles. #EnDespiece #YonkeRaza #Torreón",
    created_time: "2026-12-08T15:30:00+0000",
    permalink_url: "https://www.facebook.com/yonkeraza/posts/987654321",
    full_picture: "https://example.com/fiesta.jpg",
  };

  const parsed = parsePostToVehicle(samplePost, ["/images/despiece/sample.jpg"]);
  console.log("Self-test de parser de Facebook OK:");
  console.log(JSON.stringify(parsed, null, 2));

  if (parsed.brand !== "Ford") throw new Error(`Marca esperada Ford, obtuve ${parsed.brand}`);
  if (parsed.status !== "Últimas piezas") throw new Error(`Estado inesperado: ${parsed.status}`);
  if (!parsed.yearsLabel.includes("2016")) throw new Error(`Año inesperado: ${parsed.yearsLabel}`);
  if (parsed.availableSystems.length < 4) throw new Error("Faltaron sistemas detectados");
  if (parsed.sourceUrl !== "https://www.facebook.com/1399078959961851/posts/987654321") {
    throw new Error(`sourceUrl inesperado: ${parsed.sourceUrl}`);
  }
}

async function main() {
  if (process.argv.includes("--self-test")) {
    await runSelfTest();
    return;
  }

  await loadEnvFile(".env.local");
  await loadEnvFile(".env");

  const pageId = process.env.FB_PAGE_ID?.trim();
  const accessToken = process.env.FB_PAGE_ACCESS_TOKEN?.trim();
  const hashtag = (process.env.FB_DESPIECE_HASHTAG?.trim() || "#EnDespiece");
  const normalizedHashtag = stripDiacritics(hashtag);
  const graphVersion = process.env.FB_GRAPH_VERSION?.trim() || "v22.0";
  const postLimit = Number(process.env.FB_POST_LIMIT || "50");

  if (!pageId || !accessToken) {
    console.error(
      [
        "Faltan credenciales de Meta Graph API.",
        "Configura FB_PAGE_ID y FB_PAGE_ACCESS_TOKEN en:",
        "  - .env.local (para pruebas locales), o",
        "  - GitHub Repository Secrets (para el cronjob en Actions).",
        "Consulta el README.md para la guía paso a paso.",
      ].join("\n"),
    );
    process.exitCode = 1;
    return;
  }

  const fields =
    "id,message,created_time,permalink_url,full_picture,attachments{media_type,media,subattachments{media}}";
  const url = new URL(
    `https://graph.facebook.com/${graphVersion}/${encodeURIComponent(pageId)}/posts`,
  );
  url.searchParams.set("fields", fields);
  url.searchParams.set("limit", String(Number.isFinite(postLimit) ? postLimit : 50));
  url.searchParams.set("access_token", accessToken);

  console.log(`Consultando publicaciones de la página ${pageId} (${graphVersion})...`);
  const response = await fetch(url);
  const payload = await response.json();

  if (!response.ok || payload.error) {
    const errMsg = payload?.error?.message ?? `HTTP ${response.status}`;
    const errCode = payload?.error?.code ?? "desconocido";
    console.error(`Error de Meta Graph API (código ${errCode}): ${errMsg}`);

    // Diagnóstico seguro (nunca imprime tokens)
    if (errCode === 100) {
      try {
        const metaUrl = new URL(
          `https://graph.facebook.com/${graphVersion}/${encodeURIComponent(pageId)}`,
        );
        metaUrl.searchParams.set("metadata", "1");
        metaUrl.searchParams.set("fields", "id,name");
        metaUrl.searchParams.set("access_token", accessToken);
        const metaRes = await fetch(metaUrl);
        const metaData = await metaRes.json();
        const nodeType = metaData?.metadata?.type;
        if (nodeType) {
          console.error(
            `Diagnóstico: el ID ${pageId} es de tipo "${nodeType}"${metaData?.name ? ` (${metaData.name})` : ""}.`,
          );
          if (nodeType !== "page") {
            console.error(
              "FB_PAGE_ID debe ser el ID de tu Página de Facebook (no tu App ID ni tu User ID).",
            );
          }
        }
      } catch {
        // Ignorar fallo secundario de diagnóstico.
      }

      try {
        const accountsUrl = new URL(
          `https://graph.facebook.com/${graphVersion}/me/accounts`,
        );
        accountsUrl.searchParams.set("fields", "id,name");
        accountsUrl.searchParams.set("access_token", accessToken);
        const accountsRes = await fetch(accountsUrl);
        const accountsData = await accountsRes.json();
        const pages = Array.isArray(accountsData?.data) ? accountsData.data : [];
        if (pages.length > 0) {
          console.error("Páginas accesibles con este token (id / name):");
          for (const page of pages) {
            console.error(`  - ${page.id}: ${page.name}`);
          }
        }
      } catch {
        // Ignorar si es un token de Página o no tiene acceso a /me/accounts.
      }
    }

    process.exitCode = 1;
    return;
  }

  const posts = Array.isArray(payload.data) ? payload.data : [];
  const matchingPosts = posts.filter((post) => {
    const message = typeof post?.message === "string" ? post.message : "";
    return stripDiacritics(message).includes(normalizedHashtag);
  });

  console.log(
    `Publicaciones leídas: ${posts.length} | Con hashtag ${hashtag}: ${matchingPosts.length}`,
  );

  await mkdir(IMAGES_DIR, { recursive: true });
  const keptFiles = new Set();
  const vehicles = [];

  for (const post of matchingPosts) {
    const imageUrls = collectImageUrls(post).slice(0, 10);
    const shortId = String(post.id ?? "").split("_").pop() ?? String(vehicles.length + 1);
    const baseKey = slugify(`post-${shortId}`);
    const localPaths = [];
    const seenHashes = new Set();

    for (let idx = 0; idx < imageUrls.length; idx += 1) {
      try {
        const { buffer, ext, hash } = await fetchImageBuffer(imageUrls[idx]);
        if (seenHashes.has(hash)) {
          continue;
        }
        seenHashes.add(hash);
        const fileName = `${baseKey}-${localPaths.length + 1}${ext}`;
        await writeFile(path.join(IMAGES_DIR, fileName), buffer);
        keptFiles.add(fileName);
        localPaths.push(`/images/despiece/${fileName}`);
      } catch (err) {
        console.warn(`No se pudo descargar imagen ${idx + 1} del post ${post.id}: ${err.message}`);
      }
    }

    vehicles.push(parsePostToVehicle(post, localPaths));
  }

  await cleanupOrphanImages(keptFiles);

  const output = {
    syncedAt: new Date().toISOString(),
    hashtag,
    vehicles,
  };

  await writeFile(OUTPUT_JSON, `${JSON.stringify(output, null, 2)}\n`, "utf8");
  console.log(`Sincronización completa: ${vehicles.length} vehículo(s) guardados en ${OUTPUT_JSON}`);
}

main().catch((error) => {
  console.error("Fallo inesperado en sync-facebook:", error);
  process.exitCode = 1;
});
