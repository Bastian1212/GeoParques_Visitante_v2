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

- `fixtures/*.json`: 6 especies, 25 árboles en el Jardín Botánico UACh (3 de ellos a menos de
  50 m entre sí, para probar "Cerca de mí"), 2 fichas informativas, 1 tótem con su sendero,
  1 mirador, portada y tarjetas A/B en `es` y `en`, 2 eventos y las opciones de discapacidad.
  Los textos que en la realidad edita el administrador están marcados como "de ejemplo".
- `imagenes/`: imágenes servidas en `http://127.0.0.1:4010/imagenes/<archivo>`.
- Los POST (seguimiento, sugerencias, encuesta, reportes) validan que el cuerpo sea JSON de
  máximo 100 KB, responden `201` y lo descartan: no se guarda ni se escribe en la consola.

## Lo que sigue saliendo a internet

La API de prueba no cubre recursos que el front pide directamente: Boxicons en `unpkg.com`
(desde `index.html`), teselas de Mapbox (mapa), la foto del autor en el Geo-Blog
(`geoparques.robleaustral.cl`) y el mapa embebido de Google en Sugerencias. Para verificar
sin producción, evita Geo-Blog y bloquea las solicitudes externas en el navegador de prueba.

El seguimiento heredado solicita ubicación al montar Inicio. Para revisar la Fase 0 sin
compartir una ubicación real, deniega ese permiso en el navegador; las peticiones al mock
se descartan y no se guardan.
