import { MessageCircle } from "lucide-react";
import { buildSimpleWhatsAppUrl } from "@/lib/quote-channel";

export function WhatsAppFloat() {
  const url = buildSimpleWhatsAppUrl(
    "Hola Yonke Raza, quiero cotizar una autoparte.",
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Cotizar por WhatsApp"
      className="fixed right-4 bottom-4 z-50 inline-flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-full bg-whatsapp px-4 py-3 text-sm font-semibold text-white shadow-lg transition-colors duration-150 hover:bg-whatsapp-hover sm:right-6 sm:bottom-6"
    >
      <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
