# Prompt de continuación: rediseño de GeoParques Visitante

> Pégale este archivo completo (o pídele que lo lea) al agente que continúe el trabajo.

---

Vas a continuar el rediseño de la **app del visitante de GeoParques**. Antes de escribir código, lee completo este documento, `docs/adr/0001-rediseno-app-visitante.md` y `dev/mock-api/README.md`.

> **IMPORTANTE: el rediseño se hace en un REPOSITORIO NUEVO**, no en `FrontEnd_G02`. `FrontEnd_G02` es solo el origen: de ahí se copia el código (con la Fase 0 ya hecha) y no se le hacen más cambios ni se empuja nada a su remoto. Ver sección 1.

## 0. Reglas que no se negocian (del AGENTS.md del usuario)

- **Producción cerrada**: no te conectes a ningún ambiente productivo. No leas ni imprimas valores de `.env` (solo nombres de variables). Para probar, usa la API de prueba local (sección 6).
- **Paso a paso**: avanza de a una fase, muestra qué hiciste en cada una y espera al usuario antes de la siguiente.
- **El commit se entrega, no se ejecuta**: nunca hagas `git commit`, `push`, merge ni cambies ramas remotas. Al terminar cada fase entrega el mensaje de commit propuesto (Conventional Commits, en español) y la lista exacta de archivos.
- Orden de prioridad: seguridad → correctitud → integridad de datos → simplicidad → mantenibilidad → observabilidad → rendimiento → velocidad.
- Entender antes de modificar: lee el código real, no adivines por nombres. No inventes APIs, endpoints ni campos.
- Cambios pequeños y reversibles. No refactorices lo que no pide la fase. No borres pantallas viejas ni claves de traducción hasta la fase de limpieza.
- Nunca afirmes que algo está probado si no lo ejecutaste.
- Si estás en Claude Code en el mismo computador, también aplica `~/.claude/CLAUDE.md` del usuario.

## 1. Primer paso: crear el repo nuevo (obligatorio)

El usuario quiere continuar en un **repositorio nuevo, separado de `FrontEnd_G02`**. No trabajes ni hagas cambios en `FrontEnd_G02`: todo lo de la Fase 1 en adelante ocurre en el repo nuevo. Todo el trabajo de la Fase 0 está **sin commitear** en `/Users/bastianvillanuevameza/Documents/proyectos/geoparques/FrontEnd_G02` (rama `main`, último commit `97396c0`).

Antes de hacer nada, pregúntale al usuario:
1. Nombre y ubicación de la carpeta del repo nuevo.
2. Si quiere **conservar el historial** de git (recomendado) o empezar con historial limpio.
3. Si ya creó el repositorio remoto (GitHub) o lo hará él. Crear o empujar a un remoto es una acción externa: no la hagas sin su confirmación explícita.

Luego, con su OK:
- **Con historial**: copia la carpeta excluyendo `node_modules/`, `dist/`, `.env` y `.env.*.local` (por ejemplo con `rsync -a --exclude node_modules --exclude dist --exclude .env --exclude '.env.*.local' ...`). En la copia, quita el remoto viejo (`git remote remove origin`) para que nada se empuje al repo original, y sugiere al usuario crear una rama (`git switch -c feat/rediseno-visitante`).
- **Sin historial**: misma copia excluyendo además `.git/`, y luego `git init`.
- En la copia: `npm install`, `cp .env.development.local.example .env.development.local`, y verifica con `npm test`, `npx vite build` y el lint de los archivos nuevos (sección 6).
- El usuario debe crear su propio `.env` (no lo copies). Después entrégale el commit de la Fase 0 (sección 4) para que él lo aplique. La Fase 1 multiagente necesita ese commit como base.

## 2. Qué es el proyecto

Tesis de Bastián Villanueva (UACh, 2024): plataforma **GeoParques** para digitalizar el Jardín Botánico de la Universidad Austral de Chile (Valdivia).

