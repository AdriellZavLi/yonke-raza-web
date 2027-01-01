import { businessInfo } from "@/data/business";
import { faqItems } from "@/data/faq";
import { referenceParts } from "@/data/reference-parts";
import { yardVehicles } from "@/data/vehicles";
import generatedVehiclesData from "@/data/vehicles.generated.json";
import generatedMercadoLibreData from "@/data/mercadolibre.generated.json";
import { extractCatalogMetadata, normalizeText } from "@/lib/fuzzy-search";
import type {
  CatalogProduct,
  CatalogRepository,
  YardVehicle,
} from "@/types/catalog";

interface GeneratedVehiclesPayload {
  syncedAt: string | null;
  hashtag: string;
  vehicles: YardVehicle[];
}

interface GeneratedMercadoLibrePayload {
  syncedAt: string | null;
  sellerId: string;
  items: CatalogProduct[];
}

const syncedVehicles = generatedVehiclesData as GeneratedVehiclesPayload;
const activeVehicles: YardVehicle[] =
  Array.isArray(syncedVehicles.vehicles) && syncedVehicles.vehicles.length > 0
    ? syncedVehicles.vehicles
    : yardVehicles;

const syncedMercadoLibre =
  generatedMercadoLibreData as GeneratedMercadoLibrePayload;
const mlItems: CatalogProduct[] = Array.isArray(syncedMercadoLibre.items)
  ? syncedMercadoLibre.items
  : [];

/**
 * Convierte cada vehículo en despiece (sincronizado desde Facebook) en un
 * resultado buscable dentro del catálogo unificado estilo RADEC.
 */
const yardCatalogEntries: CatalogProduct[] = activeVehicles.map((vehicle) => {
  const combinedTitle = `${vehicle.brand} ${vehicle.model} — ${vehicle.status}`;
  const meta = extractCatalogMetadata(
    `${vehicle.brand} ${vehicle.model} ${vehicle.yearsLabel} ${vehicle.summary} ${vehicle.availableSystems.join(" ")}`,
  );
  const years = meta.years;
  const brands =
    vehicle.brand && vehicle.brand !== "Vehículo en patio"
      ? Array.from(new Set([vehicle.brand, ...meta.brands.filter((b) => b !== "Multimarca")]))
      : meta.brands;

  return {
    id: `despiece-${vehicle.slug}`,
    title: combinedTitle,
    price: null,
    currency: "MXN",
    condition: "Usada",
    source: "despiece",
    sourceUrl: vehicle.sourceUrl,
    sku: `PATIO-${vehicle.slug.slice(-6).toUpperCase()}`,
    image: vehicle.image,
    imageAlt: vehicle.imageAlt,
    brands,
    models: meta.models.length > 0 ? meta.models : [vehicle.model],
    years,
    partTypes:
      vehicle.availableSystems.length > 0
        ? vehicle.availableSystems
        : meta.partTypes,
    searchText: normalizeText(
      `${vehicle.brand} ${vehicle.model} ${vehicle.yearsLabel} ${vehicle.bodyStyle} ${vehicle.summary} ${vehicle.availableSystems.join(" ")} despiece yonke`,
    ),
    notes: vehicle.highlightNote,
  };
});

/**
 * Catálogo unificado:
 * 1) Publicaciones reales sincronizadas desde Mercado Libre (cuando existan).
 * 2) Vehículos reales en despiece (sincronizados desde Facebook).
 * 3) Referencias base del negocio (mientras se conecta la API de Mercado Libre).
 */
const allCatalogProducts: CatalogProduct[] = [
  ...mlItems,
  ...yardCatalogEntries,
  ...(mlItems.length > 0 ? [] : referenceParts),
];

export interface VehiclesSyncMeta {
  isSyncedFromFacebook: boolean;
  syncedAt: string | null;
  hashtag: string;
}

export interface MercadoLibreSyncMeta {
  isSyncedFromMercadoLibre: boolean;
  syncedAt: string | null;
  sellerId: string;
  itemCount: number;
}

export function getVehiclesSyncMeta(): VehiclesSyncMeta {
  return {
    isSyncedFromFacebook:
      Array.isArray(syncedVehicles.vehicles) && syncedVehicles.vehicles.length > 0,
    syncedAt: syncedVehicles.syncedAt ?? null,
    hashtag: syncedVehicles.hashtag || "#EnDespiece",
  };
}

export function getMercadoLibreSyncMeta(): MercadoLibreSyncMeta {
  return {
    isSyncedFromMercadoLibre: mlItems.length > 0,
    syncedAt: syncedMercadoLibre.syncedAt ?? null,
    sellerId: syncedMercadoLibre.sellerId || "2668902757",
    itemCount: mlItems.length,
  };
}

export const catalogService: CatalogRepository = {
  getBusinessInfo() {
    return businessInfo;
  },
  getCatalogProducts() {
    return allCatalogProducts;
  },
  getVehicles() {
    return activeVehicles;
  },
  getVehicleBySlug(slug: string) {
    return activeVehicles.find((vehicle) => vehicle.slug === slug);
  },
  getFaqs() {
    return faqItems;
  },
};
