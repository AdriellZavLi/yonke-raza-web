# Yonke Raza — Sitio Web Oficial

Sitio web de **Yonke Raza** (*Autopartes nuevas y usadas*, Torreón, Coahuila) construido con **Next.js 15 (App Router) + React 19 + TypeScript + Tailwind CSS v4 + Oxlint**, completamente desacoplado de cualquier proveedor de alojamiento.

## Comandos principales

```powershell
npm run dev          # Servidor de desarrollo en http://localhost:3000
npm run lint         # Revisión con Oxlint
npm run typecheck    # Verificación estricta de TypeScript
npm run sync:fb      # Sincroniza vehículos en despiece desde Facebook (#EnDespiece)
npm run sync:ml      # Sincroniza publicaciones activas desde Mercado Libre
```

## Sincronización automática desde Mercado Libre

El script `scripts/sync-mercadolibre.mjs` consulta tus publicaciones activas usando OAuth de **Mercado Libre Developers**, extrae automáticamente marca, modelo, años (incluyendo rangos tipo `14-16`), tipo de autoparte y condición desde títulos no estandarizados, y guarda `src/data/mercadolibre.generated.json` para que el buscador flexible estilo RADEC (`/catalogo/`) funcione al instante sin base de datos.

- **Local (`.env.local`):**
  ```env
  ML_USER_ID=2668902757
  ML_CLIENT_ID=tu_app_id
  ML_CLIENT_SECRET=tu_client_secret
  ML_REFRESH_TOKEN=tu_refresh_token
  ```
- **GitHub Actions (`.github/workflows/sync-mercadolibre.yml`):** agrega `ML_CLIENT_ID`, `ML_CLIENT_SECRET` y `ML_REFRESH_TOKEN` en **Settings → Secrets and variables → Actions**. Corre cada 6 horas.

## Modos de compilación (agnóstico al alojamiento)

Configurado mediante `NEXT_OUTPUT_MODE` en `next.config.ts`:

```powershell
# 1) Sitio estático puro en /out (CDN, Nginx, S3, Cloudflare Pages, Netlify, etc.)
$env:NEXT_OUTPUT_MODE = 'export'; npm run build

# 2) Servidor Node autocontenido en /.next/standalone (Docker, VPS, PaaS)
$env:NEXT_OUTPUT_MODE = 'standalone'; npm run build
```

## Sincronización automática de "En Despiece" desde Facebook

El script `scripts/sync-facebook.mjs` consulta la **Meta Graph API** (`/{FB_PAGE_ID}/posts`) sobre la **Página oficial de negocio** (`Yonke Raza.`, ID `1399078959961851`), filtra las publicaciones que incluyan `#EnDespiece`, descarga las fotos localmente a `public/images/despiece/` (para que no caduquen los enlaces de Facebook) y genera `src/data/vehicles.generated.json`.

> Mientras `src/data/vehicles.generated.json` esté vacío, el sitio muestra automáticamente el respaldo local de `src/data/vehicles.ts`.

### Formato recomendado al publicar en Facebook (1 publicación = 1 vehículo)

- **Primera línea:** marca, modelo y año (ej. `Ford Fiesta 2016 Hatchback`).
- **Si quedan pocas piezas:** incluir `"Últimas piezas"` en el texto.
- **Sistemas disponibles:** mencionar motor, suspensión, frenos, carrocería, faros, eléctrico o interiores para que se etiqueten automáticamente.
- **Hashtag obligatorio:** incluir **`#EnDespiece`**.

### Cómo obtener `FB_PAGE_ID` y `FB_PAGE_ACCESS_TOKEN`

1. Entra a https://developers.facebook.com/apps/ con una cuenta administradora de la Página `Yonke Raza.` y crea una app (*Administrar todo en tu Página* o *Empresa / Business*).
2. En el **Explorador de la API Graph** (`https://developers.facebook.com/tools/explorer/`):
   - Selecciona tu app.
   - Agrega los permisos `pages_show_list` y `pages_read_engagement`.
   - Pulsa **Generar token de acceso** y selecciona la Página `Yonke Raza.`.
3. En el **Depurador de tokens** (`https://developers.facebook.com/tools/debug/accesstoken/`), pega ese token, pulsa **Depurar** y luego **Extender token de acceso** (obtendrás un token de usuario de 60 días).
4. Regresa al Explorador, pega el token extendido y ejecuta `GET`:
   ```text
   me/accounts?fields=id,name,access_token
   ```
   Copia el `id` (`FB_PAGE_ID`) y el `access_token` (`FB_PAGE_ACCESS_TOKEN`) de la Página `Yonke Raza.`.
5. Verifica en el Depurador que muestre **Tipo: Página** y **Caduca: Nunca**.

### Configuración local y cronjob en GitHub Actions

- **Local:** crea `.env.local` (ignorado por Git):
  ```env
  FB_PAGE_ID=1399078959961851
  FB_PAGE_ACCESS_TOKEN=EAAG...tu_token_aqui
  FB_DESPIECE_HASHTAG=#EnDespiece
  ```
  Y ejecuta `npm run sync:fb`.
- **GitHub Actions (`.github/workflows/sync-facebook.yml`):**
  - En tu repositorio ve a **Settings → Secrets and variables → Actions**.
  - Crea los *Secrets*: `FB_PAGE_ID` y `FB_PAGE_ACCESS_TOKEN`.
  - Opcionalmente crea la *Variable* `FB_DESPIECE_HASHTAG` (por defecto `#EnDespiece`).
  - El workflow se ejecuta automáticamente cada 6 horas y también puede dispararse manualmente desde la pestaña **Actions**.
