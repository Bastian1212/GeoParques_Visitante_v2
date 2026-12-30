# Animaciones del visitante

Implementadas el 8 de noviembre de 2026 en TypeScript y CSS, con trabajo paralelo en
portada, pantallas interiores y verificación. Se utilizó como guía la skill
[`animate`, de Emil Kowalski](https://skills.sh/emilkowalski/skills/animate), leyendo sus
[instrucciones y recetas](https://github.com/emilkowalski/skills/tree/main/skills/animate).
Se consultó la guía; no se instaló globalmente ni se añadieron dependencias.

## Qué se mueve

- Inicio: la foto se acerca suavemente durante 800 ms; encabezado, título y acciones entran
  con opacidad y un desplazamiento de 12 px. El pie y las secciones editoriales de otras pantallas se revelan una sola
  vez cuando ya están a la vista (8 % sobre el borde inferior): suben 28 px en 560 ms y
  sus tarjetas (`data-escalon`) entran en cascada cada 60 ms, hasta ~0,5 s en total.
- Rutas: entrada por opacidad de 200 ms en Inicio, Mapa, Especies, QR, Sugerencias,
  Agendar visita, Inicio de sesión, Registro y artículos del blog. Cambiar la consulta de
  una misma ruta no repite la entrada ni remonta la pantalla.
- Inicio «El sendero»: una línea parte en el video de portada, rodea el título y avanza con el scroll. Se
  vuelve el círculo de Cerca de mí, el camino real de la ruta elegida, pasa por debajo de
  cada especie, timbra la postal y termina dando la vuelta al logo del pie. Lo que toca se abre: árboles, paradas y estampilla. Las fotos no la
  esperan: entran como un círculo y se abren cuando casi la mitad está en pantalla. En Especies, una sola
  foto fija y el color de fondo cambian con el nombre que se está mirando.
- Especies en mosaico: al bajar, la foto de cada tarjeta se abre en círculo desde su alfiler (900 ms; las que
  entran juntas, con 80 ms entre una y otra). Espera a que la foto cargue; el nombre se ve siempre. Al pasar el mouse la foto se acerca (6 %) y al tocarla en el teléfono, un 3 %. Las
  tarjetas no se mueven de su lugar.
- Rutas narradas: en la lista, el sendero se dibuja sobre cada foto en 1,1 s. En Inicio, al tocar otra
  ruta la línea se transforma en ella (750 ms).
- Cerca de mí: el mapa acompaña al visitante. Espera a que se aleje 24 px del centro y se desliza en
  1600 ms; si lo mueve a mano se detiene hasta tocar «Centrar». Con movimiento reducido se centra sin deslizar.
- Cerca de mí en teléfono: la barra de navegación baja y se esconde (300 ms); vuelve al detener.
- Sugerencias: al enviar la postal, el timbre con la fecha cae sobre la estampilla (420 ms). Es el único
  movimiento propio de esa pantalla.
- Video de portada: solo sin movimiento reducido ni ahorro de datos, y se pausa al salir de la pantalla.
- Mapa de una ruta: los puntos del sendero avanzan sin parar en el sentido de la caminata (11 px por
  segundo), y los de la línea café, hacia el sendero o la parada 1. Lo ya caminado y lo saltado quedan
  quietos. Con movimiento reducido no se mueven.
- Paneles, fichas y filtros: entrada de 240–280 ms; velo y hoja comparten duración y curva.
  Las hojas usan `translate` independiente para conservar su centrado en escritorio. Desde el tirador
  o la cabecera siguen al dedo (`transform`): al soltarlas se cierran o vuelven en 220 ms.
- Botones, chips, tarjetas y enlaces: al presionar se hunden en 80 ms (controles al 96 %,
  tarjetas-enlace al 98 %) y vuelven en 160 ms. Con puntero preciso, las tarjetas suben 4 px
  y su foto se amplía al 105 %. La taxonomía de la ficha está siempre abierta.
- Diálogo de configuración: opacidad y escala breve, conservando controles, cierre nativo y
  nombres accesibles. (La encuesta de visita se retiró en noviembre de 2026.)

## Ajustar sin cambiar las pantallas

Los tiempos y curvas comunes están en las variables `--mov-*` de `src/estilos.css`.
`TransicionPagina.tsx` aplica la entrada compartida sin usar una clave que remonte rutas;
solo anima opacidad para conservar los elementos `fixed` del mapa.
`Revelar.tsx` usa IntersectionObserver y Web Animations para las secciones editoriales;
desconecta el observador tras la primera entrada y cancela al desmontar.

`prefers-reduced-motion: reduce` evita las entradas y revela el contenido de inmediato,
también si la preferencia cambia durante la visita. El foco dentro de una sección cancela
su entrada; la navegación de ruta y los revelados por teclado son inmediatos. Las hojas
conservan su entrada breve con teclado y respetan movimiento reducido. Alternar teclado y
puntero no elimina/reinstala sus animaciones: eso reiniciaba la ficha bajo el cursor y
podía perder un clic al cancelar y reabrir un reporte.

## El sendero de Inicio

Vive en `src/components/contenidoPaginaInicial/sendero/`, sin dependencias nuevas:

- `trazo.ts`: geometría pura (curvas, reparto de puntos, relación entre scroll y largo), con pruebas.
- `recorrido.ts`: mide la página y decide por dónde pasa. Una sección que falta se salta.
- `motor.ts`: pinta, mueve al caminante y elige la especie. Solo escribe en los `<svg class="sd-traza">` y
  en atributos `data-*` que React no usa. El scroll del visitante nunca se intercepta.
- `sendero.css`: estilos. Sin `data-mueve` (movimiento reducido) todo está abierto y la línea completa.

Al cambiar textos, márgenes o cantidad de contenido no hay que tocar el recorrido: se vuelve a medir solo.

## Verificación local

Build compilado contra la API ficticia de localhost y sin teselas externas:

- Typecheck estricto, ESLint y build correctos.
- 42 pruebas unitarias correctas.
- Suites de navegador correctas: 16 flujos móviles, 10 regresiones, 9 comprobaciones de
  encuesta/escritorio/PWA y la suite adicional de movimiento.
- Movimiento verifica las nueve rutas, clic durante entrada, revelado único, foco,
  movimiento reducido y conservación de la instancia Leaflet y la suscripción GPS.
- Sin errores JavaScript ni solicitudes externas en las suites instrumentadas.

Para reproducir, seguir [dev/qa/README.md](../dev/qa/README.md).
No se verificaron animaciones en un teléfono físico ni en Safari; siguen pendientes las
[pruebas de dispositivo real](pruebas-telefono.md). No se desplegó ni se accedió a producción.
