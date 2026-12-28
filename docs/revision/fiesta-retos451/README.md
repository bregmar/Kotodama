# Fiesta · Once puestos y dos duelos

Se conservan los premios de la partida, los mandos, el formato de guardado y los nombres del catálogo. Las reglas nuevas se aplican en las rondas jugables. Flecha Veloz usa la implementación de `fiesta-solo-yabusame.js`, que se carga después del prototipo de `fiesta-minis3.js`.

## Cambios y comprobaciones en partida

| Juego | Cambio | Qué probar |
| --- | --- | --- |
| Kendo | Los dos participantes miden el reflejo en milisegundos de reacción. El amago levanta el bambú, el golpe deja una estela y la salida anticipada concede el punto sin mostrar un ataque ficticio. | Pulsar antes de «¡MEN!» y comparar dos tiempos próximos en otra ronda. La estela respeta el movimiento reducido. |
| Karuta | El reparto sin reemplazo permite doce palabras distintas. Las dos manos contienen las mismas cuatro cartas en el mismo orden. La palabra aparece al abrir el control y las cartas revelan la elección y la respuesta. | Ver las cuatro alternativas antes de oír la palabra. Comprobar los turnos, fallos, pistas y empates. |
| Tiro de Feria | La recarga del corcho distingue centro, lateral y vacío. Una corona muestra su duración y dos flechas avisan de cada carril. Los premios derribados regresan por los laterales del mueble. | Disparar con dos dedos y comparar la espera tras un centro y un fallo. |
| Kingyo | Cada pez se desvía de su órbita y orienta el cuerpo en la dirección de nado. Un arco y una nota anticipan el próximo cruce con la red. | Distinguir el aviso de la señal de captura y comprobar que solo se consume papel al pulsar. |
| Takoyaki | Los pinchos recorren las filas en zigzag. La siguiente pieza anticipa su cocción y solo se admite un giro por visita. Dos aciertos seguidos atenúan el fuego de las piezas doradas durante 2,4 segundos de juego. | Evitar las piezas azules y quemadas. Encadenar dos volteos y observar la señal celeste. |
| Kakigōri | Una guía marca el intervalo de corte perfecto. Los límites del hielo coinciden con el corte y se anticipa el porcentaje que se conserva. El avance frena sobre bases estrechas. | Recortar ambos extremos y encadenar dos capas exactas para enfriar la siguiente. |
| Suzu | Dos arcos acompañan los extremos de la cuerda. El ritmo crece por campanadas y se relaja tras un tropiezo. El ámbar protege de un error. | Tocar dos veces en la misma pasada y comprobar que una equivocación repetida solo descuente una vez. |
| Cucharón Travieso | El cucharón regresa al destino omitido hasta acertar. El mango se acorta en perspectiva y cinco gotas reutilizables enlazan el cuenco y la medalla. | Dejar pasar la estación tres veces, completar el paso y comprobar el retorno al agua. |
| Lluvia de Mochis | La primera tanda es segura. En las siguientes hay una moneda por tanda de cinco y nunca caen dos peligros consecutivos. La estela y el círculo predicen el aterrizaje. La CPU decide en orden de caída. | Atrapar la moneda y esquivar una castaña. Comprobar la separación después del peligro. |
| Farolito Río Abajo | Una senda de espuma tras las rocas anticipa la próxima curva. El río se suaviza al cambiar dos carriles. El indicador distingue girar ahora y girar después. | Mantener el paso seguro hasta superar las rocas antes de seguir la curva. |
| Grulla Express | La primera hoja introduce tres direcciones distintas. Los pliegues marcan la demostración. Tras el repaso hay una corrección por hoja sin punto gratis. Cada grulla completa vuela a su propio sitio. | Pausar la demostración, esperar la pista final y equivocarse una o dos veces en la misma hoja. |
| Tijeras de Bonsái | El dedo selecciona el tallo proyectado. El mando respeta la selección manual y evita cortar el sustituto de un brote caducado. Se reutilizan brotes y flores y se visualiza el tiempo de reserva. | Tocar junto a una flor, navegar con cruceta y comprobar el brote especial tras tres cortes. |
| Flecha Veloz | La mirilla y la punta comparten el punto de contacto. Las marcas de la diana se cierran al acercarse. Se compensa el menor tamaño de los últimos blancos y el botón táctil sigue la ventana de disparo. | Comparar oro, centro verde y disparo tarde. Comprobar que el primer galope pide esperar. |

