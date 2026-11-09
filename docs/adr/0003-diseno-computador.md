# ADR 0003: Diseño para computador (desde 1024 px)

- Estado: implementado (rama `chore/actualizar-react-vite-tailwind`)
- Fecha: 2026-11-08
- Mockup: lienzo «GeoParques Visitante — Rediseño», fila «Computador (desde 1024 px)»

## Contexto

La app se diseñó para teléfono. En pantallas grandes no se rompía, pero era el diseño de teléfono
estirado: la barra inferior tapaba contenido y la ficha, Cerca de mí y la guía tapaban el mapa.

## Decisión

- Un solo corte: el prefijo `lg:` de Tailwind (1024 px). Bajo ese ancho (teléfono y tablet) no
  cambia nada; todas las reglas nuevas llevan `lg:`.
- La barra de navegación sube al borde superior y muestra el nombre de cada sección.
- En el mapa, las tarjetas que flotan sobre el borde inferior se apilan en un panel izquierdo de
  400 px (buscador, Cerca de mí, especie elegida y guía). El contenedor es `contents` en teléfono,
  así que no cambia cómo se posicionan ahí. Zoom y «Mi ubicación» van abajo a la derecha.
- La ficha abierta desde el mapa ocupa ese panel y no es modal: el mapa sigue usable. Como el árbol
  ya está a la vista, su botón principal es «Ir a la especie» en vez de «Ver en el mapa».
- Los filtros avanzados de Especies se abren como panel lateral derecho.
- `useEsEscritorio` (matchMedia) solo decide lo que el CSS no puede: si la ficha es modal, qué
  botón muestra y si el mapa compensa el panel al centrar.

## Verificación

Typecheck, lint, 43 pruebas, build y QA de navegador completa (dos corridas). Las capturas de la QA
en teléfono (375 px) son idénticas a las anteriores salvo dos zonas con animación, que también
cambian entre dos corridas del mismo código. Capturas manuales a 1440, 1024 y 834 px.

## Pendiente

- Las diferencias de teléfono frente al mockup (cápsulas de Cerca de mí y Guía, tarjeta de guía,
  chip activo, subtítulo de Especies) siguen sin corregir; en computador ya siguen el mockup.
- Teclado: el panel de ficha no modal no encierra el foco; Escape lo cierra.

## Cómo revertir

Revertir el commit del diseño para computador. No hay cambios de datos ni de contratos (`/mapa/ficha-arbol/:id`
y `/mapa?especie=…&guiar=1` siguen igual).
