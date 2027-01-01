import type { MetadataRoute } from "next";
import { SITE_URL } from "@/data/business";
import { features } from "@/config/features";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "/",
    ...(features.catalogEnabled ? ["/catalogo/"] : []),
    "/despiece/",
    "/cotizar/",
    "/ubicacion/",
  ];
  const now = new Date();

  return staticRoutes.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: now,
    changeFrequency: route === "/" || route === "/despiece/" ? "daily" : "weekly",
    priority: route === "/" ? 1 : route === "/despiece/" ? 0.9 : 0.8,
  }));
}
