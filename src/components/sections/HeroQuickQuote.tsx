"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

export function HeroQuickQuote() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/catalogo/?q=${encodeURIComponent(trimmed)}` : "/catalogo/");
  };

  return (
    <search aria-label="Buscador rápido de autopartes">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-cream/15 bg-workshop-elevated/95 p-3 shadow-2xl backdrop-blur-sm sm:p-4"
      >
        <p className="font-mono-tech mb-2.5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-bronze-light">
          <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Buscador rápido de piezas
        </p>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <div className="flex-1">
            <label htmlFor="hero-search" className="sr-only">
              Busca por pieza, marca, modelo o año
            </label>
            <input
              id="hero-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ej. faro izq fiesta, ecu chevy, voyager..."
              className="min-h-[46px] w-full rounded-lg border border-cream/15 bg-workshop px-3.5 py-2.5 text-sm text-cream placeholder:text-cream/45 focus:border-bronze-light focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-lg bg-crimson px-6 py-2.5 text-sm font-bold text-white shadow-sm transition-colors duration-200 hover:bg-burgundy-hover"
          >
            <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Buscar</span>
          </button>
        </div>
      </form>
    </search>
  );
}
