# Fiesta · Repasar la señal y acertar el momento

Comparación con la base de publicación 453, bb8a06a7. Las capturas se hicieron en Chromium con el mismo tamaño para cada pareja. La posición de los rivales y el reparto de los equipos pueden cambiar entre partidas.

## Las 74 guías

Las dos flechas detienen el ejemplo en el paso elegido. Se puede retroceder, ir al siguiente, volver a reproducir desde ese paso o tocar el centro para ampliar. En pantallas donde queda texto fuera del panel, «Más pasos» permite seguir leyendo con el mismo dedo o mando. Las instrucciones de cada bando conservan sus fotos y botones de listo.

| Guía | Antes | Después |
| --- | --- | --- |
| El gigante del Kanabō, 390 × 844 | ![Kanabō antes](regla-e-kanabo-antes-390.jpg) | ![Kanabō después](regla-e-kanabo-despues-390.jpg) |
| Festival de los arces, 390 × 844 | ![Sumo antes](regla-g-sumo-antes-390.jpg) | ![Sumo después](regla-g-sumo-despues-390.jpg) |
| Expreso de nieve, 820 × 1180 | ![Tren antes](regla-g-shinkansen-antes-820.jpg) | ![Tren después](regla-g-shinkansen-despues-820.jpg) |
| Corrientes ascendentes, 844 × 390 | ![Papel antes](regla-d-avion-antes-844.jpg) | ![Papel después](regla-d-avion-despues-844.jpg) |
| Galope de luna, 1180 × 820 | ![Caballo antes](regla-g-caballitos-antes-1180.jpg) | ![Caballo después](regla-g-caballitos-despues-1180.jpg) |

## En partida

| Reto | Antes | Después |
| --- | --- | --- |
| Sumo, 1180 × 820 | ![Sumo antes](g-sumo-antes-1180.jpg) | ![Sumo después](g-sumo-despues-1180.jpg) |
| Sumo, 390 × 844 | ![Sumo antes vertical](g-sumo-antes-390.jpg) | ![Sumo después vertical](g-sumo-despues-390.jpg) |
| Shinkansen, 1180 × 820 | ![Trenes antes](g-shinkansen-antes-1180.jpg) | ![Trenes después](g-shinkansen-despues-1180.jpg) |
| Shinkansen, 390 × 844 | ![Trenes antes vertical](g-shinkansen-antes-390.jpg) | ![Trenes después vertical](g-shinkansen-despues-390.jpg) |
| Avioncitos, 1180 × 820 | ![Aviones antes](d-avion-antes-1180.jpg) | ![Aviones después](d-avion-despues-1180.jpg) |
| Avioncitos, 390 × 844 | ![Aviones antes vertical](d-avion-antes-390.jpg) | ![Aviones después vertical](d-avion-despues-390.jpg) |
| Caballitos, 820 × 1180 | ![Vallas antes](g-caballitos-antes-820.jpg) | ![Vallas después](g-caballitos-despues-820.jpg) |
| Caballitos, 390 × 844 | ![Vallas antes vertical](g-caballitos-antes-390.jpg) | ![Vallas después vertical](g-caballitos-despues-390.jpg) |

- **Sumo.** Al cerrarse el aro, conviene ocupar el centro. Cuando brilla, estar firme recupera el agarre más deprisa y el jugador recibe una señal para empujar. Con una persona, los mandos táctiles se apartan hacia las esquinas.
- **Shinkansen.** El sonido, la tercera luz y el aviso de frenar coinciden con el dorado. El hielo del segundo viaje da más tiempo en esa zona. El freno sigue aceptando una sola pulsación.
- **Avioncitos.** El porcentaje muestra cuánto alarga el vuelo el viento. La ráfaga se estabiliza en los extremos y la aguja pierde velocidad cerca del blanco. La CPU sigue la misma predicción. Su guía de carga ya no tapa la otra diana.
- **Caballitos.** Al leer «¡Salta!» se puede pulsar sin contar un tiempo extra. El caballo guarda la orden hasta poder alcanzar el farol. Cada farol enciende su marca y al encadenar dos el impulso pasa de 1,3 a 1,8 segundos.

## Verificación

- Ejecutar desde la raíz con Node las pruebas de tools/fiesta-retos455.js, tools/fiesta-retos.js y tools/fiesta-teatro454.js. La prueba nueva cubre las 74 secuencias, 1140 alturas de salto, 480 vuelos, 72 frenadas y cuatro avisos del arce a 20, 30, 60 y 120 pasos por segundo.
- Se ejecutaron las 74 ediciones con CPU de nivel medio y reloj acelerado en un navegador de 390 × 844. Las 74 terminaron, sin errores de consola ni botones de partida abandonados en la sonda. En esta prueba de reglas se sustituyen los modelos por grupos y se omite el dibujo de cada cuadro. Las capturas de partida usan modelos y dibujo WebGL, con el reloj adelantado hasta la escena.
- Hacer una partida familiar en Safari de iPad o iPhone con sonido y mandos reales sigue pendiente. Las pruebas automáticas no permiten medir la diversión, la estabilidad térmica ni los fotogramas por segundo en el dispositivo.
