# AGENTS.md — Guía para agentes de código (Codex, Claude y otros)

Lee esto completo antes de tocar código. El dueño del proyecto (Mario) escribe en español; responde y escribe mensajes de commit/PR en español.

## Qué es Kotodama

Kotodama (言霊) es una PWA familiar, en español, para aprender idiomas jugando (japonés e inglés como idiomas principales; se aprende desde español o inglés como base). La usan dos adultos en iPhone y tres niños de 8 a 12 años en iPad. Se publica en GitHub Pages: https://bregmar.github.io/Kotodama/ y se instala con «Agregar a inicio» en iOS. Funciona sin internet una vez instalada.

Dentro hay varios juegos que premian la práctica del idioma:

- **Lecciones y Camino** (app.js, core.js, core2.js, content*.js, world.js, camino-fuji.js, gramatica.js, kanji.js): práctica diaria, pronunciación con micrófono, repetición espaciada, goshuin (sellos de templo) como logros.
- **Fiesta Kotodama** (fiesta*.js): juego de tablero 3D estilo party game de consola con 7+ tableros de templos japoneses, ~70 minijuegos, duelos, tienda, cinemáticas, hasta 4 jugadores con controles PS5/Xbox/Switch en un iPad.
- **RPG «Kotodama: El Nombre del Silencio»** (rpg-*.js): RPG en pixel art de alta calidad (referencia de estilo: Sea of Stars / Unicorn Overlord), peleas por turnos con golpe a tiempo, mapa del mundo, ciudades, mazmorras.
- **Arena** (arena*.js): batallas por turnos con 50 criaturas coleccionables.
- **Juegos de mesa** (parchis.js, domino.js, chess*.js, liar.js).

No hay build: son archivos JS/CSS planos que se cargan en orden desde `index.html`. No hay npm, bundler ni framework. Todo es JavaScript del navegador con variables globales (`K`, `G`, `P`, `THREE`).

## Reglas de estilo de Mario (obligatorias)

1. **Nada de emojis, todo premium.** Ningún emoji visible en la interfaz ni en los juegos. Usa íconos SVG dibujados en código, piezas 3D o pixel art. Estética de videojuego de consola (Nintendo Switch 2 / Mario Party / Sea of Stars), nunca de página web.
2. **Arte propio.** Las imágenes de referencia (CraftPix, Sea of Stars, Mario Party, etc.) son solo inspiración de calidad y estilo: **no copies, calques ni incluyas sprites, modelos, texturas, música ni sonidos de paquetes comerciales o con licencia**, ni personajes o escenarios de juegos existentes. Se permite: arte hecho en código (canvas, SVG, shaders, geometría three.js), pixel art pintado por código, y recursos CC0 ya presentes en el repo (por ejemplo las animaciones Quaternius de img/fiesta/anim/). Si agregas un recurso CC0 nuevo, anota su origen y licencia en el PR.
3. **Movimiento con vida.** Animaciones fluidas con anticipación, rebote, squash & stretch, partículas y cámara que acompaña. Cada botón con respuesta (tacto.js: rebote, vibración, sonido).
4. **iPad y iPhone primero.** Debe verse y jugarse bien en iPad (horizontal y vertical) y en iPhone. Botones grandes para niños, nunca tapar la acción. También con control Bluetooth (gamepad.js; botones en posición Nintendo: X arriba, Y izquierda, A derecha, B abajo).
5. **Textos en español** (los niños leen español); nombres japoneses cuando aportan cultura.

## Límites técnicos importantes

### three.js recortado (`vendor/three.js`)
Es un bundle recortado. Solo existe lo que aparece en `window.THREE={...}` al final del archivo. Hoy incluye, entre otros: WebGLRenderer, WebGLRenderTarget, HalfFloatType, Scene, PerspectiveCamera, Group, Object3D, Mesh, InstancedMesh, Sprite, Points, Line, geometrías Plane/Circle/Sphere/Cylinder/Cone/Torus/Icosahedron/Ring/Box, BufferGeometry, **Float32BufferAttribute**, MeshStandardMaterial, MeshBasicMaterial, MeshPhongMaterial, ShaderMaterial, SpriteMaterial, PointsMaterial, ShadowMaterial, LineBasicMaterial, luces Ambient/Directional/Hemisphere/Point, Fog/FogExp2, TextureLoader, CanvasTexture, Color, Vector2/3, Quaternion, Matrix4, Box3, Sphere, MathUtils, Clock, AnimationMixer, LoopRepeat, GLTFLoader, MeshoptDecoder.

