# Voces y senderos en Supabase

Convierte los relatos en MP3 con ElevenLabs y los publica, junto a los senderos, en Supabase. Los dos
scripts **simulan por defecto**; solo actúan con `--ejecutar`.

| Archivo | Qué es |
|---|---|
| `relatos.json` | Nombre y relato de cada parada, en español e inglés. |
| `descripciones.json` | Descripción de cada sendero (solo se lee, no se graba). |
| `historia.json` | Relatos que suenan caminando entre paradas, con sus fuentes. |
| `jardin.json` | Capítulos de la página `/historia` que no son relatos de una ruta, con sus fuentes. |
| `pantalla.ts` | Pasa a cifras los números escritos en palabras, solo en el texto que muestra la app. |
| `senderos.sql` | Tabla `senderos` y bucket `audios-rutas`. |
| `generar-voces.ts` | Textos → MP3 en `salida/` (no se versiona). |
| `publicar.ts` | Sube los MP3 y los senderos. |

**Credenciales** (nunca en el chat, el código ni el frontend):
- ElevenLabs: se leen de `~/Downloads/reel-3d/.env`, con la voz de ese proyecto. Otro archivo:
  `--credenciales=<ruta>` (ver `elevenlabs.env.example`).
- Supabase: `dev/fotos/subida.env`, el mismo de las fotos.

## Pasos

Desde la raíz del repo. Revisa los textos **antes** de grabar: cambiar uno después obliga a pagarlo de nuevo.

1. **Ver cuánto costaría** (no se conecta):
   ```bash
   node dev/narracion/generar-voces.ts
   ```
2. **Probar una sola voz** y escucharla (usa un `_id` de la lista anterior):
   ```bash
   node dev/narracion/generar-voces.ts --solo=<_id> --idioma=es --ejecutar
   open dev/narracion/salida/es
   ```
3. **Generar todo**, con el tope de caracteres que sugiere el paso 1. Si se corta, repite el comando:
   lo ya generado no se vuelve a pagar.
   ```bash
   node dev/narracion/generar-voces.ts --tope=<caracteres> --ejecutar
   ```
4. **Crear la tabla y el bucket**, una sola vez: pega `senderos.sql` en Supabase → SQL Editor. Al final
   muestra una revisión: `anon` solo debe tener `SELECT`.
5. **Subir como borrador** (la app todavía no lo ve):
   ```bash
   node dev/narracion/publicar.ts
   node dev/narracion/publicar.ts --ejecutar
   ```
6. **Publicar**, y ocultar si hace falta:
   ```bash
   node dev/narracion/publicar.ts --publicar --ejecutar
   node dev/narracion/publicar.ts --despublicar --ejecutar
   ```

## La historia del jardín (`/historia`)

Tiene 14 capítulos: nueve son relatos de `historia.json` y usan la voz de su ruta; los de `jardin.json`
tienen la suya. Todas las voces están en el bucket `audios-rutas`. Lo que se lee en pantalla está en
`src/components/historia/capitulos.json`, y una prueba falla si no calza con lo grabado.

Para cambiar un capítulo de `jardin.json`:

1. Edita el texto en `jardin.json` y en `capitulos.json`.
2. Graba su voz: `node dev/narracion/generar-voces.ts --solo=<_id> --ejecutar`.
3. Súbela: `node dev/narracion/publicar.ts --jardin --ejecutar`. No toca los senderos.
4. Pon el nombre del MP3 nuevo en el campo `voz` de `capitulos.json`.

## Para tener en cuenta

- El nombre de cada MP3 cambia con el texto, la voz o el modelo; los viejos quedan en el bucket sin uso.
- Los ajustes de la voz son los guardados en ElevenLabs. Si los cambias allá, el script no se entera:
  borra los MP3 de `salida/` que quieras regenerar.
- `salida/` no está en git. Guarda una copia: es lo que se pagó.
- La app lee con la clave **publicable** de Supabase, nunca con la de servicio.
- El plan gratuito de ElevenLabs no permite uso comercial y pide atribución; revisa el tuyo.
