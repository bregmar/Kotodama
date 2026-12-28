# Fiesta · 14 puestos y 7 pruebas de grupo

## Cambios jugables

| Juego | Cómo comprobar el cambio |
|---|---|
| ¡Frena el Shinkansen! | Al aproximarse la estación el ritmo baja hasta un 26 % para todos. El centro dorado se ilumina con dos marcas y el aviso de frenado distingue la aproximación de la parada ideal. |
| Cuenta Hanabi | Los símbolos se separan. El selector empieza en 10 para ahorrar pulsaciones. Si contaste 10 debes confirmar. Sin tocar nada responde 0. |
| Kendama Hop | La bola sigue la parábola de la guía. Un tiro lanzado a tiempo se resuelve después del cero y se cierran los controles tanto humanos como automáticos. |
| Nagashi Sōmen | Cambia de vasija una sola vez antes de que la barra cruce el rombo. Después puedes elegir si aún no habías pulsado. La cámara deja margen a los cuencos exteriores. |
| Nube Saltarina | El piloto anticipa la altura según el impulso y la velocidad actual. La integración del movimiento reduce diferencias al cambiar la frecuencia de imagen. |
| Nube Veloz | La barra muestra cuánta carga falta. Al acabar un aturdimiento se admite una dirección anticipada en los últimos 180 ms. Los rivales priorizan el peligro inmediato. |
| Ojito de Daruma | El pincel desacelera al acercar su borde al límite. Cada zona conserva un solo puntero y se ajusta a la superficie de dibujo al girar. El mando cede el pincel mientras dibuja un dedo. |
| ¡Lluvia de Mochis! | La captura comprueba dónde estaba la cesta justo al caer la pieza. En los últimos 200 ms de tropiezo se puede preparar una salida y leer su dirección. |
| ¡Suzu-Suzu! | El extremo ámbar permite conseguir protección y se distingue en el medidor, la cuerda y la orden. Pulsar dos veces fuera del área en un mismo paso por el centro descuenta una vez. |
| Cucharón Travieso | El cucharón da más margen al llegar al destino y vuelve brevemente si se pierde una estación, una vez por paso. |
| Farolito Río Abajo | Las boyas adelantan el giro si el camino hasta el siguiente arco ya está despejado, incluyendo los carriles intermedios. |
| Flecha Veloz | El enfoque se adelanta al ganar velocidad. Se distingue una tabla que ya pasó de otra por llegar. La meta deja terminar la última flecha. |
| Grulla Express | La demostración numera y separa flechas repetidas. Tras gastar el repaso se pueden completar los pliegues restantes después de un error, sin acreditar una grulla perfecta. |
| Omikuji Relámpago | Un único intento de rescate si queda al menos un segundo. Los repasos alternan con números nuevos para evitar que dos errores monopolicen la partida. |
| Pesca-Pez | El tiempo se dilata para el pez y el papel al aproximarse, incluso nadando en sentidos contrarios. |
| Pincel Maestro | Se incorpora el punto final al levantar el dedo. Una recta rápida de dos puntos cuenta. Un toque inmóvil no consume el turno. |
| Taco-Volteo | Al dorarse una pieza bajo el cursor se reservan al menos 320 ms de reacción. La previsión de la siguiente incluye el reinicio de cocción. |
| Té sin Derramar | El indicador anticipa el efecto de la corrección sostenida. La fuerza se dosifica al acercarse al centro. |
| Tijeras de Bonsái | El aro prioriza el brote con menos tiempo restante. Al perder el objetivo, la misma pulsación no corta una flor recién seleccionada. |
| Tiro de Feria | La mira y los juguetes ralentizan su movimiento al coincidir. Apuntar al centro prolonga un poco más la oportunidad. |
| Torre Helada | Cada piso entra por el lado opuesto al anterior y la guía central desaparece al presentar la torre. |

Se conservan las tablas de recompensas. Los cambios en los controles y la dificultad sí pueden alterar la puntuación alcanzada.

## Dificultad de los rivales

La CPU tiene más o menos tiempo de reacción, margen de error o memoria según la tarea. Intenta las mismas acciones y usa los mismos umbrales de premio que las personas. Para las decisiones por segundo se convierte una tasa en probabilidad por fotograma, de modo que el refresco del dispositivo no decida cuántos intentos tiene.

Se simularon los catorce puestos con tres secuencias y tres niveles en Chromium. Una partida por combinación con reloj acelerado y sin renderizar todos los fotogramas. Las semillas fueron 3891, 1029 y 743. Se comprobó la vuelta al tablero y la retirada de cada escena.

| CPU | Puntaje medio sobre 100 | Premio mayor |
|---|---|---|
| Fácil | 70,6 | 22 de 42 |
| Normal | 80,8 | 30 de 42 |
| Difícil | 89,1 | 37 de 42 |

La muestra permite contrastar los niveles. Queda por comprobar la dificultad con jugadores reales.

## Capturas comparables

Chromium con WebGL por software. Misma escena, semilla y momento de partida. Las medidas corresponden a la ventana simulada en píxeles.

| Prueba | Antes | Después |
|---|---|---|
| Sōmen 1180 × 820 | [Antes](somen-antes-1180.jpg) | [Después](somen-despues-1180.jpg) |
| Sōmen 820 × 1180 | [Antes](somen-antes-820.jpg) | [Después](somen-despues-820.jpg) |
| Sōmen 390 × 844 | [Antes](somen-antes-390.jpg) | [Después](somen-despues-390.jpg) |
| Suzu 1180 × 820 | [Antes](suzu-antes-1180.jpg) | [Después](suzu-despues-1180.jpg) |
| Suzu 390 × 844 | [Antes](suzu-antes-390.jpg) | [Después](suzu-despues-390.jpg) |
| Nube Veloz 1180 × 820 | [Antes](nubes-antes-1180.jpg) | [Después](nubes-despues-1180.jpg) |

## Pruebas

- `node tools/fiesta-puestos.js` prueba corrección y bloqueo de bandejas, salida de tropiezos, prioridad de brotes, trazos rápidos y recuperación del cucharón a 30, 60 y 120 Hz.
- También se ejecutaron los scripts de `tools` para `fiesta-premio-planos`, `fiesta-premios-turno`, `fiesta-matsuri`, `fiesta-yatai`, `fiesta-juegos-encuadre`, `fiesta-shinkansen`, `fiesta-familias` y `fiesta-retos`.
- Las 21 simulaciones de lógica terminaron en Chromium a 390 × 844 sin errores registrados. Se usó una semilla fija, CPU nivel 1, tiempo acelerado y modelos de prueba sin renderizado continuo. Las capturas proceden de ejecuciones separadas con renderizado activo.
- Pendientes de prueba física la respuesta táctil simultánea, la conexión de mandos, la dificultad por edades y el rendimiento sostenido del iPad.
