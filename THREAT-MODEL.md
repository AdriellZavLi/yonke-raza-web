# Threat model: Yonke Raza Web
<!-- threat-model-format: 1 -->

## System
Sitio web estático de **Yonke Raza** (autopartes nuevas y usadas en Torreón, Coahuila) construido con Next.js (App Router, `output: "export"`), React y TypeScript. No tiene base de datos, sesiones de usuario ni backend 24/7.
Se compila y publica en Cloudflare Workers con Static Assets en `https://yonkeraza.com` a partir de la rama `main` de un repositorio público de GitHub (`AdriellZavLi/yonke-raza-web`).
Dos scripts Node.js (`scripts/sync-facebook.mjs` y `scripts/sync-mercadolibre.mjs`) y dos workflows de GitHub Actions sincronizan publicaciones públicas de Facebook y Mercado Libre hacia archivos JSON e imágenes estáticas del repositorio.
No se despliegan en producción: `scripts/*.mjs`, `.github/workflows/*.yml`, `design-system/**`, `src/app/_catalogo/page.tsx` (en pausa tras `catalogEnabled: false`) ni los archivos locales ignorados (`.env.local`, copias originales `WhatsApp Image*.jpeg`).

## Principals
- P1 Visitante anónimo de internet: cualquier persona o navegador que accede a `https://yonkeraza.com`. Controls: parámetros de consulta (`?vehiculo=`, `?marca=`, `?modelo=`, `?anio=`, `?pieza=`, `?q=`), campos del cotizador y buscadores del lado cliente. Trusted for: nothing.
- P2 Plataformas externas / editores de redes sociales: respuestas de Meta Graph API (página oficial de Facebook) y Mercado Libre API, así como el contenido publicado con `#EnDespiece` o en la tienda de Mercado Libre. Controls: textos, URLs (`permalink_url`, `permalink`), adjuntos multimedia e imágenes descargadas por los scripts de sincronización. Trusted for: contenido comercial público del negocio; no confiable para ejecución de código, rutas arbitrarias ni redirecciones fuera de sus dominios.
- P3 Mantenedor / GitHub Actions runner: propietario del repositorio y ejecución programada (`schedule` / `workflow_dispatch`) con acceso a Repository Secrets (`FB_PAGE_ID`, `FB_PAGE_ACCESS_TOKEN`, y a futuro `ML_CLIENT_ID`, `ML_CLIENT_SECRET`, `ML_REFRESH_TOKEN`) y permiso `contents: write` sobre `main`. Controls: código, configuración de Cloudflare, secretos y ejecuciones manuales. Trusted for: administración del repositorio y despliegues.
- P4 Proveedores de dependencias y acciones de CI: paquetes npm públicos en `package-lock.json` y GitHub Actions referenciadas en `.github/workflows/*.yml`. Controls: código ejecutado durante compilación (`next build`) y flujos de CI. Trusted for: herramientas de compilación y despliegue conforme a versiones fijadas.

## Assets
- A1 Credenciales de APIs externas (`FB_PAGE_ACCESS_TOKEN`, `ML_CLIENT_SECRET`, `ML_REFRESH_TOKEN`): su filtración en logs públicos de CI o commits permitiría acceder o abusar de la integración con Meta/Mercado Libre.
- A2 Integridad del repositorio público (`main`) y del sitio `yonkeraza.com`: su alteración permitiría desfigurar el sitio, inyectar enlaces maliciosos o sustituir el número de WhatsApp/contacto para fraude a clientes.
- A3 Seguridad de los visitantes del navegador: evitar XSS, enlaces maliciosos o redirecciones engañosas hacia sitios ajenos al negocio.
- A4 Disponibilidad del build y del repositorio: evitar agotamiento de memoria/tiempo en CI o crecimiento descontrolado del repositorio git por descargas sin límite.