- **GeoApi** (Node/Express + MongoDB "Calafate"): API central con árboles (`trees`), fichas de especie (`treeCards`), fichas informativas, miradores, tótems, senderos e imágenes.
- **GeoParques – Visitante** (este repo, React + Vite + Tailwind PWA) y su back (Node/Express + MongoDB "Torobayo"): portada, tarjetas A/B, eventos, encuesta, reportes, sugerencias y seguimiento de uso.
- **GeoParques – Administrador** (otro repo): gestiona lo que ve el visitante y genera los QR.
- Variables: `VITE_BACKEND_URL` → GeoApi (`/api`), `VITE_BACKEND_URL3` → back del visitante (`/api-geo-info`).
- Funciones: mapa Leaflet + Mapbox con hitos, Geoproximidad (especies a < 50 m), QR que abren fichas, lista de especies, eventos, reportes, i18n es/en.
- Pruebas de usabilidad (41 personas, SUS 84,7): la Geoproximidad estaba escondida y tenía un error de carrera; el botón de ubicación debía estar más abajo y más visible; reportar pasaba desapercibido; el escáner se quedaba en "Loading…" sin permiso de cámara; faltaban traducciones; el ícono de pino no gustaba por ser especie introducida (el usuario igual eligió mantener su ícono de pin con pino, mejorado).

## 3. Diseño aprobado

Lienzo de Claude Design: https://claude.ai/artifact/6CWBnrpmgJ91NjoHPTp5ow (si tienes la herramienta Artifact, léelo con `action: "read"`; cada pantalla es un archivo `project/<Pantalla>.dc.html`). Resumen por si no puedes abrirlo:

**Lenguaje visual**: bosque valdiviano; titulares en Bricolage Grotesque **condensada** (`font-stretch: 75%`), texto en Atkinson Hyperlegible; nombres científicos siempre en cursiva; piezas flotantes en **vidrio oscuro** (cápsulas redondeadas); nada de etiquetas en MAYÚSCULAS ni textos unidos con "·"; minimalista.

**Tokens** (ya en `tailwind.config.js`): bosque 900 `#163A2A` / 700 `#245C42` / 500 `#3C7D5C`, musgo `#E6F0E7`, liquen `#F4F6F2` (fondo), tinta `#17221C` / suave `#4B5B52`, borde `#D7E0D8`, copihue `#9C1F35` / suave `#FBEAED` (solo reportar y errores), hitos: árbol `#245C42`, info `#1F6FA8`, tótem `#A8640A`, mirador `#7B4BA8`, ubicación `#1A73E8`.

**Navegación**: cápsula flotante de vidrio oscuro (16 px a los lados, 20 px abajo, 68 px de alto), solo íconos con `aria-label`: Inicio, Mapa, Especies, Escanear. Activo: fondo blanco 20 % e ícono relleno.

**Pines de hitos**: el pin original del usuario (pin + círculo blanco + glifo) redibujado en SVG, 28×36 px, borde blanco fino, mismo diseño para árbol (pino), información ("i"), tótem (pilar) y mirador (montañas con sol). La punta marca la posición exacta.

