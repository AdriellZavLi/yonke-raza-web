import type { BusinessInfo } from "@/types/catalog";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://yonkeraza.com";

export const businessInfo: BusinessInfo = {
  name: "Yonke Raza",
  tagline: "Autopartes Nuevas y Usadas",
  shortDescription:
    "Refacciones nuevas y usadas revisadas con garantía en Torreón, Coahuila. Iluminación DEPO, compras por Mercado Libre y envíos a todo México.",
  phoneDisplay: "871 157 0176",
  phoneTel: "+528711570176",
  whatsappNumber: "5218711570176",
  address: {
    street: "Carretera a la Unión #24",
    neighborhood: "Col. Nueva Laguna Norte",
    postalCode: "27110",
    city: "Torreón",
    state: "Coahuila",
    country: "México",
    full: "Carretera a la Unión #24, Col. Nueva Laguna Norte, C.P. 27110, Torreón, Coahuila, México",
  },
  timezone: "America/Monterrey",
  hours: [
    {
      dayLabel: "Lunes a Viernes",
      dayIndices: [1, 2, 3, 4, 5],
      openMinutes: 9 * 60 + 30,
      closeMinutes: 18 * 60 + 30,
      display: "9:30 a. m. – 6:30 p. m.",
    },
    {
      dayLabel: "Sábado",
      dayIndices: [6],
      openMinutes: 9 * 60 + 30,
      closeMinutes: 15 * 60 + 30,
      display: "9:30 a. m. – 3:30 p. m.",
    },
    {
      dayLabel: "Domingo",
      dayIndices: [0],
      openMinutes: null,
      closeMinutes: null,
      display: "Cerrado",
    },
  ],
  links: {
    mercadoLibre:
      "https://listado.mercadolibre.com.mx/_CustId_2668902757?item_id=MLM3077058551&category_id=MLM419495&seller_id=2668902757&client=recoview-selleritems&recos_listing=true#origin=upp&component=sellerData&typeSeller=classic",
    facebookPage: "https://www.facebook.com/profile.php?id=61596981714838",
    facebookProfile: "https://www.facebook.com/yonke.raza.24",
    instagram: "https://www.instagram.com/yonkeraza/",
    googleMaps: "https://maps.app.goo.gl/cXLCSJz9bUewecfr9",
    googleMapsEmbed:
      "https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d1799.2850734179374!2d-103.4185518!3d25.5859641!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x868fdb7771ce7c4d%3A0x35cc57c2324e886!2sYonke%20Raza!5e0!3m2!1ses-419!2smx!4v1798767882713!5m2!1ses-419!2smx",
  },
  brands: [
    "RAM",
    "Mazda",
    "KIA",
    "Ford",
    "Chevrolet",
    "Volkswagen",
    "Nissan",
    "Toyota",
    "Mitsubishi",
    "Chrysler / Dodge",
    "DEPO",
  ],
  trustHighlights: [
    {
      title: "Piezas garantizadas",
      description:
        "Componentes revisados antes de entrega, con garantía según condiciones de cada pieza.",
    },
    {
      title: "Iluminación DEPO",
      description:
        "Faros delanteros y calaveras traseras nuevas para distintas marcas y modelos.",
    },
    {
      title: "Mercado Libre",
      description:
        "Compra protegida y envío seguro a través de nuestra tienda en Mercado Libre.",
    },
    {
      title: "Envíos a todo México",
      description:
        "Enviamos por paquetería desde Torreón, Coahuila, con fotos previas de la pieza.",
    },
  ],
};
