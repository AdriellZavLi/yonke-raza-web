import type { Metadata } from "next";
import { ExternalLink, MessageCircle } from "lucide-react";
import { catalogService } from "@/lib/catalog-service";
import { buildSimpleWhatsAppUrl } from "@/lib/quote-channel";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { OpenStatusBadge } from "@/components/layout/OpenStatusBadge";

export const metadata: Metadata = {
  title: "Ubicación y contacto",
  description:
    "Carretera a la Unión #24, Col. Nueva Laguna Norte, Torreón, Coahuila. Horarios, teléfono 871 157 0176, mapa, Mercado Libre y redes.",
  alternates: {
    canonical: "/ubicacion/",
  },
  openGraph: {
    title: "Ubicación y contacto | Yonke Raza",
    description:
      "Carretera a la Unión #24, Col. Nueva Laguna Norte, Torreón, Coahuila. Horarios, teléfono 871 157 0176, mapa, Mercado Libre y redes.",
    url: "/ubicacion/",
  },
};

export default function UbicacionPage() {
  const business = catalogService.getBusinessInfo();
  const whatsappUrl = buildSimpleWhatsAppUrl(
    "Hola Yonke Raza, quiero confirmar ubicación y disponibilidad antes de pasar.",
  );

  return (
    <div className="bg-cream">
      <section className="border-b border-sand-deep bg-cream">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { label: "Inicio", href: "/" },
              { label: "Ubicación y contacto" },
            ]}
          />
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h1 className="font-display-tight text-4xl font-bold text-workshop sm:text-5xl">
                Ubicación y contacto
              </h1>
              <p className="mt-2 text-base text-muted sm:text-lg">
                Visítanos en Torreón, Coahuila o escríbenos por WhatsApp y redes.
              </p>
            </div>
            <OpenStatusBadge />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <div className="space-y-4 rounded-xl border border-sand-deep bg-white p-6">
              <div>
                <p className="text-xs font-semibold text-muted">Dirección</p>
                <p className="mt-1 text-base font-bold text-workshop">
                  {business.address.street}
                </p>
                <p className="text-sm text-muted">
                  {business.address.neighborhood}, C.P. {business.address.postalCode}
                </p>
                <p className="text-sm text-muted">
                  {business.address.city}, {business.address.state},{" "}
                  {business.address.country}
                </p>
              </div>

              <div className="border-t border-sand pt-4">
                <p className="text-xs font-semibold text-muted">Teléfono y WhatsApp</p>
                <a
                  href={`tel:${business.phoneTel}`}
                  className="mt-1 block text-lg font-bold text-workshop hover:underline"
                >
                  {business.phoneDisplay}
                </a>
              </div>

              <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-whatsapp px-4 py-2.5 text-sm font-semibold text-white hover:bg-whatsapp-hover"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  WhatsApp
                </a>
                <a
                  href={business.links.googleMaps}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-sand-deep bg-cream px-4 py-2.5 text-sm font-semibold text-workshop hover:bg-sand"
                >
                  Abrir Google Maps
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="rounded-xl border border-sand-deep bg-white p-6">
              <h2 className="font-display-tight text-2xl font-bold text-workshop">
                Horarios
              </h2>
              <p className="mt-1 text-xs text-muted">
                Hora local de Torreón ({business.timezone})
              </p>
              <ul className="mt-4 divide-y divide-sand text-sm">
                {business.hours.map((slot) => (
                  <li
                    key={slot.dayLabel}
                    className="flex items-center justify-between gap-4 py-3"
                  >
                    <span className="font-semibold text-workshop">
                      {slot.dayLabel}
                    </span>
                    <span
                      className={
                        slot.openMinutes === null
                          ? "font-medium text-burgundy"
                          : "text-muted"
                      }
                    >
                      {slot.display}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-sand-deep bg-white p-6">
              <h2 className="font-display-tight text-2xl font-bold text-workshop">
                Canales y redes
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <a
                    href={business.links.mercadoLibre}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-lg bg-ml-yellow px-4 py-2.5 font-semibold text-workshop hover:opacity-90"
                  >
                    <span>Tienda en Mercado Libre</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    href={business.links.facebookPage}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-lg border border-sand-deep bg-cream px-4 py-2.5 font-medium text-workshop hover:bg-sand"
                  >
                    <span>Facebook (página oficial)</span>
                    <ExternalLink className="h-4 w-4 text-muted" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    href={business.links.facebookProfile}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-lg border border-sand-deep bg-cream px-4 py-2.5 font-medium text-workshop hover:bg-sand"
                  >
                    <span>Facebook (perfil yonke.raza.24)</span>
                    <ExternalLink className="h-4 w-4 text-muted" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    href={business.links.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-lg border border-sand-deep bg-cream px-4 py-2.5 font-medium text-workshop hover:bg-sand"
                  >
                    <span>Instagram (@yonkeraza)</span>
                    <ExternalLink className="h-4 w-4 text-muted" aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-xl border border-sand-deep bg-white">
              <div className="flex items-center justify-between border-b border-sand px-5 py-3.5">
                <p className="text-sm font-semibold text-workshop">
                  Yonke Raza · Carretera a la Unión #24
                </p>
                <a
                  href={business.links.googleMaps}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-burgundy hover:underline"
                >
                  Cómo llegar
                </a>
              </div>
              <iframe
                title="Mapa de ubicación de Yonke Raza en Torreón, Coahuila"
                src={business.links.googleMapsEmbed}
                className="h-[460px] w-full border-0 lg:h-[620px]"
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
