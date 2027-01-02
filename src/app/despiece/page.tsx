import type { Metadata } from "next";
import { MessageCircle } from "lucide-react";
import { catalogService } from "@/lib/catalog-service";
import { buildSimpleWhatsAppUrl } from "@/lib/quote-channel";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { YardVehiclesExplorer } from "@/components/sections/YardVehiclesExplorer";

export const metadata: Metadata = {
  title: "Vehículos en despiece",
  description:
    "Unidades en despiece en el patio de Yonke Raza, Torreón, Coahuila. Consulta fotos reales y pregunta por piezas disponibles.",
  alternates: {
    canonical: "/despiece/",
  },
  openGraph: {
    title: "Vehículos en despiece | Yonke Raza",
    description:
      "Unidades en despiece en el patio de Yonke Raza, Torreón, Coahuila. Consulta fotos reales y pregunta por piezas disponibles.",
    url: "/despiece/",
  },
};

export default function DespiecePage() {
  const vehicles = catalogService.getVehicles();

  return (
    <div className="bg-cream">
      <section className="border-b border-sand-deep bg-cream">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { label: "Inicio", href: "/" },
              { label: "En despiece" },
            ]}
          />
          <div className="mt-4 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <h1 className="font-display-tight text-4xl font-bold text-workshop sm:text-5xl">
                Vehículos en despiece
              </h1>
              <p className="mt-2 text-base leading-relaxed text-muted sm:text-lg">
                Filtra por marca o estado. Como el patio cambia seguido,
                confirma existencia y precio por WhatsApp.
              </p>
            </div>
            <a
              href={buildSimpleWhatsAppUrl(
                "Hola Yonke Raza, ¿qué vehículos tienen actualmente en despiece?",
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg bg-whatsapp px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-whatsapp-hover"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Preguntar ingresos
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <YardVehiclesExplorer vehicles={vehicles} />
      </section>
    </div>
  );
}
