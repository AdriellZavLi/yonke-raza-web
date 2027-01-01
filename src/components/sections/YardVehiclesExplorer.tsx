"use client";

import { useMemo, useState } from "react";
import { MessageCircle, Search } from "lucide-react";
import { buildSimpleWhatsAppUrl } from "@/lib/quote-channel";
import type { YardVehicle } from "@/types/catalog";
import { VehicleCard } from "./VehicleCard";

interface YardVehiclesExplorerProps {
  vehicles: YardVehicle[];
}

export function YardVehiclesExplorer({ vehicles }: YardVehiclesExplorerProps) {
  const [query, setQuery] = useState("");
  const [selectedBrand, setSelectedBrand] = useState<string>("Todas");
  const [selectedStatus, setSelectedStatus] = useState<string>("Todos");

  const brands = useMemo(() => {
    const unique = Array.from(new Set(vehicles.map((v) => v.brand)));
    return ["Todas", ...unique];
  }, [vehicles]);

  const statuses: string[] = [
    "Todos",
    "Últimas piezas",
    "En despiece",
    "Consultar stock",
  ];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return vehicles.filter((vehicle) => {
      if (selectedBrand !== "Todas" && vehicle.brand !== selectedBrand) return false;
      if (selectedStatus !== "Todos" && vehicle.status !== selectedStatus) return false;
      if (!q) return true;
      const haystack = [
        vehicle.brand,
        vehicle.model,
        vehicle.bodyStyle,
        vehicle.summary,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [vehicles, query, selectedBrand, selectedStatus]);

  const gridColsClass =
    filtered.length <= 2
      ? "grid gap-6 md:grid-cols-2"
      : "grid gap-6 md:grid-cols-2 lg:grid-cols-3";

  return (
    <div className="space-y-8">
      <div className="grid gap-4 rounded-xl border border-sand-deep bg-white p-4 sm:p-5 md:grid-cols-12 md:items-end">
        <div className="md:col-span-5">
          <label
            htmlFor="vehicle-search"
            className="mb-1.5 block text-sm font-medium text-workshop"
          >
            Buscar vehículo
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="vehicle-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ej. Fiesta, Voyager"
              className="min-h-[44px] w-full rounded-lg border border-sand-deep bg-cream py-2.5 pr-3 pl-9 text-sm text-workshop placeholder:text-muted/75 focus:border-burgundy focus:outline-none"
            />
          </div>
        </div>

        <div className="md:col-span-4">
          <label
            htmlFor="brand-filter"
            className="mb-1.5 block text-sm font-medium text-workshop"
          >
            Marca
          </label>
          <select
            id="brand-filter"
            value={selectedBrand}
            onChange={(e) => setSelectedBrand(e.target.value)}
            className="min-h-[44px] w-full rounded-lg border border-sand-deep bg-cream px-3 py-2.5 text-sm font-medium text-workshop focus:border-burgundy focus:outline-none"
          >
            {brands.map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label
            htmlFor="status-filter"
            className="mb-1.5 block text-sm font-medium text-workshop"
          >
            Estado
          </label>
          <select
            id="status-filter"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="min-h-[44px] w-full rounded-lg border border-sand-deep bg-cream px-3 py-2.5 text-sm font-medium text-workshop focus:border-burgundy focus:outline-none"
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>

        {(query || selectedBrand !== "Todas" || selectedStatus !== "Todos") && (
          <div className="flex items-center justify-between border-t border-sand pt-3 text-sm text-muted md:col-span-12">
            <span>
              Mostrando {filtered.length} de {vehicles.length} unidades
            </span>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedBrand("Todas");
                setSelectedStatus("Todos");
              }}
              className="font-semibold text-burgundy hover:underline"
            >
              Limpiar filtros
            </button>
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-sand-deep bg-white p-8 text-center">
          <p className="font-display-tight text-2xl font-bold text-workshop">
            No encontramos esa unidad en la lista
          </p>
          <p className="mx-auto mt-2 max-w-lg text-sm text-muted sm:text-base">
            El patio cambia cada semana. Pregunta por WhatsApp con la marca, el
            modelo y el año para revisar disponibilidad.
          </p>
          <a
            href={buildSimpleWhatsAppUrl(
              `Hola Yonke Raza, busco piezas para: ${query || "mi vehículo"}. ¿Tienen disponibilidad?`,
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-whatsapp px-5 py-2.5 text-sm font-semibold text-white hover:bg-whatsapp-hover"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Consultar por WhatsApp
          </a>
        </div>
      ) : (
        <div className={gridColsClass}>
          {filtered.map((vehicle) => (
            <VehicleCard key={vehicle.slug} vehicle={vehicle} />
          ))}
        </div>
      )}
    </div>
  );
}
