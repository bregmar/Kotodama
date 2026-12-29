# Una mirada para quien recibe y otra para quien observa

Neko sigue la moneda al caer. Entorna los párpados, mira hacia un lado y al soltar el aire vuelve al compañero. Kitsune acompaña el gesto con menos intensidad. Cuando reciben un sello la luz de los ojos se vuelve cálida y el rubor llega un poco después. Si se trata de un objeto, los ojos convergen al examinarlo.

## Comparación

Capturas en Chromium con WebGL por software y modelos de Fiesta. El estudio usa la iluminación y cámara fijas, el controlador de la ficha y la señal de premio del tablero. Los retratos de Tanuki y Hakuryū usan sus controladores propios. El fondo neutro y la pose fija de los cuerpos permiten comparar ojos y mejillas. Las dimensiones corresponden al área simulada del navegador.

| Escena | Antes | Después |
| --- | --- | --- |
| Pérdida de monedas · 1180 × 820 | ![Neko y Kitsune al perder monedas](pierde-antes-1180.jpg) | ![Párpados, mirada baja y reflejo azul](pierde-despues-1180.jpg) |
| Sello · 1180 × 820 | ![Sello anterior](sello-antes-1180.jpg) | ![Neko con un creciente dorado y rubor](sello-despues-1180.jpg) |
| Sorpresa · 1180 × 820 | ![Kodama y Ryū](asombro-antes-1180.jpg) | ![Inicio de la reacción al sello](asombro-despues-1180.jpg) |
| Pérdida de monedas · 390 × 844 | ![Kodama y Ryū antes](pierde-antes-390.jpg) | ![Kodama y Ryū después](pierde-despues-390.jpg) |
| Saludo · 820 × 620 | ![Tanuki y el iris pintado](anfitrion-antes-820.jpg) | ![Tanuki con el aro integrado y rubor](anfitrion-despues-820.jpg) |
| Victoria · 820 × 620 | ![Reflejo fijo de Hakuryū](dragon-antes-820.jpg) | ![Cambio sutil en el reflejo del dragón](dragon-despues-820.jpg) |

## Funcionamiento

- En `caras.js` hay 17 perfiles con tiempos, calor de piel, desplazamiento y cierre distintos. Monje y Buda conservan su dibujo de ojos cerrados. Los otros 15 emplean el material del iris y los párpados de la malla. La reacción acepta la misma fase de cobro que las manos y las orejas. Si falta esa fase, usa los segundos transcurridos.
- Cada copia guarda su secuencia privada de acentos. En espera pueden echar un vistazo corto, con una pequeña rectificación, cuando no tienen otro objetivo. Una frase, una ruta o una celebración tienen prioridad. Se conserva la sincronización de la mandíbula con el habla.
- En `tanuki-host.js`, el saludo, la caída, una pregunta y la presentación de un objeto mueven la mirada. El material cubre el antiguo iris en el sitio original para evitar el doble aro. Las mejillas toman color sobre la piel.
- En `fiesta-hakuryu.js`, el reflejo acompaña a la cabeza y al gesto. El dragón conserva el ojo pintado y la forma rígida de la cabeza. El material de cada copia permite expresiones simultáneas y se libera al cambiar o retirar la figura. Se comparten las texturas.
- Sin luces ni mallas nuevas. Cuando hay rubor, las dos rejillas de mejilla que ya existían por personaje también se dibujan al perder monedas. En la pareja de Neko y Kitsune en esa escena, las llamadas de dibujo pasaron de 4 a 8. En el sello se mantuvieron en 8, en Tanuki en 1 y en Hakuryū en 2.

## Verificación

Desde la raíz, ejecutar `node tools/fiesta-mirada456.js`. El ensayo cubre 17 perfiles, cuatro tipos de cobro, 30, 60 y 120 Hz, testigos, repeticiones, independencia entre copias y movimiento reducido. También se ejecutaron los ensayos `fiesta-complices`, `fiesta-diccion`, `fiesta-encuentro`, `fiesta-memoria-caras`, `fiesta-caracter` y `fiesta-frente` de `tools/`.

Queda comprobar las transiciones con sonido en Safari y el rendimiento sostenido en iPhone y iPad físicos.
