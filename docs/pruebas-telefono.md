# Pruebas de GeoParques en teléfono

Estado: **guía preparada; pruebas físicas pendientes**. Completar la matriz final en un
Android con Chrome y un iPhone con Safari. Las pruebas automáticas y de navegador de
escritorio no verifican el GPS del teléfono, su cámara ni su linterna.

## Preparar un entorno de prueba

Trabajar en `GeoParques_Visitante_v2`, con datos ficticios de `dev/mock-api`. No copiar
entornos privados ni usar los servidores originales. Los POST al mock se descartan: un
mensaje de éxito comprueba la interacción, no que se haya guardado un reporte real.

En dos terminales del computador:

```sh
npm run mock-api
```

```sh
VITE_MAPA_SIN_TESELAS=1 npm run dev:mock
```

El mapa sin teselas muestra los pines sobre fondo claro. Así se pueden comprobar ubicación,
cercanía y guiado sin pedir cartografía externa. Las especies y los árboles del mock son
ficticios; sus puntos están dentro del Jardín Botánico UACh. No identifican necesariamente
los árboles que hay físicamente en esas posiciones.

### Android por USB

Si el computador ya dispone de `adb` y el teléfono tiene depuración USB habilitada:

1. Conectar el teléfono, aceptar su autorización de depuración y comprobar que aparece
   autorizado con `adb devices`.
2. Crear los dos túneles:

   ```sh
   adb reverse tcp:5173 tcp:5173
   adb reverse tcp:4010 tcp:4010
   ```

3. Abrir **en el teléfono** `http://127.0.0.1:5173`. Las direcciones de loopback se mantienen
   tanto para la app como para el mock y sus imágenes. Confirmar que aparecen las seis
   especies de ejemplo antes de empezar.
4. Mantener el cable y los procesos activos durante la caminata. Comprobar que Chrome
   permite ubicación y cámara en ese origen local. Si se revoca la depuración USB o se
   reconecta el dispositivo, comprobar otra vez los túneles.

Esta configuración no requiere que el mock escuche en la red local. No sustituir su
host fijo por `0.0.0.0`.

### iPhone y Safari

Abrir la IP del computador con HTTP no equivale a abrir localhost: puede bloquear cámara
y ubicación. Además, `127.0.0.1:4010` dentro del iPhone apunta al propio teléfono.

Antes de ejecutar la matriz en iOS, preparar un **origen HTTPS privado de pruebas**, con
certificado confiable para el iPhone. Este entorno debe cumplir todo lo siguiente:

- Servir la app y dirigir `/api`, `/api-geo-info` e imágenes exclusivamente al mock local
  del computador mediante un proxy privado. El servicio mock conserva su escucha en loopback.
- Compilar/iniciar el frontend con `VITE_BACKEND_URL` y `VITE_BACKEND_URL3` apuntando a ese
  origen HTTPS de pruebas. Evitar contenido mixto HTTP dentro de la página HTTPS.
- Adaptar en el entorno de prueba las URLs de imágenes de los fixtures, que contienen
  `http://127.0.0.1:4010`. No sustituirlas por imágenes o APIs productivas.
- Resolver el acceso del frontend al mock a través del mismo origen. El mock actual solo
  autoriza CORS HTTP de localhost; no asumir que acepta directamente un dominio HTTPS remoto.
- Mantener el acceso privado. Revisar en el inspector remoto de Safari que las peticiones
  de datos van al entorno de prueba y que no se contactan servidores originales.

**Este proxy HTTPS para iOS no forma parte del arranque local incluido.** Si aún no está
preparado, registrar las pruebas iOS como pendientes. Tener la app abierta en un simulador
no reemplaza la caminata con un iPhone real.

## Ubicación, cercanía y guiado

Usar la ubicación real del teléfono, sin simulación del navegador. Hacer primero una pasada
al aire libre y otra bajo los árboles. Registrar el resultado y la estabilidad observada;
no guardar coordenadas personales en capturas ni en el informe.

