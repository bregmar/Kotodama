## Cambios

- `fiesta-minis.js` y `games.css` muestran seis estados por jugador, con respaldo de la foto anterior y soporte de movimiento reducido. Los retratos usan los modelos 3D propios de Fiesta, preparados en 18 tiras transparentes de 768 por 128 en `img/fiesta/gestos458/`. No abren otro contexto WebGL. Las tomas se acercan a los rostros y dejan sobresalir orejas y crestas por encima del aro. La gota del susto se coloca en la frente cuando hay referencia de ambos ojos.
- `fiesta-minis-somen.js`, `fiesta-minis-sumo.js`, `fiesta-minis-kendama.js`, `fiesta-minis-shinkansen.js` y `fiesta-patio.js` enlazan los retratos al lanzamiento, la defensa, la frenada, la espera, el premio y los tropiezos de cada jugador.
- `tools/fiesta-medallon458.js` comprueba las 108 poses, la carga tardía y el respaldo. Los botones y el cálculo de puntos se conservan.

## Pruebas

Se completaron los seis juegos en Chromium con cuatro participantes simulados, reloj acelerado y dibujo 3D en instantes de muestra. Sin excepciones, marcadores fuera de pantalla ni controles residuales. Se comprobó Kendama en 390 × 844 con sus cuatro retratos. Las capturas comparan la misma fase de cada prueba. Las decisiones de la CPU pueden variar entre partidas.

Pendiente probar la legibilidad en Safari físico con la familia y evaluar qué otros juegos requieren un retrato adicional.

## Ojos del jabalí

Los fotogramas cuarto y quinto tienen su propio encuadre. En el cuarto, los ojos se humedecen bajo las cejas. En el quinto, la sorpresa conserva la pupila, el ámbar y los brillos. Esta comparación amplía los dos cuadros durante el ajuste.

![Primer ajuste](./jabali-antes.jpg)

![Jabalí ajustado](./jabali-despues.jpg)

## Comparativa

**Antes · Patio de faroles**

![Antes · Patio de faroles](./patio-antes.jpg)

**Después · Patio de faroles**

![Después · Patio de faroles](./patio-despues.jpg)

**Antes · Fideos y picantes**

![Antes · Fideos y picantes](./somen-antes.jpg)

**Después · Fideos y picantes**

![Después · Fideos y picantes](./somen-despues.jpg)

**Antes · Batalla de nieve**

![Antes · Batalla de nieve](./yukigassen-antes.jpg)

**Después · Batalla de nieve**

![Después · Batalla de nieve](./yukigassen-despues.jpg)

**Antes · Gran sumo**

![Antes · Gran sumo](./sumo-antes.jpg)

**Después · Gran sumo**

![Después · Gran sumo](./sumo-despues.jpg)

**Antes · Kendama**

![Antes · Kendama](./kendama-antes.jpg)

**Después · Kendama**

![Después · Kendama](./kendama-despues.jpg)

**Antes · Shinkansen**

![Antes · Shinkansen](./shinkansen-antes.jpg)

**Después · Shinkansen**

![Después · Shinkansen](./shinkansen-despues.jpg)
