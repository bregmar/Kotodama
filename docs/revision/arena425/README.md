# Arena · Del apoyo al impacto

Estas son capturas del combate 3D, sin la capa de controles. Usé el mismo encuadre, semilla 12 y reloj en pasos de 20 ms en Chromium antes y después de la modificación. La referencia es `ed26d8b8`.

## Qué mirar al jugar

1. Usar una técnica potente y mirar las patas, los ojos y el momento en que se suelta el ataque. La cámara debe poder rodear a la criatura sin que la estela le tape la cara.
2. Repetir con una esquiva, una defensa y un golpe directo. Solo el golpe directo debe levantar las partículas del escenario. Al defender, el torso se apoya hacia el escudo.
3. Probar el Golpe Final, volver al menú y entrar en otro combate. Repetir con la preferencia de movimiento reducido. En este modo la carga conserva una luz suave sin las nuevas estelas, el giro del torso ni la onda ambiental.

## Comparativas

| Técnica | Antes | Después |
|---|---|---|
| Inicio de carga | ![Drako antes](carga-antes.jpg) | ![Drako después](carga-despues.jpg) |
| Fuego | ![Fuego antes](fuego-antes.jpg) | ![Fuego después](fuego-despues.jpg) |
| Impacto de fuego | ![Impacto antes](impacto-antes.jpg) | ![Impacto después](impacto-despues.jpg) |
| Agua | ![Agua antes](agua-antes.jpg) | ![Agua después](agua-despues.jpg) |
| Impacto de agua | ![Ola antes](ola-antes.jpg) | ![Ola después](ola-despues.jpg) |
| Espíritu desde el lado rival | ![Espíritu antes](espiritu-antes.jpg) | ![Espíritu después](espiritu-despues.jpg) |
| Planta | ![Planta antes](planta-antes.jpg) | ![Planta después](planta-despues.jpg) |
| Rayo | ![Rayo antes](rayo-antes.jpg) | ![Rayo después](rayo-despues.jpg) |
| Tierra | ![Tierra antes](tierra-antes.jpg) | ![Tierra después](tierra-despues.jpg) |
| Golpe Final | ![Final antes](final-antes.jpg) | ![Final después](final-despues.jpg) |
| iPad en vertical | ![iPad antes](ipad-antes.jpg) | ![iPad después](ipad-despues.jpg) |
| iPhone en vertical | ![iPhone antes](iphone-antes.jpg) | ![iPhone después](iphone-despues.jpg) |

## Comprobaciones

En una escena de prueba encadené los 32 movimientos con daño de `ARENA.MOVES` en tres series de aciertos, defensas y fallos. Alterné atacante, crítico y combo. El tiempo lógico hasta el regreso de la cámara coincidió en los 96 casos con la referencia. Tras cada recuperación comprobé las dos posiciones de reposo, el apoyo del cuerpo, los efectos y las interpolaciones pendientes. Se generaron siete texturas en total y la caché se vació al salir.

En 1180 × 820, durante la carga de Drako, el motor informó de 44 llamadas de dibujo en ambos casos. Los puntos bajaron de 390 a 356 y los triángulos pasaron de 113 133 a 113 307. La onda en el suelo suma una llamada en los impactos de rango intermedio comprobados. El impacto de Drako pasó de 80 a 77 llamadas en la muestra. La prueba de tiempos avanzó el reloj de animación sin dibujar todos los fotogramas intermedios. Queda medir la tasa de fotogramas y el uso de memoria en un iPad físico.
