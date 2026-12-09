# Cómo publicar esta página: Netlify, GitHub Pages o Vercel

Esta guía sirve para hacerlo a mano o para pasársela a un agente (Antigravity, Claude, Cursor…). Si eres un agente: léela completa antes de empezar, sigue solo la sección de la plataforma elegida y no te saltes la sección 1.

**Regla principal: la dirección final tiene que llevar el nombre de Rafa.** Por eso las tres plataformas usan el mismo nombre corto: **`rafa-estudio-estadio`**.

| Plataforma | Dirección final |
|---|---|
| GitHub Pages | `https://dannyrafaelfree-beep.github.io/rafa-estudio-estadio/` |
| Netlify | `https://rafa-estudio-estadio.netlify.app` |
| Vercel | `https://rafa-estudio-estadio.vercel.app` |

Con una plataforma basta. **La más rápida es Netlify con el zip** (sección 2): el repo ya trae `subir-a-netlify.zip` listo para arrastrar.

## Qué tipo de proyecto es

Una página estática de HTML, CSS y JavaScript sin compilar. Usa módulos de JavaScript (`type="module"`) y carga Three.js desde internet (unpkg) con el `importmap` de `index.html`. No hay `npm install` ni `npm run build`: se publica la carpeta tal cual. No tiene backend, base de datos ni variables secretas. `server.mjs` solo sirve para verla en tu computadora; no se publica ni hace falta online.

Archivos que ya están listos (no hay que cambiarlos):

- `subir-a-netlify.zip`: `index.html`, `css/`, `js/` y `gpu-benchmarks/` comprimidos, listos para arrastrar. `gpu-benchmarks/` son los datos con los que la página reconoce la tarjeta gráfica del aparato y elige su nivel de calidad; tiene que ir publicada junto con lo demás.
- `.nojekyll`: le dice a GitHub Pages que publique los archivos tal cual.
- `netlify.toml`: le dice a Netlify que publique la raíz, sin compilar.
- `vercel.json`: lo mismo para Vercel.

## 1. Antes de empezar (en cualquier plataforma)

1. **Confirma el nombre corto: `rafa-estudio-estadio`.** Si prefieres usar tu apellido, por ejemplo `rafa-tu-apellido`, cámbialo aquí y usa ese mismo en todos los pasos. Siempre en minúsculas, sin tildes ni ñ, con guiones en vez de espacios. Lo único obligatorio es que lleve `rafa`.
   Si en Netlify o Vercel ese nombre ya está ocupado, agrégale `-2026` al final (`rafa-estudio-estadio-2026`).
2. **Haz público el repositorio** (para GitHub Pages y Vercel; Netlify con el zip no lo necesita). En GitHub: el repo → **Settings → General** → al final, **Danger Zone → Change repository visibility → Public**.
   Por qué: GitHub Pages gratis solo publica repos públicos (en privados pide GitHub Pro, que viene gratis con el GitHub Student Developer Pack). Y Vercel, en su plan gratis, bloquea repos privados cuando el último commit lo hizo otra cuenta: los últimos cambios los subió la cuenta del profesor.
   Con la terminal: `gh repo edit dannyrafaelfree-beep/Rafa --visibility public --accept-visibility-change-consequences`
3. **Trae la versión más reciente** a tu computadora: `git pull`.
4. **Pruébala:** `node server.mjs` y abre http://127.0.0.1:4173. (Con doble clic en `index.html` no carga, porque los módulos de JavaScript necesitan `http://`; online no pasa.)

## 2. Opción A: Netlify

Dirección: `https://rafa-estudio-estadio.netlify.app`

En Netlify no hace falta renombrar el repo: la dirección sale del nombre del proyecto.

### A1. La más rápida: arrastrar `subir-a-netlify.zip`

1. **Descarga el zip.** En GitHub, abre el repo → clic en `subir-a-netlify.zip` → botón de descarga (**Download raw file**, la flecha hacia abajo). Si ya tienes el repo en tu computadora, haz `git pull` y el zip está en la carpeta.
2. **Descomprímelo** con doble clic. Queda una carpeta `subir-a-netlify` con `index.html` adentro.
3. Entra a https://app.netlify.com e **inicia sesión** (o crea la cuenta con GitHub, gratis). Hazlo antes de arrastrar, para que la página quede guardada en tu cuenta.
4. Abre https://app.netlify.com/drop y **arrastra la carpeta `subir-a-netlify`**. Arrastra la carpeta descomprimida, no el zip: así lo pide Netlify.
5. Netlify le pone un nombre al azar (tipo `jolly-cupcake-123`). Cámbialo: **Project configuration → General → Project details → Change project name** → `rafa-estudio-estadio` → **Save**.
6. Listo: `https://rafa-estudio-estadio.netlify.app`.

El zip es una foto de la página al 2026-12-09. Si después cambias algo, vuelve a generarlo (sección 6) y, en tu proyecto de Netlify, entra a **Deploys** y arrastra la carpeta nueva en el recuadro de "drag and drop". O usa A2, que se actualiza sola.

### A2. Conectado a GitHub (se actualiza sola con cada push)

1. En https://app.netlify.com: **Add new project → Import an existing project → GitHub.** Autoriza a Netlify y elige el repo `Rafa`. Si no aparece, entra a "Configure the Netlify app on GitHub" y dale acceso a ese repo.
2. Netlify lee `netlify.toml`: sin comando de compilación y publica la raíz. Rama: `main`. No cambies nada.
3. En **Project name** escribe `rafa-estudio-estadio` y pulsa **Deploy**. Si no te pidió el nombre, cámbialo como en el paso 5 de A1.
4. Listo: `https://rafa-estudio-estadio.netlify.app`. Cada push a `main` la vuelve a publicar sola.

