# Producción con Docker en el puerto 5005

El servicio conserva la disposición de la captura del servidor:

| Configuración | Valor |
| --- | --- |
| Proyecto Compose | `frontend_g02` |
| Servicio | `fontvisitante` |
| Contenedor generado | `frontend_g02-fontvisitante-1` |
| Imagen nueva | `frontend_g02-fontvisitante:v2` |
| Puerto del servidor y del contenedor | `5005:5005` |

La imagen compila con Node 22 y sirve únicamente `dist/` con Nginx. Se utiliza una
[construcción en etapas](https://docs.docker.com/build/building/multi-stage/);
Vite reserva [`preview` para revisar builds localmente](https://vite.dev/guide/static-deploy.html).
La imagen final no contiene Node, dependencias de desarrollo, Git, mocks ni archivos `.env`.

## Configuración inicial

Ejecutar desde `GeoParques_Visitante_v2`. Se necesita Docker con Compose v2.
Si ya conservas `.env.production.local`, puedes reutilizarlo. Si no existe:

```sh
cp .env.production.example .env.production.local
```

Define `VITE_MAPBOX_TOKEN` con tu token público de Mapbox (`pk...`). Es el mismo que usa
la aplicación para las teselas; el navegador necesita un token permitido para el dominio
donde publiques la app. El archivo local está ignorado por Git y por Docker.

Compose toma los argumentos con
[`--env-file`](https://docs.docker.com/compose/how-tos/environment-variables/variable-interpolation/).
`VITE_QR_ALLOWED_HOSTS` y `VITE_GEO_RADIO_M` son opcionales. El host actual y, por defecto,
`geoparques.robleaustral.cl` se admiten al leer los QR.

`VITE_ESPEJO_G02=1` activa el respaldo: si GeoApi (G02) no responde, la app lee su copia en Supabase
(tabla `espejo_g02`, ver `dev/espejo`). Necesita también `VITE_SUPABASE_URL` y
`VITE_SUPABASE_PUBLISHABLE_KEY`. Se define en el `.env.production.local` del servidor, donde se
construye la imagen, y se aplica al volver a construirla.

Las URLs no necesitan configurarse: dentro de la imagen son `/geo-recursos` y `/geo-visitante`.
El Nginx del contenedor reenvía esas rutas a las APIs oficiales:

- `https://geoparques.robleaustral.cl/geo-recursos`
- `https://geoparques.robleaustral.cl/geo-visitante`

Los prefijos y consultas se conservan según el comportamiento de
[`proxy_pass`](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_pass).
Así funcionan tanto el dominio publicado como el acceso directo al puerto 5005,
sin depender de CORS en el navegador. El servidor necesita acceso HTTPS saliente a ese dominio.

## Construir y levantar

```sh
docker compose --env-file .env.production.local config --quiet
docker compose --env-file .env.production.local build
docker compose --env-file .env.production.local up -d
```

O, en un solo paso:

```sh
docker compose --env-file .env.production.local up -d --build
```

En tu VPS puedes anteponer `sudo`, como en la captura. Se publica `http://IP_DEL_SERVIDOR:5005`.
Para cámara y GPS utiliza el dominio HTTPS que ya sirve tu Nginx exterior. Si su `proxy_pass`
ya apunta a `http://127.0.0.1:5005`, conserva esa configuración: este contenedor escucha en
el mismo puerto. No reemplaces `/etc/nginx/sites-available/mi-sitio` con `docker/nginx.conf`;
este último corresponde exclusivamente al Nginx interno del contenedor.

El proyecto y servicio coinciden con los nombres de tu captura para que Compose pueda
recrear el frontend anterior cuando pertenezca a ese mismo proyecto. No ejecuta ni modifica
los servicios de backend o MongoDB.

Si Docker informa de un conflicto de nombre o de puerto con un frontend anterior que
Compose no reconoce, comprueba primero:

```sh
docker ps --filter publish=5005
```

Después de construir la imagen nueva, detén y retira únicamente el frontend que vas a
sustituir (nombre mostrado en tu captura):

```sh
docker stop frontend_g02-fontvisitante-1
docker rm frontend_g02-fontvisitante-1
docker compose --env-file .env.production.local up -d
```

La imagen nueva lleva la etiqueta `v2` y no sobrescribe la imagen anterior `:latest`.

## Comprobar y actualizar

```sh
docker compose --env-file .env.production.local ps
docker compose --env-file .env.production.local logs --tail=50 fontvisitante
curl -f http://127.0.0.1:5005/healthz
```

`healthz` responde `ok`; el contenedor también lo consulta con su healthcheck. Las rutas
React, incluidas `/especies`, `/mapa` y `/mapa/ficha-arbol/:id`, funcionan al recargar.
Los assets con hash se cachean; HTML y service worker comprueban actualizaciones.

Para publicar cambios o cambiar el token/los argumentos, repetir `up -d --build`.
Las variables `VITE_*` se incorporan al compilar; cambiar solo el entorno de un contenedor
ya construido no modifica el JavaScript. El Compose no monta el código fuente ni un volumen
de desarrollo.

## Verificación realizada

La imagen se construyó y ejecutó con Docker Desktop. `nginx -t` y el healthcheck pasaron.
La suite `npm run test:docker` verificó rutas SPA, caché, 404 de assets, service worker,
WASM del escáner y respuestas `206` del video. Las lecturas de las APIs oficiales devolvieron
91 fichas, 35 árboles y una portada, conservando la verificación TLS de su cadena de certificados.
Las pruebas no enviaron formularios ni seguimiento. El despliegue en el VPS sigue pendiente.
