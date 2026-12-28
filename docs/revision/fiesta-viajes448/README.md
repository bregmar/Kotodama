# Fiesta · Cuatro viajes de estrella

Al empezar, Tanuki da una pista. En la primera estrella dorada, cada jugador puede elegir el suceso habitual o probar la aventura. En el mapa se indica qué se puede descubrir. Una vez conseguido el beneficio se recuperan las estrellas de siempre para esa ficha.

| Tablero | Qué buscar | Decisión |
| --- | --- | --- |
| Chūreitō | El teleférico rojo llega al santuario del alba | Pagar el precio del sello y quedarse en la casilla o ir gratis a la cima. |
| Kinkaku-ji y Ginkaku-ji | Diez criaturas y noventa fuegos fatuos abren la puerta de medianoche | Tomar el sendero de hasta tres pasos sin cobrar casillas o guardar un farol que protege de una roja o un robo del zorro. |
| Nara | Seguir al ciervo blanco por el bosque | Darle galletas a cambio del goshuin. Se puede regresar con galletas si la primera visita fue de reconocimiento. |
| Shibuya | Subir a la terraza y mirar los fuegos artificiales | Bajar a dos pasos del templo o quedarse en la casilla con cuatro fichas más. |

## Antes y después

Chromium con WebGL por software. La prueba coloca al jugador en una estrella, ejecuta el evento de la versión 446 y después el nuevo desvío desde esa misma casilla. Se avanza el reloj de forma controlada. Los tamaños corresponden a ventanas de navegador. Se incluyen tomas con Hakuryū para revisar el paso por la cabina y la salida al muelle.

| Escena | Vista | Antes | Viaje | Elección | Detalles |
| --- | --- | --- | --- | --- | --- |
| Fuji | 1180 × 820 | [Casilla](fuji-antes-1180.jpg) | [Recorrido](fuji-despues-1180.jpg) | [Decisión](fuji-elige-despues-1180.jpg) | [Entrada](fuji-subida-despues-1180.jpg) · [Desenlace](fuji-final-despues-1180.jpg) |
| Fuji | 820 × 1180 | [Casilla](fuji-antes-820.jpg) | [Recorrido](fuji-despues-820.jpg) | [Decisión](fuji-elige-despues-820.jpg) |  |
| Fuji | 390 × 844 | [Casilla](fuji-antes-390.jpg) | [Recorrido](fuji-despues-390.jpg) | [Decisión](fuji-elige-despues-390.jpg) |  |
| Kioto | 1180 × 820 | [Casilla](kioto-antes-1180.jpg) | [Recorrido](kioto-despues-1180.jpg) | [Decisión](kioto-elige-despues-1180.jpg) | [Entrada](kioto-subida-despues-1180.jpg) · [Desenlace](kioto-final-despues-1180.jpg) |
| Kioto | 820 × 1180 | [Casilla](kioto-antes-820.jpg) | [Recorrido](kioto-despues-820.jpg) | [Decisión](kioto-elige-despues-820.jpg) |  |
| Kioto | 390 × 844 | [Casilla](kioto-antes-390.jpg) | [Recorrido](kioto-despues-390.jpg) | [Decisión](kioto-elige-despues-390.jpg) |  |
| Nara | 1180 × 820 | [Casilla](nara-antes-1180.jpg) | [Recorrido](nara-despues-1180.jpg) | [Decisión](nara-elige-despues-1180.jpg) | [Entrada](nara-subida-despues-1180.jpg) · [Desenlace](nara-final-despues-1180.jpg) |
| Nara | 820 × 1180 | [Casilla](nara-antes-820.jpg) | [Recorrido](nara-despues-820.jpg) | [Decisión](nara-elige-despues-820.jpg) |  |
| Nara | 390 × 844 | [Casilla](nara-antes-390.jpg) | [Recorrido](nara-despues-390.jpg) | [Decisión](nara-elige-despues-390.jpg) |  |
| Shibuya | 1180 × 820 | [Casilla](shibuya-antes-1180.jpg) | [Recorrido](shibuya-despues-1180.jpg) | [Decisión](shibuya-elige-despues-1180.jpg) | [Entrada](shibuya-subida-despues-1180.jpg) · [Desenlace](shibuya-final-despues-1180.jpg) |
| Shibuya | 820 × 1180 | [Casilla](shibuya-antes-820.jpg) | [Recorrido](shibuya-despues-820.jpg) | [Decisión](shibuya-elige-despues-820.jpg) |  |
| Shibuya | 390 × 844 | [Casilla](shibuya-antes-390.jpg) | [Recorrido](shibuya-despues-390.jpg) | [Decisión](shibuya-elige-despues-390.jpg) |  |
| Fuji con Hakuryū | 1180 × 820 | Ensayo adicional | [Recorrido](fuji-dragon-1180.jpg) | [Decisión](fuji-elige-dragon-1180.jpg) | [Entrada](fuji-subida-dragon-1180.jpg) · [Desenlace](fuji-final-dragon-1180.jpg) |
| Fuji con Hakuryū | 820 × 1180 | Ensayo adicional | [Recorrido](fuji-dragon-820.jpg) | [Decisión](fuji-elige-dragon-820.jpg) |  |
| Fuji con Hakuryū | 390 × 844 | Ensayo adicional | [Recorrido](fuji-dragon-390.jpg) | [Decisión](fuji-elige-dragon-390.jpg) |  |

## Revisión para Claude y Mario

- Ejecutar `node tools/fiesta-viajes.js` y `node tools/fiesta-procesion.js`. Se cubren las opciones humanas y de CPU, el viaje habitual, la cancelación, el modo de movimiento reducido, los recursos insuficientes y los cruces con marea o reversa.
- En Chromium se comprobó el guardado tras el cobro de 25 fichas por el sello del Fuji, la llegada de Hakuryū a la cima, el intercambio en Nara, los pasos en Kioto y el regreso al tablero de Shibuya. El cierre de cada prueba dejó a cero las geometrías y texturas del renderizador. No se añade un segundo contexto WebGL.
- Probar en Safari del iPad la elección con mando y tacto, la orientación al desembarcar y el rendimiento en una partida de 25 rondas. Para comparar con los eventos anteriores se puede usar `localStorage.kFzViajes='0'` y recargar. Eliminar esa clave para restaurar los viajes.
