# API de prueba local (solo desarrollo)

Sirve datos ficticios para correr y revisar la app del visitante sin conectarse a GeoApi ni al
back del visitante reales, que pueden ser producción. No usar fuera de desarrollo: está excluida
de la imagen Docker (`.dockerignore`).

## Cómo usarla

1. Levanta la API (puerto 4010; otro con `MOCK_API_PORT=4020`):

   ```sh
   npm run mock-api
   ```

2. En otra terminal, levanta el front contra la API de prueba:

   ```sh
   npm run dev:mock
   ```

   Este script fuerza las dos APIs a `http://127.0.0.1:4010` y configura el front en
   `127.0.0.1:5173`, aunque existan archivos de entorno con otra configuración.
   Si cambiaste el puerto del mock, debes pasar ese mismo puerto en las dos URLs de API
   mediante un comando explícito en lugar de usar `dev:mock`.

   `vite.config.js` usa `loadEnv`; ya no ejecuta `dotenv.config()`. Como alternativa, copia
   `.env.development.local.example` a `.env.development.local` y ejecuta `npm run dev`.
   En desarrollo, ese archivo tiene prioridad sobre `.env`; las variables de la línea de
   comandos tienen prioridad sobre ambos. No copies el `.env` del repositorio original.
   La API solo acepta (CORS) orígenes `http://localhost:*` y `http://127.0.0.1:*`.

3. Abre la app y confirma en la pestaña Red del navegador que las llamadas van a `127.0.0.1:4010`.

## Qué incluye

- `fixtures/*.json`: 6 especies, 25 árboles en el Jardín Botánico UACh más 2 no
  habilitados que solo aparecen en "Cerca de mí", 2 fichas informativas, 1 tótem con su sendero,
  1 mirador, portada y tarjetas A/B en `es` y `en`, 2 eventos y las opciones de discapacidad.
  Los textos que en la realidad edita el administrador están marcados como "de ejemplo".
- `imagenes/`: imágenes servidas en `http://127.0.0.1:4010/imagenes/<archivo>`.
- `audio/tono.mp3`: un tono de 8 s que hace de grabación en la ruta de ejemplo (parada 1 y su
  historia del camino). El resto de los relatos lo lee la voz del teléfono.
- `fixtures/senderos.local.json` (senderos reales, no versionado) reemplaza a los de ejemplo si
  existe, con los textos de `dev/narracion` y las voces ya grabadas en `dev/narracion/salida`.
  Con `MOCK_SENDEROS=ficticios npm run mock-api` se usan los de ejemplo igual.
- `GET /rest/v1/senderos` imita la API REST de Supabase (pide la cabecera `apikey`, con cualquier
  valor): sirve para probar `VITE_SUPABASE_URL=http://127.0.0.1:4010`.
- Los POST (seguimiento, sugerencias, encuesta, reportes) validan que el cuerpo sea JSON de
  máximo 100 KB, responden `201` y lo descartan: no se guarda ni se escribe en la consola.

## Recursos externos y permisos

`npm run dev:mock` desactiva las teselas externas, además de forzar ambas APIs locales.
La app ya no carga Boxicons por CDN, avatares de producción ni Google Maps automáticamente.
Los enlaces externos de artículos, anexos y formularios solo se abren por acción del visitante.
El mapa base usa Mapbox cuando se habilitan teselas y se configura su token; durante QA
se usó el modo sin teselas y se bloquearon todos los hosts externos en el navegador.

La ubicación se pide únicamente desde Mi ubicación, Cerca de mí o Iniciar recorrido.
El seguimiento lee la última posición consentida vigente o envía null, sin pedir GPS adicional.
La cámara se usa únicamente en el escáner y se libera al salir u ocultar la pestaña.

## Probar una caída de GeoApi (G02)

`MOCK_G02` hace fallar solo las rutas `/api/`; el espejo (`/rest/v1/espejo_g02`) sigue contestando:

```sh
MOCK_G02=colgada npm run mock-api   # también: error (503) o sin-base (400, G02 sin MongoDB)
npm run dev:espejo                  # la app de prueba con el respaldo activado
```

Con `colgada`, la primera carga tarda unos 5 segundos y después la app usa el espejo directamente.
Con `npm run dev:mock` el respaldo está apagado: sirve para comparar.

`dev:espejo` llega al espejo por `localhost` y a G02 por `127.0.0.1` a propósito: el navegador abre unas
6 conexiones por servidor, y con G02 colgado las consultas al espejo quedarían en la misma fila.