**Pantallas**:
- **Inicio**: portada a pantalla completa con la foto `jardin2.jpg` (lista para cambiarla por video `autoplay muted loop playsinline` con la foto como poster; con reducir movimiento solo foto), velo oscuro, logo en círculo blanco + "GeoParques", selector ES/EN en vidrio; titular desde la API (portada) en blanco, condensado ~58 px; botones "Explorar el mapa" (blanco) y "Escanear un código QR" (vidrio). El contenido sube como hoja (−28 px, radio 28) con: bloque "¿Qué árbol tienes al lado?" (fondo musgo, anillos decorativos, botón "Activar Cerca de mí"), fila horizontal "Especies del jardín" con fotos, "Conoce más" (tarjetas A/B de la API como filas con miniatura), "Próximos eventos" (día grande + mes en minúscula), bloque oscuro "¿Cómo estuvo tu visita?" y pie.
- **Mapa**: buscador cápsula blanca de 56 px; chips de filtro de 40 px en vidrio claro con el glifo relleno del color de cada hito (activo: blanco 92 % + sombra; inactivo: 50 % y gris); botón "Cerca de mí" (verde, abajo izquierda) y "Mi ubicación" (redondo blanco, abajo derecha), ambos sobre la barra.
- **Cerca de mí activo**: círculo de 50 m alrededor del punto azul; cápsula de vidrio oscuro con punto verde que late + "Cerca de mí" + "Detener"; solo los árboles cercanos; hoja inferior blanca con "N especies cerca de ti", filas con mini pin, nombre, nombre científico y distancia en texto ("12 m"), y aviso de GPS bajo los árboles.
- **Ficha de especie**: hoja inferior; foto a todo el ancho (248 px) con asa y botón cerrar de vidrio encima; nombre condensado 44 px; científico en cursiva; chips "Especie nativa"/clasificación; "También se le conoce como…"; grilla 2×2 (familia, conservación, origen, sector); taxonomía plegable; enlace externo; abajo "Ver en el mapa" (cápsula verde) + botón redondo de reporte con bandera en copihue suave.
- **Especies**: portada con foto (`jardin1.jpg`) y título blanco condensado 52 px; buscador montado sobre la foto; chips Todas / Nativas / Introducidas; "6 especies" + botón "Filtros" + selector tarjetas/lista; tarjetas de 2 columnas con foto de 176 px, pin de vidrio sobre la foto (va al mapa) y "Introducida" solo cuando aplica; lista con miniatura cuadrada redondeada.
- **Filtros avanzados**: hoja con título condensado, contador de filtros activos, chips por Familia, Género (cursiva), Estado de conservación (sigla UICN + nombre), Origen, Follaje y selector de Sector; abajo "Limpiar" y "Mostrar resultados". Todo sale de campos de `treeCards` (`taxonomy`, `conservationStatus`, `origin`, `sector`, `classification`); confirmar qué valores guarda `classification`.
- **Especie elegida** (`/mapa?especie=<fichaId>`): buscador muestra la especie con X; el árbol más cercano de esa especie destacado (36×46) con anillo que late; otros de la misma especie normales; el resto atenuado; tarjeta blanca con nombre + "a 85 m, el más cercano" y dos botones: "Ver ficha" (gris) e "Ir a la especie" (verde con flecha chica).
- **Guiando** (`/mapa?especie=<id>&guiar=1`): sin barra de navegación; punto azul, pin destino con anillo y **línea de puntos azul** en línea recta; cápsula de vidrio "Rumbo a {nombre}" + "Terminar"; tarjeta abajo con "Faltan" + distancia grande condensada, minutos caminando, barra de avance y flecha de dirección sin círculo + "Hacia el noreste. Te avisamos al llegar." (llegada a < 10 m).
- **Escanear QR**: cámara a pantalla completa, visor de 248 px con esquinas blancas redondeadas y exterior oscurecido, linterna en vidrio, título condensado "Apunta al código QR" + texto, cápsula de vidrio "¿No se abre la cámara?" + botón blanco "Permitir cámara". Sin botón "Volver al mapa" (la barra ya lo da).

## 4. Fase 0: hecha y verificada (sin commitear)

- Tokens, fuentes empaquetadas (`@fontsource-variable/bricolage-grotesque/wdth.css`, `@fontsource/atkinson-hyperlegible`), `lucide-react` 1.61.0 (versión fijada a propósito).
- `src/components/ui/`: `Boton`, `Chip`, `CapsulaVidrio`, `BarraNavegacion`, `HojaInferior` (role dialog, foco atrapado, Escape, portal), `PinHito`, `iconos.js`, `index.js`. Clases `.vidrio-oscuro` (opacidad 0,72 para contraste 4,5:1) y `.vidrio-claro` en `scss/style.scss`.
- `src/components/Iconos/svgPinHito.js` + `pinesHito.js` (`crearIconoHito(tipo, { destacado })` → `L.divIcon`, ancla calculada desde la geometría: `[14,34]` normal, `[18,43]` destacado) + pruebas.
- `src/helpers/geo/` (config, distancia, suavizado, cercanía) y `src/hooks/geo/` (`useGeolocalizacion`, `useCercania`): un solo `watchPosition` con cancelación segura (arregla el error de carrera de las pruebas), filtro de precisión > 60 m, rechazo de saltos > 3 m/s, promedio ponderado, histéresis 50/65 m, agrupación por especie, árbol más cercano, rumbo, minutos y avance. Radio configurable con `VITE_GEO_RADIO_M`.
- Textos ES/EN: 140 claves nuevas bajo `app.*` en `src/translations/es/globa.json` y `src/translations/en/global.json` (con plurales `_one/_many/_other`). Úsalas; no hardcodees textos.
- `dev/mock-api/`: API de prueba con `node:http`, solo 127.0.0.1:4010, datos ficticios (6 especies, 25 árboles en el jardín), validación, límite de cuerpo, CORS solo localhost. Fuera de Docker (`.dockerignore`).
- `vite.config.js`: `loadEnv` en vez de `dotenv` (con `dotenv`, `.env` le ganaba a `.env.development.local`), `woff2` en el precache.
- `package.json`: scripts `test`, `mock-api`, `dev:mock`.
- `docs/adr/0001-rediseno-app-visitante.md`: decisiones, contratos y modelo de amenazas.
- Verificado: 25/25 pruebas, lint sin errores en archivos nuevos/cambiados, `vite build` OK, app corriendo contra la API local sin ninguna llamada a producción.