| Paso | Acción | Resultado esperado |
| --- | --- | --- |
| G1 | Abrir Inicio, Especies y luego Mapa con permisos restablecidos. | No aparece una petición de ubicación hasta tocar una acción de ubicación. |
| G2 | Tocar «Mi ubicación», aceptar y esperar una lectura válida. | Aparece el punto azul y el mapa se centra. No se abren solicitudes repetidas de permiso. |
| G3 | Tocar «Cerca de mí», también probar su acceso desde Inicio. | Aparece el círculo de 25 m con un pin por especie, el control «Detener» y la lista agrupada por especie, con distancias. |
| G4 | Caminar hacia un punto ficticio desde fuera del radio. | El árbol entra al aproximarse a 25 m; la lista cambia mientras se camina, sin necesidad de recargar. |
| G5 | Alejarse de ese punto desde dentro del radio. | Un árbol ya incluido se mantiene entre 25 y 35 m y sale después de 35 m. Al volver desde fuera, entra de nuevo a 25 m. |
| G6 | Tocar «Detener» mientras todavía se busca señal. | Se abandona cercanía y vuelven los árboles generales. Una lectura tardía no reactiva el modo. |
| G7 | Buscar una especie y tocar «Ir a la especie». | Se elige un árbol de esa especie, se oculta la barra inferior y aparecen distancia, rumbo y línea punteada. |
| G8 | Caminar hacia el destino y pasar por un lugar donde otro árbol de la especie sea más cercano. | El árbol destino permanece fijo durante el recorrido; las distancias y el avance se actualizan. |
| G9 | Acercarse a menos de 10 m del destino. | Se anuncia la llegada. No hay notificaciones o vibraciones garantizadas si el dispositivo no las ofrece. |
| G10 | Tocar «Terminar» y comenzar otro recorrido. | Regresa la navegación; el nuevo recorrido calcula su propio destino y avance. |
| G11 | Abrir una ficha desde una URL QR, cerrarla y comenzar un guiado. | El guiado también oculta la barra inferior desde esa ruta. |

Los umbrales de entrada/salida son **50/65 m** y la llegada es **menos de 10 m**, con la
configuración predeterminada. El GPS real tiene error y suavizado: una distancia medida con
pasos no prueba esos límites exactos. Las pruebas puras comprueban los límites numéricos;
esta caminata comprueba estabilidad y funcionamiento en campo. No afirmar que se verificó
la llegada si la precisión impide acercarse con suficiente certeza.

Como referencia de los fixtures, hay un roble ficticio en latitud `-39.80420`, longitud
`-73.25030`, con canelo y arrayán cerca. Es una referencia pública de prueba, no una
ubicación obtenida de un visitante. Caminar solo por zonas permitidas.

El guiado dibuja una **línea recta**, no una ruta por senderos. No seguir la línea a través
de vegetación, cierres o zonas inaccesibles.

Con brújula disponible y permitida, la flecha apunta al árbol **desde donde mira el
teléfono** y el punto azul muestra un cono. Sin brújula, o si se rechaza el permiso, la
flecha vuelve al rumbo geográfico respecto del mapa («Hacia el noreste»).

| Paso | Acción | Resultado esperado |
| --- | --- | --- |
| G12 | En iPhone, tocar «Ir a este árbol». | Safari pide acceso a «movimiento y orientación». Al permitir, aparecen la instrucción de giro y el cono. Al rechazar, se mantiene la guía por punto cardinal. |
| G13 | Girar sobre uno mismo con el teléfono horizontal frente al pecho. | La flecha gira y la instrucción pasa por «Sigue derecho», «Gira a la derecha/izquierda» y «Date vuelta». El cono acompaña el giro. |
| G14 | Caminar hacia el árbol. | Tras unos pasos aparece en verde «Vas bien, te estás acercando». |
| G15 | Darse vuelta y caminar unos 5 m en sentido contrario. | Aparece en rojo «Te estás alejando. Date vuelta» y el círculo de la flecha se vuelve rojo. En Android vibra una vez; en iPhone no vibra. |

