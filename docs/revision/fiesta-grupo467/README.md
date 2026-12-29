# Fiesta · 38 pruebas de grupo

Cada prueba usa su propia regla para decidir cuándo mostrar la ayuda. Las barras van dentro del marcador y no interceptan el tacto. El testigo marfil se acerca al tramo verde. El coral avisa de riesgo o recuperación. En los juegos sin marcador equivalente la señal se integra en el objeto, la interfaz de juego o la puntuación.

Los motivos que aparecen en el instante decisivo se dibujan en código. Se usa una textura de 192 × 192 por escena y hasta cuatro sprites reutilizables. El centro queda libre. Con movimiento reducido se conserva la señal sin rotación ni expansión. El reloj de Fiesta rige la desaparición. No se añade otro bucle, renderizador o temporizador.

## Comparativa en Chromium

Mismo tamaño, cuatro CPU y mismo paso de simulación desde la cuenta atrás. Renderizado del fotograma indicado con modelos reales. La semilla inicial se fija, pero la carga asíncrona y la animación de los personajes pueden variar.

| Modalidad | Antes | Después |
| --- | --- | --- |
| Taiko · 1180 × 820 | ![Antes de Taiko](taiko-1180-antes.jpg) | ![Después de Taiko](taiko-1180-despues.jpg) |
| Memoria · 390 × 844 | ![Antes de Memoria](memoria-390-antes.jpg) | ![Después de Memoria](memoria-390-despues.jpg) |

## Motivos de cada jugada

La lámina amplía las texturas generadas en Chromium con la función del juego. Las capturas de arriba muestran la escala en una partida.

![Los 38 motivos del instante decisivo a escala de revisión](grabados.jpg)

## Inventario por modalidad

