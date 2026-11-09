# ADR 0001: Rediseño de la app del visitante

- Estado: implementado en el repositorio nuevo
- Fecha: 2026-11-07
- Alcance: `GeoParques_Visitante_v2` (PWA del visitante), repositorio separado que continúa la base de `FrontEnd_G02`. El repositorio original se conserva sin cambios. No cambia la GeoApi, el back del visitante ni la app del administrador.

## Contexto

La app del visitante se construyó en 2024 (tesis "GeoParques"). Las pruebas de usabilidad dieron un SUS de 84,7, pero dejaron problemas concretos: la Geoproximidad estaba escondida y tenía un error de carrera, el botón de reportar pasaba desapercibido, el escáner se quedaba en "Loading…" sin permiso de cámara y faltaban traducciones. El código además acumula cinco librerías de UI, tres de íconos, tres lectores de QR y tres mecanismos de ubicación.

El rediseño visual está aprobado en el lienzo "GeoParques Visitante — Rediseño" (Claude Design).

## Decisiones

1. *(Reemplazada por el ADR 0002: el proyecto pasó a React 19, Vite 8 y Tailwind 4.)* **Se mantiene la base**: React 18, Vite, Tailwind 3.4, Leaflet 1.9 con react-leaflet 4, react-router 6, react-i18next y vite-plugin-pwa. React 19 obligaría a react-leaflet 5; Tailwind 4 exige Safari 16.4 o más nuevo y los visitantes usan teléfonos variados. Actualizar Vite 4 es un paso aparte.
2. **Una sola capa de UI propia** en `src/components/ui/` (presentacional, sin llamadas a la API), sobre los tokens de `tailwind.config.js`. DaisyUI, Flowbite y Material Tailwind se retiran cuando ninguna pantalla los use.
3. **Íconos**: `lucide-react` para la interfaz y SVG propios para los pines de hitos (`src/components/Iconos/pinesHito.ts`). Los pines se anclan en la punta (`iconAnchor [14, 34]` normal y `[18, 43]` destacado), calculada desde la geometría SVG.
4. **Tipografía servida desde la app** (Bricolage Grotesque y Atkinson Hyperlegible vía Fontsource). Sin Google Fonts ni CDN externos.
5. **Ubicación**: una sola suscripción `watchPosition` (`src/hooks/geo/useGeolocalizacion.ts`) y lógica pura en `src/helpers/geo/` (filtro de lecturas, histéresis 50/65 m, agrupación por especie, árbol más cercano, rumbo y avance). Ver pruebas en `src/helpers/geo/geo.test.ts`.
6. **Datos**: se mantienen axios y los Context actuales. Filtros avanzados y "árbol más cercano" se calculan en el cliente con los datos que la app ya descarga. No hay endpoints nuevos.
7. **Textos**: todas las cadenas nuevas viven bajo la clave `app.*` de los JSON de `src/translations/`. Las claves viejas se borran recién cuando ninguna pantalla las use.
8. **Desarrollo local sin producción**: `dev/mock-api/` (solo `node:http`, escucha en 127.0.0.1) con datos ficticios. Nunca entra a la imagen Docker.
9. **Pruebas**: `node:test` (`npm test`) para lógica pura, sin dependencias nuevas.

## Contratos que no se pueden romper

- **`/mapa/ficha-arbol/:id`**: es la URL impresa en los códigos QR del jardín. Debe seguir abriendo la ficha de la especie.
- Rutas existentes: `/`, `/mapa`, `/especies`, `/qr`, `/sugerencias`, `/geo-blog/:id`.
- Endpoints y forma de las respuestas de la GeoApi y del back del visitante (`{ data: [...] }`).
- Seguimiento (`postTack*`): se mantiene igual. Ver "Pendientes" sobre el orden de coordenadas.

## Contratos nuevos

- **Especie elegida en el mapa**: `/mapa?especie=<fichaId>`. Con `&guiar=1` se abre el modo "Ir a la especie". `fichaId` se valida como ObjectId (24 caracteres hexadecimales) antes de usarse; si no es válido se ignora.
- **Ficha de especie**: un único componente de hoja inferior que usan el mapa, la lista de especies y la llegada por QR.

