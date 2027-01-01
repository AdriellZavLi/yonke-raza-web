import { ExternalLink } from "lucide-react";
import { businessInfo } from "@/data/business";

interface MercadoLibreBannerProps {
  compact?: boolean;
}

export function MercadoLibreBanner({ compact = false }: MercadoLibreBannerProps) {
  return (
    <div className="rounded-2xl bg-workshop text-cream">
      <div
        className={`flex flex-col justify-between gap-6 ${
          compact ? "p-6 sm:p-8" : "p-7 sm:p-10 lg:flex-row lg:items-center lg:p-12"
        }`}
      >
        <div className="max-w-2xl">
          <h2
            className={`font-display-tight font-bold leading-[1.08] text-cream ${
              compact ? "text-2xl sm:text-3xl" : "text-3xl sm:text-4xl"
            }`}
          >
            Compra con envío protegido en Mercado Libre
          </h2>
          <p className="mt-3 text-base leading-relaxed text-cream/80">
            Revisa las publicaciones activas de la tienda. Si buscas una pieza que
            todavía no aparece publicada, escríbenos por WhatsApp y te confirmamos
            existencia antes de enviarla.
          </p>
        </div>

        <div className="shrink-0">
          <a
            href={businessInfo.links.mercadoLibre}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-ml-yellow px-6 py-3 text-sm font-bold text-workshop transition-opacity duration-150 hover:opacity-90 sm:w-auto sm:text-base"
          >
            <span>Ver tienda</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
