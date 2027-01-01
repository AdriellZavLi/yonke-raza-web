"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, MessageCircle, X } from "lucide-react";
import { features } from "@/config/features";
import { buildSimpleWhatsAppUrl } from "@/lib/quote-channel";
import { OpenStatusBadge } from "./OpenStatusBadge";

const NAV_LINKS = [
  { href: "/", label: "Inicio" },
  ...(features.catalogEnabled ? [{ href: "/catalogo/", label: "Catálogo" }] : []),
  { href: "/despiece/", label: "En despiece" },
  { href: "/cotizar/", label: "Cotizar" },
  { href: "/ubicacion/", label: "Ubicación" },
];

export function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  const whatsappUrl = buildSimpleWhatsAppUrl(
    "Hola Yonke Raza, quiero consultar una autoparte.",
  );

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href.replace(/\/$/, ""));
  };

  return (
    <header className="sticky top-0 z-40 border-b border-sand-deep bg-cream/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex min-w-0 shrink items-center gap-2.5"
          onClick={() => setMenuOpen(false)}
        >
          <img
            src="/images/logo-yonke-raza.jpeg"
            alt="Yonke Raza"
            className="h-10 w-10 shrink-0 rounded-full border border-sand-deep bg-white object-contain p-0.5 sm:h-11 sm:w-11"
          />
          <span className="font-display-tight truncate text-xl font-bold text-workshop sm:text-2xl">
            Yonke Raza
          </span>
        </Link>

        <nav
          aria-label="Navegación principal"
          className="hidden items-center gap-6 lg:flex"
        >
          {NAV_LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`text-base font-medium transition-colors duration-150 ${
                  active
                    ? "text-burgundy underline decoration-2 underline-offset-8"
                    : "text-ink/85 hover:text-workshop"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <OpenStatusBadge />
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-whatsapp px-4 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-whatsapp-hover"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            WhatsApp
          </a>
        </div>

        <div className="flex shrink-0 items-center gap-2 lg:hidden">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg bg-whatsapp text-white transition-colors duration-150 hover:bg-whatsapp-hover"
            aria-label="Escribir por WhatsApp a Yonke Raza"
          >
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-sand-deep bg-white text-workshop transition-colors duration-150 hover:bg-sand"
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-sand-deep bg-cream lg:hidden">
          <nav
            aria-label="Menú móvil"
            className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3 sm:px-6"
          >
            <div className="mb-2 flex items-center justify-between px-1">
              <OpenStatusBadge />
              <span className="text-xs text-muted">Torreón, Coah.</span>
            </div>
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-[44px] items-center rounded-lg px-3 text-base font-medium transition-colors duration-150 ${
                    active
                      ? "bg-sand text-burgundy font-semibold"
                      : "text-ink hover:bg-sand/70"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
}