## Seguridad (modelo de amenazas resumido)

| Activo o entrada | Amenaza | Control |
|---|---|---|
| Contenido de un QR escaneado | Quishing u open redirect hacia otro sitio | Solo se acepta una URL `http(s)` cuyo host esté permitido (el de la app; lista configurable) y cuya ruta calce exacto con `^/mapa/ficha-arbol/[0-9a-f]{24}$`. La app navega internamente; nunca abre la URL escaneada. |
| Enlaces de anexos (vienen de la base de datos) | `javascript:` u otros esquemas | Solo `http:` y `https:`, con `rel="noopener noreferrer"` y mostrando el dominio. |
| Textos de la API | XSS | Se renderizan como texto. Prohibido `dangerouslySetInnerHTML` con datos de la API. El HTML de los íconos de Leaflet sale solo de constantes. |
| Ubicación del visitante | Privacidad | Se pide permiso solo cuando el visitante toca "Mi ubicación", "Cerca de mí" o "Ir a la especie" (no al abrir el mapa). Los cálculos se hacen en el teléfono y no se escriben en consola. |
| Cámara | Privacidad | Solo al abrir el escáner; se libera al salir. |
| Dependencias y recursos externos | Cadena de suministro | Menos dependencias, sin CDN (se quita boxicons de unpkg), `package-lock.json` versionado y `npm audit` en la fase de limpieza. |
| Token de Mapbox | Abuso de cuota | Pasa a variable de entorno y se restringe por URL en la cuenta de Mapbox. Es un token público (`pk.`), no un secreto. |

## Actualización de implementación

El usuario pidió continuar el diseño completo y migrar la aplicación a TypeScript. `src/`
usa TS/TSX estricto; `npm run typecheck` y el build verifican los tipos. Se conservaron las
rutas y el contrato de seguimiento, sustituyendo sus solicitudes GPS implícitas por la
última posición consentida vigente o null. Las fotos locales, fuentes e interfaz se precachean;
los catálogos y teselas siguen requiriendo red.

Las versiones mayores de React, Leaflet, Tailwind y Vite se conservaron según esta decisión.
Se aplicaron actualizaciones compatibles de dependencias. La alerta alta de Vite 4 requiere
una migración mayor separada; ver la entrega y la auditoría adjunta.

La [entrega final](../entrega-rediseno-typescript.md) sustituye las puertas operativas del
traspaso inicial: no se ejecutó ningún commit para preparar los worktrees.

## Organización del trabajo (multiagente)

Cada fase se entregó primero como propuesta; al cierre, el usuario autorizó crear cinco commits locales por unidad de trabajo. Dentro de una fase, cada agente es dueño de archivos distintos; los archivos compartidos (`tailwind.config.js`, `src/components/ui/`, traducciones, `package.json`) solo los cambia la Fase 0 o el orquestador.

| Fase | Contenido |
|---|---|
| 0 | Tokens, fuentes, íconos, componentes base, API de prueba local, textos `app.*`, lógica de ubicación |
| 1 | En paralelo: layout + Inicio · Mapa + Cerca de mí + Ir a la especie · Ficha + Especies + filtros · Escanear |
| 2 | Revisión de seguridad y de código del conjunto, pruebas en teléfono con GPS real |
| 3 | Limpieza: dependencias sin uso, manifest y service worker, claves de traducción viejas |

## Pendientes conocidos (fuera de este cambio)

- `src/helpers/GeoPosicion.ts` envía la posición al seguimiento como `[lat, lng]`; GeoJSON es `[lng, lat]`. Corregirlo cambia datos guardados en Torobayo: requiere decisión aparte.
- Encabezados de seguridad (CSP, etc.) deben configurarse en el servidor que sirve la app.
- Guiar por los senderos (no en línea recta) requiere modelar los senderos de la GeoApi como red de rutas.

## Cómo revertir

La base visual, la aplicación TypeScript, las pruebas, el build y la documentación tienen commits separados. Las pantallas y la migración comparten un mismo commit por sus dependencias de componentes e imports. Para revertir una entrega, revisar también los commits posteriores de pruebas y build que dependen de ella.
