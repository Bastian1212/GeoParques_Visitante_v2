# Entrega del rediseño de GeoParques Visitante

Repositorio local: `GeoParques_Visitante_v2`. Se conservan los 143 commits del historial de origen; `FrontEnd_G02` permanece intacto. El remoto anterior se retiró de la copia. Por petición del usuario, la entrega se organizó en cinco commits locales con su identidad de Git configurada. No se ejecutaron push ni merges y no se creó un remoto nuevo.

El usuario autorizó continuar la implementación completa y migrarla a TypeScript. Se trabajó con un orquestador y tres trabajadores concurrentes, en cuatro worktrees separados: Inicio, Mapa, Especies y QR. El frente QR se ejecutó en una segunda tanda. La base fue una copia de la Fase 0 sin crear un commit; la [entrega histórica de esa fase](entrega-fase-0.md) documenta su procedencia y ya no constituye una puerta pendiente para esta implementación.

## Resultado

La navegación, Inicio, Mapa, Cerca de mí, selección y guiado de especie, fichas, catálogo con filtros y escáner QR usan el diseño de bosque valdiviano y los textos ES/EN. Se mantienen las rutas existentes, incluida `/mapa/ficha-arbol/:id`, impresa en los QR del jardín. `/pruebaqr` redirige al escáner único.

Todo el código de `src` está en `.ts` o `.tsx`, con TypeScript estricto y sin `any` explícito ni `ts-nocheck`. La migración abarca componentes, contextos, hooks, clientes HTTP, lógica y pruebas; también conserva las pantallas heredadas que siguen formando parte del repositorio.

| Área | Archivos y comportamiento |
|---|---|
| Inicio y navegación | `src/layouts/`, `src/pages/PaginaIncial.tsx`, `src/components/contenidoPaginaInicial/`, pie y componentes base. Portada, contenido y eventos desde los contratos de API existentes; idioma visible. |
| Mapa y ubicación | `src/pages/PaginaMapa.tsx`, `src/components/Mapa/`, `src/helpers/geo/`, `src/hooks/geo/`. Una suscripción GPS, cercanía con histéresis, destino estable y guiado. |
| Fichas y catálogo | `src/components/Modales/`, `src/components/especies/`, `src/helpers/especies/`, `PaginaTodasEspecies.tsx`. Hoja compartida, búsqueda, tarjetas/lista y filtros derivados de los datos. |
| Cámara y QR | `src/pages/PaginaQR.tsx`, `src/components/QR/`, `src/helpers/qr/`. Validación de esquema, host y ruta; navegación interna y liberación de cámara. |
| Seguridad e interacciones | Contextos de configuración/seguimiento, formularios y Geo-Blog. Texto de API sin HTML ejecutable, anexos HTTP(S), envío único de reportes y conservación de datos ante errores. |
| Base técnica y PWA | `src/types.ts`, `tsconfig.json`, configuración de ESLint/Vite, `package.json` y lockfile. Dependencias retiradas cuando quedaron sin consumidores; carga por rutas y caché del build. |

El [manifiesto exacto de archivos](archivos-entrega.txt) se entrega por separado. El [ADR 0001](adr/0001-rediseno-app-visitante.md) conserva las decisiones y los contratos; el [contexto de continuación](prompt-continuacion.md) recoge el punto de partida de Claude.

## Verificación ejecutada

- `npm run typecheck`: aprobado con configuración estricta.
- `npm run lint`: aprobado para todo `src` TypeScript, sin advertencias.
- `npm test`: 42 pruebas aprobadas.
- Build final con Vite 4.5.14 y variables explícitas de localhost: aprobado, sin advertencia de chunks grandes. JavaScript principal de 374,62 kB, mapa de 176,55 kB y QR de 435,28 kB.
- PWA: precaché de 34 entradas, 2030,49 KiB, con imágenes locales, fuentes y chunks.
- Navegador de desarrollo a 375 × 812: 16 flujos aprobados, sin excepciones de JavaScript capturadas ni solicitudes externas durante las pruebas.
- Regresiones: 10 comprobaciones aprobadas sobre errores de API y reintento, reporte sin árbol, prevención de doble envío, conservación de contenido en error, cancelación conservando el árbol seleccionado, foco con controles deshabilitados y bloqueo del proveedor entre rutas.

