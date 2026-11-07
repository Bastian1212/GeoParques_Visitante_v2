# Entrega de la Fase 0 — GeoParques Visitante v2

Fecha: 2026-11-07.

## Estado

Repositorio local independiente en `GeoParques_Visitante_v2`, junto a `FrontEnd_G02`.
Se conservaron 143 commits y el HEAD `97396c0bdbe02850a5dec7a3d3966726ba03c710`.
No tiene remotos ni objetos compartidos con el origen. No se ejecutaron commits, push ni merges.
El original quedó sin modificaciones por este trabajo.

Se copió la Fase 0 sin commitear de Claude, excluyendo dependencias, dist, archivos de
entorno privados y configuración local de Claude. Se instaló con
`npm install --offline --ignore-scripts --no-audit --no-fund` y se creó
`.env.development.local` únicamente desde el ejemplo local; no forma parte de la entrega.

Tres agentes revisaron base/seguridad, integridad de copia y pruebas. Un agente actualizó
la documentación; el orquestador corrigió importaciones sin uso y el entorno Node de
ESLint en Tailwind. La implementación de las pantallas de la Fase 1 todavía no comenzó.

## Verificación ejecutada

- `npm test`: 25/25 pruebas aprobadas en la copia.
- Lint puntual, incluidas las entradas y configuración modificadas: aprobado sin advertencias.
- `VITE_BACKEND_URL=http://127.0.0.1:4010 VITE_BACKEND_URL3=http://127.0.0.1:4010 npm run build`: aprobado.
- `git fsck --connectivity-only`: aprobado; historial independiente y sin remotos.
- `git diff --check`: aprobado.
- API y frontend iniciados con `npm run mock-api` y `npm run dev:mock`.
- 12 comprobaciones HTTP contra localhost: seis fichas, 25 árboles, ID inválido/inexistente,
  tipos/cuerpo/tamaño de POST, POST aceptado, CORS local/externo, imagen ausente y HTML del frontend.

Lint ejecutado:

```sh
npx --no-install eslint --ext js,jsx src/components/ui src/components/Iconos/pinesHito.js src/components/Iconos/svgPinHito.js src/components/Iconos/pinesHito.test.js src/helpers/geo src/hooks/geo src/main.jsx tailwind.config.js vite.config.js dev/mock-api/server.js --max-warnings 0
```

No se ejecutó QA visual en navegador, cámara ni GPS real. Las comprobaciones HTTP no
validan la interfaz. No se ejecutó auditoría de dependencias ni lint global del código antiguo.
El build conserva advertencias heredadas de Browserslist y tamaño del bundle;
el JS principal supera el límite de precache de Workbox y no queda disponible sin red.
Ese comportamiento debe resolverse y probarse durante la fase de limpieza.

## Commit propuesto — lo aplica el usuario

```text
feat: base del rediseño de la app del visitante (fase 0)

- Conserva el historial en un repositorio independiente sin remoto
- Incorpora tokens, fuentes locales, componentes accesibles y pines de hitos
- Añade cálculos y hooks de geolocalización y cercanía con pruebas
- Incorpora traducciones ES/EN y API de prueba local
- Corrige lint de entrada y configuración y actualiza documentación de arranque
```

Archivos exactos (46); no incluir `.env.development.local`, `node_modules` ni `dist`:

```text
.dockerignore
.env.development.local.example
README.md
dev/mock-api/README.md
dev/mock-api/fixtures/arboles.json
dev/mock-api/fixtures/eventos.json
dev/mock-api/fixtures/fichas-informativas.json
dev/mock-api/fixtures/fichas.json
dev/mock-api/fixtures/miradores.json
dev/mock-api/fixtures/opciones-discapacidad.json
dev/mock-api/fixtures/portada-inicial.json
dev/mock-api/fixtures/senderos.json
dev/mock-api/fixtures/tarjetas-iniciales.json
dev/mock-api/fixtures/totems.json
dev/mock-api/imagenes/jardin1.jpg
dev/mock-api/imagenes/jardin2.jpg
dev/mock-api/server.js
docs/adr/0001-rediseno-app-visitante.md
docs/entrega-fase-0.md
docs/prompt-continuacion.md
package-lock.json
package.json
scss/style.scss
src/components/Iconos/pinesHito.js
src/components/Iconos/pinesHito.test.js
src/components/Iconos/svgPinHito.js
src/components/ui/BarraNavegacion.jsx
src/components/ui/Boton.jsx
src/components/ui/CapsulaVidrio.jsx
src/components/ui/Chip.jsx
src/components/ui/HojaInferior.jsx
src/components/ui/PinHito.jsx
src/components/ui/iconos.js
src/components/ui/index.js
src/helpers/geo/cercania.js
src/helpers/geo/config.js
src/helpers/geo/distancia.js
src/helpers/geo/geo.test.js
src/helpers/geo/suavizado.js
src/hooks/geo/useCercania.js
src/hooks/geo/useGeolocalizacion.js
src/main.jsx
src/translations/en/global.json
src/translations/es/globa.json
tailwind.config.js
vite.config.js
```

## Siguiente fase

El [traspaso de Claude](prompt-continuacion.md) exige el commit base antes de la Fase 1,
y avanzar una fase a la vez. El usuario aplica este commit; el agente no lo ejecuta.

Después se preparan cuatro worktrees independientes para Layout/Inicio, Mapa,
Ficha/Especies/Filtros y QR, con los contratos y archivos congelados del traspaso.
El límite de concurrencia de esta sesión es de tres agentes trabajadores más el
orquestador: los cuatro frentes se programan por tandas. La revisión de seguridad
y la revisión de código del conjunto se realizan antes de entregar esa fase.
No mergear ni hacer push sin nueva instrucción.

Hallazgos para coordinar en Fase 1:

- El seguimiento antiguo solicita ubicación automáticamente al montar Inicio.
  Hay que integrarlo con el consentimiento y el único seguimiento de ubicación,
  conservando el contrato y el orden histórico de coordenadas hasta una decisión aparte.
- Mantener `/mapa/ficha-arbol/:id` y `PopupHandler({ type, info, closePopup })`.
- El escáner instalado es beta: usar su API real; no actualizar dependencias por suposición.
- Validar host, protocolo y ruta exacta del QR y navegar internamente.
- Renderizar textos de API como texto; anexos solo HTTP(S).
- Confirmar follaje desde los valores de `classification`; no inventar campos.
- Mantener GeoParques como marca existente hasta decidir su nombre en inglés.
