# Un salón de juegos en Shibuya

Hay treinta juegos originales. El de palas tiene tres pistas con reglas distintas, de modo que el selector del mapa recibe 32 fichas. Cada una abre una demostración del juego real y explica qué da puntos o cómo se pierden. Se puede jugar con mandos, teclado y superficies táctiles independientes en la misma pantalla.

## Del saque al resultado

| Dos jugadores con paredes laterales | Dos por equipo | Cuatro lados |
|---|---|---|
| ![Saque y guía](palas-1180.jpg) | ![Defensa por parejas](parejas-1180.jpg) | ![Cuatro lados en iPhone](cuatro-390.jpg) |
| ![Combate entre naves](cometa-820.jpg) | ![Rocas que se parten](astros-1180.jpg) | ![Tiro al arco](arco-390.jpg) |
| ![Regata](velas-1180.jpg) | ![Saltos en el estanque](estanques-390.jpg) | ![Bandejas](merienda-844.jpg) |
| ![Torre](torre-1180.jpg) | ![Pirotecnia](fuegos-820.jpg) | ![Resultado del partido](futbol-390.jpg) |

Las capturas corresponden al salón aislado con el reparto píxel de Shibuya. La versión anterior carece de esta pantalla. La comparación de entrada y salida desde el tablero corresponde a la integración de Shibuya.

## Cómo está hecho

- `fiesta-arcade.js` registra fichas y calcula los puntos, los empates y las decisiones de la CPU. Pinta en lienzo 2D y guarda un fondo fijo por partida. No añade contextos WebGL.
- `fiesta-arcade-juegos.js` incluye palas, naves, asteroides y juegos de patio. Los saques tienen espera, el golpe de pala cambia el ángulo y la aceleración tiene un límite. El marcador empieza con siete puntos por lado. Las rocas grandes se dividen en dos.
- `fiesta-arcade-pista.js` añade carreras de desplazamiento lateral y retos de feria de puntería, ritmo, equilibrio y memoria.
- `fiesta-arcade-sala.js` y `fiesta-arcade.css` muestran la guía, la cuenta atrás, el marcador por jugador, pausa y resultado. Respetan la preferencia del sistema de reducir movimiento. La palanca lee la inclinación de manera proporcional a partir de una zona muerta del 14,5 %. El control se puede soltar o interrumpir sin dejar pulsaciones activas. Los índices del resultado pertenecen a la partida de Fiesta.
- `index.html` carga los cuatro scripts y el estilo. No se incorporan imágenes, melodías, tipografías ni paquetes externos.

## Pruebas y límites

- `node tools/fiesta-arcade456.js` comprueba 246 partidas en todos los tamaños de grupo admitidos y tres dificultades. Terminaron todas, con 46 empates. Hay comprobaciones específicas de puntos, goles, paredes, división de asteroides y lectura del mando.
- En Chromium con reloj acelerado se comprobaron guía, inicio, pausa, reanudación y cierre de las 32 fichas a 390×844, 844×390, 667×375, 1180×820 y 820×1180. Los 160 recorridos mantuvieron los controles dentro de la pantalla. Se completaron las 32 partidas con CPU hasta el cierre. Además se probaron pulsaciones de mando, pausa y dos dedos simultáneos con eventos simulados, sin errores de consola.
- Falta contrastar la sensibilidad, la dificultad y el tamaño de los controles con niños y adultos en iPad y iPhone físicos. El salón contempla multijugador local. La invitación por teléfono mantiene la rotación normal del tablero.

