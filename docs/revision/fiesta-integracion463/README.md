# Fiesta · Guía de revisión para Claude

[Los diez mapas y sus secretos](SECRETOS.md) reúne las reglas de los cinco viajes y las cinco ideas que todavía quedan por construir. Las capturas de esta entrega proceden de Chromium, con escenas y relojes controlados. Cada PR conserva sus pruebas y notas de dispositivo.

## Último informe de la familia

| Observación | Cambio | Comparación y detalles |
|---|---|---|
| El zorro cobra sobre una marca ajena y la madera atraviesa las fichas | Cobra el dueño más reciente. La entrada con peaje transfiere su tarifa una sola vez. La casilla de robo sellada no activa al zorro. Los ocupantes se retiran para estampar. | [#982](../fiesta-hanko463/) |
| El jardín plateado | 23 zonas, 15 por explorar en cada ciclo, recuperación por cercanía y premio independiente por el último ciclo. | [#981](../fiesta-color463/) |
| El viaje de Sora duraba un instante | Portal compartido hasta siete rondas, catorce losas, premios, dado propio de cada turno y retorno sin saltar al siguiente jugador. | [#980](../fiesta-sora463/) |
| El otro lado del lago | Tres carpas y cámara al otro lado del pabellón. Hasta cinco rondas de dados, azules y rojas al doble. | [#979](../fiesta-lago463/) |
| El dragón del espejo | El guardián usa el modelo de Ryū. El saludo se acompaña de ondas en el pedestal. | [#978](../fiesta-espejo463/) |
| La tortuga del dado lento | Caparazón, mirada y pasos diagonales de la tortuga. | [#977](../fiesta-tortuga463/) |
| El regreso del zorro | Se ve el desembalaje del botín y el depósito. | [#976](../fiesta-zorro463/) |
| Los retratos se quedaban quietos | Reacciones de los 18 personajes al tirar, recibir, perder o competir. El marcador vuelve a mostrar los sellos. Se ensayaron las señales de los 83 juegos regulares y de los 35 de Arcade. | [#975](../fiesta-gestos463/) |
| Reacciones y variantes | Contacto de manos, intercambio de miradas, voces según racha, podio y guías de temporada. Se usan las voces del proyecto. | [#974](../fiesta-gala463/) |
| Preguntas y dados poco claros | Pulsos cooperativos, guardián, faroles, tienda, Tanabata e indicación del motivo de cada dado. | [#973](../fiesta-feria463/) |
| Los dos caminos de los faroles parecían iguales | Tres pasos gratuitos o tres fichas sin moverse, peces de luz y más información de los caminos. | [#972](../fiesta-aventura463/) |
| El huevo prometía compañía | Kohi, Sui y Mugi siguen al jugador activo. Cada ayuda tiene condición y límite de uso. En rescate se evita añadir el modelo al tablero. | [#971](../fiesta-mascota463/) |
| La carreta cruzaba los pilares | Se abre el torii, se separan los portadores y se comprueba la llegada de los dos equipos. | [#970](../fiesta-torii463/) |

## Integración

La rama `codex/fiesta-integracion463` reúne los trece PR para probarlos juntos desde `e00af25ba`. Los PR #979 y #980 tienen como base la rama de #972. La integración conserva tanto la retroalimentación del dado como el comportamiento del portal de Sora y las reglas del último sello. También mantiene separados los giros del lago, los viajes por aire y el color al cargar una partida. No hace falta aplicar una segunda vez los mismos cambios. La versión pública y la caché siguen intactas.

## Prueba familiar que queda por hacer

1. Abrir una partida de 25 rondas en Kinkaku-ji con sonido, mando y tacto. Revisar los números del marcador, las reacciones en los minijuegos, el giro al iniciar la ronda siguiente al tercer pez y el regreso de la cámara al terminar el efecto.
2. Con cuatro fichas, colocar dos sellos sucesivos sobre el zorro y sobre una entrada de pago. Visitar con el propietario y con un adversario, volver a cargar y comprobar ambos saldos y la bolsa.
3. En Ginkaku-ji probar el color con cuatro tarjetas y el dispositivo en ambas orientaciones. Comprar durante el ciclo y después de terminarlo. Cerrar una partida a mitad de un jardín y confirmar que el último premio se entrega una vez.
4. Alternar dado entre cielo y tierra con dos viajeros, guardar a mitad del viaje y confirmar que el cierre de la puerta no interrumpe el viaje. Vigilar consumo de memoria, temperatura y fluidez al volver de los minijuegos.

## Verificación combinada del 29 de diciembre

Se ejecutaron de nuevo los 200 programas `tools/fiesta-*.js` sobre los cambios reunidos. Los 200 terminaron con código de salida cero. La maratón se ejecutó con `node tools/fiesta-maraton460.js 16`. También pasó `node tools/probar-fiesta-pigmento.js`, la comprobación de sintaxis de los archivos JS cambiados y `git diff --check`.

| Ensayo | Qué se comprobó |
|---|---|
| Maratón de tablero | 320 partidas simuladas en diez mapas, 8.000 rondas, 24.000 turnos y 800 reanudaciones. |
| Jardín | 120 partidas simuladas de 25 rondas, 386 recuperaciones y 1.080 reanudaciones. 50 ciclos independientes de las capas visuales. |
| Lago | En 2.700 simulaciones de diez rondas se abrió 2.699 veces y 2.605 alcanzaron las cinco rondas completas. |
| Vuelo | 504 recorridos y 7.120 pasos simulados. En la prueba de Chromium con controles táctiles emulados se recuperaron las 56 funciones de actualización iniciales y se cobró un solo sello al final. |
| Sello | 60 reemplazos, 240 fases de animación y verificación del turno con y sin dueño, incluido saldo insuficiente. |
| Expresiones | Señales de 83 juegos regulares y de los 35 de Arcade en los guiones automatizados. Ejemplos visuales en el PR #975. |

Estos ensayos miden reglas y casos concretos del motor. No equivalen a 320 partidas jugadas en tiempo real ni a una medición de estabilidad en iPad.
