/**
 * Banderas de funcionalidades del sitio.
 * Cuando Mercado Libre apruebe la app y corras `npm run sync:ml`,
 * cambia `catalogEnabled` y `mercadoLibreSyncEnabled` a `true`.
 */
export const features = {
  catalogEnabled: false,
  mercadoLibreSyncEnabled: false,
} as const;
