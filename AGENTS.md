# Rafa · Estudio Estadio 3D: guía para agentes

Lee esto antes de tocar el proyecto. Antigravity, Claude, Cursor y Codex leen este archivo.

## Qué es

Estudio Estadio 3D, la marca personal de Rafa: su estudio con vista a una cancha de básquet bajo la lluvia, con 4 zonas: Estación Dev (programación, PC gamer, Monster, LEGO y Lolabúm - Ventana), Vitrina & Trofeos (capitán tricampeón y gamer), Núcleo León (sus habilidades) y Estudios & Meta.

## Tipo de proyecto

Página estática: HTML + CSS + JavaScript sin compilar, con módulos (`type="module"`). Three.js se carga desde unpkg con el `importmap` de `index.html`. No hay `package.json` ni paso de compilación.

- Para verla en local: `node server.mjs` → http://127.0.0.1:4173. Con doble clic no carga (los módulos necesitan `http://`).
- Si cambias la versión de Three.js, cámbiala en las dos líneas del `importmap`.

## Dónde está cada cosa

- `index.html`: estructura de la página, portada y el importmap que carga Three.js.
- `js/data.js`: todos los textos: perfil, zonas, etiquetas y la ficha de cada objeto.
- `js/main.js`: arranque, cámara sobre el riel, etiquetas, fichas, lluvia y música.
- `js/kit.js`: piezas reutilizables: materiales, texturas dibujadas en canvas, balón, emblema del león, charcos de luz falsos (`lightPool`) y el presupuesto de segmentos (las esferas, cilindros, toros y cápsulas que pasan por aquí ya salen livianos).
- `js/calidad/`: niveles de calidad automáticos (alto, medio, bajo), vigilante de fps, modo ligero y herramientas para juntar piezas. Igual en todas las páginas del curso: **no lo edites**.
- `gpu-benchmarks/`: datos para reconocer la tarjeta gráfica del aparato (los usa `js/calidad/`).
- `js/audio.js`: sonido de lluvia y música ambiente.
- `js/zones/stadium.js`: el estudio (piso de cancha, ventanal, techo) y el estadio de noche bajo la lluvia.
- `js/zones/deskZone.js`: Estación Dev: escritorio, PC gamer, Monster, LEGO, tocadiscos y Rafa programando.
- `js/zones/trophyZone.js`: Vitrina & Trofeos: banderines, trofeos de básquet, medallas y trofeo gamer.
- `js/zones/skillsZone.js`: Núcleo León: el león dorado, las habilidades en órbita y la estación de música.
- `js/zones/studiesZone.js`: Estudios & Meta: la puerta a la universidad y la línea de meta.
- `css/style.css`: estilos de la interfaz (tema claro).
- `server.mjs`: servidor para verla en tu computadora; no se publica.

Para cambiar textos, edita solo `js/data.js`; no hace falta tocar la escena.

## Reglas

- Usa rutas relativas (`css/…`, `js/…`), nunca que empiecen con `/`: en GitHub Pages la página vive en una subcarpeta.
- Respeta mayúsculas y minúsculas en los nombres de archivo: el servidor las distingue aunque la Mac y Windows no.
- Si agregas piezas a la interfaz, usa los colores que ya están en la hoja de estilos.

## Rendimiento (obligatorio para cualquier cambio en la escena 3D)

Esta página tiene que ir fluida en celulares de gama media y baja, no solo en computadoras e iPhones nuevos. Antes de agregar o cambiar algo en la escena, respeta estas reglas:

- **Presupuesto:** toda la escena en **50.000 polígonos o menos**, y **150 objetos dibujados por cuadro o menos** en celular. Para medir, abre la página con `?fps` al final de la URL: arriba aparecen los fps, el nivel, los objetos y los polígonos.
- **No edites `calidad/calidad.js`.** Es igual en todas las páginas del curso. Elige el nivel (alto, medio o bajo) según el aparato y lo baja solo si la página va lenta. Para probar un nivel: `?calidad=alto`, `?calidad=medio`, `?calidad=bajo`; `?calidad=auto` vuelve a detectar.
- **Segmentos:**

  | Pieza | Máximo |
  |---|---|
  | Cajas redondeadas | 1 segmento (paredes y pisos: caja simple) |
  | Esferas | chicas 8×6, medianas 16×12, grandes 24×16 |
  | Cilindros | 12 a 16 lados |
  | Toros | 6×24 |
  | Tornos | 24 |
  | Extrusiones y texto 3D | `bevelSegments: 1`, `curveSegments: 4` |
  | Cápsulas | `(r, l, 2, 8)` |

