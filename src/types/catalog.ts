export interface BusinessHourSlot {
  dayLabel: string;
  dayIndices: number[]; // 0 = Domingo, 1 = Lunes, ..., 6 = Sábado
  openMinutes: number | null;
  closeMinutes: number | null;
  display: string;
}

export interface BusinessInfo {
  name: string;
  tagline: string;
  shortDescription: string;
  phoneDisplay: string;
  phoneTel: string;
  whatsappNumber: string;
  address: {
    street: string;
    neighborhood: string;
    postalCode: string;
    city: string;
    state: string;
    country: string;
    full: string;
  };
  timezone: string;
  hours: BusinessHourSlot[];
  links: {
    mercadoLibre: string;
    facebookPage: string;
    facebookProfile: string;
    instagram: string;
    googleMaps: string;
    googleMapsEmbed: string;
  };
  brands: string[];
  trustHighlights: Array<{
    title: string;
    description: string;
  }>;
}

export type CatalogProductSource = "mercadolibre" | "despiece" | "referencia";
export type ProductCondition = "Nueva" | "Usada" | "Nueva y Usada";

export interface CatalogProduct {
  id: string;
  title: string;
  price: number | null;
  currency: "MXN";
  condition: ProductCondition;
  source: CatalogProductSource;
  sourceUrl?: string;
  sku?: string;
  image: string;
  imageAlt: string;
  brands: string[];
  models: string[];
  years: number[];
  partTypes: string[];
  searchText: string;
  stock?: number;
  notes?: string;
}

export type VehicleStatus = "Últimas piezas" | "En despiece" | "Consultar stock";

export interface YardVehicle {
  slug: string;
  brand: string;
  model: string;
  yearsLabel: string;
  bodyStyle: string;
  status: VehicleStatus;
  summary: string;
  availableSystems: string[];
  highlightNote: string;
  image: string;
  imageAlt: string;
  source?: "local" | "facebook";
  sourceUrl?: string;
  publishedAt?: string;
  galleryImages?: string[];
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export type PartConditionPreference = "Cualquiera" | "Nueva" | "Usada";
export type DeliveryMethod = "Recoger en Torreón" | "Envío por paquetería";

export interface QuoteDraft {
  brand: string;
  model: string;
  year: string;
  partName: string;
  condition: PartConditionPreference;
  delivery: DeliveryMethod;
  cityOrState?: string;
  notes?: string;
}

export interface CatalogRepository {
  getBusinessInfo(): BusinessInfo;
  getCatalogProducts(): CatalogProduct[];
  getVehicles(): YardVehicle[];
  getVehicleBySlug(slug: string): YardVehicle | undefined;
  getFaqs(): FaqItem[];
}
