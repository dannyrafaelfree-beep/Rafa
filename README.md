# Rafa · Estudio Estadio 3D

Estudio Estadio 3D, la marca personal de Rafa (programación, básquet como capitán tricampeón, videojuegos y la meta de su carrera) en una estación espacial con 4 zonas: Estación Dev, Vitrina & Trofeos, Núcleo León y Estudios & Meta.

**Página publicada:** pendiente

## Publicarla en 2 minutos (Netlify)

1. Descarga [`subir-a-netlify.zip`](subir-a-netlify.zip) (botón **Download raw file**) y descomprímelo.
2. Inicia sesión en https://app.netlify.com.
3. Abre https://app.netlify.com/drop y arrastra la carpeta `subir-a-netlify`.
4. Cambia el nombre del proyecto a `rafa-estudio-estadio`: **Project configuration → Change project name**.

Queda en `https://rafa-estudio-estadio.netlify.app`. El zip es la página al 2026-12-08; si la cambias, vuelve a generarlo (ver DESPLIEGUE.md).

## Verla en tu computadora

```bash
node server.mjs
```

Abre http://127.0.0.1:4173. Con doble clic en `index.html` no carga, porque usa módulos de JavaScript.

## Cambiar los textos

Todo el texto está en `js/data.js`. Cambia ahí lo que quieras sin tocar la escena.

## Estructura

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

## Otras formas de publicarla

La guía completa para Netlify, GitHub Pages y Vercel está en [DESPLIEGUE.md](DESPLIEGUE.md). En cualquiera, la dirección lleva el nombre de Rafa:

| Plataforma | Dirección final |
|---|---|
| GitHub Pages | `https://dannyrafaelfree-beep.github.io/rafa-estudio-estadio/` |
| Netlify | `https://rafa-estudio-estadio.netlify.app` |
| Vercel | `https://rafa-estudio-estadio.vercel.app` |

Si usas un agente (Antigravity, Claude, Cursor…), pídele: *"Publica esta página siguiendo DESPLIEGUE.md"*. En Antigravity también puedes escribir `/desplegar`.

---

Hecho con HTML, CSS, JavaScript y [Three.js](https://threejs.org).