**No existen**: BufferAttribute (usa Float32BufferAttribute), MeshPhysicalMaterial, Euler, KeyframeTrack, AnimationClip (copia el constructor de un clip existente), DodecahedronGeometry, Texture (usa `Object.getPrototypeOf(CanvasTexture.prototype)`), EffectComposer ni addons. Revisa la lista antes de usar algo. No reemplaces el bundle por three.js completo sin hablarlo (peso y parches propios: GLTFLoader usa TextureLoader en vez de ImageBitmap porque iOS perdía texturas).

### Presupuesto de rendimiento (iPad)
- Apunta a 60 fps en iPad; fiesta-look.js apaga el posproceso si baja de 33 fps.
- Tableros: mantener draw calls en ~400-900. Junta piezas en una malla con vertex colors e instancia (InstancedMesh) lo repetido.
- **Nunca agregues ni quites luces a mitad de partida** en el tablero (recompila decenas de materiales y se traba).
- **Memoria GPU**: cada minijuego crea su escena con `st.newScene()` y `Stage.setScene` la libera. Si creas un renderer propio, al salir llama `dispose()` y `forceContextLoss()`. iOS cierra la pestaña si la memoria crece. Comprueba que el número de geometrías vuelve a su valor tras salir (≈245 tras cada minijuego).
- Tope de píxeles del renderer ~3.2 M (pxRatio limitado).
- Los personajes de la Fiesta se memorizan (PJ_MEMO en fiesta.js, `C._memo` en caras.js, `A._memo` en fiesta-anim.js); si cambias el re-pesado o morphs, respeta el memo.
- Nunca `arr.splice(arr.indexOf(x),1)` sin comprobar `-1`.
- Pixel art del RPG: canvas 2D con píxeles nítidos (`imageSmoothingEnabled=false`), escala entera.

### Publicación y caché
- `version.json` (`{"v": N}`) y `const C = 'kotodama-vN'` en `sw.js` deben coincidir. **Los sube solo quien publica**.
- `sw.js` lee los scripts de `index.html` solo; un script nuevo solo se agrega a `index.html`. **El archivo debe existir en el mismo commit antes de listarlo** en index.html (si no, el service worker falla al instalar y la app se rompe sin internet).
- Imágenes, modelos y sonidos van a la caché `kotodama-media`, que no se borra entre versiones. Si cambias un archivo de media, cámbiale el nombre (p. ej. `-v2`) para que los aparatos lo bajen de nuevo.
- No quites `latest()`, `bust`, `inject` ni `codeSameVer` de sw.js.
- No pongas claves ni tokens en el código (se escriben en el Panel de padres de cada aparato).

## Mapa de archivos clave

