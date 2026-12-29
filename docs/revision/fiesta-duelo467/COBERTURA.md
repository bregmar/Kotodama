# Fiesta · Qué cambió en las 86 modalidades que quedaban

La unidad es una modalidad jugable. Los mismos controles en duelo y por equipos pueden tener reglas distintas. La referencia es [la revisión de 3.3](../fiesta-juegos466/README.md). Al comparar los identificadores registrados en el juego con los inventarios de esta entrega, el recuento pasa de 32 a 118 modalidades con una intervención propia. Esto mide cobertura, no diversión ni calidad percibida.

| Grupo | En 3.3 | Incorporadas | Retocadas otra vez | Total del catálogo |
| --- | ---: | ---: | ---: | ---: |
| Grupo | 5 | 38 | 0 | 43 |
| Duelo | 1 | 16 | 0 | 17 |
| Equipos | 1 | 7 | 1 | 8 |
| Premio | 8 | 7 | 0 | 15 |
| Arcade | 17 | 18 | 17 | 35 |
| Total | 32 | 86 | 18 | 118 |

## Para probar y para integrar

Mantener el orden de los PR. Cada galería tiene su comparativa con la referencia. La app permanece en 3.3 hasta que se publique la serie completa.

1. [Voces y ejemplos de audio](../fiesta-voces467/) · PR #1006.
2. [Salón de Shibuya](../fiesta-arcade467/) · PR #1007.
3. [Expresiones y capturas de la partida](../fiesta-rostros467/) · PR #1008. El ensayo interactivo se abre en `tools/fiesta-dialogo467.html` desde el servidor del proyecto.
4. [Grupo y lámina de los 38 motivos](../fiesta-grupo467/) · PR #1009.
5. [Duelos, equipos y premios](README.md) · Último PR de la serie.

En Chromium llegaron al resultado 38 modalidades de grupo y 31 entre duelos, equipos y premios. Las pruebas de lógica usaron reloj simulado y se tomaron las capturas con modelos completos en una selección. En Arcade se probaron 35 cartuchos y 87 combinaciones de plazas. Las pruebas automáticas no representan sesiones físicas. Se verificaron 230 scripts de Fiesta durante la integración, repitiendo los afectados por correcciones. El ensayo de guardado de 320 partidas de 25 rondas coteja el recorrido y los turnos con y sin interrupciones. No mide GPU ni FPS.

Antes de dar por cerrado el acabado conviene comprobar la legibilidad en Safari con diferentes tamaños de pantalla, el sonido con altavoz y Bluetooth, 25 rondas con uso mixto de tacto y mando y el juego de invitados. Para comprobar dificultad en familia, anotar por separado si se entendió el objetivo sin ayuda, si se identificó quién ganó el punto y si se quiso repetir.

## Grupo

