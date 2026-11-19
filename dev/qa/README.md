# Regresión de navegador local

La suite conserva las comprobaciones ejecutadas durante el rediseño: 16 flujos móviles,
10 regresiones de carga/reportes/GPS, 9 comprobaciones de escritorio, PWA y seguimiento
anónimo (la encuesta de visita se retiró y la suite comprueba que no vuelva),
y una suite de movimiento en las nueve rutas principales. También verifica la localización
por especie y la elección de un árbol concreto en móvil y escritorio.
Usa datos ficticios, simula GPS/cámara y bloquea solicitudes fuera de localhost.
No reemplaza las pruebas físicas descritas en `docs/pruebas-telefono.md`.

Desde la raíz del repositorio, iniciar el mock en una terminal:

```sh
npm run mock-api
```

Compilar con las dos APIs locales y el mapa sin teselas, e iniciar preview en otra terminal:

```sh
VITE_BACKEND_URL=http://127.0.0.1:4010 VITE_BACKEND_URL3=http://127.0.0.1:4010 VITE_MAPA_SIN_TESELAS=1 npm run build
npm run preview -- --host 127.0.0.1 --strictPort
```

Con el mock en `127.0.0.1:4010` y preview en `127.0.0.1:5005`, ejecutar:

```sh
npx tsc --project tsconfig.qa.json
npm run test:browser
```

El runner ejecuta `smoke.ts`, `regresiones.ts`, `pwa.ts`, `movimiento.ts`,
`localizarEspecie.ts` y `elegirArbol.ts` secuencialmente.
La suite PWA necesita el build compilado con su service worker; no usar `npm run dev` para esta prueba.
Las capturas se guardan en `.qa-results/screens/`. Cada suite cierra el navegador aunque falle.

Movimiento comprueba entradas reales, enlaces durante la animación, mapa fijo y GPS al cambiar
la consulta, revelado único al hacer scroll, visibilidad de las nueve rutas, paneles y foco,
y movimiento reducido tanto inicial como activado durante una animación.

Localizar intercepta el endpoint por ficha con ejemplares ausentes del catálogo general y
comprueba encuadre, quitar selección, vacío, error, reintento y respuestas tardías. Elegir
pulsa explícitamente el segundo árbol, más lejano, y comprueba que reporte, URL y guiado
conservan ese ejemplar incluso con el GPS sobre el primero. Las dos suites interceptan
todas las APIs y no envían datos a producción.

`GEO_QA_URL` permite cambiar el origen de preview, únicamente a HTTP(S) de `localhost`,
`127.0.0.1` o `[::1]`, sin ruta ni credenciales. El mock debe seguir disponible con sus
fixtures y las URLs que se incluyeron al compilar.

`CHROME_PATH` selecciona un ejecutable local. En macOS se usa Google Chrome de
`/Applications/Google Chrome.app/Contents/MacOS/Google Chrome` si está instalado. En los
demás sistemas, o si no está ese Chrome, se usa Chromium de Playwright. Para instalarlo:

```sh
npx playwright install chromium
```

Ejecutar los scripts TypeScript con el mismo entorno Node que usa `npm test`.

## Imagen Docker de producción

Después de construir la imagen según [la guía de producción](../../docs/produccion-docker.md),
puedes probarla en un puerto local separado:

```sh
docker run --rm -d --name geoparques-v2-qa -p 127.0.0.1:15005:5005 frontend_g02-fontvisitante:v2
npm run test:docker
docker stop geoparques-v2-qa
```

`GEO_DOCKER_QA_URL` cambia el origen de prueba (por defecto `http://127.0.0.1:15005`),
únicamente a HTTP(S) de localhost. La suite comprueba healthcheck, recarga SPA, caché,
404 de assets, service worker, MIME del WASM y lecturas parciales del video. También lee
las APIs oficiales a través del proxy del contenedor; usa solo GET y no envía seguimiento,
formularios, GPS ni reportes. No sustituye las pruebas físicas de cámara/ubicación.
