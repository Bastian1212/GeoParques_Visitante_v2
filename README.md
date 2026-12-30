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
`VITE_GEO_RADIO_M` configura el radio de Cercanía; el valor por defecto es 25 m.

## Arrancar con las APIs oficiales

```sh
npm run dev:oficial
```

Abre `http://localhost:5173`. Este comando lee `.env.production.local`, donde las APIs son
`https://geoparques.robleaustral.cl/geo-recursos` y
`https://geoparques.robleaustral.cl/geo-visitante`. El navegador consulta las rutas locales
`/__api/recursos` y `/__api/visitante`; el [proxy de Vite](https://vite.dev/config/server-options#server-proxy) las reenvía a esas APIs para evitar el bloqueo
CORS del servidor oficial durante el desarrollo. El archivo local también puede definir
`VITE_MAPBOX_TOKEN` para las teselas. Los envíos de esta sesión llegan al backend real.

Detén el servidor anterior del puerto 5173 antes de arrancar otro. `npm run dev:mock`
mantiene los datos ficticios. El proxy solo existe en desarrollo oficial: `npm run build`
y `npm run preview` usan las URLs de su configuración de entorno, sin ese proxy.

Verificado en navegador el 18 de noviembre de 2026: 91 fichas, portada del backend visitante
y marcadores del mapa sin errores CORS. De los 35 árboles recibidos, uno tiene coordenadas
inválidas: el catálogo conserva los árboles válidos en lugar de fallar por ese registro.
La comprobación bloqueó POST y no envió seguimiento, sugerencias ni reportes de prueba.

El acceso directo desde otro origen al servidor oficial sigue necesitando que Nginx devuelva
las cabeceras CORS correspondientes. El proxy local no modifica
`/etc/nginx/sites-available/mi-sitio`; para ajustar ese archivo hay que revisar sus bloques
actuales y validar la configuración con `nginx -t` antes de recargar el servicio.

## Cerca de mí

El mapa general usa `GET /api/arboles-habilitados`. «Cerca de mí» usa `GET /api/arboles`, la lista
completa, y la pide una sola vez al activarse. El mapa muestra un pin por especie, el de su árbol
más cercano, para que no se tapen. Si falla, sigue con los habilitados y reintenta sola.

## Localizar y elegir un árbol

El pin de una especie y la selección en el buscador del mapa solicitan
`GET /api/arboles-filter-ficha/:id`, igual que el repositorio original. Se muestran todos
los ejemplares válidos de esa ficha, con su cantidad y un encuadre que los incluye.
La selección no depende del catálogo general de árboles habilitados ni inicia GPS.

Para caminar hasta un ejemplar, pulsa su pin y luego **Ir a este árbol** en la ficha.
También puedes cerrar la ficha y usar el botón del panel: conserva el ejemplar seleccionado.
La especie por sí sola no elige un destino. El recorrido identifica tanto `especie` como
`arbol` en la URL y mantiene ese árbol aunque otro quede más cerca con nuevas lecturas GPS.
**Terminar** libera el seguimiento y permite elegir otro pin.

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
Para producción, [Docker Compose](docs/produccion-docker.md) compila con Node 22 y sirve con
Nginx en `5005:5005`, conservando el nombre del frontend anterior. Reutiliza
`.env.production.local` para el token público de Mapbox:

```sh
docker compose --env-file .env.production.local up -d --build
```

En Docker las dos APIs usan rutas del mismo origen y el Nginx interno las reenvía al servidor
oficial. La configuración del Nginx exterior puede seguir apuntando al puerto 5005.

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