Commit propuesto de la Fase 0 (lo aplica el usuario):

```text
feat: base del rediseño de la app del visitante (fase 0)

- Tokens de diseño en Tailwind, fuentes empaquetadas (sin Google Fonts) y lucide-react
- Componentes base en src/components/ui y pines de hitos anclados en la punta
- Nuevo cálculo de cercanía y guiado (src/helpers/geo, src/hooks/geo) con pruebas node:test
- Textos ES/EN bajo app.* sin tocar las claves existentes
- API de prueba local (dev/mock-api, solo 127.0.0.1) y scripts mock-api / dev:mock
- vite.config: loadEnv en vez de dotenv para respetar .env.development.local; precache de woff2
- ADR 0001 con decisiones, contratos y modelo de amenazas
```

Archivos: `.dockerignore`, `.env.development.local.example`, `dev/`, `docs/`, `package.json`, `package-lock.json`, `scss/style.scss`, `src/main.jsx`, `tailwind.config.js`, `vite.config.js`, `src/components/ui/`, `src/components/Iconos/{pinesHito.js,svgPinHito.js,pinesHito.test.js}`, `src/helpers/geo/`, `src/hooks/geo/`, `src/translations/es/globa.json`, `src/translations/en/global.json`. No incluir `.claude/launch.json` (configuración local) ni `.env*`.

## 5. Fase 1: pantallas en paralelo (multiagente)

El usuario pidió trabajar con varios agentes y una arquitectura robusta y segura. Cuando el commit de la Fase 0 exista, lanza **4 agentes en paralelo, cada uno en su propio worktree** y con archivos distintos. Tú eres el orquestador: das contratos, revisas cada resultado, verificas y entregas los commits. Mergear ramas solo si el usuario lo pide.

Archivos **congelados** en esta fase (solo el orquestador los cambia después de integrar): `tailwind.config.js`, `src/components/ui/**`, `src/components/Iconos/svgPinHito.js` y `pinesHito.js`, `src/helpers/geo/**`, `src/hooks/geo/**`, `src/translations/**`, `package.json`, `package-lock.json`, `vite.config.js`. Si un agente necesita una clave de traducción o un cambio ahí, lo reporta en vez de editarlo. Nada de borrar archivos viejos en esta fase.

