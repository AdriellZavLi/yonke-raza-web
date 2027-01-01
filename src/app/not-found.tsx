import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { buildSimpleWhatsAppUrl } from "@/lib/quote-channel";

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6">
      <p className="font-display-tight text-6xl font-bold text-burgundy">404</p>
      <h1 className="font-display-tight mt-2 text-3xl font-bold text-workshop">
        Página no encontrada
      </h1>
      <p className="mt-3 text-base text-muted">
        Esa dirección no existe. Vuelve al inicio o escríbenos por WhatsApp si
        buscas una pieza.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex min-h-[44px] items-center rounded-lg bg-workshop px-5 py-2.5 text-sm font-semibold text-cream hover:bg-burgundy"
        >
          Volver al inicio
        </Link>
        <a
          href={buildSimpleWhatsAppUrl(
            "Hola Yonke Raza, estoy buscando una autoparte.",
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-whatsapp px-5 py-2.5 text-sm font-semibold text-white hover:bg-whatsapp-hover"
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          WhatsApp
        </a>
      </div>
    </section>
  );
}
