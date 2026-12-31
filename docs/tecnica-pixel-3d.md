# Pixel art desde 3D con luz en vivo

Pedido de Mario, 2026-12-31. Primero para los juegos pixelados de Shibuya (`fiesta-arcade*.js`, `fiesta-pixel*.js`). Más adelante, para el RPG. Sale de un video sobre cómo se animó *Dead Cells*. Del juego se toma el método, nunca sus imágenes.

**Estado:** la cabina y el módulo de luz funcionan en `tools/cabina-pixel/`. El primer piloto de Shibuya está en el tablero y en Pozo de luna. Los otros 34 juegos conservan su arte.

![Izquierda, dibujo actual. Derecha, la técnica.](../tools/cabina-pixel/muestra/comparacion.png)

## Qué explica el video

Se leyó por imagen y subtítulos, sin audio.

1. **Muñeco 3D tosco sobre un dibujo.** Se dibuja el personaje en pixel art y encima se arma un muñeco 3D con huesos. Va sin detalle fino, porque en el juego mide 50 píxeles y no se vería.
2. **Foto chiquita y sin suavizar.** Un programa retrata cada pose a tamaño de sprite, con el suavizado apagado. El borde queda en escalera y ya parece pixel art.
3. **La luz la pone el juego.** Cada foto sale con una gemela de colores raros, el mapa de normales, que guarda hacia dónde mira cada píxel. Con ella el juego sombrea solo cuando la luz se mueve.
4. **Pocas poses.** Los cuadros de relleno van antes o después de cada pose clave, nunca en medio. El golpe salta de la carga al impacto y un destello tapa el hueco. Si un arma debe pegar más rápido, se corren las poses y se sacan las fotos otra vez.

Además, las piezas y animaciones de un personaje sirven para el siguiente.

## Cómo queda en Kotodama

Ya tenemos los muñecos (`img/fiesta/pj3d/*.glb`), sus huesos y sus animaciones (`fiesta-anim.js`). La cabina original se conserva para prototipos.

| Paso | Archivo |
|---|---|
| Qué poses, en qué instante y cuánto duran | `tools/cabina-pixel/guion.json` |
| Fotos de color y de normales | `tools/cabina-pixel/cabina.html`, `cabina.js`, `hornear.js` |
| Dibujar, iluminar y destello, en canvas 2D | `tools/cabina-pixel/pixel3d.js` |
| Muestra con farol móvil | `tools/cabina-pixel/demo.html` |

```bash
node tools/cabina-pixel/hornear.js /tmp/hojas samurai kitsune   # sin nombres: los 23
python3 -m http.server 8000   # http://localhost:8000/tools/cabina-pixel/demo.html
```

Necesita Playwright con Chromium. Los 23 tardan menos de un minuto. Por personaje salen `<pj>-color.png`, `<pj>-normal.png` y `<pj>.json`, unos 110 KB en total.

### Decisiones de la cabina

- Celda de 64×64, pies en (32,60), 44 píxeles de alto. Es el mismo alto de `F.pintar`, así que `alto=22` dibuja 1:1 en el lienzo 640×376 y `alto=44` a 2×. Otras alturas deforman el píxel.
- `antialias:false` y `setPixelRatio(1)`. La textura sí se filtra: si no, el detalle parpadea.
- Color sin luces, para no sumar dos sombras. Paleta única de 24 colores por personaje: evita que los tonos bailen entre cuadros.
- Contorno de 1 píxel `#1a1338`, el del arcade. En la normal vale 0,0,0, que significa «no iluminar». Los ojos usan la misma marca.
- Los ojos se retocan solos, en el punto que ya mide `caras.js`. A 44 píxeles la textura los volvía una mancha.
- La luz se redondea a 16 rumbos, 4 fuerzas y 4 escalones de sombra. Cada resultado se guarda, con un tope de 160 cuadros.

### Usar el módulo

```js
await PIXEL3D.cargar('samurai', 'img/fiesta/pixel3d/');   // false si falta: seguir con F.pintar
const luz={x:.6,y:.5,z:.55,color:[255,205,130],fuerza:.8,ambiente:[128,118,178]};
const q=PIXEL3D.pintar(ctx,'samurai',x,y,44,'golpe',segundosDesdeQueEmpezo,1,luz);
if(q&&q.pega>=0)PIXEL3D.destello(ctx,x+13,y-22,30,q.pega);
```

