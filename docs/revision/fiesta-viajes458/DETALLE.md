# Dos encuentros sobre el tablero

Las pruebas usan el lienzo, el personaje y el controlador de rondas de Fiesta en Chromium con WebGL por software. Se forzó el día del relato y se avanzó el reloj manualmente. Las medidas son píxeles CSS. Falta validar en Safari con iPad y mando físicos.

| Encuentro | Antes | Después | Móvil vertical | Móvil horizontal |
|---|---|---|---|---|
| Dragón de las tormentas | [1180 × 820](dragon-antes-1180.jpg) | [1180 × 820](dragon-despues-1180.jpg) | [Antes](dragon-antes-390.jpg) / [Después](dragon-despues-390.jpg) | [844 × 390](dragon-despues-844.jpg) |
| Isla de las mascotas | [1180 × 820](isla-antes-1180.jpg) | [1180 × 820](isla-despues-1180.jpg) | [Antes](isla-antes-390.jpg) / [Después](isla-despues-390.jpg) | [844 × 390](isla-despues-844.jpg) |

## Cómo jugar

- En Zōjō-ji, cada participante busca el signo que falta entre los tres. Al elegir rumbo, el dragón cambia de dirección. Si el grupo reúne el 60 % de aciertos, cada jugador recibe una ficha.
- En Sensō-ji, con una mascota nacida, observa los tesoros iluminados y guía a la mascota a cada islote. Puedes tocar los medallones del agua o los botones con nombre. También puedes seleccionar con el mando y confirmar. Hay una repetición y una segunda oportunidad tras el primer error. El lazo sigue las reglas anteriores de cuenta local e invitados.
- Con ahorro, rescate o `localStorage.kFzMareas='0'` se mantienen las ilustraciones y las mismas pruebas. Para volver al modo 3D, elimina esa clave.

## Pruebas

- `node tools/fiesta-viajes458.js` construye las escenas con el three.js del juego, recorre tres formatos y las tres mascotas, prueba movimiento reducido, comprueba geometrías, materiales y texturas y verifica que el personaje vuelve intacto al tablero. Incluye cierre externo y cierre doble.
- `node tools/fiesta-leyendas457.js` comprueba 130 calendarios, 2.275 rondas, premios y secuencias.
- En Chromium se comprobó la disponibilidad de los botones mediante el sistema de mando de Fiesta, el paso de toque a mando virtual y una secuencia completa de cinco tesoros con lazo. El cierre sin premio volvió al recuento de geometrías y texturas del tablero. Al ganar, el tablero mantiene las tres mallas de la mascota con su lazo.