| Juego | Señal o cambio |
| --- | --- |
| Carrera de Carritos · `g:carritos` | El escape se enciende en el descenso y se agranda durante la ventana de turbo perfecto · Flechas al aterrizar con turbo, más amplias en el perfecto |
| Infla el Daruma · `g:daruma` | Segunda aguja interior por décimas, anticipación a los ocho toques y descarga al décimo · Válvula de aire, mayor con carga triple |
| El Árbol de los Darumas · `g:arbol` | Avance hacia el anclaje de dos o tres saltos y duración de la recuperación según haya salvado la caída · Hojas en la rama donde se gana el anclaje |
| Ceremonia del Matcha · `g:matcha` | El montículo de té gana volumen sobre el centro del bol según el margen de la cuchara · Pétalos en la entrada al nivel de agua válido |
| Los Ojos del Gran Buda · `g:buda` | Consumo del aviso mientras se frena, ligado al intervalo variable de cada ronda · Loto al parar a salvo durante el aviso |
| Pesca de Koi · `g:pesca` | Tiempo restante de los 1300 ms de picada, sólo con línea libre · Gotas en el flotador al picar de verdad |
| Tambores Taiko · `g:taiko` | Llegada de la nota pendiente y margen a ambos lados del pulso · Tambores que crecen con la racha perfecta |
| Carrera de Caballitos · `g:caballitos` | Distancia a la valla y margen de despegue a la velocidad actual, de día o de noche · Herraduras en el plano superado, mayores con luz de luna |
| Lluvia de Linternas · `g:linternas` | Tiempo de secado después de atrapar una nube · Tres faroles por la captura de oro |
| Farolitos Gemelos · `g:memoria` | Proporción de la secuencia repetida sin revelar la respuesta · Cuatro destellos al cerrar la secuencia |
| ¡Hakkeyoi! Gran Sumo · `g:sumo` | Carga real del impulso antes de soltar · Abanicos donde se cruza la cuerda |
| Nube Veloz · `g:nubes` | Final del bloqueo y margen de reserva de 180 ms para el siguiente desplazamiento · Tres rayos al completar el escudo |
| ¡Gooong! · `g:kane` | Momento de llegada del péndulo y ventana puntuable · Campanillas en el contacto perfecto |
| Agua Pura · `g:temizu` | Nivel y márgenes de cada mano según el caudal de la fase · Tres gotas por el vertido de tres puntos |
| Humo de la Suerte · `g:incienso` | Recarga del golpe dentro y fuera del brasero · Humo al entrar, con intervalo para evitar parpadeos |
| Farol de Humo · `g:farolhumo` | Nivel previsto al parar, incluida la inercia y la tolerancia de cada ronda · Llamas en la altura que obtuvo tres puntos |
| Agua, Mano, ¡Boca! · `g:cucharon` | Cercanía real al letrero, margen de gracia y recuperación de un fallo · Cuatro cuencos en la estación que cierra el ritual |
| Columpio del Gong · `g:campana` | Distancia angular al tirón válido que cambia con las campanadas · Batientes en el punto de impacto del gong |
| Ojito de Daruma · `g:ojos` | Tinta aplicada y aviso de derrame con el ancho del pincel · Pinceladas al presentar un ojo limpio de al menos 50 puntos |
| ¡Gran Suerte! · `g:omikuji` | Tiempo de exposición de la figura, bloqueo por anticipación y señal de alto · Tiras de fortuna al recibir los dos puntos de rapidez |
| Nube Saltarina · `g:toriicielo` | Desviación de la altura prevista tras frenar frente al tercio central, más estrecho en oro · Portales al cruzar centrado |
| Abanico Veloz · `g:sensu` | Avance de los seis pliegues y suspensión al cometer un error · Seis abanicos con el sentido del último pliegue |
| Kendama Hop · `g:kendama` | Proyección de la parábola respecto de la anchura de copa o punta · Copas de amplitud creciente según la dificultad |
| Cuenta Hanabi · `g:hanabi` | Comparación al revelar la cuenta y la estimación relativa a la cifra real · Crisantemo cuando ambas coinciden |
| ¡Frena el Shinkansen! · `g:shinkansen` | Tiempo previsto de parada frente a la ventana dorada de cada tren · Marcas a la altura del morro con parada de tres o cinco puntos |
| Muñeco Gigante · `g:yukidaruma` | Velocidad respecto del máximo actual según el tamaño de la bola, alerta de calor · Copo en la pila de doble crecimiento |
| Cometa en el Viento · `g:tako` | Deriva a 220 ms y anchura del núcleo de la corriente · Cometas al mantener tres segundos el vuelo en la corriente |
| Aguanta en el Onsen · `g:onsen` | Pulsos de vapor y última oportunidad de salto según la ronda · Olas en el lugar de salida con mayor radio en el último instante |
| Pachinko Neko · `g:pachinko` | Posición de suelta sobre la vertical de la bandeja · Monedas perforadas en la casilla que paga tres o diez puntos |
| Kusudama Pasa-Pasa · `g:kusudama` | Mecha en el receptor o portador y alerta de últimos dos segundos · Cintas en la recepción preparada |
| Salta los Barriles · `g:taru` | Tiempo de llegada del barril y tramo de salto entre 500 y 240 ms · Barriles en salto perfecto según la racha |
| Nagashi Sōmen · `g:somen` | Posibilidad de corregir una vez la elección durante la primera mitad de la bajada · Escudos al encadenar cuatro aciertos |
| Yukigassen: Guerra de Nieve · `g:yukigassen` | Recuperación de la defensa, incluido el descuento de la parada justa · Cristal en el punto de bloqueo que habilita la réplica |
| Bola Loca · `g:bola` | Duración del poder o margen hasta la cornisa al estar en riesgo · Giro y tamaño opuestos al crecer y encoger |
| Rastrillo Zen · `g:zen` | Zonas que se necesitan para tomar la delantera con los demás marcadores sin cambios · Surcos de rastrillo por cada nuevo máximo de cuatro zonas |
| ¿Dónde está Tanuki? · `g:kasa` | Plazo de elección por jugador y alerta del último segundo · Sombrillas sobre cada elección correcta tras el cierre |
| ¡A Separar la Basura! · `g:gomi` | Fracción de tiempo restante de cada objeto y alerta del último cuarto · Cubos al acertar un repaso o completar un trío |
| ¡Al Cojín! · `g:zabuton` | Distancia al cojín libre indicado por la flecha y radio de contacto · Cojín en el asiento adjudicado, mayor para el primero |