| Juego | Señal para decidir o corregir | Evento que activa el motivo |
| --- | --- | --- |
| carritos | El escape se enciende en el descenso y se agranda durante la ventana de turbo perfecto | Flechas al aterrizar con turbo, más amplias en el perfecto |
| daruma | Segunda aguja interior por décimas, anticipación a los ocho toques y descarga al décimo | Válvula de aire, mayor con carga triple |
| arbol | Avance hacia el anclaje de dos o tres saltos y duración de la recuperación según haya salvado la caída | Hojas en la rama donde se gana el anclaje |
| matcha | El montículo de té gana volumen sobre el centro del bol según el margen de la cuchara | Pétalos en la entrada al nivel de agua válido |
| buda | Consumo del aviso mientras se frena, ligado al intervalo variable de cada ronda | Loto al parar a salvo durante el aviso |
| pesca | Tiempo restante de los 1300 ms de picada, sólo con línea libre | Gotas en el flotador al picar de verdad |
| taiko | Llegada de la nota pendiente y margen a ambos lados del pulso | Tambores que crecen con la racha perfecta |
| caballitos | Distancia a la valla y margen de despegue a la velocidad actual, de día o de noche | Herraduras en el plano superado, mayores con luz de luna |
| linternas | Tiempo de secado después de atrapar una nube | Tres faroles por la captura de oro |
| memoria | Proporción de la secuencia repetida sin revelar la respuesta | Cuatro destellos al cerrar la secuencia |
| sumo | Carga real del impulso antes de soltar | Abanicos donde se cruza la cuerda |
| nubes | Final del bloqueo y margen de reserva de 180 ms para el siguiente desplazamiento | Tres rayos al completar el escudo |
| kane | Momento de llegada del péndulo y ventana puntuable | Campanillas en el contacto perfecto |
| temizu | Nivel y márgenes de cada mano según el caudal de la fase | Tres gotas por el vertido de tres puntos |
| incienso | Recarga del golpe dentro y fuera del brasero | Humo al entrar, con intervalo para evitar parpadeos |
| farolhumo | Nivel previsto al parar, incluida la inercia y la tolerancia de cada ronda | Llamas en la altura que obtuvo tres puntos |
| cucharon | Cercanía real al letrero, margen de gracia y recuperación de un fallo | Cuatro cuencos en la estación que cierra el ritual |
| campana | Distancia angular al tirón válido que cambia con las campanadas | Batientes en el punto de impacto del gong |
| ojos | Tinta aplicada y aviso de derrame con el ancho del pincel | Pinceladas al presentar un ojo limpio de al menos 50 puntos |
| omikuji | Tiempo de exposición de la figura, bloqueo por anticipación y señal de alto | Tiras de fortuna al recibir los dos puntos de rapidez |
| toriicielo | Desviación de la altura prevista tras frenar frente al tercio central, más estrecho en oro | Portales al cruzar centrado |
| sensu | Avance de los seis pliegues y suspensión al cometer un error | Seis abanicos con el sentido del último pliegue |
| kendama | Proyección de la parábola respecto de la anchura de copa o punta | Copas de amplitud creciente según la dificultad |
| hanabi | Comparación al revelar la cuenta y la estimación relativa a la cifra real | Crisantemo cuando ambas coinciden |
| shinkansen | Tiempo previsto de parada frente a la ventana dorada de cada tren | Marcas a la altura del morro con parada de tres o cinco puntos |
| yukidaruma | Velocidad respecto del máximo actual según el tamaño de la bola, alerta de calor | Copo en la pila de doble crecimiento |
| tako | Deriva a 220 ms y anchura del núcleo de la corriente | Cometas al mantener tres segundos el vuelo en la corriente |
| onsen | Pulsos de vapor y última oportunidad de salto según la ronda | Olas en el lugar de salida con mayor radio en el último instante |
| pachinko | Posición de suelta sobre la vertical de la bandeja | Monedas perforadas en la casilla que paga tres o diez puntos |
| kusudama | Mecha en el receptor o portador y alerta de últimos dos segundos | Cintas en la recepción preparada |
| taru | Tiempo de llegada del barril y tramo de salto entre 500 y 240 ms | Barriles en salto perfecto según la racha |
| somen | Posibilidad de corregir una vez la elección durante la primera mitad de la bajada | Escudos al encadenar cuatro aciertos |
| yukigassen | Recuperación de la defensa, incluido el descuento de la parada justa | Cristal en el punto de bloqueo que habilita la réplica |
| bola | Duración del poder o margen hasta la cornisa al estar en riesgo | Giro y tamaño opuestos al crecer y encoger |
| zen | Zonas que se necesitan para tomar la delantera con los demás marcadores sin cambios | Surcos de rastrillo por cada nuevo máximo de cuatro zonas |
| kasa | Plazo de elección por jugador y alerta del último segundo | Sombrillas sobre cada elección correcta tras el cierre |
| gomi | Fracción de tiempo restante de cada objeto y alerta del último cuarto | Cubos al acertar un repaso o completar un trío |
| zabuton | Distancia al cojín libre indicado por la flecha y radio de contacto | Cojín en el asiento adjudicado, mayor para el primero |

## Verificación

- `node tools/fiesta-grupo467.js` carga los registros vigentes, exige 38 trazos distintos y comprueba la reutilización por plaza, la retirada, el modo de movimiento reducido, los límites de la aguja y la falta de lienzo. También simula el trazo limpio de Ojito y la reserva del receptor en Kusudama, dos casos que no se dieron en la partida automática.
- También se ejecutaron `fiesta-grupo-justo`, `fiesta-grupo446`, `fiesta-marcas-grupo`, `fiesta-remates-grupo`, `fiesta-remate`, `fiesta-remate456`, `fiesta-matcha`, `fiesta-shinkansen` y `fiesta-sumo` en Node.
- Se probaron las 38 modalidades en Chromium en varias tandas durante el desarrollo. Cada una llegó a una clasificación de cuatro jugadores de CPU, sin errores de ejecución ni indicadores de juego que quedaran montados al salir. En Nube Saltarina se corrigió el índice de la puerta y en Sensu se corrigió la medición de los marcadores ocultos antes de situarlos. Se repitieron ambas pruebas y cada una pasó 129 mediciones visibles de la interfaz sin salirse del área.
- La simulación adaptó `tools/fiesta-juegos-cpu.py` a pasos de 83 ms con modelos sustituidos, sin sonido ni renderizado continuo. La lámina de motivos y las capturas se generaron por separado. La fluidez real y la comodidad del control en iPhone y iPad requieren prueba física.
