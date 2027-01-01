import type { CatalogProduct } from "@/types/catalog";
import { extractCatalogMetadata, normalizeText } from "@/lib/fuzzy-search";

interface RawReferencePart {
  id: string;
  title: string;
  condition: CatalogProduct["condition"];
  image: string;
  imageAlt: string;
  extraKeywords: string;
  notes: string;
  sku?: string;
}

const RAW_PARTS: RawReferencePart[] = [
  {
    id: "ref-depo-faros",
    title: "Faros Delanteros DEPO (Piloto / Copiloto) — Multimarca",
    condition: "Nueva",
    image: "/images/promo-depo.jpeg",
    imageAlt: "Faros delanteros DEPO nuevos en Yonke Raza",
    extraKeywords:
      "faro optica luz delantera izquierdo derecho piloto copiloto halógeno led depo ford chevrolet vw nissan toyota mazda kia ram mitsubishi",
    notes: "Confirma año, versión y lado (piloto/copiloto) por WhatsApp.",
    sku: "DEPO-FARO",
  },
  {
    id: "ref-depo-calaveras",
    title: "Calaveras Traseras DEPO (Izquierda / Derecha) — Multimarca",
    condition: "Nueva",
    image: "/images/promo-depo.jpeg",
    imageAlt: "Calaveras traseras DEPO nuevas en Yonke Raza",
    extraKeywords:
      "calavera stop mica luz trasera interior exterior depo ford chevrolet vw volkswagen nissan toyota mazda kia ram mitsubishi",
    notes: "Confirmamos conector, lado y existencia en tienda o Mercado Libre.",
    sku: "DEPO-CAL",
  },
  {
    id: "ref-depo-niebla",
    title: "Faros de Niebla y Cuartos DEPO — Autos y Camionetas",
    condition: "Nueva",
    image: "/images/promo-depo.jpeg",
    imageAlt: "Faros de niebla DEPO disponibles en Yonke Raza",
    extraKeywords: "neblinero antiniebla niebla bisel cuarto direccional depo",
    notes: "Consulta versión de fascia para validar compatibilidad exacta.",
    sku: "DEPO-NIEB",
  },
  {
    id: "ref-alternadores",
    title: "Alternadores y Marchas — Nuevos y Usados Revisados",
    condition: "Nueva y Usada",
    image: "/images/catalogo-piezas.jpeg",
    imageAlt: "Alternadores automotrices revisados en Yonke Raza",
    extraKeywords:
      "alternador regulador marcha motor arranque electrico polea ford chevrolet vw volkswagen nissan toyota mazda kia ram mitsubishi dodge chrysler",
    notes: "Comparte motorización o foto de pines y número de parte.",
    sku: "YR-ALT",
  },
  {
    id: "ref-computadoras-ecu",
    title: "Computadoras Automotrices (ECU / ECM / PCM / BCM)",
    condition: "Nueva y Usada",
    image: "/images/catalogo-piezas.jpeg",
    imageAlt: "Computadora automotriz ECU en Yonke Raza",
    extraKeywords:
      "computadora ecu ecm pcm bcm tcm modulo abs bolsa aire electronico ford chevrolet vw volkswagen nissan toyota dodge chrysler mazda kia",
    notes: "Envía foto legible de la etiqueta con el número de parte original.",
    sku: "YR-ECU",
  },
  {
    id: "ref-suspension-amortiguadores",
    title: "Amortiguadores, Horquillas y Suspensión — Delantera y Trasera",
    condition: "Nueva y Usada",
    image: "/images/banner-principal.jpeg",
    imageAlt: "Suspensión, amortiguadores y frenos en Yonke Raza",
    extraKeywords:
      "amortiguador strut horquilla rotula terminal direccion cremallera mango maza balero toyota nissan ford chevrolet vw volkswagen mazda kia ram mitsubishi",
    notes: "Especifica eje delantero/trasero y lado piloto/copiloto.",
    sku: "YR-SUSP",
  },
  {
    id: "ref-frenos-flechas",
    title: "Flechas Homocinéticas, Discos, Calipers y Frenos",
    condition: "Nueva y Usada",
    image: "/images/banner-principal.jpeg",
    imageAlt: "Refacciones de frenos y flechas en Yonke Raza",
    extraKeywords:
      "flecha homocinetica semieje freno disco caliper tambor booster abs nissan maxima sentra versa toyota ford chevrolet vw",
    notes: "Indica transmisión (estándar/automático) y si lleva sensor ABS.",
    sku: "YR-FREN",
  },
  {
    id: "ref-carroceria-frente",
    title: "Defensas (Fascias), Cofres, Salpicaderas y Parrillas",
    condition: "Nueva y Usada",
    image: "/images/banner-carroceria.jpeg",
    imageAlt: "Defensas, cofres y salpicaderas de carrocería en Yonke Raza",
    extraKeywords:
      "defensa fascia bumper cofre salpicadera parrilla tolva marco radiador carroceria colision ford chevrolet vw volkswagen nissan toyota mazda kia ram mitsubishi",
    notes: "Envía año y versión exacta; cotizamos empaque para envío nacional.",
    sku: "YR-CARR",
  },
  {
    id: "ref-carroceria-puertas",
    title: "Puertas, Cajuelas, Compuertas y Espejos Laterales",
    condition: "Usada",
    image: "/images/banner-carroceria.jpeg",
    imageAlt: "Puertas, cajuelas y espejos automotrices en Yonke Raza",
    extraKeywords:
      "puerta cajuela compuerta espejo retrovisor elevador cristal manija chapa carroceria ford fiesta chrysler voyager dodge caravan chevrolet vw nissan",
    notes: "Enviamos fotos reales del estado de la pieza por WhatsApp.",
    sku: "YR-PUER",
  },
  {
    id: "ref-chevy-switch",
    title: "Carcasa y Switch de Encendido Chevrolet Chevy (2002 y similares)",
    condition: "Usada",
    image: "/images/catalogo-piezas.jpeg",
    imageAlt: "Switch de encendido Chevrolet Chevy en Yonke Raza",
    extraKeywords: "chevrolet chevy 2002 2000 2001 2003 2004 switch encendido carcasa ignicion llave",
    notes: "Confirma si tu Chevy lleva llave con chip o sin chip.",
    sku: "YR-CHEVY-SW",
  },
  {
    id: "ref-vw-jetta",
    title: "Autopartes Volkswagen Jetta — Faros, Fascias, Suspensión y Eléctrico",
    condition: "Nueva y Usada",
    image: "/images/banner-principal.jpeg",
    imageAlt: "Autopartes para Volkswagen Jetta en Yonke Raza",
    extraKeywords:
      "volkswagen vw jetta faro calavera depo defensa fascia cofre alternador computadora amortiguador suspension",
    notes: "Manejamos opciones nuevas y usadas según generación y año.",
    sku: "YR-VW-JETTA",
  },
  {
    id: "ref-mitsubishi-mirage",
    title: "Autopartes Mitsubishi Mirage — Carrocería, Ópticas y Eléctrico",
    condition: "Nueva y Usada",
    image: "/images/banner-principal.jpeg",
    imageAlt: "Autopartes para Mitsubishi Mirage en Yonke Raza",
    extraKeywords:
      "mitsubishi mirage faro calavera defensa fascia cofre alternador suspension espejo",
    notes: "Consulta disponibilidad del día y opción nueva sobre pedido.",
    sku: "YR-MIT-MIRAGE",
  },
];

export const referenceParts: CatalogProduct[] = RAW_PARTS.map((item) => {
  const meta = extractCatalogMetadata(`${item.title} ${item.extraKeywords}`);
  return {
    id: item.id,
    title: item.title,
    price: null,
    currency: "MXN",
    condition: item.condition,
    source: "referencia",
    sku: item.sku,
    image: item.image,
    imageAlt: item.imageAlt,
    brands: meta.brands,
    models: meta.models,
    years: meta.years,
    partTypes: meta.partTypes,
    searchText: normalizeText(
      `${item.title} ${item.extraKeywords} ${item.notes} ${meta.brands.join(" ")} ${meta.models.join(" ")} ${meta.partTypes.join(" ")} ${meta.years.join(" ")}`,
    ),
    notes: item.notes,
  };
});
