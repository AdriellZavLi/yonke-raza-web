import Link from "next/link";
import { features } from "@/config/features";
import { catalogService } from "@/lib/catalog-service";
import { buildSimpleWhatsAppUrl } from "@/lib/quote-channel";

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {
  const business = catalogService.getBusinessInfo();
  const whatsappUrl = buildSimpleWhatsAppUrl(
    "Hola Yonke Raza, quiero consultar una autoparte.",
  );

  return (
    <footer className="border-t border-sand-deep bg-sand/55 text-ink">
      <div className="mx-auto max-w-7xl px-4 pt-12 pb-24 sm:px-6 lg:px-8 lg:pt-14 lg:pb-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <img
                src="/images/logo-yonke-raza.jpeg"
                alt="Yonke Raza"
                className="h-11 w-11 rounded-full border border-sand-deep bg-white object-contain p-0.5"
              />
              <span className="font-display-tight text-2xl font-bold text-workshop">
                {business.name}
              </span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-muted">
              Autopartes nuevas y usadas en Torreón, Coahuila. Envíos por
              paquetería a todo México y ventas en Mercado Libre.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-workshop">Navegación</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li>
                <Link href="/" className="hover:text-workshop hover:underline">
                  Inicio
                </Link>
              </li>
              {features.catalogEnabled && (
                <li>
                  <Link
                    href="/catalogo/"
                    className="hover:text-workshop hover:underline"
                  >
                    Catálogo
                  </Link>
                </li>
              )}
              <li>
                <Link
                  href="/despiece/"
                  className="hover:text-workshop hover:underline"
                >
                  En despiece
                </Link>
              </li>
              <li>
                <Link
                  href="/cotizar/"
                  className="hover:text-workshop hover:underline"
                >
                  Cotizar
                </Link>
              </li>
              <li>
                <Link
                  href="/ubicacion/"
                  className="hover:text-workshop hover:underline"
                >
                  Ubicación
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-workshop">Contacto</h3>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li>{business.address.street}</li>
              <li>
                {business.address.neighborhood}, C.P. {business.address.postalCode}
              </li>
              <li>
                {business.address.city}, {business.address.state}
              </li>
              <li className="pt-1">
                <a
                  href={`tel:${business.phoneTel}`}
                  className="font-semibold text-workshop hover:underline"
                >
                  {business.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-whatsapp hover:underline"
                >
                  WhatsApp directo
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-workshop">
              Canales y redes
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li>
                <a
                  href={business.links.mercadoLibre}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-workshop hover:underline"
                >
                  Tienda en Mercado Libre
                </a>
              </li>
              <li>
                <a
                  href={business.links.facebookPage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-workshop hover:underline"
                >
                  Facebook (página oficial)
                </a>
              </li>
              <li>
                <a
                  href={business.links.facebookProfile}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-workshop hover:underline"
                >
                  Facebook (perfil yonke.raza.24)
                </a>
              </li>
              <li>
                <a
                  href={business.links.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-workshop hover:underline"
                >
                  Instagram (@yonkeraza)
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-2 border-t border-sand-deep pt-6 text-xs text-muted sm:flex-row">
          <p>
            © {CURRENT_YEAR} {business.name}. Torreón, Coahuila, México.
          </p>
          <p>Lun–Vie 9:30 a. m. – 6:30 p. m. · Sáb 9:30 a. m. – 3:30 p. m.</p>
        </div>
      </div>
    </footer>
  );
}
