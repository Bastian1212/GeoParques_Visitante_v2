# GeoParques Visitante v2

Rediseño de la PWA del visitante del Jardín Botánico UACh, implementado con varios agentes
en cuatro worktrees independientes y revisado por agentes de seguridad y código.
El repositorio original `FrontEnd_G02` permanece intacto; esta copia conserva su historial
con commits locales, sin remotos ni push.

## Implementación

Todo el código de aplicación en `src/` usa TypeScript/TSX con `strict: true`.
React 19, Vite 8, Tailwind 4, Leaflet (react-leaflet 5) e i18next conservan los contratos de las
APIs existentes. Ver `docs/adr/0002-actualizacion-react19-vite8-tailwind4.md`.

- Inicio con portada API, idioma ES/EN y contenido dinámico. De fondo, video del jardín en otoño
  (vertical en teléfono, horizontal en computador); con movimiento reducido o ahorro de datos
  queda la foto local.
- Navegación flotante, mapa con pines/chips, Cercanía y ubicación mediante acción explícita.
- Especies con búsqueda, tarjetas/lista y filtros avanzados; ficha compartida y reporte accesible.
- Selección y guiado en línea recta, destino fijo, progreso y llegada a menos de 10 m.
- Escáner único con validación estricta del QR, estados de cámara y liberación al salir.
- Carga, error y reintento de catálogos; reportes con bloqueo compartido y conservación en error.
- Recursos locales, carga de pantallas por demanda y precache de la PWA generado por Vite.
- Portada, entradas de página, secciones al hacer scroll y controles animados con soporte de movimiento reducido.

La ruta impresa `/mapa/ficha-arbol/:id` se conserva. `/pruebaqr` redirige a `/qr`.
Las APIs y los datos de ubicación del backend no se migraron ni se modificaron.

## Desarrollo seguro

Node **22.18 o superior**. Verificado en Node 26.7.0.

```sh
npm ci
npm run mock-api
```

En otra terminal:

```sh
npm run dev:mock
```

Abre `http://127.0.0.1:5173`. La API ficticia escucha en `127.0.0.1:4010`, descarta los POST
y no guarda datos. `dev:mock` fuerza ambas URLs locales y desactiva las teselas externas.
No copies archivos `.env` del repositorio original ni uses producción para probar.

Para desarrollo configurable, copia `.env.development.local.example` a `.env.development.local`
y usa `npm run dev`. El mapa base acepta `VITE_MAPBOX_TOKEN`; para habilitarlo configura
`VITE_MAPA_SIN_TESELAS=0`. La lista adicional de hosts QR usa `VITE_QR_ALLOWED_HOSTS`
(separados por coma, host exacto y puerto cuando corresponda). El host actual siempre se admite.
`VITE_GEO_RADIO_M` configura el radio de Cercanía; el valor por defecto es 50 m.

## Verificación

```sh
npm run typecheck
npm run lint
npm test
# Regresiones móviles/PWA: ver dev/qa/README.md
npm run test:browser
VITE_BACKEND_URL=http://127.0.0.1:4010 VITE_BACKEND_URL3=http://127.0.0.1:4010 VITE_MAPA_SIN_TESELAS=1 npm run build
```

El build comprueba tipos antes de generar la aplicación. El ejemplo anterior contiene URLs
locales y sirve exclusivamente para QA. Para desplegar, define las URLs públicas y el token
Mapbox de tu propio entorno antes de compilar. No se desplegó ni se accedió a producción.
El Dockerfile usa Node 22 y recibe esas variables como argumentos de build; no se verificó Docker.

### Build contra los backends reales

`npm run build` (modo producción) lee `.env.production.local`, que git y Docker ignoran. Define
ahí `VITE_BACKEND_URL` (GeoApi, `…/geo-recursos`), `VITE_BACKEND_URL3` (back del visitante,
`…/geo-visitante`) y, para el mapa base, `VITE_MAPBOX_TOKEN`. `npm run dev` no lo usa: sigue con
la API ficticia, así las pruebas locales no escriben seguimiento ni reportes en la base real.
Ojo: abrir ese build con `npm run preview` sí envía seguimiento a producción.

Para la imagen, las mismas variables van como argumentos:

```sh
docker build --build-arg VITE_BACKEND_URL=<url GeoApi> --build-arg VITE_BACKEND_URL3=<url back visitante> \
  --build-arg VITE_MAPBOX_TOKEN=<token público restringido> -t geoparques-visitante .
```

La PWA precachea la interfaz, los chunks, las fotos locales de portada y las fuentes WOFF2; el video
de portada (2,8 MB en teléfono, 6,5 MB en computador) no se precachea. Las APIs y teselas no se guardan
para uso sin conexión; no se promete catálogo o mapa completos offline.

## Entrega y contexto

- [Estado final, verificaciones y commits locales](docs/entrega-rediseno-typescript.md).
- [Animaciones: guía utilizada, tiempos y verificación](docs/movimiento.md).
- [Pruebas pendientes en teléfono real](docs/pruebas-telefono.md).
- [API de prueba](dev/mock-api/README.md).
- [ADR del rediseño](docs/adr/0001-rediseno-app-visitante.md).
- [Traspaso histórico de Claude](docs/prompt-continuacion.md).
- [Entrega histórica de Fase 0](docs/entrega-fase-0.md); sus rutas JS fueron migradas a TS.
