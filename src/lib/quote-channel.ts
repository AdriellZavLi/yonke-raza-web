import { businessInfo } from "@/data/business";
import type { QuoteDraft } from "@/types/catalog";

export function formatQuoteMessage(draft: QuoteDraft): string {
  const lines = ["Hola Yonke Raza, quiero cotizar una autoparte:"];

  const vehicleParts = [draft.brand.trim(), draft.model.trim(), draft.year.trim()].filter(
    Boolean,
  );
  if (vehicleParts.length > 0) {
    lines.push(`- Vehículo: ${vehicleParts.join(" ")}`);
  }

  if (draft.partName.trim()) {
    lines.push(`- Pieza buscada: ${draft.partName.trim()}`);
  }

  lines.push(`- Preferencia: ${draft.condition}`);
  lines.push(`- Entrega: ${draft.delivery}`);

  if (draft.delivery === "Envío por paquetería" && draft.cityOrState?.trim()) {
    lines.push(`- Ciudad / Estado: ${draft.cityOrState.trim()}`);
  }

  if (draft.notes?.trim()) {
    lines.push(`- Notas adicionales: ${draft.notes.trim()}`);
  }

  lines.push("");
  lines.push("¿Me confirman disponibilidad, precio y fotos por favor?");

  return lines.join("\n");
}

export function buildSimpleWhatsAppUrl(message: string): string {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${businessInfo.whatsappNumber}?text=${encoded}`;
}

export function buildWhatsAppQuoteUrl(draft: QuoteDraft): string {
  return buildSimpleWhatsAppUrl(formatQuoteMessage(draft));
}
