# Fiesta · La llegada al torii en Carrera de Mikoshi

En la carrera de dos contra dos el pilar delantero caía en plena calle. Desde un costado podía ocultar a la pareja entera. La llegada conserva los 140 m, el límite de 42 s y el desempate al milisegundo.

## Cambios

- `fiesta-eq-mikoshi.js` sitúa cada poste a tres metros del centro del carril más próximo y alinea el torii con la línea a cuadros. Al acercarse de lado se desvanece el poste más cercano con su farol. En vertical se ven los dos pilares a los lados de la calle.
- `fiesta-eq-mikoshi.js` y `fiesta-equipos.js` separan a los portadores al soltar las varas. El santuario se apoya en sus patines y los personajes se vuelven hacia el público. Una vez decidido el resultado, se desactivan los turnos y las penalizaciones. En un empate ambos equipos saludan.
- `fiesta-equipos.css` y `fiesta-eq-mikoshi.js` mantienen a los cuatro personajes en la barra, iluminan el siguiente turno y muestran la cadena de cuatro pasos. En Marcha de los arces se encienden hojas y se anuncia el impulso doble. Equivocarse interrumpe la cadena también para la computadora.
- `tools/fiesta-torii463.js` comprueba las holguras del paso y el cierre con las mallas de la carrera y un volumen reservado de 1,90 m de ancho y 2 m de alto por portador.

## Antes y después

Capturas de Chromium con WebGL del mismo minijuego, con dos parejas automáticas y la carrera adelantada hasta sus últimos diez metros. El ritmo de los relevos y la pareja ganadora pueden variar entre tomas.

### Llegada horizontal · 1180 × 820

![Antes del ajuste en horizontal](./ipad-meta-antes.jpg)
![Después del ajuste en horizontal](./ipad-meta-despues.jpg)

### Celebración horizontal · 1180 × 820

![Antes del ajuste al celebrar](./ipad-cierre-antes.jpg)
![Después del ajuste al celebrar](./ipad-cierre-despues.jpg)

### Llegada vertical · 390 × 844

![Antes del ajuste en vertical](./iphone-meta-antes.jpg)
![Después del ajuste en vertical](./iphone-meta-despues.jpg)

## Comprobación

- `node tools/fiesta-torii463.js` cubre 36 llegadas con victoria de cada equipo y empate, las dos ediciones y cuatro tamaños de pantalla. Se comprobaron 9 344 cuadros simulados a 30, 60 y 120 Hz.
- Pasaron también `fiesta-juegos-encuadre.js`, `fiesta-equipos-cierre.js`, `fiesta-remates-grupo.js` y `fiesta-ediciones453.js` en `tools/`.
- Pendiente en iPhone e iPad físicos comprobar la visibilidad de los cuatro turnos con controles táctiles, la celebración con mando y la fluidez de una carrera completa en Safari.