| Agente | Dueño de | Qué hace |
|---|---|---|
| Layout + Inicio | `src/layouts/LayoutsPrincipal.jsx`, `src/pages/PaginaIncial.jsx`, `src/components/ContenidoInicial2.jsx`, `src/components/contenidoPaginaInicial/**`, `src/components/footer/Footer.jsx`, el bloque `.header`/`.main` de `scss/style.scss` | Usa `BarraNavegacion`; selector de idioma visible; Inicio según el diseño, portada preparada para video. Mantener portada, tarjetas A/B y eventos desde la API. |
| Mapa + Cerca de mí + Ir a la especie | `src/pages/PaginaMapa.jsx`, `src/components/Mapa/**` (archivos nuevos ahí; ojo, macOS no distingue mayúsculas, no crees una carpeta `mapa/`), `src/components/Marcadores/**`, `src/components/Drawer.jsx`, `src/components/OpcionMarcadores/**`, `src/components/buscador/**` | Pines con `crearIconoHito`; chips en vez del drawer; `useGeolocalizacion` + `useCercania` (pedir ubicación solo al tocar un botón); estados Especie elegida y Guiando con `?especie=` y `&guiar=1` (validar ObjectId); quitar `leaflet.locatecontrol` y los `setInterval` del uso; token de Mapbox a `VITE_MAPBOX_TOKEN` con el valor actual como respaldo solo en desarrollo. **No romper `/mapa/ficha-arbol/:id`** (URL impresa en los QR). Seguir abriendo fichas con `PopupHandler`. |
| Ficha + Especies + Filtros | `src/components/Modales/PopupHandler.jsx`, `PopupTreeCard.jsx`, `PopupInfoCard.jsx`, `PopupTotemCard.jsx`, `PopupViewpointCard.jsx`, `ModalReporteVisitante.jsx`, `src/pages/PaginaTodasEspecies.jsx`, `src/components/componenteEspecies/**`, carpetas nuevas `src/components/especies/**` y `src/helpers/especies/**` (filtros puros + pruebas `node:test`) | Ficha como `HojaInferior` manteniendo la interfaz de `PopupHandler` (`type`, `info`, `closePopup`); Especies con tarjetas/lista y filtros avanzados; "Ver en el mapa" navega a `/mapa?especie=<id>`. Enlaces de anexos solo `http(s)` con `rel="noopener noreferrer"`. |
| Escanear | `src/pages/PaginaQR.jsx`, `src/components/QR/**`, carpeta nueva `src/helpers/qr/**` (validación pura + pruebas) | Un solo lector (`@yudiel/react-qr-scanner`; actualizar de beta a estable solo si el orquestador lo aprueba); validación estricta del QR: URL `http(s)`, host permitido (el de la app; lista configurable) y ruta exacta `^/mapa/ficha-arbol/[0-9a-f]{24}$`; navegar internamente, nunca abrir la URL escaneada; manejo explícito de permiso de cámara (sin "Loading…" infinito); liberar la cámara al salir. |

Cada agente entrega: archivos cambiados, decisiones, claves de traducción que faltan, y verificación ejecutada (`npm test`, lint de sus archivos con `--max-warnings 0`, `npx vite build`, y prueba en navegador contra `npm run dev:mock` en viewport de 375 px).

Después de la Fase 1, un agente de **revisión de seguridad** y otro de **revisión de código** revisan el conjunto antes de entregar los commits.

**Fase 2**: pruebas en teléfono real con GPS caminando por el jardín (las hace el usuario; tú preparas una guía). **Fase 3, limpieza**: quitar DaisyUI, Flowbite, Material Tailwind, framer-motion y react-spring si ya no se usan, boxicons (CDN de unpkg en `index.html`), @iconify, @heroicons, `html5-qrcode`, `react-qr-scanner`, `leaflet.locatecontrol`, `react-responsive-carousel`; corregir el manifest (`./pubic/` mal escrito, `theme_color` negro); quitar el registro manual del service worker en `main.jsx` y `src/sw.js` si el build confirma que no se usa; borrar claves de traducción viejas; `npm audit`.

## 6. Cómo correr y verificar

- API de prueba: `npm run mock-api` (127.0.0.1:4010).
- App contra la API de prueba: `npm run dev:mock` (fuerza las URLs a 127.0.0.1 y el puerto 5173 aunque exista `.env`).
- Pruebas: `npm test`. Build: `npx vite build`. Lint de archivos puntuales: `npx eslint --ext js,jsx <archivos> --max-warnings 0` (el lint de todo el repo falla por código viejo).
- Hosts externos que siguen saliendo en desarrollo: teselas de Mapbox, boxicons en unpkg, el avatar de `/geo-blog` (apunta a un servidor real: evita esa ruta) y el mapa de Google en Sugerencias.

## 7. Problemas conocidos del código existente (no son de la Fase 0)

- **Seguridad**: `src/components/post/PostBody.jsx` usa `dangerouslySetInnerHTML` con HTML del backend (riesgo de XSS). Proponer sanitizar o renderizar como texto; es prioritario.
- `src/helpers/GeoPosicion.js` envía la posición al seguimiento como `[lat, lng]` (GeoJSON es `[lng, lat]`). Cambiarlo afecta datos guardados: decisión del usuario.
- `formateoFecha` muestra los eventos con un día de más. `TarjetaA.jsx` tiene un `useEffect` sin dependencias que repite la petición. Las primeras peticiones salen con idioma `null`. `getfiltros` no maneja errores.
- `npm audit`: 61 vulnerabilidades en dependencias previas.
- Decisión pendiente del usuario: nombre de la marca en inglés ("GeoParques" o "GeoParks").