## Duelos

| Juego | Señal o cambio |
| --- | --- |
| Duelo de Kendo · `d:kendo` | Corte de luz al contacto con el bambú y diferencia entre las dos respuestas en milisegundos cuando se pueden comparar. |
| Tsunahiki · `d:cuerda` | Lectura desde el centro hacia el equipo que tira. Abanico al recuperar una ventaja clara, sin chispazos continuos al cruzar el cero. |
| Pum-Mochi · `d:mochi` | Aro verde para el intervalo perfecto, onda en el mortero y remate distinto al encadenar golpes. |
| Hanetsuki · `d:hane` | El arco dorado se consume al agotarse el tiempo para devolver el volante. Un abanico acompaña el golpe. |
| Karuta · `d:karuta` | Respuesta destacada al descubrir la carta. Cinco pétalos acompañan el vuelo de la que da el punto. |
| Daruma Otoshi · `d:otoshi` | Marcas en el centro de la barra, posición retenida del golpe y cinco marcas de avance. El abanico nace en el bloque alcanzado. |
| Avioncitos de Papel · `d:avion` | Lectura del aterrizaje según el lado del centro en el que cae el avión y remolino de aire al acertar. |
| ¡Fuera, Oni! · `d:mame` | Color del impacto asociado a la máscara. Flor para la cadena de tres. |
| El Tronco del Estanque · `d:tronco` | Anticipación breve del desplazamiento angular y onda de recuperación del equilibrio. |
| Kaiten Sushi · `d:sushi` | El aro se expande al pasar el plato pedido. El tanuki confirma su recepción con pétalos. |
| Trompos de Festival · `d:koma` | Las chispas salen en el eje del choque y reflejan su fuerza. Transición gradual del indicador de peligro. |
| ¡Arriba la Roja! · `d:hata` | Destello al alzar la bandera que cuenta, también cuando ambos responden a la vez. Las fintas no reciben premio visual. |
| Molinetes al Viento · `d:kaze` | Último paso de la secuencia resaltado. El molinillo despide una ráfaga de su color y orientación. |
| Diez Segundos Zen · `d:zen` | Al revelar, el color y el radio de la onda de cada plaza muestran el adelanto o retraso respecto al objetivo. |
| Onigokko: ¡Las Traes! · `d:oni` | Último segundo de la esquiva marcado en el aro y salida de aire hacia el lado elegido. |
| ¡El Gato Distinto! · `d:maneki` | Comparación de las dos figuras al revelar la solución y flor en el acierto. |

## Equipos

