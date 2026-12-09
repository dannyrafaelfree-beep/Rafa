# Rafa · Estudio Estadio 3D

Estudio Estadio 3D, la marca personal de Rafa: su estudio con vista a una cancha de básquet bajo la lluvia, con 4 zonas: Estación Dev (programación, PC gamer, Monster, LEGO y Lolabúm - Ventana), Vitrina & Trofeos (capitán tricampeón y gamer), Núcleo León (sus habilidades) y Estudios & Meta.

**Página publicada:** pendiente

## Publicarla en 2 minutos (Netlify)

1. Descarga [`subir-a-netlify.zip`](subir-a-netlify.zip) (botón **Download raw file**) y descomprímelo.
2. Inicia sesión en https://app.netlify.com.
3. Abre https://app.netlify.com/drop y arrastra la carpeta `subir-a-netlify`.
4. Cambia el nombre del proyecto a `rafa-estudio-estadio`: **Project configuration → Change project name**.

Queda en `https://rafa-estudio-estadio.netlify.app`. El zip es la página al 2026-12-09; si la cambias, vuelve a generarlo (ver DESPLIEGUE.md).

## Verla en tu computadora

```bash
node server.mjs
```

Abre http://127.0.0.1:4173. Con doble clic en `index.html` no carga, porque usa módulos de JavaScript.

## Cambiar los textos

Todo el texto está en `js/data.js`. Cambia ahí lo que quieras sin tocar la escena.

## Estructura

- `index.html`: estructura de la página, portada y el importmap que carga Three.js.
- `js/data.js`: todos los textos: perfil, zonas, etiquetas y la ficha de cada objeto.
- `js/main.js`: arranque, cámara sobre el riel, etiquetas, fichas, lluvia y música.
- `js/kit.js`: piezas reutilizables: materiales, texturas dibujadas en canvas, balón y emblema del león.
- `js/audio.js`: sonido de lluvia y música ambiente.
- `js/zones/stadium.js`: el estudio (piso de cancha, ventanal, techo) y el estadio de noche bajo la lluvia.
- `js/zones/deskZone.js`: Estación Dev: escritorio, PC gamer, Monster, LEGO, tocadiscos y Rafa programando.
- `js/zones/trophyZone.js`: Vitrina & Trofeos: banderines, trofeos de básquet, medallas y trofeo gamer.
- `js/zones/skillsZone.js`: Núcleo León: el león dorado, las habilidades en órbita y la estación de música.
- `js/zones/studiesZone.js`: Estudios & Meta: la puerta a la universidad y la línea de meta.
- `css/style.css`: estilos de la interfaz (tema claro).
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
