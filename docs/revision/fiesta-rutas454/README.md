# Los secretos del lago, el tren y el Fuji

Una familia de cuatro jugadores, con Neko al mando. Las capturas comparan la versión 452 con las decisiones nuevas. Al ser recorridos distintos, se muestran los puntos de decisión equivalentes y los lugares recién descubiertos.

## Guía para una partida de diez rondas

Las aventuras esperan al turno de un jugador humano si hay alguien jugando con la CPU. Cada aventura ocurre una sola vez por partida.

- **Kinkaku-ji**. Reunid tres carpas entre todos al caer en tres casillas azules. En cualquiera de las dos salas del pabellón, elegid «El acertijo» y leed los tres símbolos del espejo empezando por el último. Hay seis órdenes y una pista al fallar. Podéis volver sin penalización. Aceptar el viento suma dos pasos al próximo dado normal de cada jugador en lugar de obtener la perla o el cofre. El viento no se acumula.
- **Shibuya**. Desde la sexta ronda, guardad en la memoria el símbolo del billete. El búho Yoru y la golondrina Umi os proponen entregar cartas o mapas en las islas de las flores y de los faros. Podéis escoger el muelle de siempre. Si elegís bien el vagón, cada persona gana dos fichas. Si os equivocáis y ayudáis, cada persona recupera una. Los dos premios nunca se suman.
- **Chūreitō**. Desde la segunda ronda, visitad las pasarelas de la cascada, la pagoda y el lago. Al confirmar una ruta se fija el orden de apertura. Solo un puente está activo cada vez, durante un máximo de dos rondas por puente. El nuevo puente de jade une los puntos 19 y 23 del circuito en un paso. Las partidas con un itinerario antiguo conservan sus dos puentes.
- **Ginkaku-ji y Kasuga**. Desde la cuarta ronda, consultad el torii del mercado flotante. El viento cuesta cuatro fichas y suma dos pasos al siguiente dado normal. La luz cuesta tres fichas y evita una casilla roja. Se pueden comprar con la bolsa llena, sin duplicar el poder. Cada viajero tiene una oportunidad de compra. Se puede salir gratis.

## Capturas

### El espejo

| Pantalla | Antes | Después |
| --- | --- | --- |
| 1180 × 820 | ![Antes](espejo-antes-1180.jpg) | ![Después](espejo-despues-1180.jpg) |
| 820 × 1180 | ![Antes](espejo-antes-820.jpg) | ![Después](espejo-despues-820.jpg) |
| 390 × 844 | ![Antes](espejo-antes-390.jpg) | ![Después](espejo-despues-390.jpg) |

[inicio 390](espejo-inicio-390.jpg) · [pista 390](espejo-pista-390.jpg) · [premio 390](espejo-premio-390.jpg)

### El último tren

| Pantalla | Antes | Después |
| --- | --- | --- |
| 1180 × 820 | ![Antes](nocturno-antes-1180.jpg) | ![Después](nocturno-despues-1180.jpg) |
| 820 × 1180 | ![Antes](nocturno-antes-820.jpg) | ![Después](nocturno-despues-820.jpg) |
| 390 × 844 | ![Antes](nocturno-antes-390.jpg) | ![Después](nocturno-despues-390.jpg) |

[pista 390](nocturno-pista-390.jpg) · [flores 390](nocturno-flores-390.jpg) · [flores 820](nocturno-flores-820.jpg) · [flores 1180](nocturno-flores-1180.jpg) · [vagon 390](nocturno-vagon-390.jpg) · [faros 390](nocturno-faros-390.jpg) · [faros 820](nocturno-faros-820.jpg) · [faros 1180](nocturno-faros-1180.jpg)

### El Fuji en flor

| Pantalla | Antes | Después |
| --- | --- | --- |
| 1180 × 820 | ![Antes](floracion-antes-1180.jpg) | ![Después](floracion-despues-1180.jpg) |
| 820 × 1180 | ![Antes](floracion-antes-820.jpg) | ![Después](floracion-despues-820.jpg) |
| 390 × 844 | ![Antes](floracion-antes-390.jpg) | ![Después](floracion-despues-390.jpg) |

[inicio 390](floracion-inicio-390.jpg) · [vuelo 390](floracion-vuelo-390.jpg) · [vuelo 1180](floracion-vuelo-1180.jpg)

### El mercado flotante

| Pantalla | Antes | Después |
| --- | --- | --- |
| 1180 × 820 | ![Antes](mercado-antes-1180.jpg) | ![Después](mercado-despues-1180.jpg) |
| 820 × 1180 | ![Antes](mercado-antes-820.jpg) | ![Después](mercado-despues-820.jpg) |
| 390 × 844 | ![Antes](mercado-antes-390.jpg) | ![Después](mercado-despues-390.jpg) |

[inicio antes 820](mercado-inicio-antes-820.jpg) · [inicio despues 820](mercado-inicio-despues-820.jpg)

En Kasuga se ve la oferta de luz en el [menú](kasuga-inicio-despues-820.jpg) y el torii entre luciérnagas en [horizontal](kasuga-despues-1180.jpg), [vertical](kasuga-despues-820.jpg) y [teléfono](kasuga-despues-390.jpg).

## Qué se probó

- `node tools/fiesta-pasajes.js` completó 76 viajes y 4386 cuadros simulados. Incluye reintentos, compras, CPU, cancelación, memoria de la escena, guardado, caducidad y recorridos de ida y vuelta.
- En Chromium con WebGL y toque simulado se aceleraron los movimientos y se detuvo la cámara en momentos concretos. Se activaron las aventuras con estados preparados. No hubo errores registrados en las visitas. Las medidas corresponden a ventanas de prueba, sin dispositivos físicos ni sonido.
- El ahorro de recursos, la recuperación del contexto y `localStorage.kFzCinePasajes='0'` conservan las decisiones sin cargar la escena adicional. Para desactivar los recorridos ampliados, se usa `localStorage.kFzRutas='0'`.

Queda comprobar en Safari de iPad y iPhone la partida completa, el sonido, la interacción con mandos físicos y la comprensión de los acertijos por niños.
