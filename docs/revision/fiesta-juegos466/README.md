# Fiesta · La jugada que cambió la partida

Comparación con `76b08ef92` (3.2). El cambio abarca la repetición de **83 pruebas de mesa y 35 cartuchos Arcade**. Los cambios de reglas, arte y controles se detallan por separado para distinguirlos de la cobertura del montaje común.

## En la mesa

- **Shuriken de luna y Shuriken en pareja.** La estrella pasa del vuelo curvo al punto de entrada en el abanico en movimiento. El dōjō tiene arces, reflejos, pagoda, emblemas en los faroles y una diana tallada. El fondo y los dos abanicos se siguen pintando una sola vez. La estela y el destello respetan movimiento reducido. El acierto se sigue juzgando al pulsar.
- **Cortes de fruta en los tres modos.** La cámara espera a que se complete el barrido. Un talismán puede anular el supuesto doble.
- **Patio, Impulso y Pulso.** El último derribo, la primera llegada y el cruce del último aro fijan el montaje antes de los carteles finales. Los demás conservan su tiempo para llegar.
- **Premios.** Suzu destaca la campanada, Temizu el ritual, Mochimaki la moneda o las espinas, Omikuji el último cajón, Bonsái el corte, Shodō el sello del último signo y Bandeja el equilibrio recuperado.
- **Motor común.** Las señales de acción del medallón y los cambios leídos por el marcador acumulativo (22 entradas de grupo y 11 de duelo) compiten por el fotograma del contacto. La marca de cierre no sobrescribe la acción. Una coincidencia de igual peso en el mismo fotograma conserva el conjunto. Si no llega una señal reciente, queda el plano general previsto para ese juego. Los montajes de autor conservan su prioridad.

## En el salón de Shibuya

- Los **35** cartuchos distinguen la acción, la evolución de los puntos o la devolución, y el momento del contacto. La etiqueta en la esquina opuesta al objetivo también llega al invitado. Para anunciar remontada hace falta haber estado atrás y quedar primero tras resolver el cuadro completo.
- **Cuatro orillas.** Al cruzar dos límites cuenta el primero. El remache desvía una diagonal exactamente simultánea.
- **Mural, Correo y Pesca con red.** Movimiento y disputa se resuelven por fases. Gana quien llegue más cerca. En empate exacto nadie cobra y las redes admiten un segundo intento rápido. En Tesoro del ciervo y Paquete de truenos el portador conserva el objeto si dos rivales llegan igual de cerca.
- **Paradas del valle.** El rival vuelve a avanzar si frenó demasiado pronto. La misma física de frenado rige para todos.
- **Cestas, Setas, Faros, Campanas, Pulso, Fuegos, Espejos, Bancos, Eco y Sendas.** Se reparte la duración total en tandas completas. En las dos pruebas de dirección lateral, Espejos y Sendas, una inclinación vertical deja de gastar la elección. En La cosecha y el rayo se puede arriesgar el botín hasta la franja dorada para sumar un punto extra.
- **Presentación.** Los seis tipos de destello se dibujan en la copia disponible, con otra señal para un fallo. En vertical, el fondo cambia con el clima del cartucho y el marco aprovecha las zonas sobre y bajo la pista.

## Evidencia

Las capturas son de Chromium con tamaños lógicos de móvil y tableta. Shuriken usa el dibujante del juego con cuatro plazas, en la décima tanda, 36 pasos tras lanzar en el centro. Se aisló el lienzo para comparar el vuelo y el arte sin los botones externos. Las demás capturas recorren el salón con la misma semilla y entradas del mando. La cámara puede elegir otro instante si cambia la jugada más valiosa.

| Prueba | Antes | Después |
| --- | --- | --- |
| Shuriken · 1180 × 820 | ![Dōjō anterior](shuriken-1180-antes.jpg) | ![Pagoda al anochecer](shuriken-1180-despues.jpg) |
| Shuriken · 390 × 844 | ![Diana anterior](shuriken-390-antes.jpg) | ![Nueva diana](shuriken-390-despues.jpg) |
| Ámbar · 390 × 844 | ![Mina](ambar-390-antes.jpg) | ![Remontada](ambar-390-despues.jpg) |
| Azoteas · 390 × 844 | ![Salto](tejas-390-antes.jpg) | ![Tanteo del salto](tejas-390-despues.jpg) |
| Arco · 1180 × 820 | ![Diana](arco-1180-antes.jpg) | ![Diana y tanteo](arco-1180-despues.jpg) |
| Cantera · 1180 × 820 | ![Roca](astros-1180-antes.jpg) | ![Impacto](astros-1180-despues.jpg) |
| Parejas · 820 × 1180 | ![Rebote](parejas-820-antes.jpg) | ![Defensa](parejas-820-despues.jpg) |
| Tambor · 844 × 390 | ![Golpe](pulso-844-antes.jpg) | ![Golpe preciso](pulso-844-despues.jpg) |

## Comprobación

- `node tools/fiesta-jugadas466.js` reproduce disputas, cambio de dirección, última tanda, riesgo de cosecha y remontada simultánea.
- `node tools/fiesta-planos462.js` recorre los 83 montajes registrados con reloj controlado y comprueba empates, descarte y liberación del atlas. `node tools/fiesta-toma.js` prueba además 25 ciclos, pausa, giro y presión de memoria. La captura móvil mantiene el límite de 16 celdas de hasta 65.536 píxeles cada una.
- `node tools/fiesta-arcade456.js`, `fiesta-arcade458.js`, `fiesta-arcade462.js` y `fiesta-arcade-invitados.js` en la misma carpeta ejercitan las 87 distribuciones de plazas, la simulación a paso fijo, invitados, marcadores y descarte de repeticiones. En 261 rondas con CPU se resolvieron 50 empates.
- `node tools/fiesta-shuriken456.js`, `fiesta-filo456.js`, `fiesta-patio456.js`, `fiesta-pulso456.js` y `fiesta-impulso456.js` cubren las simulaciones de esas pruebas. `node tools/fiesta-premio-planos.js` recorre 14 cierres de premio y 336 encuadres.
- En La cosecha y el rayo, 45 partidas con cuatro CPU de nivel 1 pasaron de **37 a 15 empates**. En Paradas del valle, la proporción de tanteos individuales de cero o menos bajó del **9 % al 1 %** redondeando al entero más próximo. Reproducible con `node tools/fiesta-jugadas466.js --muestra` o pasando la carpeta de la versión anterior al final. Semillas `12 + 179 * i` con `i` de 0 a 44 y pasos de 1/60 s. Son indicios de simulación. Falta contrastar la dificultad con jugadores de distintas edades.
- En Chromium se completaron Shuriken de luna y Shuriken en pareja en ambos tamaños, con pulsaciones táctiles simuladas, pausa y limpieza, sin errores de consola. Se pueden repetir con `python3 tools/fiesta-shuriken466.py`. Las seis comparaciones de Arcade usaron el recorrido de `tools/fiesta-arcade462.py`, esperando repetición también en 3.2 y comprobando la salida táctil, por mando, pausa y cancelación.
- Las comprobaciones de navegador son parciales. La pasada general de mesa con `tools/fiesta-juegos-cpu.py` se interrumpió por la carga del entorno tras completar Avión y Cuerda sin errores. Las 83 pruebas de montaje se ejecutaron en Node. Quedan pendientes la partida larga en Safari de iPhone y iPad y las pruebas con mandos físicos.
