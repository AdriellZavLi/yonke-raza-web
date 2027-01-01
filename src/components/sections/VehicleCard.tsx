"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ExternalLink, MessageCircle } from "lucide-react";
import { buildSimpleWhatsAppUrl } from "@/lib/quote-channel";
import { FACEBOOK_ALLOWED_HOSTS, getSafeExternalUrl } from "@/lib/safe-url";
import type { YardVehicle } from "@/types/catalog";

interface VehicleCardProps {
  vehicle: YardVehicle;
}

function formatSummary(summary: string): string {
  const trimmed = summary.trim();
  if (trimmed.length <= 135) return trimmed;
  const cut = trimmed.slice(0, 132);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}

export function VehicleCard({ vehicle }: VehicleCardProps) {
  const images =
    vehicle.galleryImages && vehicle.galleryImages.length > 0
      ? vehicle.galleryImages
      : [vehicle.image];
  const [imageIndex, setImageIndex] = useState(0);
  const currentImage = images[imageIndex] ?? vehicle.image;
  const hasMultipleImages = images.length > 1;
  const isNonWideImage =
    currentImage.includes("catalogo-piezas") ||
    currentImage.includes("promo-depo");

  const waUrl = buildSimpleWhatsAppUrl(
    `Hola Yonke Raza, vi el ${vehicle.brand} ${vehicle.model} en despiece. ¿Qué piezas tienen disponibles?`,
  );
  const safeSourceUrl = getSafeExternalUrl(
    vehicle.sourceUrl,
    FACEBOOK_ALLOWED_HOSTS,
  );

  const showPrev = () =>
    setImageIndex((prev) => (prev - 1 + images.length) % images.length);
  const showNext = () =>
    setImageIndex((prev) => (prev + 1) % images.length);

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-sand-deep bg-white">
      <div className="relative aspect-[4/3] overflow-hidden bg-sand">
        <img
          src={currentImage}
          alt={
            hasMultipleImages
              ? `${vehicle.imageAlt} (foto ${imageIndex + 1} de ${images.length})`
              : vehicle.imageAlt
          }
          className={`h-full w-full ${
            isNonWideImage
              ? "object-contain object-center p-2"
              : "object-cover object-center"
          }`}
        />

        {hasMultipleImages && (
          <>
            <button
              type="button"
              onClick={showPrev}
              aria-label={`Foto anterior de ${vehicle.brand} ${vehicle.model}`}
              className="absolute top-1/2 left-2.5 inline-flex min-h-10 min-w-10 -translate-y-1/2 items-center justify-center rounded-full bg-workshop/75 text-cream transition-colors duration-150 hover:bg-workshop"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={showNext}
              aria-label={`Siguiente foto de ${vehicle.brand} ${vehicle.model}`}
              className="absolute top-1/2 right-2.5 inline-flex min-h-10 min-w-10 -translate-y-1/2 items-center justify-center rounded-full bg-workshop/75 text-cream transition-colors duration-150 hover:bg-workshop"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
            <span
              aria-live="polite"
              className="absolute bottom-3 left-3 rounded-md bg-workshop/80 px-2 py-0.5 text-xs font-medium text-cream"
            >
              {imageIndex + 1} / {images.length}
            </span>
          </>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-display-tight text-2xl font-bold text-workshop">
            {vehicle.brand} {vehicle.model}
          </h3>
          <span
            className={`shrink-0 text-xs font-semibold ${
              vehicle.status === "Últimas piezas" ? "text-burgundy" : "text-muted"
            }`}
          >
            {vehicle.status}
          </span>
        </div>

        <p className="mt-1 text-sm text-muted">
          {vehicle.yearsLabel} · {vehicle.bodyStyle}
        </p>

        <p className="mt-3 flex-1 text-sm leading-relaxed text-ink/85">
          {formatSummary(vehicle.summary)}
        </p>

        <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
          <Link
            href={`/cotizar/?vehiculo=${vehicle.slug}`}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg bg-burgundy px-4 py-2.5 text-sm font-semibold text-cream transition-colors duration-150 hover:bg-burgundy-hover"
          >
            Cotizar pieza
          </Link>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-sand-deep bg-cream px-4 py-2.5 text-sm font-semibold text-workshop transition-colors duration-150 hover:bg-sand"
          >
            <MessageCircle className="h-4 w-4 text-whatsapp" aria-hidden="true" />
            WhatsApp
          </a>
        </div>

        {safeSourceUrl && (
          <a
            href={safeSourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center justify-center gap-1 text-xs font-medium text-muted hover:text-workshop hover:underline"
          >
            Ver en Facebook
            <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  );
}
