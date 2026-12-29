# Kotodama Fiesta · Cinco sorpresas y seis mejoras

Comparativa de la versión 3.2 con la revisión de Fiesta del 29 de diciembre de 2026. Cada apartado enlaza a sus pruebas y capturas. Para ver la imagen grande, toca la miniatura.

## Los cinco secretos

### Huellas y cruce de la manada de Nara

En la segunda etapa del bosque, la senda se desvía hacia las huellas. Los ciervos cruzan junto al cervatillo al salir de la tirada.

![El sendero en Nara](../fiesta-manada466/despues-1180.jpg)

[Comparar antes y después en móvil y tableta](../fiesta-manada466/README.md) · [PR #1001](https://github.com/bregmar/Kotodama/pull/1001)

### El guardián del espejo de Kinkaku-ji

El dragón emerge entre las carpas, cruza delante del pabellón y se sumerge antes de completar el giro. La partida sigue aunque el modelo no llegue a tiempo.

![El giro del espejo](../fiesta-guardian466/despues-1180.jpg)

[Comparar antes y después en móvil y tableta](../fiesta-guardian466/README.md) · [PR #1003](https://github.com/bregmar/Kotodama/pull/1003)

### La migración de Sora sobre el Fuji

Dos ballenas cruzan el cielo al atardecer. Comparten geometría con Sora y mueven las aletas, la cola y los ojos a distinto ritmo.

![Familia de Sora](../fiesta-migracion466/despues-1180.jpg)

[Comparar antes y después en móvil y tableta](../fiesta-migracion466/README.md) · [PR #1002](https://github.com/bregmar/Kotodama/pull/1002)

### Bajamar y cofre del torii de Miyajima

El mar deja al descubierto un paso de piedra y un cofre lacado. El magatama protege en una casilla roja o suma dos al siguiente dado normal si ya había protección.

![El premio bajo el torii](../fiesta-marea466/cofre-despues-1180.jpg)

[Comparar antes y después en móvil y tableta](../fiesta-marea466/README.md) · [PR #998](https://github.com/bregmar/Kotodama/pull/998)

### Shibuya se convierte en Arcade por franjas

Un desfile de zorros de neón abre paso a la ciudad pixelada. Respeta la transición corta, la reanudación y la posición de cada ficha.

![Inicio de la transformación](../fiesta-invasion466/despues-1180.jpg)

[Comparar antes y después en móvil y tableta](../fiesta-invasion466/README.md) · [PR #1004](https://github.com/bregmar/Kotodama/pull/1004)

## Los seis frentes de juego

### Reacciones visibles y respuestas entre compañeros

El compañero devuelve la mirada al recibir el turno. El marcador reproduce la emoción y su respuesta sin levantar otra escena.

![Reacción de la pareja](../fiesta-miradas466/sello-despues-1180.jpg)

[Comparar antes y después en móvil y tableta](../fiesta-miradas466/README.md) · [PR #994](https://github.com/bregmar/Kotodama/pull/994)

### Pisadas, colas y contactos de equipo

Ajusta el apoyo en desniveles, el contrapeso de las colas y la entrada y salida de palmas y abrazos.

![Saludo de Neko y Kitsune](../fiesta-apoyos466/gesto-despues-1180.jpg)

[Comparar antes y después en móvil y tableta](../fiesta-apoyos466/README.md) · [PR #995](https://github.com/bregmar/Kotodama/pull/995)

### Luz entre las copas y peso de las aves al posarse

Gradúa la sombra fría y el perfil cálido con el sol del mapa. El ave inclina las alas, frena, busca al jugador y proyecta una sombra de contacto.

![El martín pescador](../fiesta-luz466/despues-1180.jpg)

[Comparar antes y después en móvil y tableta](../fiesta-luz466/README.md) · [PR #1000](https://github.com/bregmar/Kotodama/pull/1000)

### Remates y controles de los minijuegos

Reencuadra repeticiones y corrige acciones que se perdían al vencer el reloj o por el orden de los asientos. Renueva el dōjō y los impactos de Shuriken.

![Shuriken de luna](../fiesta-juegos466/shuriken-1180-despues.jpg)

[Comparar antes y después en móvil y tableta](../fiesta-juegos466/README.md) · [PR #996](https://github.com/bregmar/Kotodama/pull/996)

### Dos paradas y límites de recompensa en las excursiones

Hace opcional compartir la recompensa y protege la reserva para el sello. Aplica la misma regla a personas y CPU.

![Decisión al final de la ruta](../fiesta-economia466/despues-1180.jpg)

[Comparar antes y después en móvil y tableta](../fiesta-economia466/README.md) · [PR #997](https://github.com/bregmar/Kotodama/pull/997)

### Dinámica emocional en las voces del reparto

Regula la intensidad de las vocales según personaje, frase y emoción en las tomas originales. Respeta las consonantes y los tiempos de los labios.

![Banco de audio](../fiesta-diccion466/despues-1180.jpg)

[Comparar antes y después en móvil y tableta](../fiesta-diccion466/README.md) · [PR #999](https://github.com/bregmar/Kotodama/pull/999)

## Qué se comprobó

- Pasaron las 223 pruebas de Fiesta con el código de las once ramas combinado.
- Se simularon 320 partidas de 25 rondas en diez mapas, con 24.000 turnos y 800 reanudaciones. El simulador ejercita movimiento y guardado. Sustituye las esperas, los dados, encuentros, premios, gráficos y sonido.
- Chromium procesó 1.260 muestras en español e inglés de 18 personajes. La amplitud máxima registrada fue 0,80 sobre 1. El banco comprueba que la señal se reproduce y conserva margen. Para valorar la interpretación, hay que escuchar las voces.
- Se recorrieron 136 parejas de 17 bípedos en poses concretas. Se comprobaron 45 abrazos y 34 choques de manos. El ensayo no cubre todas las combinaciones de ropa y animación.
- Se verificaron los montajes de 83 minijuegos de mesa y 35 cartuchos Arcade. Se hicieron ajustes específicos en 15 modalidades de mesa y 17 reglas o controles de Arcade. La prueba general en Chromium se interrumpió por carga tras Avión y Cuerda. Se validaron por separado cuatro partidas de Shuriken y seis recorridos de Arcade.
- Las 64 capturas del conjunto se hicieron en Chromium. Algunas aíslan la escena o el componente del juego. Cada carpeta identifica el contexto de sus imágenes.

## Revisión de integración

Los PR #994 a #1004 están encadenados en orden sobre la versión 3.2. La rama del último contiene todos los cambios. La serie deja intactos el servicio de caché y la versión pública.

La siguiente comprobación es una partida de 25 rondas en Safari con sonido, mando y tacto. Conviene anotar la memoria antes y después de salir de cada secreto, cambiar la orientación y volver del segundo plano. En Nara y Shibuya interesa observar si la compra opcional de las rondas 11 y 19 conserva la posibilidad de remontar y si los niños entienden las dos alternativas.