### Fiesta (party game 3D)
- `fiesta.js`: núcleo (Stage, escenas, turnos, personajes `pjMon`/`pjFix`, ganchos `G.FZ_SCENE[id] = {ground, decor, event}`).
- Tableros: `fiesta-boards.js` (datos e íconos `G.FZ_ICO`), `fiesta-scene.js` (tableros 1-3, `G.FZ_TK`), `fiesta-scene2.js` (4-6), `fiesta-shibuya.js`, `fiesta-nara.js`, `fiesta-noche.js` (mapas de noche), `fiesta-templos.js`, `fiesta-pulido.js`, `fiesta-marcas.js`, `fiesta-mecanica.js`, `fiesta-edges.js`.
- Efectos y look: `fiesta-fx.js` (`G.FZ_FX`: agua, pasto, hojas, aves…), `fiesta-fx2.js` (`G.FZ_FX2`: templos, árboles, techos), `fiesta-look.js` (`G.FZ_LOOK`: posproceso, rim light, material peluche), `fiesta-escena.js`, `fiesta-paisaje.js`, `fiesta-paisaje2.js`, `fiesta-lujo.js`.
- Personajes y animación: `img/fiesta/pj3d/*.glb` (Meshy, riggeados), `fiesta-anim.js` (`G.FZ_ANIM`: animaciones CC0 retargeteadas + clips en código), `fiesta-rig.js`, `caras.js` (expresiones), `tanuki-host.js` (anfitrión Tanuki), `fiesta-gente.js`, `fiesta-aves.js`, `fiesta-caballo.js`.
- Momentos del tablero: `fiesta-dado.js`, `fiesta-dados.js`, `fiesta-portal.js`, `fiesta-estrella.js`, `fiesta-tienda.js`, `fiesta-premio*.js`, `fiesta-ruleta.js`, `fiesta-salida.js`, `fiesta-final.js`, `fiesta-cuadros.js` (diálogos), `cine.js` (cara a cara anime), `transiciones.js`.
- Selección y pantallas: `fiesta-sel.js`, `fiesta-previa.js`, `fiesta-como.js`, `fiesta-resultados.js`.
- Minijuegos: `fiesta-minis*.js`, `fiesta-eq-*.js` (por equipos), `fiesta-solo-*.js`.
- Controles: `gamepad.js` (mandos Bluetooth en la Fiesta), `fiesta-mando.js`, `fiesta-sel-pad.js`, `pausa.js`, `fiesta-live.js` (pantalla central + teléfonos).
- Música y voz: `musica.js`, `voces.js`, `snd/`.

### RPG pixel art
- `rpg-pixel.js` (pintor `Px` con rampas de 5 tonos, personajes base), `rpg-heroes-px.js` (11 héroes, 9 poses), `rpg-malos.js`, `rpg-jefes.js`, `rpg-fondos.js` (fondos de pelea).
- Pelea: `rpg-pixel-pelea.js` (`K.rpgPx.battle`, aro de golpe a tiempo, ganchos `K.rpgPx.ULT`, `K.rpgPx.COMBO`, `K.rpgPx.BOSS` — no los quites), `rpg-clases.js`, `rpg-balance.js`, `rpg-cine.js` (definitivos con video `img/rpg/vid`).
- Mundo: `rpg-mapa.js`, `rpg-mapa-ciudad.js`, `rpg-mapa-pueblos.js`, `rpg-mapa-templos.js`, `rpg-mapa-caras.js` (vista giratoria R1/R2), `rpg-casas.js`.
- Historia y juego: `rpg-juego.js` (`K.rpgJ`, guardado `P.rpg`), `rpg-capitulos.js`, `rpg-escenas.js`, `rpg-historia.js`, `rpg-misiones*.js`, `rpg-musica.js`, retratos `img/rpg/caras`.
- Páginas de prueba aisladas: `rpg-pixel.html` (`?auto` pelea sola, `?auto&show` muestra definitivos), `rpg-heroes-px.html` (`?anim`, `?solo=id`), `rpg-malos.html`, `rpg-mapa.html`, `rpg-escenas.html`, `rpg-misiones.html`.

### Resto
- Entrada: `index.html` (orden de scripts), `guard.js` (primero; errores en `localStorage.kErrLog`, `kErrs()` en consola), `app.js`, `inicio.js`, `consola.js`, `titulo.js`.
- Estilos premium compartidos: `premium-ui.css`, `consola.css`, `botones.css`, `tacto.js`.
- Arena: `arena*.js`. Guardado: `guardado.js`. Sin internet: `sw.js`, `offline.js`.

## Cómo probar localmente

```bash
python3 -m http.server 8000
# abre http://localhost:8000/            (app completa)
# o   http://localhost:8000/rpg-pixel.html?auto   (pelea RPG sola)
```

- Prueba en tamaños de iPad (1180×820 y 820×1180) y iPhone (390×844). Con Playwright + Chromium puedes sacar capturas y videos; en contenedores sin GPU (swiftshader) va lento, usa `page.clock` para grabar cuadro a cuadro.
- En localhost el service worker no se registra (es normal).
- Revisa la consola: cero errores. `kErrs()` muestra los errores guardados.
- Después de un minijuego o pelea, vuelve al menú y comprueba que no queden errores ni fugas de memoria GPU.
- `node tools/rpg-sim.js` comprueba el equilibrio del RPG si tocas balance.
- Adjunta al PR capturas o un video corto **antes / después** en iPad e iPhone: Mario decide mirando imágenes.