Si la flecha apunta mal, calibrar la brújula del teléfono (mover el teléfono en forma de 8)
y alejarse de autos o estructuras metálicas. En Android la precisión baja si el teléfono se
sostiene muy vertical.

### Pantalla completa en iPhone

| Paso | Acción | Resultado esperado |
| --- | --- | --- |
| P1 | Quitar GeoParques de la pantalla de inicio si ya estaba. En Safari: Compartir → «Agregar a pantalla de inicio». Abrir desde el ícono. | La app abre sin barra de Safari. |
| P2 | Abrir el mapa. | El mapa se ve detrás de la hora y la Dynamic Island, con un degradado oscuro suave; la hora se lee bien. |
| P3 | Abrir Inicio y Especies, y bajar en Especies. | La foto de portada llena la zona de la hora. Al bajar, la hora sigue legible sobre el contenido. |
| P4 | Abrir Sugerencias y enviar un reporte desde una ficha. | El contenido y el aviso «enviado» quedan bajo la isla, no detrás de ella. |

iOS guarda el estilo de la barra al instalar: sin reinstalar (P1) se sigue viendo la franja anterior.

### Denegar, recuperar y perder señal

1. Restablecer el permiso del sitio. Tocar «Mi ubicación» y denegarlo. Debe aparecer un
   mensaje comprensible y seguir funcionando el resto de la app.
2. Habilitar ubicación para ese sitio en los ajustes del navegador y del sistema; volver
   a la app y tocar otra vez «Mi ubicación» o «Iniciar». Debe comenzar una nueva búsqueda.
3. Repetir con «Cerca de mí» y con guiado. Comprobar que se puede detener o terminar desde
   un estado de error. En iOS, comprobar también el permiso de ubicación de Safari; en
   Android, el de Chrome. Anotar la versión del sistema, porque los menús cambian.
4. Probar con ubicación aproximada y luego precisa, si el sistema ofrece ambas. Bajo
   copas densas, lecturas con error mayor a 60 m deben generar un aviso de precisión débil.
   La app puede conservar el último punto confiable; no confundirlo con una lectura nueva.
5. Apagar la ubicación del sistema, volver a activarla y reintentar. Probar bloquear y
   desbloquear el teléfono. Registrar cuánto tarda en recuperar señal y si el rumbo cambia
   sin recibir una posición válida.
6. Salir del mapa. Comprobar que no sigue habiendo seguimiento activo del GPS por la app.
   El indicador de «uso reciente» del sistema puede durar más que la suscripción activa.

## Rutas narradas

Para probar en el teléfono con la API de prueba, sin tocar producción, usar tres terminales:

```sh
npm run mock-api
```

```sh
VITE_BACKEND_URL=http://127.0.0.1:4010 VITE_BACKEND_URL3=http://127.0.0.1:4010 npm run dev:oficial
```

```sh
ngrok http 5173 --host-header="localhost:5173"
```

Abrir en el teléfono la dirección de ngrok con `/rutas` al final, y cerrar ngrok al terminar porque
esa dirección es pública. El audio y las imágenes de los datos de prueba apuntan a `127.0.0.1`: el
teléfono no los alcanza, así que ahí siempre habla la voz del teléfono (sirve para probar R7). Las
grabaciones se prueban con datos cuyos MP3 estén en una dirección `https`.