La repetición sobre el build compilado en localhost:5005 también aprobó los 16 flujos y las 10 regresiones. Además pasaron nueve comprobaciones: rechazo de cookies conservado al recargar, cancelar/reabrir encuesta, primer identificador con consentimiento explícito, escritorio de 1440 px sin desborde, control del documento por el service worker, precache de mapa/QR/fuentes, Inicio y foto sin conexión, carga de una ruta diferida sin conexión y error de API offline sin resultados vacíos engañosos. GPS y cámara se simularon; esto no sustituye las pruebas físicas.

El runner perdurable está en [dev/qa](../dev/qa/README.md); `npm run test:browser` comprueba sus tipos y ejecuta 35 controles (16 + 10 + 9). Las capturas de cada ejecución se guardan en `.qa-results/screens/`.

Capturas de la revisión móvil: [Inicio](qa/inicio.png), [Especies](qa/especies.png), [Ficha](qa/ficha.png), [Cerca de mí](qa/cercania.png), [Guiado](qa/guiado.png) y [QR](qa/qr.png).

Las verificaciones usaron exclusivamente el mock local con datos ficticios. No se accedió a GeoApi ni al backend productivo. Los POST del mock se descartan: comprobar un mensaje de éxito no demuestra persistencia en un servidor real.

## Dependencias y límites pendientes

La auditoría inicial de esta continuación registró 47 vulnerabilidades, incluidas una crítica y 29 altas. Tras las correcciones compatibles y la retirada de dependencias sin uso, quedan 14: ninguna crítica, una alta, 11 moderadas y dos bajas. La evidencia está en [npm-audit.json](qa/npm-audit.json). La vulnerabilidad alta restante requiere migrar fuera de Vite 4 mediante una actualización mayor, que se reserva para una decisión y validación separadas.

Las pruebas físicas de GPS, cámara y linterna, y la construcción con Docker, no se ejecutaron. La [guía de pruebas en teléfono](pruebas-telefono.md) indica cómo comprobar el comportamiento en Android y iPhone con el mock local.

El guiado utiliza una línea recta al árbol; no calcula recorridos por senderos. El orden heredado de coordenadas de seguimiento `[lat, lng]` se conserva para evitar alterar el contrato de datos existente. Las pantallas de login y registro son prototipos heredados sin API de autenticación y quedan fuera del diseño de visitante implementado.

## Uso local

Requiere Node.js 22.18 o posterior. En terminales separadas:

```sh
npm run mock-api
npm run dev:mock
```

El front usa `127.0.0.1:5173` y las APIs locales `127.0.0.1:4010`. `dev:mock` desactiva las teselas externas. No copiar el `.env` del proyecto original.

Para repetir las verificaciones:

```sh
npm run typecheck
npm run lint
npm test
npm run test:browser
VITE_BACKEND_URL=http://127.0.0.1:4010 VITE_BACKEND_URL3=http://127.0.0.1:4010 VITE_MAPA_SIN_TESELAS=1 npm run build
```

## Commits locales

El usuario autorizó crear varios commits después de revisar la entrega. Se usó la identidad
configurada en Git, sin cambiar autoría ni fechas del historial anterior. El contenido de
la aplicación se conservó; los cambios adicionales de esta etapa actualizan la documentación.

| Commit | Contenido |
|---|---|
| `e92fef9` | `feat: prepara la base del rediseño y la API local` |
| `9dcbb51` | `feat: rediseña la app del visitante en TypeScript` |
| `cf163b2` | `test: agrega regresiones móviles y pruebas de la PWA` |
| `5bc0e4f` | `build: ajusta Docker y los recursos de la PWA` |
| Este documento | `docs: documenta el rediseño y las verificaciones locales` |

La base conserva la Fase 0 verificada antes de migrar. El segundo commit agrupa las pantallas
y TypeScript porque comparten componentes e imports. QA, build y documentación quedan
separados para facilitar su revisión. Los mensajes y el historial anterior no se reescribieron.
