import type { Metadata } from "next";
import { Barlow, Source_Sans_3 } from "next/font/google";
import { SITE_URL, businessInfo } from "@/data/business";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFloat } from "@/components/layout/WhatsAppFloat";
import "./globals.css";

const barlow = Barlow({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-barlow",
  display: "swap",
});

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-source-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: "/",
  },
  title: {
    default: "Yonke Raza | Autopartes nuevas y usadas en Torreón",
    template: "%s | Yonke Raza",
  },
  description:
    "Refacciones nuevas y usadas para autos y camionetas en Carretera a la Unión #24, Torreón, Coahuila. Cotiza por WhatsApp con fotos reales o compra en Mercado Libre.",
  keywords: [
    "yonke en torreón",
    "yonke raza",
    "autopartes torreón",
    "refacciones usadas la laguna",
    "faros depo torreón",
    "calaveras depo",
    "alternadores torreón",
    "computadoras automotrices torreón",
    "envío de autopartes méxico",
  ],
  openGraph: {
    type: "website",
    locale: "es_MX",
    url: SITE_URL,
    siteName: "Yonke Raza",
    title: "Yonke Raza | Autopartes nuevas y usadas en Torreón",
    description:
      "Refacciones revisadas para autos y camionetas en Torreón. WhatsApp 871 157 0176, Mercado Libre y envíos por paquetería a todo México.",
    images: [
      {
        url: "/images/banner-principal.jpeg",
        width: 1280,
        height: 720,
        alt: "Yonke Raza — Autopartes nuevas y usadas en Torreón, Coahuila",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Yonke Raza | Autopartes nuevas y usadas en Torreón",
    description:
      "Refacciones revisadas para autos y camionetas en Torreón. WhatsApp 871 157 0176, Mercado Libre y envíos por paquetería a todo México.",
    images: ["/images/banner-principal.jpeg"],
  },
  icons: {
    icon: "/images/logo-yonke-raza.jpeg",
    apple: "/images/logo-yonke-raza.jpeg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const localBusinessJsonLd = {
    "@context": "https://schema.org",
    "@type": "AutoPartsStore",
    name: businessInfo.name,
    description: businessInfo.shortDescription,
    url: SITE_URL,
    image: `${SITE_URL}/images/logo-yonke-raza.jpeg`,
    telephone: businessInfo.phoneTel,
    priceRange: "$$",
    address: {
      "@type": "PostalAddress",
      streetAddress: `${businessInfo.address.street}, ${businessInfo.address.neighborhood}`,
      addressLocality: businessInfo.address.city,
      addressRegion: businessInfo.address.state,
      postalCode: businessInfo.address.postalCode,
      addressCountry: "MX",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 25.5865168,
      longitude: -103.4161713,
    },
    hasMap: businessInfo.links.googleMaps,
    areaServed: [
      { "@type": "City", name: "Torreón" },
      { "@type": "City", name: "Gómez Palacio" },
      { "@type": "City", name: "Lerdo" },
      { "@type": "Country", name: "México" },
    ],
    contactPoint: {
      "@type": "ContactPoint",
      telephone: businessInfo.phoneTel,
      contactType: "customer service",
      areaServed: "MX",
      availableLanguage: "es",
    },
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "09:30",
        closes: "18:30",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Saturday",
        opens: "09:30",
        closes: "15:30",
      },
    ],
    sameAs: [
      businessInfo.links.facebookPage,
      businessInfo.links.facebookProfile,
      businessInfo.links.instagram,
      businessInfo.links.mercadoLibre,
    ],
  };

  return (
    <html
      lang="es-MX"
      className={`${barlow.variable} ${sourceSans.variable}`}
    >
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <a
          href="#contenido-principal"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-workshop focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-cream focus:shadow-lg"
        >
          Saltar al contenido principal
        </a>
        <Header />
        <main id="contenido-principal" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <Footer />
        <WhatsAppFloat />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(localBusinessJsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </body>
    </html>
  );
}