`x,y` de la luz van del personaje a la luz, con `y` hacia arriba. En `idle`, `correr` y `ganar` el tiempo es el reloj del juego. En `golpe`, `lanzar`, `saltar` y `perder` son los segundos desde que empezó el gesto.

## Piloto de Shibuya

Ejecutar `node tools/cabina-pixel/shibuya.cjs` para hornear las vistas de 21 personajes, con Chromium instalado en Playwright o con CHROMIUM apuntando al ejecutable. La celda de 96 × 84 permite abrir las alas sin cortar las puntas. El frontal, las diagonales, el perfil y la espalda comparten paleta. Se reflejan las vistas laterales para completar los ocho rumbos.

En cada archivo s1 se guardan metadatos JSON, paleta, índices y píxeles opacos de 32 bits. Para tvOS esto evita leer las dos texturas completas con getImageData. Al cambiar los datos, cambiar el prefijo de la versión. La opción kFzPixel3d con valor 0 desactiva el piloto.

Verificar con `node tools/cabina-pixel/verifica.cjs` y `node tools/cabina-pixel/prueba-shibuya.cjs`. Las imágenes de referencia están en docs/revision/shibuya3d.

## Plan original del arcade de Shibuya

1. Copiar `pixel3d.js` a la raíz como `fiesta-pixel-3d.js`, después de `fiesta-pixel-reparto.js` en `index.html`, y correr `python3 tools/hacer-fiesta-japon.py`.
2. Hornear en `img/fiesta/pixel3d/`. Si luego cambia una hoja, cambiarle el nombre: esa caché no se borra.
3. Envolver `G.FZ_PIXEL.pintar`: con hoja y pose, `PIXEL3D.pintar`; si no, el dibujo de hoy. Cargar solo a quienes juegan, antes de empezar, y llamar `soltar()` al salir del salón. Apagado con `localStorage.kFzPixel3d='0'`.
4. Dar el tiempo propio del gesto. Hoy casi todas las llamadas pasan `A.t`, el reloj general: con eso `saltar` y `perder` se quedarían en el último cuadro. Guardar en el jugador cuándo cambió de pose y restarlo.
5. Poner una luz por juego según su fondo (`paletas` en `fiesta-arcade.js`): luna fría en `noche`, farol en `mina`, sol bajo en `alba`. Empezar por la mina, donde la luz se mueve.
6. Usar `golpe` y `lanzar` donde el juego ya tiene un impacto, con el destello sobre `pega`. La física, los choques y los puntos no cambian.
7. Probar primero un juego, con capturas antes y después para Mario. Si le gusta, seguir con los otros 34.

### Lo que falta o hay que mirar

- **Tanuki** no tiene estas animaciones (usa `tanuki-host.js`) y la cabina avisa que falla. **Hakuryū** vuela y se sale de la celda. Los dos necesitan su propia toma. Mientras, usan el dibujo actual. No subir la hoja de Hakuryū que sale hoy.
- Fénix, Kitsune y Kappa rozan el borde en algún cuadro: ampliar `celda` o ajustar `escala`.
- `atento` y `alivio` no están en el guion. Sin hoja usan el dibujo actual y se notaría el cambio de estilo: añadirlas antes de activar un juego que las use.
- El brazo se ve poco en `golpe`. El avance del cuerpo (`mueve`) y el destello ayudan. Mejor aún: subir el arco del brazo o dar un arma en la mano.
- `giros`, `escala` y `propias` en `guion.json` permiten corregir un personaje sin tocar a los demás.
- **Apple TV:** falta medir. Su motor no acelera JavaScript, así que los cuadros iluminados de una luz fija conviene prepararlos antes de empezar. Correr `bash apple/FiestaNativa/Exportar/revisa.sh`; `Exportar/pixel.py` cambia estos archivos por texto exacto.

## Más adelante, el RPG

No tocarlo hasta que Mario lo pida. El módulo no depende de la Fiesta. Los héroes del RPG son cuadros de 72×72 y más detallados (`rpg-heroes-px.js`): copiar `guion.json` a uno propio con celda y `alto` mayores, y comparar antes de cambiar nada, porque allí el dibujo actual puede ganar. Lo más útil será la luz en vivo para fuego, rayos y mazmorras, y la regla de pocas poses para los ataques.
