# Fiesta · Ritmo familiar y segunda cámara en duelos ajustados

## Qué cambia

- **Antes de jugar**. En `fiesta-previa.js`, `fiesta-previa.css` y `fiesta-como.js` completé nueve fichas y cuatro pistas. Las fichas indican la dificultad de cada rival automático y la revisan si cambia la ayuda del perfil.
- **Ritmo opcional**. En `fiesta-ritmo.js` y `fiesta.js`, el velocímetro permite elegir Normal o Suave. La elección sirve para ensayar y jugar. Vuelve al ritmo original al presentar el siguiente juego. Suave multiplica por 0,84 el paso de la simulación compartida. Los cronómetros que miden milisegundos reales, las locuciones y las bonificaciones conservan sus reglas.
- **Salón Arcade**. En `fiesta-arcade-sala.js` y `fiesta-arcade.css`, se cambia de ritmo tocando el botón, con el hombro izquierdo del mando o pulsando R durante la guía. Se conserva la física de 60 pasos por segundo simulado. Si el perfil tiene activada la ayuda, baja un nivel la CPU rival y los compañeros mantienen el suyo. Cada retrato muestra cuánto se acaba de sumar o perder. Los tantos seguidos se agrupan y la demo queda fuera del recuento.
- **Último lance**. En `fiesta-minis.js`, `fiesta-minis-hane.js` y `fiesta-minis-vs.js`, una segunda cámara sigue el papel al aterrizar con un margen de un punto o menos, el volante del 3 a 2 o los trompos en un final reñido. Interpola hasta 30 poses por pieza en 1,12 segundos. Sustituye la repetición plana de ese lance y respeta movimiento reducido, ahorro, recuperación y el interruptor de repeticiones. La pasada visual no lee controles ni resuelve la física o el resultado.
- **Memoria móvil**. En `fiesta-previa.js`, cada uno de los 16 cuadros de la tira normal pasa de un máximo de 94 000 a 65 536 píxeles en móvil. El límite de escritorio se conserva.

## Pruebas y límites

- `node tools/fiesta-juegos461.js` valida ficha, pista, entrada normal y suave, ayuda y restauración tras un error en los 83 registros convencionales mediante un sustituto del bucle de juego. Compara 174 partidas del simulador de los 35 Arcade en 87 combinaciones de plazas con las mismas órdenes y semilla. Coinciden pasos y puntos. Comprueba ocho encuadres con Three.js y la salida al interrumpir o activar el ahorro.
- `node tools/fiesta-toma.js` comprueba limpieza y el nuevo límite móvil en cuatro proporciones. También pasaron las pruebas de controles, invitados, duelos, equipos, cinemáticas, reacciones y variantes. `tools/fiesta-arcade456.js` completó 261 rondas automáticas.
- `python3 tools/fiesta-juegos-cpu.py --ritmo-suave` usa Chromium a 1180 × 820 con tiempo adelantado, dibujo 3D simplificado, sin voces y una plaza humana simulada. Hubo segunda cámara en Trompos y en Hanetsuki al acabar 3 a 2. Aviones terminó 8 a 6 y omitió el contraplano. Los tres terminaron sin errores de consola ni restos de mandos en la interfaz.
- Las capturas comparan componentes reales contra `4c3a3561` a tres tamaños de pantalla. Queda comprobar en familia el ritmo y la claridad, la respuesta de los mandos físicos y la estabilidad en Safari durante una partida larga.

## Antes y después

### Carpas al viento · iPhone vertical

Antes | Después
--- | ---
![Antes](./carpas-390-antes.jpg) | ![Después](./carpas-390-despues.jpg)

### Carpas al viento · iPad apaisado

Antes | Después
--- | ---
![Antes](./carpas-1180-antes.jpg) | ![Después](./carpas-1180-despues.jpg)

### Carpas al viento · iPad vertical

Antes | Después
--- | ---
![Antes](./carpas-820-antes.jpg) | ![Después](./carpas-820-despues.jpg)

### Ámbar bajo tierra · iPhone vertical

Antes | Después
--- | ---
![Antes](./minas-390-antes.jpg) | ![Después](./minas-390-despues.jpg)

### Ámbar bajo tierra · iPad apaisado

Antes | Después
--- | ---
![Antes](./minas-1180-antes.jpg) | ![Después](./minas-1180-despues.jpg)

### Ámbar bajo tierra · iPad vertical

Antes | Después
--- | ---
![Antes](./minas-820-antes.jpg) | ![Después](./minas-820-despues.jpg)

### Mural de las mareas · iPad apaisado

Antes | Después
--- | ---
![Antes](./puntaje-1180-antes.jpg) | ![Después](./puntaje-1180-despues.jpg)