| Paso | Acción | Resultado esperado |
| --- | --- | --- |
| R1 | Abrir una ruta y tocar «Comenzar recorrido». Permitir la ubicación. | Aparece el mapa con la próxima parada. En iPhone no se oye nada todavía. |
| R2 | Llegar a una parada sin tocar la pantalla. | Se abre su hoja y suena sola la grabación. **En iPhone es la prueba más importante:** confirma que el audio quedó desbloqueado en R1. |
| R3 | Pausar, continuar y repetir. Cerrar la hoja con el relato sonando. | La barra avanza. Al continuar sigue donde iba y repetir parte de cero. Con la hoja cerrada se controla desde la tarjeta. |
| R3b | Bajar la hoja desde la rayita: poco y soltar; después hasta abajo. Repetir con un gesto corto y rápido. | Con poco vuelve a subir. Con mucho, o rápido, se cierra. Deslizar el texto solo lo desplaza. |
| R4 | Seguir caminando sin tocar nada. | Unos 25 m después de la parada suena la historia del tramo y su nombre aparece en la tarjeta, con «Ver texto» y «Omitir». Si aún suena la parada anterior, espera a que termine. |
| R5 | Llegar a la siguiente parada con la historia sonando. | La historia se corta y empieza la parada. El contador de paradas no suma la historia. |
| R6 | Devolverse por el mismo tramo, o alejarse más de 35 m del sendero. | No empieza ninguna historia, y la que ya sonó no se repite. |
| R7 | Con la hoja de una parada sonando, activar el modo avión; llegar así a la parada que sigue y a la subsiguiente. | La que sigue suena igual, porque se descargó antes. En la subsiguiente, tras unos segundos, lee la voz del teléfono. |
| R8 | Recibir una llamada o desconectar los audífonos con un relato sonando. | Queda en pausa y se puede continuar. |
| R9 | Poner el iPhone en silencio con el interruptor lateral. | Anotar si suenan la grabación y la voz del teléfono: pueden comportarse distinto. |
| R10 | Negar la ubicación, o hacerlo lejos del jardín. En el detalle, tocar una historia de la lista; en el recorrido, tocar «Escuchar ahora» e «Historia del camino». | Todo se puede escuchar y leer a mano. |
| R10b | Comenzar un recorrido y acostar el teléfono; volver a enderezarlo. | Acostado, la guía pasa a un panel a la izquierda con la foto y todas las paradas, y el mapa se ajusta al lado. Tocar una parada la abre y suena. |
| R10c | Comenzar un recorrido a unas cuadras del jardín (menos de 1 km), sin estar en el sendero. | Aviso «Ve al inicio de la ruta» con los metros a la parada 1; el mapa muestra tu punto azul y una línea punteada hasta la parada 1. Al llegar, el aviso se quita y suena la parada. Si ya estás dentro del jardín, lejos de la parada 1, dice «Entra al sendero» y la línea va al punto más cercano del sendero (no te devuelve al inicio); el tramo anterior queda punteado, no pintado como caminado, y al llegar a la última parada sale «Llegaste al final» con las paradas que faltaron para escucharlas. A más de 1 km dice «Aún no estás en el jardín». |
| R10d | Mirar el mapa en el detalle de una ruta y durante el recorrido. | Los puntos del sendero avanzan suave de la parada 1 a la última. Con «Reducir movimiento» (iPhone) o «Quitar animaciones» (Android) quedan quietos. |
| R11 | Recargar la página a mitad de la ruta y tocar «Continuar recorrido». | No se repiten las paradas ni las historias ya escuchadas. |

## La historia del jardín

1. En Inicio, bajar a «Conoce más» y tocar «Conocer la historia».
2. Tocar «Escuchar la historia». En iPhone, repetir con el modo silencio activado.
3. Sin tocar nada, comprobar que el texto sube con la voz y que al terminar pasa al capítulo 2.
4. Mover la página con el dedo: el audio sigue y la página ya no se mueve sola. Tocar el nombre del
   capítulo en el reproductor la devuelve a lo que suena.
5. Bloquear la pantalla a mitad de un capítulo y anotar si el audio sigue y si pasa al siguiente.
6. Acostar el teléfono: la foto queda a la izquierda y el texto a la derecha.
7. Cambiar a inglés en Inicio y volver a la historia: textos y voces en inglés.

## Cámara, linterna y QR

Preparar un QR de ejemplo con una ficha presente en el mock:

```text
http://127.0.0.1:5173/mapa/ficha-arbol/6650a10000000000000000a1
```

Para el entorno HTTPS de iOS, sustituir únicamente el origen por el de pruebas. Puede
crearse una imagen local utilizando la dependencia ya instalada:

