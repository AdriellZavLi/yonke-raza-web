"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ExternalLink,
  Filter,
  LayoutGrid,
  List,
  MessageCircle,
  Search,
  ShoppingBag,
  X,
} from "lucide-react";
import { scoreCatalogProduct } from "@/lib/fuzzy-search";
import { buildSimpleWhatsAppUrl } from "@/lib/quote-channel";
import {
  MERCADOLIBRE_ALLOWED_HOSTS,
  getSafeExternalUrl,
} from "@/lib/safe-url";
import type { CatalogProduct } from "@/types/catalog";

interface CatalogExplorerProps {
  products: CatalogProduct[];
  mercadoLibreStoreUrl: string;
}

type SortField = "relevance" | "title" | "price";
type ViewMode = "grid" | "list";

interface FilterAccordionProps {
  title: string;
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
  defaultOpen?: boolean;
  searchPlaceholder?: string;
}

function FilterAccordion({
  title,
  options,
  selected,
  onToggle,
  defaultOpen = false,
  searchPlaceholder = "Buscar",
}: FilterAccordionProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [innerSearch, setInnerSearch] = useState("");

  const visibleOptions = useMemo(() => {
    const q = innerSearch.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => opt.toLowerCase().includes(q));
  }, [options, innerSearch]);

  return (
    <div className="border-b border-sand-deep last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 px-4 py-3.5 text-left text-sm font-bold text-workshop transition-colors duration-200 hover:bg-cream"
      >
        <span className="inline-flex items-center gap-2">
          <span>{title}</span>
          {selected.length > 0 && (
            <span className="font-mono-tech rounded-full bg-burgundy px-2 py-0.5 text-[10px] font-bold text-cream">
              {selected.length}
            </span>
          )}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-muted transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="space-y-2.5 px-4 pb-4">
          <input
            type="search"
            value={innerSearch}
            onChange={(e) => setInnerSearch(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={`Filtrar opciones de ${title}`}
            className="min-h-[38px] w-full rounded-full border border-sand-deep bg-cream px-3.5 py-1.5 text-xs text-workshop placeholder:text-muted/75 focus:border-burgundy focus:outline-none"
          />

          <div className="max-h-52 space-y-1.5 overflow-y-auto pr-1">
            {visibleOptions.length === 0 ? (
              <p className="py-2 text-xs text-muted">Sin coincidencias.</p>
            ) : (
              visibleOptions.map((option) => {
                const checked = selected.includes(option);
                return (
                  <label
                    key={option}
                    className="flex cursor-pointer items-start gap-2.5 rounded-md px-1 py-1 text-xs font-medium text-ink transition-colors duration-150 hover:bg-sand/60"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggle(option)}
                      className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-burgundy"
                    />
                    <span className="leading-snug">{option}</span>
                  </label>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const SOURCE_LABELS: Record<CatalogProduct["source"], string> = {
  mercadolibre: "Mercado Libre",
  despiece: "En Despiece (Patio)",
  referencia: "Referencia / Sobre pedido",
};

const SOURCE_BADGE_CLASSES: Record<CatalogProduct["source"], string> = {
  mercadolibre: "bg-ml-yellow text-workshop",
  despiece: "bg-crimson text-white",
  referencia: "bg-workshop text-cream",
};

function formatPriceMxn(price: number): string {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 2,
  }).format(price);
}

export function CatalogExplorer({
  products,
  mercadoLibreStoreUrl,
}: CatalogExplorerProps) {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") ?? "";
  const initialMarca = searchParams.get("marca") ?? "";

  const [queryInput, setQueryInput] = useState(initialQ);
  const [appliedQuery, setAppliedQuery] = useState(initialQ);

  // Filtros aplicados y borrador (para que también funcione el botón "Aplicar" estilo RADEC)
  const [draftYears, setDraftYears] = useState<string[]>([]);
  const [draftBrands, setDraftBrands] = useState<string[]>(
    initialMarca ? [initialMarca] : [],
  );
  const [draftModels, setDraftModels] = useState<string[]>([]);
  const [draftTypes, setDraftTypes] = useState<string[]>([]);

  const [appliedYears, setAppliedYears] = useState<string[]>([]);
  const [appliedBrands, setAppliedBrands] = useState<string[]>(
    initialMarca ? [initialMarca] : [],
  );
  const [appliedModels, setAppliedModels] = useState<string[]>([]);
  const [appliedTypes, setAppliedTypes] = useState<string[]>([]);

  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [perPage, setPerPage] = useState<number>(21);
  const [sortField, setSortField] = useState<SortField>(
    initialQ ? "relevance" : "title",
  );
  const [sortDesc, setSortDesc] = useState(false);
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Opciones dinámicas estilo RADEC
  const yearOptions = useMemo(() => {
    const years = new Set<number>();
    for (let y = 2026; y >= 1995; y -= 1) years.add(y);
    for (const product of products) {
      for (const y of product.years) years.add(y);
    }
    return Array.from(years)
      .sort((a, b) => b - a)
      .map(String);
  }, [products]);

  const brandOptions = useMemo(() => {
    const brands = new Set<string>();
    for (const product of products) {
      for (const b of product.brands) {
        if (b && b !== "Multimarca") brands.add(b);
      }
    }
    return Array.from(brands).sort((a, b) => a.localeCompare(b, "es"));
  }, [products]);

  const modelOptions = useMemo(() => {
    const models = new Set<string>();
    for (const product of products) {
      for (const m of product.models) {
        if (m) models.add(m);
      }
    }
    return Array.from(models).sort((a, b) => a.localeCompare(b, "es"));
  }, [products]);

  const partTypeOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const product of products) {
      for (const t of product.partTypes) {
        if (!t) continue;
        const key = t
          .normalize("NFD")
          .replace(/\p{Diacritic}/gu, "")
          .toLowerCase();
        if (!map.has(key)) {
          map.set(key, t);
        }
      }
    }
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b, "es"));
  }, [products]);

  const toggleItem = (
    setter: React.Dispatch<React.SetStateAction<string[]>>,
    value: string,
    applySetter: React.Dispatch<React.SetStateAction<string[]>>,
  ) => {
    setter((prev) => {
      const next = prev.includes(value)
        ? prev.filter((item) => item !== value)
        : [...prev, value];
      applySetter(next);
      return next;
    });
    setPage(1);
  };

  const handleApplyFilters = () => {
    setAppliedYears(draftYears);
    setAppliedBrands(draftBrands);
    setAppliedModels(draftModels);
    setAppliedTypes(draftTypes);
    setAppliedQuery(queryInput);
    setPage(1);
    setMobileFiltersOpen(false);
  };

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAppliedQuery(queryInput);
    if (queryInput.trim()) {
      setSortField("relevance");
      setSortDesc(true);
    }
    setPage(1);
  };

  const handleClearAll = () => {
    setQueryInput("");
    setAppliedQuery("");
    setDraftYears([]);
    setDraftBrands([]);
    setDraftModels([]);
    setDraftTypes([]);
    setAppliedYears([]);
    setAppliedBrands([]);
    setAppliedModels([]);
    setAppliedTypes([]);
    setPage(1);
  };

  // Filtrado + búsqueda laxa + ordenamiento
  const results = useMemo(() => {
    const scored: Array<{ product: CatalogProduct; score: number }> = [];

    for (const product of products) {
      if (
        appliedYears.length > 0 &&
        !appliedYears.some((y) => product.years.includes(Number(y)))
      ) {
        continue;
      }
      if (
        appliedBrands.length > 0 &&
        !appliedBrands.some(
          (b) => product.brands.includes(b) || product.brands.includes("Multimarca"),
        )
      ) {
        continue;
      }
      if (
        appliedModels.length > 0 &&
        !appliedModels.some((m) => product.models.includes(m))
      ) {
        continue;
      }
      if (
        appliedTypes.length > 0 &&
        !appliedTypes.some((t) => {
          const target = t
            .normalize("NFD")
            .replace(/\p{Diacritic}/gu, "")
            .toLowerCase();
          return product.partTypes.some(
            (pt) =>
              pt
                .normalize("NFD")
                .replace(/\p{Diacritic}/gu, "")
                .toLowerCase() === target,
          );
        })
      ) {
        continue;
      }

      const score = scoreCatalogProduct(product, appliedQuery);
      if (score <= 0) continue;
      scored.push({ product, score });
    }

    scored.sort((a, b) => {
      if (sortField === "relevance") {
        const diff = b.score - a.score;
        if (diff !== 0) return sortDesc ? diff : -diff;
        return a.product.title.localeCompare(b.product.title, "es");
      }
      if (sortField === "price") {
        const pa = a.product.price ?? Number.MAX_SAFE_INTEGER;
        const pb = b.product.price ?? Number.MAX_SAFE_INTEGER;
        return sortDesc ? pb - pa : pa - pb;
      }
      const cmp = a.product.title.localeCompare(b.product.title, "es");
      return sortDesc ? -cmp : cmp;
    });

    return scored.map((entry) => entry.product);
  }, [
    products,
    appliedQuery,
    appliedYears,
    appliedBrands,
    appliedModels,
    appliedTypes,
    sortField,
    sortDesc,
  ]);

  const totalPages = Math.max(1, Math.ceil(results.length / perPage));
  const safePage = Math.min(page, totalPages);
  const paginated = results.slice((safePage - 1) * perPage, safePage * perPage);

  const activeChips: Array<{ label: string; onRemove: () => void }> = [
    ...(appliedQuery.trim()
      ? [
          {
            label: `Búsqueda: "${appliedQuery.trim()}"`,
            onRemove: () => {
              setQueryInput("");
              setAppliedQuery("");
              setPage(1);
            },
          },
        ]
      : []),
    ...appliedYears.map((y) => ({
      label: `Año: ${y}`,
      onRemove: () => toggleItem(setDraftYears, y, setAppliedYears),
    })),
    ...appliedBrands.map((b) => ({
      label: `Marca: ${b}`,
      onRemove: () => toggleItem(setDraftBrands, b, setAppliedBrands),
    })),
    ...appliedModels.map((m) => ({
      label: `Modelo: ${m}`,
      onRemove: () => toggleItem(setDraftModels, m, setAppliedModels),
    })),
    ...appliedTypes.map((t) => ({
      label: `Tipo: ${t}`,
      onRemove: () => toggleItem(setDraftTypes, t, setAppliedTypes),
    })),
  ];

  const fallbackQuoteSummary = [
    appliedQuery.trim(),
    appliedBrands.join(", "),
    appliedModels.join(", "),
    appliedYears.join(", "),
    appliedTypes.join(", "),
  ]
    .filter(Boolean)
    .join(" · ");

  const fallbackWhatsAppUrl = buildSimpleWhatsAppUrl(
    `Hola Yonke Raza, estuve buscando en su catálogo${
      fallbackQuoteSummary ? `: ${fallbackQuoteSummary}` : ""
    }. ¿Me confirman disponibilidad, precio y fotos por favor?`,
  );

  const sidebarContent = (
    <div className="overflow-hidden rounded-2xl border border-sand-deep bg-white shadow-xs">
      <div className="flex items-center justify-between bg-burgundy px-4 py-3 text-cream">
        <span className="font-display-tight text-2xl font-normal uppercase tracking-wide">
          Filtros y búsqueda
        </span>
        {activeChips.length > 0 && (
          <button
            type="button"
            onClick={handleClearAll}
            className="text-xs font-semibold text-cream/90 underline underline-offset-2 hover:text-cream"
          >
            Limpiar
          </button>
        )}
      </div>

      <FilterAccordion
        title="Año del vehículo"
        options={yearOptions}
        selected={draftYears}
        onToggle={(v) => toggleItem(setDraftYears, v, setAppliedYears)}
        defaultOpen
        searchPlaceholder="Buscar año..."
      />
      <FilterAccordion
        title="Marca del vehículo"
        options={brandOptions}
        selected={draftBrands}
        onToggle={(v) => toggleItem(setDraftBrands, v, setAppliedBrands)}
        defaultOpen
        searchPlaceholder="Buscar marca..."
      />
      <FilterAccordion
        title="Modelo del vehículo"
        options={modelOptions}
        selected={draftModels}
        onToggle={(v) => toggleItem(setDraftModels, v, setAppliedModels)}
        defaultOpen={draftModels.length > 0}
        searchPlaceholder="Buscar modelo..."
      />
      <FilterAccordion
        title="Tipo de Autoparte"
        options={partTypeOptions}
        selected={draftTypes}
        onToggle={(v) => toggleItem(setDraftTypes, v, setAppliedTypes)}
        defaultOpen
        searchPlaceholder="Buscar tipo..."
      />

      <div className="border-t border-sand-deep p-4">
        <button
          type="button"
          onClick={handleApplyFilters}
          className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-crimson px-4 py-2.5 text-sm font-bold uppercase tracking-wider text-white shadow-xs transition-colors duration-200 hover:bg-burgundy-hover"
        >
          Aplicar
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Barra de búsqueda laxa superior (estilo RADEC) */}
      <search aria-label="Buscador laxo de autopartes">
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-col gap-3 rounded-2xl border border-sand-deep bg-white p-4 shadow-xs sm:flex-row sm:items-center"
        >
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="¿Qué estás buscando? Ej. faro izq fiesta 15, calabera, ecu chevy..."
              aria-label="Buscar autoparte"
              className="min-h-[46px] w-full rounded-xl border border-sand-deep bg-cream py-2.5 pr-4 pl-11 text-sm text-workshop placeholder:text-muted/75 focus:border-burgundy focus:outline-none sm:text-base"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-crimson px-6 py-2.5 text-sm font-bold uppercase tracking-wider text-white shadow-xs transition-colors duration-200 hover:bg-burgundy-hover sm:flex-initial"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              Buscar
            </button>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((prev) => !prev)}
              aria-expanded={mobileFiltersOpen}
              className="inline-flex min-h-[46px] items-center justify-center gap-1.5 rounded-xl border border-sand-deep bg-sand px-4 py-2.5 text-sm font-bold text-workshop lg:hidden"
            >
              <Filter className="h-4 w-4" aria-hidden="true" />
              Filtros
            </button>
          </div>
        </form>
      </search>

      {/* Panel de filtros móvil */}
      {mobileFiltersOpen && <div className="lg:hidden">{sidebarContent}</div>}

      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Sidebar de filtros (desktop) */}
        <aside className="hidden lg:sticky lg:top-28 lg:col-span-3 lg:block">
          {sidebarContent}
        </aside>

        {/* Resultados */}
        <div className="space-y-4 lg:col-span-9">
          {/* Toolbar estilo RADEC */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sand-deep bg-white px-4 py-3 shadow-xs">
            <div className="flex flex-wrap items-center gap-3">
              <fieldset
                aria-label="Modo de vista"
                className="inline-flex overflow-hidden rounded-lg border border-sand-deep"
              >
                <legend className="sr-only">Modo de vista</legend>
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-label="Vista cuadrícula"
                  aria-pressed={viewMode === "grid"}
                  className={`inline-flex min-h-9 min-w-9 items-center justify-center p-2 transition-colors duration-150 ${
                    viewMode === "grid"
                      ? "bg-crimson text-white"
                      : "bg-cream text-muted hover:text-workshop"
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  aria-label="Vista lista"
                  aria-pressed={viewMode === "list"}
                  className={`inline-flex min-h-9 min-w-9 items-center justify-center p-2 transition-colors duration-150 ${
                    viewMode === "list"
                      ? "bg-crimson text-white"
                      : "bg-cream text-muted hover:text-workshop"
                  }`}
                >
                  <List className="h-4 w-4" aria-hidden="true" />
                </button>
              </fieldset>

              <label className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
                <span>Artículos</span>
                <select
                  value={perPage}
                  onChange={(e) => {
                    setPerPage(Number(e.target.value));
                    setPage(1);
                  }}
                  className="min-h-9 rounded-md border border-sand-deep bg-cream px-2 py-1 text-xs font-bold text-workshop focus:border-burgundy focus:outline-none"
                >
                  <option value={12}>12</option>
                  <option value={21}>21</option>
                  <option value={36}>36</option>
                </select>
              </label>

              <span className="font-mono-tech text-xs text-muted">
                {results.length} resultado{results.length === 1 ? "" : "s"}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="catalog-sort" className="sr-only">
                Ordenar por
              </label>
              <select
                id="catalog-sort"
                value={sortField}
                onChange={(e) => {
                  const next = e.target.value as SortField;
                  setSortField(next);
                  setSortDesc(next === "relevance");
                }}
                className="min-h-9 rounded-md border border-sand-deep bg-cream px-3 py-1.5 text-xs font-bold text-workshop focus:border-burgundy focus:outline-none"
              >
                <option value="relevance">Relevancia</option>
                <option value="title">Nombre</option>
                <option value="price">Precio</option>
              </select>
              <button
                type="button"
                onClick={() => setSortDesc((prev) => !prev)}
                aria-label={
                  sortDesc ? "Orden descendente" : "Orden ascendente"
                }
                className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-md border border-sand-deep bg-cream text-workshop transition-colors duration-150 hover:bg-sand"
              >
                {sortDesc ? (
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ArrowUp className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Chips de filtros activos */}
          {activeChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {activeChips.map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={chip.onRemove}
                  className="inline-flex items-center gap-1.5 rounded-full border border-burgundy/25 bg-burgundy-soft px-3 py-1 text-xs font-bold text-burgundy transition-colors duration-150 hover:bg-burgundy hover:text-cream"
                >
                  <span>{chip.label}</span>
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ))}
              <button
                type="button"
                onClick={handleClearAll}
                className="px-2 py-1 text-xs font-bold text-muted underline hover:text-workshop"
              >
                Limpiar todo
              </button>
            </div>
          )}

          <p className="text-xs text-muted">
            * Búsqueda flexible: tolera acentos, errores leves de dedo y
            sinónimos (ej. <em>izq/piloto</em>, <em>calavera/stop</em>,{" "}
            <em>fascia/defensa</em>, <em>ecu/computadora</em>).
          </p>

          {/* Listado o vacío */}
          {paginated.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-bronze/50 bg-white p-8 text-center shadow-xs">
              <p className="font-display-tight text-3xl font-normal uppercase text-workshop">
                No encontramos una coincidencia exacta
              </p>
              <p className="mx-auto mt-2 max-w-xl text-sm text-muted sm:text-base">
                Como el inventario de patio y los títulos de Mercado Libre cambian
                a diario, escríbenos por WhatsApp con lo que buscas y nuestro
                equipo te confirma al momento.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <a
                  href={fallbackWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-whatsapp px-6 py-3 text-sm font-bold text-white hover:bg-whatsapp-hover"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Cotizar esto por WhatsApp
                </a>
                <a
                  href={mercadoLibreStoreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-ml-yellow px-5 py-3 text-sm font-bold text-workshop hover:opacity-90"
                >
                  <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                  Ver en Mercado Libre ↗
                </a>
              </div>
            </div>
          ) : viewMode === "grid" ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {paginated.map((item) => {
                const isNonWide =
                  item.image.includes("catalogo-piezas") ||
                  item.image.includes("promo-depo");
                const waUrl = buildSimpleWhatsAppUrl(
                  `Hola Yonke Raza, vi en su buscador: ${item.title}${
                    item.sku ? ` (${item.sku})` : ""
                  }. ¿Me confirman disponibilidad, precio y compatibilidad?`,
                );
                const safeSourceUrl =
                  item.source === "mercadolibre"
                    ? getSafeExternalUrl(
                        item.sourceUrl,
                        MERCADOLIBRE_ALLOWED_HOSTS,
                      )
                    : undefined;
                return (
                  <article
                    key={item.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-sand-deep bg-white shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-bronze/70 hover:shadow-md"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden border-b border-sand bg-cream">
                      <img
                        src={item.image}
                        alt={item.imageAlt}
                        className={`h-full w-full ${
                          isNonWide || item.source === "mercadolibre"
                            ? "object-contain p-2"
                            : "object-cover object-center"
                        }`}
                      />
                      <span
                        className={`font-mono-tech absolute right-2.5 bottom-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase shadow-xs ${SOURCE_BADGE_CLASSES[item.source]}`}
                      >
                        {SOURCE_LABELS[item.source]}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-4">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-muted">
                        <span className="truncate">
                          {item.brands.slice(0, 2).join(", ")}
                        </span>
                        <span className="shrink-0 rounded bg-sand px-1.5 py-0.5 text-[10px] font-bold text-workshop">
                          {item.condition}
                        </span>
                      </div>

                      <h3 className="mt-2 line-clamp-2 text-sm font-bold leading-snug text-workshop">
                        {item.title}
                      </h3>

                      {item.sku && (
                        <p className="font-mono-tech mt-1 text-[11px] text-muted">
                          Ref: <span className="text-burgundy">{item.sku}</span>
                        </p>
                      )}

                      <p className="font-display-tight mt-2 text-2xl font-normal tracking-wide text-workshop">
                        {item.price !== null
                          ? formatPriceMxn(item.price)
                          : "Cotizar precio"}
                      </p>

                      {item.notes && (
                        <p className="mt-1.5 line-clamp-2 flex-1 text-xs text-muted">
                          {item.notes}
                        </p>
                      )}

                      <div className="mt-4 flex flex-col gap-2">
                        {safeSourceUrl ? (
                          <a
                            href={safeSourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-ml-yellow px-3 py-2 text-xs font-bold text-workshop transition-opacity duration-150 hover:opacity-90"
                          >
                            Ver en Mercado Libre
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        ) : null}
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-whatsapp px-3 py-2 text-xs font-bold text-white transition-colors duration-150 hover:bg-whatsapp-hover"
                        >
                          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          Cotizar por WhatsApp
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="space-y-3">
              {paginated.map((item) => {
                const isNonWide =
                  item.image.includes("catalogo-piezas") ||
                  item.image.includes("promo-depo");
                const waUrl = buildSimpleWhatsAppUrl(
                  `Hola Yonke Raza, vi en su buscador: ${item.title}${
                    item.sku ? ` (${item.sku})` : ""
                  }. ¿Me confirman disponibilidad, precio y compatibilidad?`,
                );
                const safeSourceUrl =
                  item.source === "mercadolibre"
                    ? getSafeExternalUrl(
                        item.sourceUrl,
                        MERCADOLIBRE_ALLOWED_HOSTS,
                      )
                    : undefined;
                return (
                  <article
                    key={item.id}
                    className="flex flex-col gap-4 overflow-hidden rounded-2xl border border-sand-deep bg-white p-4 shadow-xs transition-colors duration-150 hover:border-bronze sm:flex-row sm:items-center"
                  >
                    <div className="aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl border border-sand bg-cream sm:h-28 sm:w-36">
                      <img
                        src={item.image}
                        alt={item.imageAlt}
                        className={`h-full w-full ${
                          isNonWide || item.source === "mercadolibre"
                            ? "object-contain p-1.5"
                            : "object-cover object-center"
                        }`}
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`font-mono-tech rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${SOURCE_BADGE_CLASSES[item.source]}`}
                        >
                          {SOURCE_LABELS[item.source]}
                        </span>
                        <span className="rounded bg-sand px-1.5 py-0.5 text-[10px] font-bold text-workshop">
                          {item.condition}
                        </span>
                        {item.sku && (
                          <span className="font-mono-tech text-[11px] text-burgundy">
                            {item.sku}
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-workshop">
                        {item.title}
                      </h3>
                      {item.notes && (
                        <p className="text-xs text-muted">{item.notes}</p>
                      )}
                    </div>
                    <div className="flex shrink-0 flex-col items-stretch gap-2 sm:w-44 sm:items-end">
                      <p className="font-display-tight text-2xl font-normal text-workshop">
                        {item.price !== null
                          ? formatPriceMxn(item.price)
                          : "Cotizar precio"}
                      </p>
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg bg-whatsapp px-3 py-2 text-xs font-bold text-white hover:bg-whatsapp-hover"
                      >
                        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        WhatsApp
                      </a>
                      {safeSourceUrl && (
                        <a
                          href={safeSourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[38px] w-full items-center justify-center gap-1 rounded-lg bg-ml-yellow px-3 py-1.5 text-xs font-bold text-workshop hover:opacity-90"
                        >
                          Mercado Libre
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Paginación */}
          {totalPages > 1 && (
            <nav
              aria-label="Paginación de resultados"
              className="flex items-center justify-center gap-2 pt-2"
            >
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="min-h-10 rounded-lg border border-sand-deep bg-white px-4 py-2 text-xs font-bold text-workshop disabled:cursor-not-allowed disabled:opacity-40"
              >
                Anterior
              </button>
              <span className="font-mono-tech px-2 text-xs font-bold text-muted">
                Página {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="min-h-10 rounded-lg border border-sand-deep bg-white px-4 py-2 text-xs font-bold text-workshop disabled:cursor-not-allowed disabled:opacity-40"
              >
                Siguiente
              </button>
            </nav>
          )}

          {/* Respaldo humano siempre visible */}
          <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-workshop-border bg-workshop p-5 text-cream sm:flex-row sm:items-center sm:p-6">
            <div>
              <p className="font-display-tight text-2xl font-normal uppercase text-cream">
                ¿No apareció la pieza exacta?
              </p>
              <p className="mt-1 text-sm text-cream/80">
                Nuestro equipo la busca por ti en almacén, patio o sobre pedido.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2.5">
              <a
                href={fallbackWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-whatsapp px-5 py-2.5 text-sm font-bold text-white hover:bg-whatsapp-hover"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Preguntar por WhatsApp
              </a>
              <Link
                href="/cotizar/"
                className="inline-flex min-h-[44px] items-center rounded-xl border border-cream/25 bg-workshop-elevated px-4 py-2.5 text-sm font-bold text-cream hover:border-bronze-light"
              >
                Cotizador guiado
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