## Wanted
- W1 Filtración de secretos (`FB_PAGE_ACCESS_TOKEN`, credenciales de Mercado Libre) en logs públicos de GitHub Actions, URLs o archivos versionados. Where: S2, S3. Why: el repositorio y los logs de Actions son públicos.
- W2 SSRF, escritura fuera de directorio o agotamiento de recursos al descargar imágenes o datos desde Meta Graph API o Mercado Libre. Where: S2. Why: los scripts corren con secretos en el entorno y commitean resultados directamente a `main`.
- W3 Inyección de scripts (XSS) o enlaces a esquemas/dominios arbitrarios en el sitio público a partir de query params o JSON sincronizado. Where: S1, S2. Why: afecta directamente la confianza de clientes que cotizan por WhatsApp o abren enlaces externos.
- W4 Compromiso de la cadena de suministro o inyección en workflows de GitHub Actions con `contents: write` que publican a `main` y disparan deploy automático. Where: S3, S4. Why: un push malicioso a `main` se despliega automáticamente en `yonkeraza.com`.

## Not wanted
<!-- Ninguna exclusión definida por el momento: agregar aquí las clases o reportes que los propietarios decidan no atender (con motivo y fuente). -->

## Validation
- V1 Todo hallazgo debe citar ruta relativa al repositorio, líneas exactas, principal de menor confianza, frontera de confianza violada y consecuencia concreta.
- V2 No realizar pruebas activas ni escaneos contra `https://yonkeraza.com`, Meta Graph API, Mercado Libre ni cuentas reales; validar únicamente con análisis de código y verificaciones locales (`npm run lint`, `npm run typecheck`, `node scripts/sync-facebook.mjs --self-test`, `node scripts/sync-mercadolibre.mjs --self-test`).
- V3 Todo comportamiento que dependa de configuración externa fuera del repositorio (reglas en Cloudflare, protección de rama en GitHub, permisos del token en Meta) se reporta como pendiente de verificación por el propietario, sin asumir su estado.

## Surfaces
### S1 Sitio estático y cliente navegador
- paths: `src/app/**`, `src/components/**`, `src/lib/**`, `src/data/**`, `src/config/**`, `src/types/**`
- reached by: P1, P2
- input: query params (`vehiculo`, `marca`, `modelo`, `anio`, `pieza`, `q`), entradas de formularios/filtros del navegador, datos compilados desde `src/data/vehicles.generated.json` y `src/data/mercadolibre.generated.json`.
- invariants:
  - I1 Los mensajes hacia WhatsApp se codifican con `encodeURIComponent` sobre un origen fijo `https://wa.me/`. Enforced: `src/lib/quote-channel.ts` `buildSimpleWhatsAppUrl`.
  - I2 Los enlaces externos que abren nueva pestaña aplican `rel="noopener noreferrer"` (y `window.open` usa `"noopener,noreferrer"`). Enforced: `src/components/sections/QuoteBuilder.tsx` `handleSubmit`, `src/components/sections/VehicleCard.tsx` `VehicleCard`, `src/app/ubicacion/page.tsx` `UbicacionPage`.
  - I3 El catálogo de Mercado Libre permanece excluido del enrutamiento y navegación mientras la integración está pausada. Enforced: `src/config/features.ts` `features`, `src/app/_catalogo/page.tsx` `CatalogoPage`.
  - I4 Los enlaces externos provenientes de JSON sincronizado exigen protocolo `https:` y host permitido (`facebook.com`, `mercadolibre.com.mx` / `mercadolibre.com`) sin credenciales en la URL. Enforced: `src/lib/safe-url.ts` `getSafeExternalUrl`, `src/components/sections/VehicleCard.tsx` `VehicleCard`, `src/components/sections/CatalogExplorer.tsx` `CatalogExplorer`.
  - I5 El JSON-LD embebido escapa `<` como `\u003c` antes de insertarse en el `<script>`. Enforced: `src/app/layout.tsx` `RootLayout`.
- sinks: atributos `href` dinámicos (`VehicleCard.tsx`, `CatalogExplorer.tsx`), `window.open` (`QuoteBuilder.tsx`), `<script type="application/ld+json" dangerouslySetInnerHTML>` (`src/app/layout.tsx`), `<iframe>` de Google Maps (`src/app/ubicacion/page.tsx`).