## Verificación

- `node tools/fiesta-retos451.js` prueba los trece juegos con funciones del código activo, incluyendo las dieciocho estaciones del ritual a 30, 60 y 120 Hz.
- Se ejecutaron también las pruebas de Fiesta de `matsuri`, `yatai`, `duelos-limites`, `duelos450`, `duelos`, `premios-turno`, `retos`, `puestos`, `premio-planos` y `juegos-encuadre` en `tools/`.
- En Chromium terminaron 39 rondas automáticas a 390 × 844, tres niveles de CPU en cada juego, con pasos de 50 ms y el renderizado continuo desactivado. No se registraron errores de ejecución ni quedaron controles en pantalla al cerrar.
- Las imágenes comparan encuadres de juego en Chromium con ventanas de 390 × 844, 820 × 1180 y 1180 × 820 repartidas entre los juegos.

Las simulaciones usan reloj controlado y sonido desactivado. Quedan pendientes la prueba con familias, la latencia de mandos reales, la mezcla de audio y el rendimiento sostenido en Safari de iPhone e iPad. Las partidas simuladas comprueban que la ronda termina y devuelve un resultado. Para evaluar la dificultad hace falta una muestra de jugadores.

## Galería de juego

Capturas directas de Chromium. Cada pareja compara el mismo tamaño de pantalla y momento de referencia en la partida. El reloj avanza por pasos y se dibuja el fotograma de muestra con WebGL. En las reglas de precisión y velocidad el cambio puede apreciarse solo en movimiento.

|Juego|Antes|Después|
|---|---|---|
|¡Suzu-Suzu!|[Ver](s-suzu-antes-1180.jpg)|[Ver](s-suzu-despues-1180.jpg)|
|Cucharón Travieso|[Ver](s-temizu-antes-390.jpg)|[Ver](s-temizu-despues-390.jpg)|
|¡Lluvia de Mochis!|[Ver](s-mochimaki-antes-820.jpg)|[Ver](s-mochimaki-despues-820.jpg)|
|Farolito Río Abajo|[Ver](s-toro-antes-1180.jpg)|[Ver](s-toro-despues-1180.jpg)|
|Grulla Express|[Ver](s-grulla-antes-390.jpg)|[Ver](s-grulla-despues-390.jpg)|
|Tijeras de Bonsái|[Ver](s-bonsai-antes-820.jpg)|[Ver](s-bonsai-despues-820.jpg)|
|Tiro de Feria|[Ver](s-shateki-antes-1180.jpg)|[Ver](s-shateki-despues-1180.jpg)|
|Pesca-Pez|[Ver](s-kingyo-antes-390.jpg)|[Ver](s-kingyo-despues-390.jpg)|
|Taco-Volteo|[Ver](s-takoyaki-antes-820.jpg)|[Ver](s-takoyaki-despues-820.jpg)|
|Torre Helada|[Ver](s-kakigori-antes-1180.jpg)|[Ver](s-kakigori-despues-1180.jpg)|
|Flecha Veloz|[Ver](s-yabusame-antes-390.jpg)|[Ver](s-yabusame-despues-390.jpg)|
|¡MEN!|[Ver](d-kendo-antes-820.jpg)|[Ver](d-kendo-despues-820.jpg)|
|Karuta Rayo|[Ver](d-karuta-antes-1180.jpg)|[Ver](d-karuta-despues-1180.jpg)|