Como criterio de diseño para la sensibilidad, la respuesta de los controles y el juego local se consultaron las reseñas de [Atari 50](https://steamcommunity.com/app/1919470/reviews/?browsefilter=toprated&filterLanguage=english) y [Atari Vault](https://steamcommunity.com/app/400020/reviews/?browsefilter=toprated&filterLanguage=english) en Steam y la [crítica de Nintendo Life](https://www.nintendolife.com/reviews/nintendo-switch/atari-50-the-anniversary-celebration). Esas opiniones no miden las preferencias de los niños.

## Catálogo y reglas

| Juego | Jugadores | Objetivo |
|---|---|---|
| Rayo del puerto | 2 | Defiende tu lado. Cada gol te quita un punto. La pelota acelera y rebota en las dos paredes. |
| Pareja relámpago | 4 | Proteged juntos vuestra portería. Cada pala cubre media pista. Un gol resta un punto al equipo. |
| Cuatro orillas | 4 | Cada cual defiende un borde. Rebota con la punta para apuntar. Conserva más puntos que los demás. |
| Escuadrón luciérnaga | 2 a 4 | Dispara a las otras naves. Tu morro busca al rival más cercano. Un impacto vale dos puntos. |
| Cantera de estrellas | 2 a 4 | Rompe las rocas grandes y luego los fragmentos. Esquiva los trozos o pierdes un punto. |
| Mural de las mareas | 2 a 4 | Pisa las baldosas para pintarlas. Puedes cubrir la pintura rival. Gana quien conserve más. |
| El tesoro del ciervo | 2 a 4 | Toca al portador para quitarle la gema. Cada medio segundo que la conserves ganas un punto. |
| Paquete de truenos | 2 a 4 | Pasa el tambor rojo tocando a un rival. Al acabar la cuenta su dueño pierde un punto. |
| Correo del bosque | 2 a 4 | Busca una gema y regresa a tu casa de color. Cada entrega vale tres puntos. |
| El claro de la luna | 2 a 4 | Quédate dentro del círculo dorado en movimiento. Puedes compartirlo con tus amigos. |
| Pesca con red | 2 a 4 | Entra en el agua y lanza la red cuando una perla quede dentro de tu aro. Si fallas tardas más. |
| Balón de bambú | 2 | Lleva la pelota a la portería rival. Apunta arriba o abajo y chuta cuando estés cerca. |
| Azoteas de Kioto | 2 a 4 | Salta cuando el barril esté cerca. Si hay dos apilados, mantén para saltar más alto. |
| Gruta de ámbar | 2 a 4 | Salta los barriles de oro. Bajo el techo rojo pasa sin saltar. Suelta entre obstáculos. |
| Ronda de cometas | 2 a 4 | Mantén para subir y suelta para bajar. Pasa por los huecos entre los postes. |
| Perlas de Ise | 2 a 4 | Mantén para bucear y suelta para subir. Las perlas doradas valen tres puntos. |
| Paradas del valle | 2 a 4 | Mantén el freno hasta parar dentro de la estación. El centro vale tres. Suelta para arrancar. |
| Regata del estrecho | 2 a 4 | Mantén para acelerar. Suelta antes de entrar en rojo. Cruzar rápido vale hasta tres. |
| Tres carriles | 2 a 4 | Sube o baja para esquivar la barrera. Pasar por el carril central vale el doble. |
| Arroz en ruta | 2 a 4 | Corre sobre los bocados de arroz. Salta solo las cruces rojas para evitar perder dos puntos. |
| Cestas flotantes | 2 a 4 | Mueve tu cesta bajo cada gema. Dorada vale tres y blanca uno. En el centro ganas uno extra. |
| La torre de cedro | 2 a 4 | Suelta la viga sobre tu torre. Apóyala bien para mantener su anchura. Si cae, reconstruye. |
| Arco del santuario | 2 a 4 | La mira cruza la diana. Dispara cuando llegue al centro dorado para ganar tres puntos. |
| Sombreros rojos | 2 | Mueve el mazo sobre el brote azul y pulsa cuando la seta se abra. La rapidez suma. |
| Vigías del puerto | 2 a 4 | Pulsa solo al ver la gema en el farol. Si hay una cruz o está apagado, espera. La rapidez suma. |
| Fuerza de bronce | 2 a 4 | Mantén para subir el nivel y suelta en el centro dorado. Un intento por tanda. |
| Gran tambor del río | 2 a 4 | Cuando el aro dorado coincida con el tambor, toca una vez. El golpe exacto vale tres. |
| Código del cielo | 2 a 4 | Elige la esfera indicada. Izquierda para I, arriba para II, derecha para III. Centra la palanca entre señales. |
| El espejo del zorro | 2 | Mueve la palanca al lado contrario de la flecha. Vuelve al centro antes de la siguiente señal. |
| La cosecha y el rayo | 2 a 4 | Guarda antes de que termine el aviso rojo. Si guardas tres o más gemas juntas ganas dos extra. |
| Dos ecos | 2 | Respeta el primer salto rojo. Toca al empezar el segundo salto, justo cuando aparece «¡Tú!». |
| Mensajes del monte | 2 a 4 | Recuerda en qué puerta apareció la gema. Cuando leas «¡Elige!», señala izquierda o derecha. |

## Antes de entrar en el salón

La partida de Shibuya en 2.50 seguía en el tablero convencional. Estas dos vistas sirven de punto de partida para comparar con los juegos de palas mostrados al inicio. El PR del mapa conecta este catálogo con la partida.

| Tablero en horizontal | Tablero en vertical |
| --- | --- |
| ![Shibuya](tablero-antes-1180.jpg) | ![Shibuya](tablero-antes-390.jpg) |
