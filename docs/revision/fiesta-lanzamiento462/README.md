# Kotodama 3.0 · El gesto, la jugada y la voz

[Informe visual para el iPad](./Informe-Fiesta.pdf) · [Escuchar los 18 personajes](../fiesta-matices462/reparto.mp3) · [Comparar el audio anterior](../fiesta-matices462/antes.mp3) y [el actual](../fiesta-matices462/despues.mp3)

## Qué cambia al jugar

- **Contactos.** Zumian vuelve al podio en 3D con sus 16 compañeros articulados. Se miden la altura de los hombros y la distancia entre manos. El saludo se adapta al tamaño, a las mangas y a lo que lleva cada compañero. [Antes y después en iPhone e iPad](../fiesta-manos462/README.md) · #967.
- **Repeticiones.** Los [83 minijuegos de mesa](../fiesta-repeticion462/README.md) y los [35 de Arcade](../fiesta-arcade462/README.md) tienen una forma de volver a ver la acción de la propia partida. Se conserva la cámara del juego cuando ya dispone de una segunda toma. En las demás se guarda una secuencia corta, se sigue el movimiento o se mantienen los carriles a la vista. Toca para omitir o usa el mando. Con la cámara desactivada, movimiento reducido, prácticas o presión de memoria se puede ir directamente al desenlace. #965 y #968.
- **Voces.** Los personajes se responden al coincidir en una casilla. Las bocas siguen las sílabas y las réplicas dejan respirar a la primera voz. Se reutilizan las grabaciones del proyecto y se sintetizan interjecciones breves cuando falta una toma adecuada. [Comparación de sonido y gestos](../fiesta-matices462/README.md) · #966.

## Cómo se comprobó

| Prueba | Resultado |
| --- | --- |
| 17 modelos articulados | 34 palmas, 136 de 136 parejas y 45 abrazos en la toma compartida |
| Estiramientos por encima del umbral | 22 027 en 2.55 y 3 125 en 3.0 sobre 35 628 975 muestras por versión |
| [Minijuegos de mesa](./repeticiones.csv) | 43 de grupo, 8 por equipos, 17 duelos y 15 premios. Ningún error de página o marcador retenido en el recorrido |
| Arcade | 87 configuraciones y 21 168 capturas simuladas. Coinciden posiciones, puntuaciones, resultado y estado aleatorio |
| Sonido | 288 encuentros con latencia simulada y 113 mezclas estéreo en Chromium |
| Regresión | 189 programas de prueba de Fiesta en Node completados tras corregir el entorno simulado de la foto de meta |
| Retratos y escenas | 25 ciclos con WebGL y 100 retratos, un contexto sin pérdida y sin texturas o geometrías adicionales al volver |
| Guardados | 320 partidas de lógica, 8 000 rondas, 800 reanudaciones y 10 tableros |
| Actualización | Partida guardada en Kinkaku-ji, ronda 16 de 25. Arranque sin conexión en cuatro tamaños. Se leen 18 retratos y audio en español e inglés |

El recorrido de juegos de mesa en Chromium aceleró el reloj y simplificó el dibujo. Los jugadores automáticos manejaron los controles tras habilitar la grabación. Se comprobó el montaje con el material disponible al terminar o la segunda cámara propia, y se revisaron capturas de una selección de títulos. En Abanico Veloz y Nube Saltarina se repitió la prueba con modelos completos y matrices actualizadas para descartar avisos de posicionamiento del simulador. Las 683 mediciones de cada juego quedaron dentro del encuadre.

En Kinkaku-ji se recorrieron 100 turnos con 37 minijuegos, incluidos 25 con entradas simuladas de tacto y mando. El audio estuvo activo durante las 25 rondas. Se provocaron 25 pausas y se verificaron los 25 puntos de guardado. Este ensayo sustituyó el decorado y el dibujo, omitió la ceremonia y redujo la frecuencia de muestreo, lo que descartó las repeticiones. Verifica la lógica de recuperación y salida.

Dos recorridos adicionales de cinco rondas conservaron el muestreo de la repetición. Al retirar el mando en cada ronda hubo cinco pausas, se descartaron las tomas y se pudo acabar. Con el mando conectado, las nueve jugadas se reprodujeron y la partida terminó con cinco guardados y sin errores. Estos dos ensayos usaron lienzos simplificados.

## Para la prueba física

En el iPad, abrir con conexión y confirmar 3.0. Probar Kinkaku-ji durante 25 rondas con sonido, mando y tacto. Comparar también los saludos de Zumian, la caída de las mangas de Geisha, el salto de Monje, la respuesta del zorro y una repetición de Arcade con invitado. Las pruebas de escritorio no miden la presión de memoria de Safari, la temperatura del dispositivo ni la latencia real de los auriculares.

La publicación ajusta el nombre visible en `app.js` y mantiene la numeración interna consecutiva en `version.json` y `sw.js` con la caché 460. Las imágenes y los audios de revisión quedan fuera de la carga inicial del juego.
