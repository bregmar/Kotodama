# Fiesta · El encuentro del equipo

En el podio los compañeros cruzan la mirada, buscan las manos, acercan primero el codo y después el puño. Cada personaje recupera la sonrisa a su ritmo. Al perder, la cara pasa de la decepción inicial a una mirada de ánimo. La boca conserva la prioridad del audio.

En tríos, quien queda en el centro abre ambos brazos. Hakuryū recibe el gesto con el hocico. La escena se monta con los mismos modelos del tablero en una superficie compartida. La distancia se calcula proyectando hasta 64 muestras de la piel por brazo. Es una aproximación en pantalla. No se cambia la escala de la mano, no se estiran los huesos ni se leen píxeles de la GPU.

## Comparación del lienzo de celebración

| Escena | Antes | Después |
|---|---|---|
| Samurái y Kodama | ![Samurái antes](samurai-antes.jpg) | ![Samurái después](samurai-despues.jpg) |
| Neko y Hakuryū | ![Hakuryū antes](dragon-antes.jpg) | ![Hakuryū después](dragon-despues.jpg) |
| Neko, Kitsune y Ryū | ![Tres antes](trio-antes.jpg) | ![Tres después](trio-despues.jpg) |

Los lienzos de 920 × 500 son capturas del salto con los modelos originales en Chromium. El negro corresponde a la transparencia del lienzo al guardarlo como JPEG.

## Resultado a los 628 milisegundos

El mismo punto del saludo en la pantalla de resultados de la prueba de parejas, con reloj controlado. El botón de continuar está disponible desde el comienzo.

| Tamaño en píxeles | Antes | Después |
|---|---|---|
| 1180 × 820 | ![Horizontal antes](equipo-antes-1180.jpg) | ![Horizontal después](equipo-despues-1180.jpg) |
| 820 × 1180 | ![Vertical antes](equipo-antes-820.jpg) | ![Vertical después](equipo-despues-820.jpg) |
| 390 × 844 | ![Teléfono antes](equipo-antes-390.jpg) | ![Teléfono después](equipo-despues-390.jpg) |

## Costuras

Las muestras miden la mayor elongación de una arista sobre la altura del personaje en 21 animaciones y siete instantes por animación. Se conservan los dedos y se reparte mejor el esfuerzo entre el cuerpo y las mangas. El guante del Samurái conserva los triángulos del modelo incluso cuando se levanta el brazo.

| Modelo | Pico anterior | Pico actual | Aristas que superaron un 3 % antes | Ahora |
|---|---|---|---|---|
| Samurái | 6,47 % | 4,06 % | 55 | 18 |
| Yukata | 8,74 % | 4,87 % | 209 | 52 |

## Repetir las pruebas

- Ejecutar `node tools/fiesta-parejas.js` para comprobar la restauración de poses y miradas tras cerrar el saludo, también en un fallo de renderizado.
- Ejecutar `node tools/fiesta-pausa-pj.js` y `node tools/fiesta-diccion.js` para comprobar la dirección de la mirada y la prioridad de la voz.
- Servir la raíz con `python3 -m http.server`. Abrir `tools/fiesta-costuras.html` para ver los picos por modelo y `tools/fiesta-rostros.html` para revisar los 16 rostros a 30, 60 y 120 actualizaciones por segundo.
- Abrir `tools/fiesta-parejas.html` para reproducir los saludos y `tools/fiesta-mirada.html` para comprobar las dos posiciones laterales y la central. Para omitir la escena activar movimiento reducido o configurar `localStorage.kFzParejas='0'`.

Queda probar el ritmo real y los distintos cruces de personajes en Safari sobre iPad. El muestreo de la malla no garantiza que cada combinación de cuerpos y accesorios vaya a tocarse exactamente en cada ángulo.
