# ADR 0002: Actualización a React 19, Vite 8 y Tailwind 4

- Estado: implementado (rama `chore/actualizar-react-vite-tailwind`)
- Fecha: 2026-11-08
- Reemplaza: la decisión 1 del ADR 0001 (mantener React 18, Vite 4 y Tailwind 3.4)

## Contexto

El usuario pidió llevar React, react-leaflet y Tailwind a sus últimas versiones. Las tres arrastran
otras: react-leaflet 5 exige React 19, y `@tailwindcss/vite` y `@vitejs/plugin-react` 6 exigen Vite 8.

## Decisión

| Paquete | Antes | Después |
|---|---|---|
| react, react-dom | 18.2 | 19.3 |
| react-leaflet | 4.2 | 5.0 |
| @yudiel/react-qr-scanner | 2.0.0-beta.3 | 2.6.0 (la beta no aceptaba React 19) |
| zxing-wasm | transitiva | 3.1.6 directa (se sirve desde la app) |
| vite | 4.5 | 8.3 |
| @vitejs/plugin-react | 4.2 | 6.2 |
| vite-plugin-pwa | 0.17 | 2.0 |
| tailwindcss | 3.4 | 4.3, con `@tailwindcss/vite` |
| sass, postcss, autoprefixer | sí | eliminados |

## Consecuencias

- **Compatibilidad de navegadores**: Tailwind 4 requiere Safari 16.4+, Chrome 111+ y Firefox 128+.
  En teléfonos más antiguos los estilos no se aplican bien. El usuario aceptó este costo.
- **Tema en CSS**: el tema vive en `@theme` dentro de `src/estilos.css` (ya no hay
  `tailwind.config.js`). `scss/style.scss` pasó a `src/estilos.css`; se eliminó el bloque `.header`
  sin uso, que era lo único que dependía de Sass.
- **Capas CSS**: en Tailwind 4 las utilidades viven en `@layer`. Las reglas globales van en
  `@layer base`; un reset fuera de capa (o dentro de `utilities`) anula utilidades con `:where()`
  como `space-y-*`. El reset de margen y padding ya lo trae el preflight.
- **Módulos CSS**: los que usan `@apply` necesitan `@reference "../../estilos.css";`.
- **Lector QR**: la API estable usa `onScan` y errores `{ kind, message, cause }`; `errorDeEscaner`
  los traduce a los nombres de `DOMException` que clasifica la app. El decodificador WebAssembly
  se carga localmente con `setZXingModuleOverrides` (por defecto venía de `fastly.jsdelivr.net`)
  y queda en el precache.
- **Leaflet**: `protegerDesmontajeMapa` evita el error `_leaflet_pos` cuando el mapa se desmonta
  durante una animación de zoom (carrera que React 19 hizo visible). Revisar al pasar a Leaflet 2.
- **npm**: `overrides` fija `@babel/plugin-transform-runtime` en `^7.29.0`. Sin él, npm intenta
  resolver dependencias opcionales de `@vitejs/plugin-react` 6 hacia Babel 8 y falla; el proyecto
  no usa esas dependencias opcionales.

## Verificación

Typecheck, lint, 43 pruebas `node:test`, `npm ci --dry-run`, build y la QA de navegador completa
(smoke, regresiones, PWA y movimiento, sin peticiones externas) en varias corridas. Las capturas de
la QA se compararon píxel a píxel con las de Tailwind 3: diferencias de 0 % a 0,13 %.

## Cómo revertir

Revertir los commits de la rama `chore/actualizar-react-vite-tailwind` y ejecutar `npm ci`.

## Segunda tanda (2026-11-08)

Criterio: la versión más nueva con al menos 14 días publicada (protección ante paquetes
comprometidos en sus primeros días), salvo que corrija una vulnerabilidad.

| Paquete | Antes | Después | Nota |
|---|---|---|---|
| react-router-dom | 6.30 | 7.18.4 | Cierra la vulnerabilidad moderada de react-router ≤ 7.17.0 |
| i18next / react-i18next | 23.10 / 14.1 | 26.5.10 / 17.1.8 | |
| uuid | 9.0 | 14.0.3 | Cierra la vulnerabilidad de uuid < 11.1.1; se quita `@types/uuid` (trae tipos propios) |
| ua-parser-js | 1.0.37 | 1.0.41 | Última MIT |
| typescript | 5.9 | 6.0.3 | Sin cambios de `tsconfig` |
| eslint | 8.57 | 9.39.5 | `eslint.config.js` (flat config) reemplaza `.eslintrc.cjs` con las mismas reglas |
| eslint-plugin-react / react-hooks | 7.34 / 4.6 | 7.37.5 / 7.1.1 | |
| typescript-eslint | parser 8.72 | 8.72.0 (paquete unificado) | |
| eslint-plugin-react-refresh | 0.4 | eliminado | Su regla estaba apagada para todo lo que revisa el lint |

**Quedan a propósito sin subir:**

- `ua-parser-js` 2.x: cambió su licencia a AGPL-3.0.
- `typescript` 7: `typescript-eslint` solo soporta TypeScript < 6.1.
- `eslint` 10 y `@eslint/js` 10: `eslint-plugin-react` solo soporta hasta ESLint 9.7.
- `i18next` 27, `react-i18next` 18, `lucide-react` 1.70 y `playwright` 1.65: publicados hace menos
  de 14 días al momento de actualizar.
- `@types/node` 26: se mantiene en 22 para coincidir con `node:22-alpine` del Dockerfile.

**Consecuencias:**

- React Router 7 navega dentro de `startTransition`: mientras carga una ruta diferida se sigue
  viendo la pantalla anterior. Dos pruebas de `dev/qa` asumían el comportamiento síncrono de la v6
  y ahora esperan un control exclusivo de la pantalla de destino.
- ESLint 9 reporta directivas `eslint-disable` sin uso y `catch` con variable sin usar: se quitaron
  6 directivas redundantes y dos `catch (error)` pasaron a `catch`.
- Las reglas del React Compiler de `eslint-plugin-react-hooks` 7 (`set-state-in-effect`, `refs`,
  `immutability`) no se activaron: hoy darían 24 avisos que requieren cambios de código aparte.
- `npm audit` queda en 12 vulnerabilidades bajas o moderadas, todas en herramientas de desarrollo
  y build (ESLint, typescript-eslint y workbox-build); ninguna llega al código que se publica.
