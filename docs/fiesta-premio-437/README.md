# Fiesta · Los catorce puestos de premio

El indicador superior conserva el verbo de la acción y muestra dos sellos en los cortes del 35 % y 70 %. Al conseguir o perder puntos cambia la meta. El plano final comienza tras retirar los controles. El resultado combina el nivel de premio con lo que logró el jugador.

| Juegos | Qué se ve al terminar |
| --- | --- |
| Shateki, Kingyo, Takoyaki, Kakigōri | Se retiran la mira, la red, las pinzas o la máquina. En la torre, la cámara incluye la última capa y al personaje mientras cae la cereza. |
| Yabusame, Tōrō, Bandeja | El plano acompaña a la montura, la lámpara o la bandeja. El jinete conserva la postura y los otros dos objetos recuperan el equilibrio. |
| Suzu, Temizu, Mochimaki, Omikuji | La campana se aquieta. Se retiran los blancos y los indicadores de caída. La cámara mantiene el puesto como segundo punto de interés. |
| Grulla, Bonsái, Shodō | Se ve la colección de grullas, el árbol podado o el personaje junto a la mesa. La primera grulla y la del último reto tienen seguimiento durante el vuelo si se pliegan bien. |

## Capturas

| Vista | Antes | Después |
| --- | --- | --- |
| Kakigōri en 1180 × 820 | ![Antes en horizontal](antes-kakigori.jpg) | ![Después en horizontal](despues-kakigori.jpg) |
| Kingyo en 390 × 844 | ![Antes en vertical](antes-kingyo.jpg) | ![Después en vertical](despues-kingyo.jpg) |

Son fotogramas del juego en Chromium con WebGL por software. El ensayo activa la CPU con semilla fija, acelera la partida y detiene el plano de resultado. La captura representa el encuadre. El reloj simulado no sirve para estimar la velocidad de imagen, el sonido ni la respuesta del mando en un iPad físico.

## Verificación

Desde la raíz, ejecutar `node tools/fiesta-premio-planos.js` y `node tools/fiesta-premios-turno.js`. El primero mide la proyección con Three en tres formatos y comprueba la limpieza de la escena. El segundo verifica los mandos por turno, el reparto de premios y las puntuaciones de tiro.

En el dispositivo conviene repetir con el movimiento reducido del sistema, con la cámara desactivada y con un jugador de la cuarta plaza. Verificar los dos umbrales, el encuadre de las criaturas voladoras y que no quede ningún indicador de la partida al volver al tablero.
