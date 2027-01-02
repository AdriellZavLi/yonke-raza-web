import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import { SITE_URL } from "@/data/business";
import type { BreadcrumbItem } from "@/types/catalog";

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  variant?: "light" | "dark";
}

export function Breadcrumbs({ items, variant = "light" }: BreadcrumbsProps) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      ...(item.href
        ? {
            item: item.href === "/" ? SITE_URL : `${SITE_URL}${item.href}`,
          }
        : {}),
    })),
  };

  const isDark = variant === "dark";

  return (
    <>
      <nav
        aria-label="Breadcrumb"
        className={`text-sm ${isDark ? "text-cream/75" : "text-muted"}`}
      >
        <ol className="flex flex-wrap items-center gap-1.5">
          {items.map((item, index) => {
            const isLast = index === items.length - 1;
            const isHome = index === 0 && item.href === "/";

            return (
              <li key={`${item.label}-${index}`} className="inline-flex items-center gap-1.5">
                {index > 0 && (
                  <ChevronRight
                    className={`h-3.5 w-3.5 shrink-0 ${
                      isDark ? "text-bronze-light/70" : "text-bronze"
                    }`}
                    aria-hidden="true"
                  />
                )}
                {item.href && !isLast ? (
                  <Link
                    href={item.href}
                    className={`inline-flex items-center gap-1 rounded-sm transition-colors hover:underline ${
                      isDark
                        ? "hover:text-cream"
                        : "hover:text-burgundy"
                    }`}
                  >
                    {isHome && <Home className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                    <span>{item.label}</span>
                  </Link>
                ) : (
                  <span
                    aria-current={isLast ? "page" : undefined}
                    className={`font-semibold ${
                      isDark ? "text-cream" : "text-charcoal"
                    }`}
                  >
                    {item.label}
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
    </>
  );
}