- **Muchas piezas iguales** (pasto, público, gotas, asientos): un solo `InstancedMesh` registrado con `calidad.registrarDensidad(malla)`, para que en celulares débiles se muestren menos.
- **Luces:** como máximo 3 luces reales (cielo, sol y una más). Lo que brilla (pantallas, LEDs, lámparas, letreros) usa un material emisivo, no una luz.
- **Sombras:**
  - Están congeladas: se calculan una vez. Si mueves de lugar algo grande, llama a `calidad.actualizarSombras()`.
  - Solo los objetos grandes proyectan sombra; nada chico lleva `castShadow`.
- **Efectos caros:**
  - El brillo (bloom) solo si `calidad.ajustes.brillo`.
  - Espejos, agua con reflejo, vidrio con `transmission` y `MeshPhysicalMaterial` solo si `calidad.ajustes.efectosCaros`.
- **Piezas nuevas:**
  - Las fijas van dentro del grupo de su zona, que se junta en una sola malla al cargar.
  - Si una pieza se puede tocar (se resalta o abre una ficha), márcala con `userData.interactivo = true`; si se mueve, con `userData.anima = true`. Si no, se junta con el resto y deja de responder.
- **Texturas dibujadas en canvas:** el tamaño se pide con `calidad.tex(1024)` (en celulares débiles sale a la mitad).
- **No uses `Math.min(devicePixelRatio, …)`:** usa `calidad.pixelRatio()`.

### Lo propio de este proyecto

- **Luces reales (3):** el cielo y el sol en `js/zones/stadium.js`, y el foco del león en `js/zones/skillsZone.js`. Lo demás que parece luz (la lámpara del escritorio, las pantallas, la vitrina, la puerta, el portal, la estación de música) son charcos falsos hechos con `lightPool()` de `js/kit.js` o materiales que brillan solos. Si agregas una lámpara, usa `lightPool()`, no `PointLight`.
- **El sol sigue a la cámara por tramos de 1,5 m** (`stadium.js`): las sombras solo se recalculan al cambiar de tramo o al abrir o cerrar la vista general (`main.js`).
- **Piezas juntadas y animaciones:** al cargar, `optimizeScene()` en `js/main.js` corre las animaciones unos instantes para descubrir qué se mueve o cambia de color. Lo que se mueve queda suelto y sin sombra; lo demás se junta por material dentro de cada zona, de cada objeto que se puede tocar (`tagInteractive`) y de cada objeto animado. No hace falta marcar nada a mano, pero si una pieza se mueve solo en ciertos momentos (por ejemplo, al hacer clic), márcala con `userData.anima = true` o `userData.noJuntar = true`.
- **Sombras falsas del nivel bajo:** se ponen solas bajo los muebles de cada zona que tocan el piso.
- **Densidad del nivel** (`calidad.ajustes.densidad`): lluvia y salpicaduras (`world.setDensity`), asientos de las gradas y confeti.
- **Brillo (bloom):** solo en el nivel alto; en medio y bajo se dibuja sin el compositor (`main.js`).

## Publicar

Si te piden publicar o desplegar, sigue **DESPLIEGUE.md** paso a paso (también está el flujo `/desplegar`). La dirección final tiene que llevar el nombre de Rafa: el nombre corto es `rafa-estudio-estadio` en las tres plataformas. Nunca dejes el nombre al azar que proponen Netlify o Vercel.

| Plataforma | Dirección final |
|---|---|
| GitHub Pages | `https://dannyrafaelfree-beep.github.io/rafa-estudio-estadio/` |
| Netlify | `https://rafa-estudio-estadio.netlify.app` |
| Vercel | `https://rafa-estudio-estadio.vercel.app` |

`subir-a-netlify.zip` es la página lista para arrastrar a Netlify Drop (generada el 2026-12-09). **Si cambias la página, vuelve a generarlo** con `rm -f subir-a-netlify.zip && zip -r subir-a-netlify.zip index.html css js gpu-benchmarks` y súbelo junto con el cambio (`gpu-benchmarks/` tiene que ir: sin esa carpeta la página no reconoce la tarjeta gráfica y usa un nivel de calidad de respaldo).

Estado al 2026-12-09: aún no está publicada. Repo: `dannyrafaelfree-beep/Rafa`, rama `main`.

## Historia

- 2026-12-08: versión original de dannyrafaelfree-beep.
- 2026-12-08: rediseño visual completo: el estudio con vista al estadio bajo la lluvia, modelos y materiales nuevos, luz, animaciones e interfaz clara, conservando los textos y las ideas de Rafa.
- 2026-12-08: guía de despliegue (`DESPLIEGUE.md`), flujo `/desplegar`, configuración de Netlify y Vercel, y `subir-a-netlify.zip` listo para arrastrar.
- 2026-12-09: optimización para celulares de gama media y baja: niveles de calidad automáticos (`js/calidad/`), botón «Modo ligero», `?fps` para medir, 40 mil polígonos en vez de 143 mil, 3 luces reales en vez de 13, sombras congeladas y piezas juntadas (de 622 a 175 objetos dibujados por cuadro en computadora).