| Juego | Señal o cambio |
| --- | --- |
| ¡Wasshoi! Carrera de Mikoshi · `e:mikoshi` | El aro del portador anticipa el cuarto golpe del ritmo y la ráfaga confirma el impulso. |
| Kemari en Pareja · `e:kemari` | Marca en el pie receptor. Abanico al acertar y flor dorada al completar la serie de cuatro. |
| Arrozal en Equipo · `e:taue` | Distinción de la parcela por recuperar y flor sobre la tierra al reconquistarla. |
| Ninjas en el Castillo · `e:ninja` | Aviso de exposición bajo los pies. Impacto y reacción del personaje atrapado. |
| El Gigante del Kanabō · `e:kanabo` | La indicación de salto se calcula con el vuelo del personaje y el instante de impacto del mazo. Ráfaga al superarlo. |
| Protege al Daruma · `e:mamoru` | El patio marca sectores y acompaña el trayecto de los saquitos. Se distingue la recarga de la defensa y se ve dónde se bloquea cada lanzamiento. |
| El jardín de los ecos · `e:ecos` | Las cartas de una pareja se inclinan hacia el centro y brillan en oro. Si falla, cada borde vuelve al color de quien eligió la carta. |

## Premios

| Juego | Señal o cambio |
| --- | --- |
| Shateki del Festival · `s:shateki` | La mira responde a la proximidad del blanco. La diana y el personaje distinguen un impacto centrado. |
| Kingyo-sukui · `s:kingyo` | Ondas distintas en la captura y la fuga. La pista de aproximación se retira al entrar en zona. |
| Takoyaki al Punto · `s:takoyaki` | El aviso de cocción usa el ritmo real de cada hueco. Flor de cadena y reacción al servir. |
| Torre de Kakigōri · `s:kakigori` | Plantilla de alineación y esquinas bajo la siguiente capa. Cristal de seis puntas al ajustarla y reacción al perder un fragmento. |
| Flecha Veloz · `s:yabusame` | La ayuda de puntería cambia cuando la diana ya pasó. Estallido en el centro y reacción de quien dispara. |
| Farolito Río Abajo · `s:toro` | Cruce centrado, paso lateral y choque con roca tienen respuestas distintas en el agua y en el personaje. |
| Grulla Express · `s:grulla` | La dirección del pliegue guía el abanico. La llegada de la grulla se remata con una flor. |

## Arcade

| Juego | Señal o cambio |
| --- | --- |
| Azoteas de Kioto · `a:tejas` | La pila alta avisa de que hay que mantener el salto. La sombra y la estela separan el momento de despegue de la altura conseguida. |
| Gruta de ámbar · `a:tunel` | El cartel distingue cuándo saltar o pasar. Bajo el techo el corredor se agacha. Puentes y cristales dan profundidad a la galería. |
| Ronda de cometas · `a:cometas` | La guía muestra la franja exacta de tres puntos. La velocidad vertical y la aceleración se adaptan a la altura de cada calle. |
| Perlas de Ise · `a:perlas` | Valvas y peces entre los haces de luz. Una horquilla indica el alcance de la recogida y una flecha señala dónde se escapó la perla. |
| Regata del estrecho · `a:velas` | El viento hincha la vela, el casco levanta espuma y la barra marca el tiempo de reparación si se fuerza demasiado. |
| Tres carriles · `a:bici` | El doble exige pasar realmente por el centro libre. Las gemas anticipan el premio y se puede invertir el sentido sin esperar la repetición de la palanca. |
| Arroz en ruta · `a:merienda` | Cambia la secuencia de platos en cada partida con la misma bandeja para todos. Siempre hay arroz entre dos peligros. Las cruces anuncian el salto. |
| La torre de cedro · `a:torre` | El ancho de apoyo decide tanto el aviso como el premio. Se ve la altura acumulada, las vigas de la torre anterior al derrumbarse y cuándo se puede soltar otra vez. |
| Arco del santuario · `a:arco` | El vuelo conserva la diana hasta terminar la recarga. Se lee de qué lado cayó la flecha. Se limita la amplitud de barrido para que el duelo no duplique la velocidad de la mira. |
| Rayo del puerto · `a:palas` | El aviso calcula el punto de llegada tras el rebote en la pared y dibuja la segunda trayectoria. El espigón y las chispas de la banda sitúan la jugada en el puerto. |
| Pareja relámpago · `a:parejas` | En la unión defiende la pala más cercana. Si ambas coinciden, los dos impulsos se combinan. El cambio de defensor deja una señal dorada. |
| Escuadrón luciérnaga · `a:cometa` | Sin rival vulnerable se conserva la carga. Dos luces de popa marcan el rearme y los laterales rojos delatan el impacto recibido. |
| Cantera de estrellas · `a:astros` | Cada roca de repuesto enciende una alarma de 420 ms antes de poder herir o puntuar. Los fragmentos que cruzan el borde tienen testigo de dirección. |
| El claro de la luna · `a:foco` | Una creciente recorre el lago bajo el puente. La estela ahora se ve más allá del círculo. Cada jugador enciende una marca propia al entrar. La ruta permite recuperarse tras perder el ritmo. |
| Balón de bambú · `a:futbol` | El cuerpo acompaña la patada, la red se tensa en la portería correcta y el saque devuelve la disponibilidad de tiro a ambos. |
| Pozo de luna · `a:pozo` | La flecha roja delata la próxima casilla del oni cercano. El minero puede preparar un giro corto al aproximarse al cruce. |
| Vetas gemelas · `a:veta` | Una chispa sigue cada entrega hasta el compañero que comparte el premio. Se conserva un único cobro por equipo. |
| Ámbar bajo tierra · `a:ambar` | El borde dorado distingue los brotes nuevos. Se prefieren parejas en extremos opuestos y rota la esquina libre en partidas de tres. |

