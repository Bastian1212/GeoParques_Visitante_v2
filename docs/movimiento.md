# Animaciones del visitante

Implementadas el 8 de noviembre de 2026 en TypeScript y CSS, con trabajo paralelo en
portada, pantallas interiores y verificación. Se utilizó como guía la skill
[`animate`, de Emil Kowalski](https://skills.sh/emilkowalski/skills/animate), leyendo sus
[instrucciones y recetas](https://github.com/emilkowalski/skills/tree/main/skills/animate).
Se consultó la guía; no se instaló globalmente ni se añadieron dependencias.

## Qué se mueve

- Inicio: la foto se acerca suavemente durante 800 ms; encabezado, título y acciones entran
  con opacidad y un desplazamiento de 12 px. Las secciones editoriales se revelan una sola
  vez cuando ya están a la vista (8 % sobre el borde inferior): suben 28 px en 560 ms y
  sus tarjetas (`data-escalon`) entran en cascada cada 60 ms, hasta ~0,5 s en total.
- Rutas: entrada por opacidad de 200 ms en Inicio, Mapa, Especies, QR, Sugerencias,
  Agendar visita, Inicio de sesión, Registro y artículos del blog. Cambiar la consulta de
  una misma ruta no repite la entrada ni remonta la pantalla.
- Rutas narradas (Inicio y lista): al verse cada foto, el sendero se dibuja encima en 1,1 s y cada
  parada aparece cuando la línea pasa por ella. En Inicio, con mouse o teclado, se redibuja con la
  ruta mirada.
- Mapa de una ruta: los puntos del sendero avanzan sin parar en el sentido de la caminata (11 px por
  segundo), y los de la línea café, hacia el sendero o la parada 1. Lo ya caminado y lo saltado quedan
  quietos. Con movimiento reducido no se mueven.
- Paneles, fichas y filtros: entrada de 240–280 ms; velo y hoja comparten duración y curva.
  Las hojas usan `translate` independiente para conservar su centrado en escritorio. Desde el tirador
  o la cabecera siguen al dedo (`transform`): al soltarlas se cierran o vuelven en 220 ms.
- Botones, chips, tarjetas y enlaces: al presionar se hunden en 80 ms (controles al 96 %,
  tarjetas-enlace al 98 %) y vuelven en 160 ms. Con puntero preciso, las tarjetas suben 4 px
  y su foto se amplía al 105 %; la taxonomía rota su indicador al desplegarse.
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
