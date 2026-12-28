# Fiesta · El desafío antes de jugar

En los duelos, la mirada precede al giro de la cabeza y los hombros. El pulso de la luz acompaña el choque de espadas. En los equipos, las fichas se miran entre sí antes de volverse hacia sus rivales. El jugador que va solo contesta con un movimiento de peso y una expresión propia.

La escena usa las fichas de la partida y la cámara de los resultados. El encuadre de Hakuryū sigue el hocico y comprueba los extremos de la malla para incluir la cola. Las muñecas giran ligeramente después de los codos. Los huesos recuperan sus rotaciones originales al terminar cada toma, sin modificar longitudes ni separar los dedos.

## Comparativa

Capturas del ensayo aislado en Chromium con WebGL por software. Se utilizó el código de `11b3dde72` y el de esta rama con la misma ventana, composición y tiempo de presentación. El ensayo de parejas incluye al anfitrión Tanuki para revisar su esqueleto especial. La selección normal de personajes de Fiesta continúa igual.

| Escena | Ventana | Antes | Después |
| --- | --- | --- | --- |
| Kodama y Hakuryū | 1180 × 820 | ![Antes](reto-antes-1180.jpg) | ![Después](reto-despues-1180.jpg) |
| Tres contra uno | 1180 × 820 | ![Antes](trio-antes-1180.jpg) | ![Después](trio-despues-1180.jpg) |
| Samurái y Zumian | 1180 × 820 | ![Antes](pulso-antes-1180.jpg) | ![Después](pulso-despues-1180.jpg) |
| Dos contra dos | 1180 × 820 | ![Antes](dupla-antes-1180.jpg) | ![Después](dupla-despues-1180.jpg) |
| Kodama y Hakuryū | 390 × 844 | ![Antes](reto-antes-390.jpg) | ![Después](reto-despues-390.jpg) |
| Tres contra uno | 390 × 844 | ![Antes](trio-antes-390.jpg) | ![Después](trio-despues-390.jpg) |
| Samurái y Zumian | 390 × 844 | ![Antes](pulso-antes-390.jpg) | ![Después](pulso-despues-390.jpg) |
| Kodama y Hakuryū | 820 × 1180 | ![Antes](reto-antes-820.jpg) | ![Después](reto-despues-820.jpg) |
| Tres contra uno | 820 × 1180 | ![Antes](trio-antes-820.jpg) | ![Después](trio-despues-820.jpg) |
| Kodama y Hakuryū | 844 × 390 | ![Antes](reto-antes-844.jpg) | ![Después](reto-despues-844.jpg) |
| Tres contra uno | 844 × 390 | ![Antes](trio-antes-844.jpg) | ![Después](trio-despues-844.jpg) |

## Repetir la revisión

1. Desde la raíz, ejecutar `python3 -m http.server 8000` y abrir [el ensayo](http://localhost:8000/tools/fiesta-frente.html).
2. Probar los dos duelos y las tres composiciones de equipos. Girar el dispositivo. Saltar una entrada y esperar al cierre automático de otra. En los equipos con jugadores humanos, tocar «Seguir».
3. Usar `localStorage.kFzFrente='0'` para repetir con los retratos de respaldo. Restaurar con `localStorage.removeItem('kFzFrente')`. La preferencia de movimiento reducido también conserva el modo de respaldo.
4. Ejecutar `node tools/fiesta-frente.js`. Esta prueba comprueba las rotaciones y la proyección con el Three.js del proyecto y un renderer simulado. Incluye 19 perfiles, los tres formatos, pérdida de contexto, interrupción, desmontaje, fin de partida, presión gráfica y 25 pares consecutivos de presentaciones.

En Chromium se revisaron los 19 modelos a los 1370 ms. Al medir el contenido con alfa superior a 149, el menor margen entre las siluetas y el borde de los lienzos fue de 24 píxeles sobre 512. La medición incluye los efectos del personaje.

En ocho presentaciones consecutivas por equipos con el mismo reparto en Chromium, el estudio mantuvo 7 geometrías, 22 texturas y 4 programas WebGL en las ocho lecturas. Al salir de cada una, el estudio conservó solo las tres luces, sin referencias a las fichas en la escena ni en sus indicadores de reto.

Las verificaciones de escritorio no acreditan 25 rondas reales ni miden el rendimiento de Safari en un iPad físico.
