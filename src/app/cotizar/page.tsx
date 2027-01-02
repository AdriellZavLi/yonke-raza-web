import { Suspense } from "react";
import type { Metadata } from "next";
import { catalogService } from "@/lib/catalog-service";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { QuoteBuilder } from "@/components/sections/QuoteBuilder";

export const metadata: Metadata = {
  title: "Cotizar autoparte",
  description:
    "Prepara tu mensaje de cotización con marca, modelo, año y pieza para enviarlo por WhatsApp a Yonke Raza en Torreón.",
  alternates: {
    canonical: "/cotizar/",
  },
  openGraph: {
    title: "Cotizar autoparte | Yonke Raza",
    description:
      "Prepara tu mensaje de cotización con marca, modelo, año y pieza para enviarlo por WhatsApp a Yonke Raza en Torreón.",
    url: "/cotizar/",
  },
};

export default function CotizarPage() {
  const vehicles = catalogService.getVehicles();

  return (
    <div className="bg-cream">
      <section className="border-b border-sand-deep bg-cream">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { label: "Inicio", href: "/" },
              { label: "Cotizar" },
            ]}
          />
          <div className="mt-4 max-w-2xl">
            <h1 className="font-display-tight text-4xl font-bold text-workshop sm:text-5xl">
              Cotizar autoparte
            </h1>
            <p className="mt-2 text-base leading-relaxed text-muted sm:text-lg">
              Llena los datos de tu auto y la pieza. Se arma el mensaje listo
              para WhatsApp donde te confirmamos precio, disponibilidad y fotos.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Suspense
          fallback={
            <div className="rounded-xl border border-sand-deep bg-white p-8 text-center text-sm text-muted">
              Cargando cotizador...
            </div>
          }
        >
          <QuoteBuilder vehicles={vehicles} />
        </Suspense>
      </section>
    </div>
  );
}