## Otros 18 retoques de esta ronda

| Juego | Señal o cambio |
| --- | --- |
| Shuriken en pareja · `e:estrellas` | Una gema por participante en cada equipo. Solo se iluminan tras acertar y el enlace dorado confirma la bonificación común. |
| Paradas del valle · `a:estacion` | La huella del andén se conserva al frenar. La señal distingue soltar, mantener y detenerse en el centro. |
| Cestas flotantes · `a:cesta` | Se ve el premio de precisión o el escape por el costado. Fallar reinicia la serie y cambia el gesto sin inventar una penalización. |
| Sombreros rojos · `a:setas` | Los extremos del mazo delimitan el alcance y la barra de oro se agota al cerrar el premio rápido. |
| Vigías del puerto · `a:faros` | El oro solo aparece al abrir una oportunidad válida. La cruz conserva el aviso de esperar. |
| Fuerza de bronce · `a:campanas` | La carga avisa si ya no queda tiempo físico para alcanzar la franja de puntos. |
| Gran tambor del río · `a:pulso` | El golpe guarda su fase para distinguir un toque temprano de uno tardío. El parche devuelve una onda al acertar. |
| Código del cielo · `a:fuegos` | Un error conserva la elección roja y enmarca la opción correcta en oro. |
| El espejo del zorro · `a:espejos` | La flecha reflejada aparece después de la decisión, sin revelar la respuesta antes de jugar. |
| La cosecha y el rayo · `a:bancos` | El cofre anticipa la cantidad exacta que se cobraría, incluidos los dos extras por lote y el punto por riesgo. |
| Dos ecos · `a:eco` | La respuesta explica si el toque llegó pronto o tarde en lugar de seguir pidiendo un segundo intento imposible. |
| Mensajes del monte · `a:sendas` | Un marcador señala la puerta elegida y un brillo indica dónde estaba la gema al equivocarse. |
| Cuatro orillas · `a:cuatro` | Un indicador avisa de la orilla amenazada junto al remache. Su color depende de la cobertura real de la pala. |
| Mural de las mareas · `a:murales` | Cada jugador deja su propio motivo, flor, bambú, sol o monte. El retrato anticipa una disputa de baldosa. |
| El tesoro del ciervo · `a:coronas` | El aro se vacía al acabarse la protección. Una estela une al antiguo y al nuevo dueño de la gema. |
| Paquete de truenos · `a:bomba` | Una flecha guía el pase hacia el rival más cercano. El relevo posterior al trueno también muestra la protección. |
| Correo del bosque · `a:paquetes` | El reparto separa las gemas de las casas y entre sí. Una flecha guía el regreso para cobrar. |
| Pesca con red · `a:estanques` | La red se cierra sobre la posición de la perla capturada aunque el premio ya se haya repuesto en otro punto. |