### S2 Scripts de sincronización externa
- paths: `scripts/*.mjs`, `.env.example`
- reached by: P2, P3
- input: variables de entorno / `.env.local`, respuestas JSON y URLs multimedia de Meta Graph API (`graph.facebook.com`) y Mercado Libre API (`api.mercadolibre.com`).
- invariants:
  - I6 Las imágenes descargadas se escriben solo dentro de `public/images/despiece/` con nombres sanitizados por `slugify`, solo desde URLs `https:` en hosts CDN de Meta (`fbcdn.net`, `fbsbx.com`), con `redirect: "error"`, timeout de 15 s, límite de 10 MB, MIME permitido (`image/jpeg`, `image/png`, `image/webp`) y deduplicación por SHA-256. Enforced: `scripts/sync-facebook.mjs` `sanitizeHttpsUrl`, `collectImageUrls`, `slugify`, `fetchImageBuffer`.
  - I7 Los identificadores de ruta (`pageId`, `sellerId`) se codifican con `encodeURIComponent`, tanto Meta Graph API como Mercado Libre API autentican mediante header `Authorization: Bearer` con timeout de 15 s, las URLs guardadas se validan con allowlist de dominio HTTPS y los errores inesperados registran solo `error.message`. Enforced: `scripts/sync-facebook.mjs` `sanitizeHttpsUrl`, `main`, `scripts/sync-mercadolibre.mjs` `sanitizeHttpsUrl`, `mapMercadoLibreItem`, `main`.
  - I8 Los archivos de credenciales locales `.env` y `.env*.local` quedan excluidos de git. Enforced: `.gitignore`.
- sinks: peticiones HTTP salientes (`fetch`), escritura/borrado de archivos locales (`writeFile`, `unlink`), salida estándar/error que queda registrada en logs de CI (`console.error`, `console.warn`).

### S3 Pipelines de sincronización en GitHub Actions
- paths: `.github/workflows/*.yml`
- reached by: P3, P4
- input: disparadores `schedule` y `workflow_dispatch`, Repository Secrets y Variables, acciones externas fijadas por commit SHA (`actions/checkout`, `actions/setup-node`).
- invariants:
  - I9 Los workflows definen `permissions: {}` a nivel global y `contents: write` solo en el job, fijan acciones por commit SHA completo, usan `persist-credentials: false` en checkout (autenticando el `git push` solo con header transitorio), definen `timeout-minutes: 10`, no se ejecutan en `pull_request`, no corren `npm install`, pasan secretos por `env:` sin interpolación directa en shell y solo agregan rutas de datos/imágenes específicas al commit. Enforced: `.github/workflows/sync-facebook.yml`, `.github/workflows/sync-mercadolibre.yml`.
- sinks: ejecución en runner con secretos de API y `git push` directo a `main` con `contents: write`.

### S4 Configuración de build, cabeceras y dependencias
- paths: `next.config.ts`, `public/_headers`, `package.json`, `package-lock.json`, `postcss.config.mjs`, `tsconfig.json`
- reached by: P3, P4
- input: `NEXT_OUTPUT_MODE`, `NEXT_PUBLIC_SITE_URL`, árbol de dependencias fijado en `package-lock.json`.
- invariants:
  - I10 El build por defecto usa `output: "export"` para producir únicamente archivos estáticos en `out/` sin código de servidor. Enforced: `next.config.ts` `nextConfig`.
  - I11 Las respuestas estáticas en Cloudflare aplican cabeceras de seguridad (`Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`). Enforced: `public/_headers`.
- sinks: compilación de Next.js / PostCSS / Tailwind en CI y Cloudflare Workers Builds.

## Global invariants
- G1 El sitio publicado no almacena datos personales, sesiones ni credenciales en el cliente ni en el repositorio público. Enforced: `next.config.ts` `nextConfig`, `.gitignore`.
