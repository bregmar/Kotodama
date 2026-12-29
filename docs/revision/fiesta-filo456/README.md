# Fiesta · Katanas en la feria

Busca «katana» en Minijuegos. Hay tres modalidades.

- **Grupo** · Katana en la feria, para dos, tres o cuatro participantes.
- **Duelo** · Duelo de katanas, con campos iguales para ambos participantes y empate si coinciden las puntuaciones.
- **Premio** · La katana del frutero. Con 21 puntos se alcanza el premio sencillo y con 42 el mayor, según los umbrales de Fiesta.

## Cómo se juega

Durante diez tandas se lanzan dos frutas a la vez. Se desliza el dedo sobre el propio campo o se pulsa el botón para cortar por la línea señalada. Un corte vale 2 puntos por una fruta o 6 si alcanza dos. Cuando ambas coinciden con la línea, aparece «¡Doble!». El amuleto morado con una X anula el corte completo y resta 3 puntos sin bajar de cero. Cada tanda da dos oportunidades.

Se dibujaron en código la feria, los farolillos, el monte Fuji, el amuleto, la katana, la sandía, la mandarina mikan y el melocotón con su interior. La demostración utiliza la física y el dibujo reales y se puede pausar. El viento del corte y las respuestas se sintetizan con el motor de Fiesta. El arte se mantiene local y funciona sin vídeo ni recursos nuevos de terceros.

## Antes y después

Catálogo de la rama con y sin los tres registros activados.

| Antes | Después |
|---|---|
| ![Búsqueda anterior](catalogo-antes.jpg) | ![Nuevas entradas](catalogo-despues.jpg) |

![Ejemplo de doble corte y reglas](previa.jpg)

![Grupo a cuatro](tablet.jpg)

| iPhone vertical | Duelo en iPad |
|---|---|
| ![390 × 844](movil.jpg) | ![820 × 1180](duelo.jpg) |

![Grupo en iPhone horizontal](horizontal.jpg)

![Corte en la casilla de premio](premio.jpg)

![Final de grupo](final.jpg)

## Verificación

`node tools/fiesta-filo456.js` comprueba 16 combinaciones de resolución y jugadores, el corte doble por segmentos, penalización, tiempo entre tajos, límites por tanda, empates y umbrales. Se reprodujeron 750 partidas de CPU con las mismas pulsaciones enviadas a un jugador humano simulado. Los resultados de cada tanda coincidieron. Medias por dificultad de 21,78, 28,06 y 50,64 puntos sobre 60.

Chromium con catálogo y previa de la app. Partidas aisladas con reloj acelerado, participantes de prueba, deslizamientos y pulsaciones simulados, audio desactivado y controles de salida. Quedan por probar en equipos físicos el tacto simultáneo, los mandos Bluetooth, el sonido, la emisión y Safari.