## 3. Opción B: GitHub Pages

Dirección: `https://dannyrafaelfree-beep.github.io/rafa-estudio-estadio/`

En GitHub Pages la dirección sale del nombre del repo, así que el repo tiene que llamarse `rafa-estudio-estadio`. Necesita el repo público (sección 1, paso 2).

1. **Renombra el repo** de `Rafa` a `rafa-estudio-estadio`: **Settings → General → Repository name** → `rafa-estudio-estadio` → **Rename**.
   Con la terminal: `gh repo rename rafa-estudio-estadio --repo dannyrafaelfree-beep/Rafa --yes`
   Después, en tu computadora: `git remote set-url origin https://github.com/dannyrafaelfree-beep/rafa-estudio-estadio.git` (GitHub redirige el nombre viejo, pero así queda limpio).
2. **Activa Pages:** **Settings → Pages → Build and deployment → Source: Deploy from a branch** → Branch: `main`, carpeta `/ (root)` → **Save**.
   Con la terminal: `gh api -X POST repos/dannyrafaelfree-beep/rafa-estudio-estadio/pages -f "source[branch]=main" -f "source[path]=/"`
3. Espera 1 o 2 minutos (en **Actions** aparece "pages build and deployment"). La página queda en `https://dannyrafaelfree-beep.github.io/rafa-estudio-estadio/`. Desde ahí, cada push a `main` la vuelve a publicar sola.

## 4. Opción C: Vercel

Dirección: `https://rafa-estudio-estadio.vercel.app`

En Vercel tampoco hace falta renombrar el repo. Sí necesita el repo público (sección 1, paso 2).

1. Entra a https://vercel.com/signup, elige el plan **Hobby** (gratis) y **Continue with GitHub**.
2. Ve a https://vercel.com/new → **Import Git Repository** → elige `Rafa` → **Import**. Si no aparece, pulsa "Adjust GitHub App Permissions" y dale acceso a ese repo.
3. En **Project Name** escribe `rafa-estudio-estadio`.
4. **Framework Preset: Other.** Deja vacíos Build Command y Output Directory. Pulsa **Deploy**.
5. Revisa la dirección. Si `rafa-estudio-estadio.vercel.app` estaba libre, ya es esa. Si Vercel le agregó algo (por ejemplo `rafa-estudio-estadio-abc123.vercel.app`): **Settings → Domains → Add Domain** → `rafa-estudio-estadio.vercel.app` (o `rafa-estudio-estadio-2026.vercel.app` si está ocupado) → **Add**.
6. Cada push a `main` la vuelve a publicar sola.

Si sale **"Deployment blocked"** o **"Git author … must have access"**: el repo sigue privado. Hazlo público y vuelve a desplegar: **Deployments → ⋯ → Redeploy**.

## 5. Comprobar que funciona

1. Abre la dirección. Debe salir la portada y, al entrar, la escena 3D. Pruébala también en el celular.
2. Abre la consola del navegador (clic derecho → Inspeccionar → Console): no debe haber errores, salvo quizá un 404 de `favicon.ico`, que no importa.
3. Desde la terminal (cambia la dirección por la tuya; termina en `/`):

```bash
URL=https://rafa-estudio-estadio.netlify.app/
curl -sI "$URL" | head -1                         # debe decir 200
curl -sI "${URL}js/main.js" | head -1              # también 200
```

## 6. Después de publicar, o si cambias la página

1. En `README.md`, cambia la línea `**Página publicada:** pendiente` por la dirección real.
2. En GitHub, en la portada del repo, pulsa el engranaje junto a **About** → **Website** → pega la dirección → **Save**.
3. Si cambiaste la página, **vuelve a generar `subir-a-netlify.zip`** para que no quede viejo:

```bash
rm -f subir-a-netlify.zip && zip -r subir-a-netlify.zip index.html css js gpu-benchmarks
```

   En Windows: selecciona `index.html`, `css`, `js` y `gpu-benchmarks` → clic derecho → **Comprimir en archivo ZIP** → nómbralo `subir-a-netlify.zip`.

4. Sube los cambios:

```bash
git add README.md subir-a-netlify.zip
git commit -m "Actualiza la página publicada"
git push
```

## Problemas frecuentes

| Qué pasa | Qué hacer |
|---|---|
| Netlify Drop muestra "Page not found" | Arrastraste una carpeta que no tiene `index.html` directo adentro. Arrastra la carpeta `subir-a-netlify` que sale al descomprimir. |
| GitHub Pages da 404 | Espera 2 minutos. Revisa que **Settings → Pages** diga "Your site is live" y que el flujo de **Actions** esté en verde. |
| La página sale en blanco | Si la abriste con doble clic, usa `node server.mjs`. Si es online, revisa en la consola que cargue Three.js desde unpkg.com. |
| Una imagen o archivo da 404 solo online | El servidor distingue mayúsculas: `Foto.png` y `foto.png` son distintos. El nombre en el código debe ser idéntico al del archivo. |
| "Name already taken" en Netlify o Vercel | Usa `rafa-estudio-estadio-2026` o agrega tu apellido. Que siga llevando tu nombre. |
| Vercel: "Git author … must have access" | El repo es privado. Hazlo público y vuelve a desplegar. |