```sh
node --input-type=module -e 'import QRCode from "qrcode"; await QRCode.toFile("/tmp/geoparques-qr-prueba.png", "http://127.0.0.1:5173/mapa/ficha-arbol/6650a10000000000000000a1");'
```

Mostrar esa imagen en otro dispositivo o imprimirla. Usar el lector **dentro de la app**;
abrir un QR original con la cámara nativa podría navegar al sitio original.

| Paso | Acción | Resultado esperado |
| --- | --- | --- |
| C1 | Abrir «Escanear» y aceptar cámara. | Aparece la cámara trasera cuando existe, visor blanco y textos ES/EN; no queda un «Loading…» infinito. |
| C2 | Denegar cámara, habilitarla en los ajustes del sitio y tocar «Permitir cámara». | El rechazo tiene explicación y el reintento vuelve a solicitar/iniciar cámara. |
| C3 | Dejar la petición de permiso sin responder durante más de 20 s. | Aparece un error recuperable. Conceder después el permiso y comprobar que no queda una cámara activa fuera de la sesión. |
| C4 | Escanear la ficha de ejemplo. | Se navega internamente a `/mapa/ficha-arbol/:id`, abre la ficha y se libera la cámara. |
| C5 | Abrir escáner, cambiar a Inicio/Mapa, volver, cambiar de pestaña y bloquear pantalla. | La cámara se libera al salir o pasar a segundo plano. Al volver de segundo plano requiere reanudar explícitamente. |
| C6 | Salir del escáner antes de conceder permiso y concederlo después, si el sistema lo permite. | Una respuesta tardía no mantiene la cámara encendida ni navega fuera de la pantalla actual. |
| C7 | Encender y apagar linterna, cuando aparezca el botón. | Cambia la luz y el estado accesible. Si la cámara no declara esa capacidad, el botón no se muestra. |
| C8 | Mostrar un QR borroso o parcialmente tapado y después uno legible. | Los fallos normales de lectura no desmontan la cámara; el QR legible sigue funcionando. |
| C9 | Repetir permiso/reintento y entrada/salida diez veces. | No queda un lector duplicado ni una cámara ocupada al volver. |

Probar también códigos con otro host, `javascript:`, credenciales, `?consulta`, `#fragmento`,
una ruta distinta, una barra final y un ID que no tenga 24 caracteres hexadecimales en
minúscula. Deben rechazarse dentro del escáner sin abrir otra URL.

Para los QR ya impresos en el jardín, verificar que conservan la ruta exacta
`/mapa/ficha-arbol/<id>`. Un dominio antiguo se acepta únicamente cuando está incluido
explícitamente en `VITE_QR_ALLOWED_HOSTS`, con hosts exactos separados por comas, sin esquemas
ni comodines. Incluso en ese caso se navega a la ruta interna del entorno de prueba: no se
consulta el host impreso. Un ID real ausente de los fixtures debe mostrar un error de ficha;
eso no demuestra que la ficha real esté ausente en producción.

## Idiomas y accesibilidad

- Repetir Inicio, Mapa, Especies, filtros, ficha, reporte y escáner en ES y EN. Comprobar que
  el idioma persiste al navegar y que no aparecen claves como `app.escanear...`.
- Probar un ancho cercano a 375 px y texto ampliado. La barra y el teclado no deben tapar
  el buscador, el envío de reportes ni los controles para terminar un recorrido.
- Activar VoiceOver/TalkBack. Los cuatro iconos de navegación, cerrar ficha, ubicación,
  filtros, cámara y linterna deben anunciar nombres comprensibles.
- Abrir ficha y después reporte. Cancelar solo el reporte debe devolver el foco a la ficha.
  Con teclado externo, Tab/Shift+Tab debe permanecer en la hoja superior; Escape cierra
  únicamente esa hoja. Repetir mientras un envío está en curso.
- Activar «Reducir movimiento». Comprobar que no laten los anillos y que una eventual
  portada en video mantiene la foto. Los nombres científicos deben aparecer en cursiva.
- Cancelar un reporte y abrirlo otra vez desde el mismo árbol. Confirmar que no cambia el
  árbol al que corresponde. Comprobar errores de red sin mensajes de éxito falsos.

