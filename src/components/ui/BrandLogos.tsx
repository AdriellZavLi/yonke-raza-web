import Link from "next/link";
import { features } from "@/config/features";

interface BrandLogoEntry {
  name: string;
  queryMarca: string;
  svgPath?: string;
  isTextMark?: boolean;
}

const BRAND_LOGOS: BrandLogoEntry[] = [
  { name: "RAM", queryMarca: "RAM", svgPath: "/images/brands/ram.svg" },
  { name: "Mazda", queryMarca: "Mazda", svgPath: "/images/brands/mazda.svg" },
  { name: "KIA", queryMarca: "KIA", svgPath: "/images/brands/kia.svg" },
  { name: "Ford", queryMarca: "Ford", svgPath: "/images/brands/ford.svg" },
  {
    name: "Chevrolet",
    queryMarca: "Chevrolet",
    svgPath: "/images/brands/chevrolet.svg",
  },
  {
    name: "Volkswagen",
    queryMarca: "Volkswagen",
    svgPath: "/images/brands/volkswagen.svg",
  },
  { name: "Nissan", queryMarca: "Nissan", svgPath: "/images/brands/nissan.svg" },
  { name: "Toyota", queryMarca: "Toyota", svgPath: "/images/brands/toyota.svg" },
  {
    name: "Mitsubishi",
    queryMarca: "Mitsubishi",
    svgPath: "/images/brands/mitsubishi.svg",
  },
  {
    name: "Chrysler / Dodge",
    queryMarca: "Chrysler / Dodge",
    svgPath: "/images/brands/chrysler.svg",
  },
  { name: "DEPO", queryMarca: "", isTextMark: true },
];

export function BrandLogos() {
  return (
    <section
      aria-label="Marcas que manejamos"
      className="border-y border-sand-deep bg-white py-10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-baseline">
          <h2 className="font-display-tight text-2xl font-bold text-workshop">
            Marcas frecuentes
          </h2>
          <p className="text-sm text-muted">
            {features.catalogEnabled
              ? "Elige una marca para buscar sus piezas."
              : "Elige una marca para abrir tu cotización prellenada."}
          </p>
        </div>

        <ul className="mt-7 grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-11">
          {BRAND_LOGOS.map((brand) => {
            const href = features.catalogEnabled
              ? brand.queryMarca
                ? `/catalogo/?marca=${encodeURIComponent(brand.queryMarca)}`
                : "/catalogo/?q=DEPO"
              : brand.queryMarca
                ? `/cotizar/?marca=${encodeURIComponent(brand.queryMarca)}`
                : "/cotizar/?pieza=Faro+DEPO";

            if (brand.isTextMark) {
              return (
                <li key={brand.name} className="flex justify-center">
                  <Link
                    href={href}
                    className="group flex w-full flex-col items-center justify-center gap-2 rounded-lg px-2 py-2 text-center transition-colors duration-150 hover:bg-cream"
                  >
                    <span className="font-display-tight text-2xl font-bold tracking-tight text-burgundy">
                      DEPO
                    </span>
                    <span className="text-xs font-medium text-muted group-hover:text-workshop">
                      Iluminación
                    </span>
                  </Link>
                </li>
              );
            }

            return (
              <li key={brand.name} className="flex justify-center">
                <Link
                  href={href}
                  className="group flex w-full flex-col items-center justify-center gap-2 rounded-lg px-2 py-2 text-center transition-colors duration-150 hover:bg-cream"
                >
                  <img
                    src={brand.svgPath}
                    alt={brand.name}
                    className="h-8 w-8 object-contain opacity-80 transition-opacity duration-150 group-hover:opacity-100"
                  />
                  <span className="text-xs font-medium text-muted group-hover:text-workshop">
                    {brand.name === "Chrysler / Dodge" ? "Chrysler" : brand.name}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