## Reglas de colaboración (varios agentes trabajan a la vez)

Claude trabaja en paralelo en muchas ramas `claude/*`. Para no pisarse:

1. **Nunca hagas push a `main`.** Trabaja en una rama propia (p. ej. `codex/<tema>`) y abre un Pull Request **sin unirlo**. Mario o Claude lo revisan y publican. Excepción: si Mario te pide publicar en la sesión, une tú el PR siguiendo «Publicar la web».
2. **No subas la versión** (`version.json`, `const C` en `sw.js`) salvo que publiques tú: la sube quien publica.
3. **Antes de empezar, mira los PR abiertos** (`gh pr list` o la pestaña Pull requests) y **no toques los mismos archivos que un PR abierto de Claude**. Si necesitas cambiar un archivo que otro PR toca, hazlo en un archivo nuevo que se cargue después (patrón usado en todo el repo: `fiesta-<tema>.js` que envuelve o extiende funciones de `G`/`K`) o espera a que se una.
4. Prefiere **archivos nuevos y ganchos** a reescribir archivos grandes compartidos (`fiesta.js`, `app.js`, `rpg-pixel-pelea.js`). Cambios mínimos en archivos compartidos.
5. Un script nuevo: créalo, y en el mismo commit agrégalo a `index.html` en el lugar correcto del orden (después de lo que usa). Nunca listes un archivo que no existe.
6. Haz `git fetch origin main` y une main a tu rama antes de abrir el PR; si choca `sw.js`/`version.json`, toma lo de main.
7. Todo lo nuevo con opción de apagado si es pesado (patrón `localStorage.kFzLook='0'`, etc.) y con respaldo si falta un recurso.
8. PR en español: qué cambia, qué archivos, cómo se probó, capturas antes/después.
9. No borres ni renombres funciones globales existentes (`G.FZ_*`, `K.*`): otros archivos dependen de ellas.
10. No agregues dependencias externas, CDNs nuevos ni servicios de pago.

## Publicar la web

Vale para Claude y para Codex, este último solo cuando Mario se lo pide. Una publicación a la vez:

1. `git fetch origin main` y une `main` a tu rama. Si hay un PR abierto que ya sube la versión, espera a que se una.
2. Corre las pruebas de lo que cambiaste en `tools/`. Si tocaste la Fiesta, también `bash apple/FiestaNativa/Exportar/revisa.sh`, que debe terminar en «BIEN». Comprueba que el juego abre sin errores en la consola.
3. Sube la versión: el número de `version.json` en `main` más uno, y el mismo en `const C = 'kotodama-vN'` de `sw.js`.
4. Abre el PR contra `main`. Justo antes de unirlo, vuelve a mirar `main`: si otro publicó entretanto, une `main` otra vez y toma el número siguiente. Nunca `push --force` ni push directo a `main`.
5. Une el PR y comprueba que termina bien «pages build and deployment».
6. Anota en `CODEX-LOG.md` la versión, los archivos, lo probado y lo que no se probó. Si algo salió mal, publica una versión nueva que lo revierta con `git revert`.

Publicar la web no actualiza el Apple TV: ese envío va aparte.

## Apple TV

La Fiesta también es una app nativa de Apple TV que usa estos mismos archivos. Antes de tocar `fiesta*.js`, `cine.js`, `gamepad.js` o `apple/`, lee [apple/FiestaNativa/COORDINACION.md](apple/FiestaNativa/COORDINACION.md): estado, reparto, decisiones de Mario y pendientes. Antes de abrir el PR corre `bash apple/FiestaNativa/Exportar/revisa.sh` (10 segundos, sin Mac) y pon el resultado.

## Técnica pixel desde 3D

Antes de tocar el arte de los juegos pixelados de Shibuya (`fiesta-arcade*.js`, `fiesta-pixel*.js`), lee [docs/tecnica-pixel-3d.md](docs/tecnica-pixel-3d.md): sprites sacados de nuestros modelos 3D, con luz en vivo y pocas poses. La herramienta está en `tools/cabina-pixel/`.

## Privacidad

El repo es público. No escribas nombres completos, datos de los niños, claves, tokens ni correos en código, commits o PRs.