## Sin conexión y límites de la PWA

La caché de datos de la API y las rutas por senderos **no están implementadas**. Que una
pantalla conserve datos descargados en memoria no significa que esos datos estén guardados
para la próxima apertura. Las teselas tampoco tienen una garantía de disponibilidad offline.

Para comprobar el service worker, usar una compilación y `npm run preview`, no el servidor
de desarrollo. Preparar el build con las dos URLs locales explícitas y sin teselas:

```sh
VITE_BACKEND_URL=http://127.0.0.1:4010 VITE_BACKEND_URL3=http://127.0.0.1:4010 VITE_MAPA_SIN_TESELAS=1 npm run build
npm run preview
```

En Android por USB, añadir `adb reverse tcp:5005 tcp:5005` y abrir
`http://127.0.0.1:5005`. Cargar una vez online antes de probar offline. Recordar que es un
origen diferente del puerto 5173: permisos y datos del sitio son independientes.

1. Sin conexión al mock, intentar cargar fichas y enviar un reporte. Debe indicarse el
   fallo y mantenerse disponible el reintento; no debe afirmarse que se guardó información.
2. Recargar y cerrar/abrir la app. Registrar por separado si carga la estructura de la PWA
   y si están disponibles los datos. No dar por aprobado el funcionamiento completo offline.
3. Recuperar conexión, reintentar y comprobar que se cargan los datos sin duplicar envíos.

Con `adb reverse`, desactivar Wi-Fi/datos móviles del teléfono **no corta** las conexiones
al computador por USB. Para simular el fallo de API, detener el proceso mock de esa prueba;
para comprobar la caché de la app, detener también su preview después de la primera carga.
Reiniciar ambos al terminar. No detener procesos de otros trabajos.

### Instalación

| Paso | Acción | Resultado esperado |
| --- | --- | --- |
| I1 | iPhone: borrar el ícono anterior, Safari → Compartir → «Agregar a pantalla de inicio». | El nombre propuesto es «GeoParques». Al abrir desde el ícono aparece la pantalla blanca con el logo al centro, no una pantalla vacía. |
| I2 | Android: Chrome → ⋮ → «Instalar aplicación». | El ícono llena la forma del launcher (círculo o cuadrado redondeado) sin quedar dentro de un círculo blanco. Al abrir, la hora y la batería siguen visibles. |
| I3 | Con la app abierta, publicar una versión nueva y cambiar de pantalla (Mapa, Especies, QR). | La app recarga una vez y muestra la versión nueva; no queda en blanco. |

El manifest es único: lo genera `vite-plugin-pwa` desde `vite.config.js`. No enlazar otro
manifest en `index.html`, porque el navegador usa el primero que encuentra.

## Registro de resultados

Completar una fila por dispositivo y escenario; «pendiente» hasta ejecutarlo físicamente.
Adjuntar capturas solo de datos ficticios y mensajes de la app.

| Dispositivo / SO / navegador | Escenario | Fecha | Resultado | Observación / pasos para repetir |
| --- | --- | --- | --- | --- |
| Android / pendiente / Chrome | G1–G11 y recuperación GPS | Pendiente | Pendiente | |
| iPhone / pendiente / Safari | G1–G11 y recuperación GPS | Pendiente | Pendiente | Requiere entorno HTTPS privado. |
| Android / pendiente / Chrome | C1–C9, QR y linterna | Pendiente | Pendiente | |
| iPhone / pendiente / Safari | C1–C9, QR y linterna | Pendiente | Pendiente | |
| Ambos | ES/EN, accesibilidad y fallos de red | Pendiente | Pendiente | |
| Ambos | PWA sin conexión | Pendiente | Pendiente | Separar estructura cacheada de datos API. |

Para aprobar una prueba, guardar los pasos y el resultado observado. Si falta el dispositivo,
la capacidad de linterna o el entorno de conexión, marcar «pendiente» o «no disponible»;
no reemplazarlo por una afirmación basada en las pruebas automáticas.
