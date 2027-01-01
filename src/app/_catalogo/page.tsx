import { Suspense } from "react";
import type { Metadata } from "next";
import {
  catalogService,
  getMercadoLibreSyncMeta,
} from "@/lib/catalog-service";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CatalogExplorer } from "@/components/sections/CatalogExplorer";
import { MercadoLibreBanner } from "@/components/sections/MercadoLibreBanner";

export const metadata: Metadata = {
  title: "Buscador de autopartes",
  description:
    "Busca autopartes nuevas y usadas por año, marca, modelo o tipo de pieza en Yonke Raza Torreón.",
};

export default function CatalogoPage() {
  const business = catalogService.getBusinessInfo();
  const products = catalogService.getCatalogProducts();
  const mlMeta = getMercadoLibreSyncMeta();
  const syncedDateLabel = mlMeta.syncedAt
    ? new Intl.DateTimeFormat("es-MX", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "America/Monterrey",
      }).format(new Date(mlMeta.syncedAt))
    : null;

  return (
    <div className="bg-cream">
      <section className="border-b border-sand-deep bg-cream">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { label: "Inicio", href: "/" },
              { label: "Buscador de autopartes" },
            ]}
          />
          <h1 className="font-display-tight mt-4 text-4xl font-bold text-workshop sm:text-5xl">
            Buscador de autopartes
          </h1>
          <p className="mt-2 max-w-2xl text-base text-muted sm:text-lg">
            Filtra por año, marca, modelo o tipo de pieza. Tolera acentos,
            abreviaturas y sinónimos comunes.
          </p>
          {mlMeta.isSyncedFromMercadoLibre && syncedDateLabel && (
            <p className="mt-3 text-sm text-muted">
              Mercado Libre actualizado ({mlMeta.itemCount} artículos) ·{" "}
              {syncedDateLabel}
            </p>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div className="rounded-xl border border-sand-deep bg-white p-8 text-center text-sm text-muted">
              Cargando buscador...
            </div>
          }
        >
          <CatalogExplorer
            products={products}
            mercadoLibreStoreUrl={business.links.mercadoLibre}
          />
        </Suspense>

        <MercadoLibreBanner compact />
      </section>
    </div>
  );
}
