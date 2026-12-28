# Tres viajes secretos en Fiesta

Cada viaje se descubre una vez por partida. El primer jugador humano que empiece su turno con el requisito cumplido decide el desenlace para todos. En las partidas de exhibición decide la CPU. Se usa el menú de elección de Fiesta con dos botones táctiles o cruceta y confirmación. Quedan disponibles los objetos, la tirada y la visita habitual de las estrellas.

## Kinkaku-ji

Las tres primeras llegadas a casillas azules cuentan entre todos. El contador muestra una carpa en cada llegada. Con las tres, el lago refleja el pabellón y se puede cruzar la superficie. Abajo esperan una perla que protege a cada persona de una casilla roja y un cofre con dos fichas para cada jugador. Si todos tienen ya protección, solo se ofrece el premio de fichas.

| Vista | Antes | Después |
|---|---|---|
| iPad horizontal | ![Tablero dorado](espejo-antes-1180.jpg) | ![Tres carpas y pabellón bajo el agua](espejo-despues-1180.jpg) |
| iPad vertical | [Tablero](espejo-antes-820.jpg) | [Pabellón](espejo-despues-820.jpg) |
| iPhone vertical | [Tablero](espejo-antes-390.jpg) | [Pabellón](espejo-despues-390.jpg) |

## El último tren de Shibuya

Desde la ronda 6 de 10, en el andén nocturno se ve el billete del sol o de la luna. Dentro del tren hay que recordar el símbolo y escoger su vagón. Con movimiento reducido la pista se mantiene durante la elección. Si se acierta, cada jugador recibe dos fichas. El tren descubre la Bahía de las medusas o el Puerto de los faroles según la semilla de la partida.

| Vista | Antes | Después |
|---|---|---|
| iPad horizontal | ![Cruce de Shibuya](nocturno-antes-1180.jpg) | ![Vagones del último tren](nocturno-despues-1180.jpg) |
| iPad vertical | [Tablero](nocturno-antes-820.jpg) | [Vagones](nocturno-despues-820.jpg) |
| iPhone vertical | [Tablero](nocturno-antes-390.jpg) | [Vagones](nocturno-despues-390.jpg) |

## Chūreitō y el monte Fuji

Desde la ronda 2 de 10, la erupción de pétalos ofrece dos caminos. El jugador decide si abrir primero el de la cascada o el de la pagoda. Durante dos rondas todo el grupo puede cruzar por el primer atajo. Después se abre el otro durante dos rondas. El paso entre los extremos consume un movimiento y funciona también con el tablero en sentido inverso.

| Vista | Antes | Después |
|---|---|---|
| iPad horizontal | ![Tablero del Fuji](floracion-antes-1180.jpg) | ![Elección entre cascada y pagoda](floracion-despues-1180.jpg) |
| iPad vertical | [Tablero](floracion-antes-820.jpg) | [Erupción de pétalos](floracion-despues-820.jpg) · [Pasarela en el tablero](floracion-puente-820.jpg) |
| iPhone vertical | [Tablero](floracion-antes-390.jpg) | [Erupción de pétalos](floracion-despues-390.jpg) |

## Comprobaciones

Las imágenes proceden de Chromium con WebGL por software en tamaños de ventana de 1180 × 820, 820 × 1180 y 390 × 844. El tablero se prepara con cuatro jugadores y los requisitos cumplidos. Se detiene el reloj de la escena en el mismo punto para comparar tamaños. Antes se ve el turno normal porque no existía este viaje. Después se ve lo que aparece antes de tirar el dado. Se probó también la elección por toque y la vuelta al tablero. No se ha medido rendimiento en un iPad físico ni probado un mando Bluetooth real.

- `node tools/fiesta-pasajes.js` prueba 30 recorridos y 714 cuadros con ambas opciones, CPU, prioridad humana, movimiento reducido, rescate, salida anticipada, premios, cambios de orientación, devolución del personaje, liberación de recursos y reconstrucción de rutas desde el guardado.
- También se ejecutaron las pruebas de `fiesta-sendas`, `fiesta-pelicula`, `fiesta-visitas`, `fiesta-isla`, `fiesta-viajes` y `fiesta-despertar` en `tools/`.
- Los modelos y efectos se dibujan en código. Se reutilizan los recursos del proyecto, el mismo renderer y el menú con pausa de las visitas. Si ya se perdió el contexto gráfico, se conserva la decisión con el menú sin construir el escenario del viaje.
