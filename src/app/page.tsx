import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { catalogService } from "@/lib/catalog-service";
import { buildSimpleWhatsAppUrl } from "@/lib/quote-channel";
import { BrandLogos } from "@/components/ui/BrandLogos";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { VehicleCard } from "@/components/sections/VehicleCard";
import { MercadoLibreBanner } from "@/components/sections/MercadoLibreBanner";
import { FaqAccordion } from "@/components/sections/FaqAccordion";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function HomePage() {
  const business = catalogService.getBusinessInfo();
  const vehicles = catalogService.getVehicles().slice(0, 3);
  const faqs = catalogService.getFaqs();

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  const whatsappHeroUrl = buildSimpleWhatsAppUrl(
    "Hola Yonke Raza, quiero cotizar una autoparte.",
  );

  const vehicleGridClass =
    vehicles.length <= 2
      ? "mt-8 grid gap-6 md:grid-cols-2"
      : "mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3";

  return (
    <>
      {/* 1. Apertura clara en 3 segundos (sin trust pills, sin eyebrows, sin ruido) */}
      <section className="bg-cream py-12 sm:py-16 lg:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
          <div className="space-y-6 lg:col-span-5">
            <h1 className="font-display-tight text-4xl font-bold leading-[1.03] text-workshop sm:text-5xl lg:text-6xl">
              Autopartes nuevas y usadas en Torreón
            </h1>

            <p className="max-w-lg text-base leading-relaxed text-muted sm:text-lg">
              Refacciones revisadas para autos y camionetas en Carretera a la
              Unión #24. Cotiza por WhatsApp con fotos reales de la pieza,
              recoge en sucursal o pide envío por paquetería a todo México.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href={whatsappHeroUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-whatsapp px-6 py-3 text-base font-semibold text-white transition-colors duration-150 hover:bg-whatsapp-hover"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                Cotizar por WhatsApp
              </a>
              <Link
                href="/cotizar/"
                className="inline-flex min-h-[48px] items-center justify-center rounded-lg border border-sand-deep bg-white px-5 py-3 text-base font-semibold text-workshop transition-colors duration-150 hover:bg-sand"
              >
                Escribir cotización
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-2xl border border-sand-deep bg-white">
              <img
                src="/images/banner-principal.jpeg"
                alt="Yonke Raza — Autopartes nuevas y usadas multimarca en Torreón, Coahuila"
                className="aspect-video w-full object-cover object-center"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Logos oficiales de marcas */}
      <BrandLogos />

      {/* 3. Unidades reales en despiece (sincronizadas desde Facebook) */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <SectionHeading
              title="Vehículos en despiece"
              description="Unidades activas en el patio de Torreón. Revisa las fotos reales y confirma qué piezas quedan disponibles."
            />
            <Link
              href="/despiece/"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-lg border border-sand-deep bg-white px-4 py-2 text-sm font-semibold text-workshop transition-colors duration-150 hover:bg-sand"
            >
              Ver todas las unidades
            </Link>
          </div>

          <div className={vehicleGridClass}>
            {vehicles.map((vehicle) => (
              <VehicleCard key={vehicle.slug} vehicle={vehicle} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Galería de refacciones (piezas reales del negocio con escala variada) */}
      <section className="border-y border-sand-deep bg-sand/45 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            title="Refacciones nuevas y usadas"
            description="Manejamos alternadores, computadoras automotrices, suspensión, carrocería e iluminación marca DEPO para distintas marcas y modelos."
          />

          <div className="mt-10 grid items-start gap-6 lg:grid-cols-12">
            <div className="overflow-hidden rounded-2xl border border-sand-deep bg-white lg:col-span-5">
              <img
                src="/images/catalogo-piezas.jpeg"
                alt="Alternadores, computadoras, faros y suspensión en Yonke Raza"
                className="aspect-[3/4] w-full object-cover object-center"
              />
            </div>

            <div className="grid gap-6 lg:col-span-7">
              <div className="overflow-hidden rounded-2xl border border-sand-deep bg-white">
                <img
                  src="/images/banner-carroceria.jpeg"
                  alt="Defensas, cofres, salpicaderas y faros con envíos por paquetería"
                  className="aspect-video w-full object-cover object-center"
                />
                <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                  <p className="text-sm text-muted">
                    Defensas, cofres, salpicaderas, puertas y espejos con envío
                    por paquetería.
                  </p>
                  <Link
                    href="/cotizar/?pieza=Defensa+o+carrocería"
                    className="text-sm font-semibold text-burgundy hover:underline"
                  >
                    Cotizar carrocería
                  </Link>
                </div>
              </div>

              <div className="grid items-center gap-6 rounded-2xl border border-sand-deep bg-white p-5 sm:grid-cols-12">
                <div className="overflow-hidden rounded-xl bg-cream sm:col-span-5">
                  <img
                    src="/images/promo-depo.jpeg"
                    alt="Faros y calaveras marca DEPO en Yonke Raza"
                    className="aspect-square w-full object-cover object-center"
                  />
                </div>
                <div className="space-y-3 sm:col-span-7">
                  <h3 className="font-display-tight text-2xl font-bold text-workshop">
                    Faros y calaveras DEPO
                  </h3>
                  <p className="text-sm leading-relaxed text-muted">
                    Iluminación nueva aftermarket y ópticas usadas. Validamos
                    año, versión y lado antes de entregar o enviar.
                  </p>
                  <Link
                    href="/cotizar/?pieza=Faro+DEPO"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-burgundy px-5 py-2.5 text-sm font-semibold text-cream transition-colors duration-150 hover:bg-burgundy-hover"
                  >
                    Cotizar iluminación
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Tienda en Mercado Libre */}
      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <MercadoLibreBanner />
        </div>
      </section>

      {/* 6. Ubicación, horarios y preguntas frecuentes */}
      <section className="border-t border-sand-deep bg-white py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-5">
            <SectionHeading
              title="Ubicación y horarios"
              description="Pasa por tu pieza en sucursal o pide envío a otra ciudad."
            />

            <div className="space-y-4 rounded-xl border border-sand-deep bg-cream p-6">
              <div>
                <p className="text-xs font-semibold text-muted">Dirección</p>
                <p className="mt-1 font-semibold text-workshop">
                  {business.address.street}, {business.address.neighborhood}
                </p>
                <p className="text-sm text-muted">
                  C.P. {business.address.postalCode}, {business.address.city},{" "}
                  {business.address.state}
                </p>
              </div>

              <div className="border-t border-sand-deep pt-4">
                <p className="text-xs font-semibold text-muted">Teléfono y WhatsApp</p>
                <a
                  href={`tel:${business.phoneTel}`}
                  className="mt-1 block text-lg font-bold text-workshop hover:underline"
                >
                  {business.phoneDisplay}
                </a>
              </div>

              <div className="border-t border-sand-deep pt-4">
                <p className="text-xs font-semibold text-muted">Horarios</p>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {business.hours.map((slot) => (
                    <li
                      key={slot.dayLabel}
                      className="flex items-center justify-between gap-4"
                    >
                      <span className="font-medium text-workshop">
                        {slot.dayLabel}
                      </span>
                      <span className="text-muted">{slot.display}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
                <a
                  href={business.links.googleMaps}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-workshop px-4 py-2.5 text-sm font-semibold text-cream hover:bg-burgundy"
                >
                  Abrir mapa
                </a>
                <Link
                  href="/ubicacion/"
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-sand-deep bg-white px-4 py-2.5 text-sm font-semibold text-workshop hover:bg-sand"
                >
                  Ver contacto
                </Link>
              </div>
            </div>
          </div>

          <div className="space-y-6 lg:col-span-7">
            <SectionHeading title="Preguntas frecuentes" />
            <FaqAccordion items={faqs} />
          </div>
        </div>
      </section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
