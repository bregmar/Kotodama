# Fiesta · Dos manos para Zumian y saludos a medida en el podio

Al ganar con Komaun, Zumian ya puede doblar el codo, orientar la palma y pasarle el brazo por detrás del hombro. Antes, todos los puntos de su mano seguían el brazo superior. El podio acababa dibujando dos retratos planos porque faltaba una superficie de contacto. Este cambio recupera la toma con profundidad en sus 16 combinaciones con los demás personajes articulados.

## Cambios

- **fiesta.js** recupera el peso de los dos antebrazos y manos de Zumian. En las mangas, sisas y faldones reparte la tensión entre las articulaciones a ambos lados de las costuras. El kimono de Geisha reparte la tensión en más pasos, sin cambiar el comportamiento del hábito de Monje. El cálculo se hace durante la preparación de la malla y se reutiliza en la partida. Protege las plantas de Neko y mantiene el ajuste específico de Tengu.
- **fiesta-anim.js** adapta el saludo del tablero según la altura del compañero y recoge el codo si se acerca. La mano libre acompaña la respuesta después del codo. La caña de Kappa conserva su agarre.
- **fiesta-resultados.js** ajusta el recorrido, la altura de la palmada y la recogida del brazo exterior en función de cada integrante. Elige hasta 64 vértices por mano, incluidos los extremos. En las parejas compatibles el saludo acaba en abrazo. Quienes llevan armas o adornos grandes se devuelven una reverencia.
- **tools/fiesta-manos462.js** comprueba la distancia entre vértices tras aplicar la pose y la recuperación de las articulaciones al devolver los personajes al tablero. **tools/fiesta-palmas456.js** exige ahora las dos manos de Zumian. **CODEX-LOG.md** recoge el avance y los límites.

## Capturas comparables

Fotogramas del renderizador de Fiesta a los 0,60 y 1,00 segundos, agrupados en láminas de revisión. Chromium con WebGL en tamaños simulados, misma escena y semilla de prueba. La referencia es Fiesta 2.55.

### iPad horizontal, 1180 × 820

![Antes, la mano de Zumian queda delante del rostro de Komaun al abrazarlo.](./ipad-antes.jpg)
![Después, el brazo rodea el hombro y deja libre la cara. Debajo, Neko y Kitsune.](./ipad-despues.jpg)

### iPhone vertical, 390 × 844

![Antes, choque de manos y abrazo.](./iphone-antes.jpg)
![Después, contacto de las palmas y apoyo de mejillas.](./iphone-despues.jpg)

### Accesorios y alas

Tengu y Fénix responden con una reverencia. Geisha mantiene el abanico en la mano exterior y Kappa conserva su caña. En estas poses la superficie del accesorio puede intervenir en el saludo. Las expresiones transitorias, como el inicio del guiño de Tengu, dependen del instante del parpadeo.

![Antes en iPad, dos parejas con accesorios.](./ipad-alas-antes.jpg)
![Después en iPad, dos parejas con accesorios.](./ipad-alas-despues.jpg)
![Antes en iPhone, dos parejas con accesorios.](./iphone-alas-antes.jpg)
![Después en iPhone, dos parejas con accesorios.](./iphone-alas-despues.jpg)

## Verificación

El ensayo completo toma cinco instantes de cada clip disponible en reposo, marcha, carrera, saludo, salto, golpe, caída y tres celebraciones. Cuenta cada arista una vez por instante cuando supera a la vez un alargamiento del 50 % y del 1,4 % de la altura del modelo. El umbral y las poses coinciden en ambas versiones.

| Indicador | 2.55 | Esta revisión |
| --- | ---: | ---: |
| Palmas con superficie medible | 32 | 34 |
| Dúos con profundidad compartida | 120 de 136 | 136 de 136 |
| Abrazos en esa toma | 36 | 45 |
| Excesos en 35 628 975 muestras | 22 027 | 3 125 |
| De ellos, en los brazos | 4 483 | 716 |
| Excesos en Geisha | 555 | 378 |
| Excesos en Tengu | 0 | 0 |

En 32 796 aristas de ambas manos, la desviación relativa máxima al girar la muñeca fue del 13,08 % frente al límite del 15 %. Los 583 vértices de apoyo de Neko conservaron su carga en la pata correcta. La prueba de contacto a 0,60 y 0,64 s dejó una distancia máxima del 2,19 % de la altura del modelo entre vértices de mano muestreados.

Para repetir la prueba rápida desde la raíz, usar `node tools/fiesta-manos462.js`. Para los 17 modelos y sus 136 parejas, añadir `--completa`. Para comparar con otra copia del repositorio, añadir también `--base ../entrega461`.

La reducción del 85,8 % se refiere a muestras que rebasan el umbral. Un pliegue puede afectar a varias muestras. Persisten tensiones, en particular en el salto de Monje y las mangas de Geisha. Las manos conservan los dedos agrupados según el esqueleto de cada modelo. El ensayo de parejas cubre una orientación por pareja. Hakuryū ofrece el hocico y Tanuki sostiene su farol, ambos se comprueban aparte en `tools/fiesta-compas.js` y `tools/fiesta-parejas.js`. Queda comprobar el tiempo de carga, los gestos y el rendimiento en iPad e iPhone físicos.
