# Fiesta · Interrupciones al volver a Kinkaku-ji

Se informaron dos cierres en una partida, cerca de las rondas 6 y 13 después de un minijuego. El autoguardado permitió terminar. No hay un informe de cierre de iOS ni una reproducción idéntica. Las pruebas siguientes miden causas posibles y el comportamiento de la recuperación.

## Memoria y vuelta al tablero

- El cargador de las fichas comparte las imágenes antes de descomprimirlas. Cada modelo conserva esqueleto, materiales y animación independientes. Al salir de la selección y de la partida se retiran las referencias. En dispositivos táctiles las texturas de color se limitan a 1024 píxeles de lado y las auxiliares a 512. El límite de la caché de imágenes es 64 MiB en ese perfil.
- Los modelos de Monje, Neko, Jabalí, Kodama, Tanuki y Kitsune, cargados tres veces en Chromium, generaron antes 57 imágenes temporales y después 19. El tamaño estimado en RGBA de las imágenes de la caché pasó de 160 a 37 MiB. El conjunto distinto del tablero de prueba bajó de 156 a 39 MiB. El cálculo es ancho por alto por cuatro bytes, sin mipmaps, superficies internas del navegador, audio o memoria auxiliar de GPU.
- Al volver al tablero en móvil se adelanta la liberación de la escena. Se retiran las referencias de Barriles, Banderas y Daruma y también controles, observadores de puntero y actualizaciones temporales si el juego se interrumpe.
- En el perfil táctil se evita el destino HDR con cuatro muestras. El lienzo principal admite hasta 2,45 millones de píxeles y la sombra 1536 por lado. Las luces y el efecto de contorno permanecen.
- Ante un autoguardado interrumpido se usa un perfil ligero con hasta 1,45 millones de píxeles, sombra de 1024, renderizado directo y podio en fotos sin segundo contexto. El aviso permanece disponible si vuelve a cerrarse la app antes del primer turno recuperado. En una partida nueva se recupera el perfil normal. Para comparar sin el ajuste gráfico se puede usar `localStorage.kFzMargen='0'` y volver a abrir. Borrar la clave restaura el ajuste.

## Pruebas y alcance

Dos simulaciones aceleradas de 25 rondas en Kinkaku-ji alcanzaron el ganador. La segunda, con las mejoras de la serie combinadas, ejecutó 100 turnos, 34 minijuegos y audio activo en las 25 rondas, con entradas simuladas de mando y tacto en 25 juegos. Terminó sin errores registrados y sin referencias de diagnóstico ni texturas en caché al salir. El reloj estaba acelerado y el dibujo continuo sustituido. El uso de memoria de todo el proceso y la fluidez de iOS siguen pendientes.

En una prueba separada con WebGL de Chromium se cargó el tablero con cuatro jugadores y se cambiaron dos veces las escenas con modelos animados. Al regresar se midieron 550 geometrías y 76 texturas en ambas vueltas. Al salir quedaron cero de ambas y el registro de errores vacío. Las imágenes del tablero muestran v447 y la prueba combinada. La comparación de recuperación usa un autoguardado de ejemplo en la ronda 13 y dos aperturas consecutivas del aviso hasta la entrega de la partida al juego.

| Vista | Antes | Después |
| --- | --- | --- |
| Tablero | [Horizontal](tablero-antes-1180.jpg) · [Vertical](tablero-antes-820.jpg) · [Móvil](tablero-antes-390.jpg) | [Horizontal](tablero-despues-1180.jpg) · [Vertical](tablero-despues-820.jpg) · [Móvil](tablero-despues-390.jpg) |
| Continuar | [Horizontal](continuar-antes-1180.jpg) · [Vertical](continuar-antes-820.jpg) · [Móvil](continuar-antes-390.jpg) | [Horizontal](continuar-despues-1180.jpg) · [Vertical](continuar-despues-820.jpg) · [Móvil](continuar-despues-390.jpg) |

Para reproducir las comprobaciones locales, ejecutar con Node los archivos de `tools/` llamados `fiesta-margen.js`, `fiesta-memoria-cierre.js`, `fiesta-guardado.js`, `fiesta-estabilidad.js`, `fiesta-muestras.js` y `fiesta-medidor.js`.

Para Claude y Mario queda una partida de 25 rondas en el iPhone donde ocurrió el cierre y otra en iPad con sonido, mando y tacto. Revisar el regreso de Barriles, Daruma, Banderas y el podio en las rondas 6 y 13. Con `?rendimiento=1` el panel muestra el tamaño estimado de las imágenes reutilizadas y los hitos de la partida. Si se repite un cierre, anotar el último minijuego y si se llegó a ver el podio. Comparar con el registro de memoria del dispositivo cuando esté disponible.
