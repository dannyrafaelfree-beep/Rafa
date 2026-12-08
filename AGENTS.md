# Rafa · Estudio Estadio 3D: guía para agentes

Lee esto antes de tocar el proyecto. Antigravity, Claude, Cursor y Codex leen este archivo.

## Qué es

Estudio Estadio 3D, la marca personal de Rafa (programación, básquet como capitán tricampeón, videojuegos y la meta de su carrera) en una estación espacial con 4 zonas: Estación Dev, Vitrina & Trofeos, Núcleo León y Estudios & Meta.

## Tipo de proyecto

Página estática: HTML + CSS + JavaScript sin compilar, con módulos (`type="module"`). Three.js se carga desde unpkg con el `importmap` de `index.html`. No hay `package.json` ni paso de compilación.

- Para verla en local: `node server.mjs` → http://127.0.0.1:4173. Con doble clic no carga (los módulos necesitan `http://`).
- Si cambias la versión de Three.js, cámbiala en las dos líneas del `importmap`.

## Dónde está cada cosa

- `index.html`: estructura de la página y el importmap que carga Three.js.
- `js/data.js`: todos los textos: zonas y objetos.
- `js/main.js`: arranque, cámara, interacción y navegación entre zonas.
- `js/audio.js`: música y lluvia.
- `js/zones/spaceEnv.js`: el espacio y el entorno.
- `js/zones/deskZone.js`: Estación Dev.
- `js/zones/trophyZone.js`: Vitrina & Trofeos.
- `js/zones/skillsZone.js`: Núcleo León (habilidades).
- `js/zones/studiesZone.js`: Estudios & Meta.
- `css/style.css`: estilos de la interfaz.
- `server.mjs`: servidor para verla en tu computadora; no se publica.

Para cambiar textos, edita solo `js/data.js`; no hace falta tocar la escena.

## Reglas

- Usa rutas relativas (`css/…`, `js/…`), nunca que empiecen con `/`: en GitHub Pages la página vive en una subcarpeta.
- Respeta mayúsculas y minúsculas en los nombres de archivo: el servidor las distingue aunque la Mac y Windows no.
- Si agregas piezas a la interfaz, usa los colores que ya están en la hoja de estilos.

## Publicar

Si te piden publicar o desplegar, sigue **DESPLIEGUE.md** paso a paso (también está el flujo `/desplegar`). La dirección final tiene que llevar el nombre de Rafa: el nombre corto es `rafa-estudio-estadio` en las tres plataformas. Nunca dejes el nombre al azar que proponen Netlify o Vercel.

| Plataforma | Dirección final |
|---|---|
| GitHub Pages | `https://dannyrafaelfree-beep.github.io/rafa-estudio-estadio/` |
| Netlify | `https://rafa-estudio-estadio.netlify.app` |
| Vercel | `https://rafa-estudio-estadio.vercel.app` |

`subir-a-netlify.zip` es la página lista para arrastrar a Netlify Drop (generada el 2026-12-08). **Si cambias la página, vuelve a generarlo** con `zip -r subir-a-netlify.zip index.html css js` y súbelo junto con el cambio.

Estado al 2026-12-08: aún no está publicada. Repo: `dannyrafaelfree-beep/Rafa`, rama `main`.

## Historia

- 2026-12-08: versión original de dannyrafaelfree-beep.
- 2026-12-08: guía de despliegue (`DESPLIEGUE.md`), flujo `/desplegar`, configuración de Netlify y Vercel, y `subir-a-netlify.zip` listo para arrastrar.

