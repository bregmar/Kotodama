# Fiesta Japón para Apple TV

App nativa de tvOS, en español e inglés. Ejecuta el código original de `fiesta-japon.html` con Hermes (se elige en `MOTOR.txt`; con otro valor usa JavaScriptCore), dibuja el 3D con Metal y pinta los menús con un motor propio en Swift. No usa una página web por dentro.

Estado, reparto con Codex y cómo se envía a TestFlight: [COORDINACION.md](COORDINACION.md).

## Qué hace falta

- Una Mac con Xcode 15.4 y la plataforma tvOS 17.5 (Xcode › Settings › Platforms).
- Un Apple TV con tvOS 16 o posterior, o el simulador «Apple TV 4K».
- Unos 2 GB libres. No hay que instalar nada más.

## 1. Preparar los recursos

Las imágenes, voces, música, modelos y guiones no están repetidos en esta carpeta: se toman del propio repositorio. Desde la raíz del repositorio:

```bash
bash apple/FiestaNativa/Exportar/todo.sh
```

Crea `apple/FiestaNativa/Datos/juego` (unos 240 MB, fuera de git) desde cero y comprueba que no falte nada. Tarda alrededor de medio minuto y no usa el simulador. Hay que repetirlo cada vez que cambien el juego web, las imágenes o los audios. Los avisos «Couldn't load texture» son normales: en ese paso solo se calculan formas y animaciones.

Las voces salen de las dos carpetas que nombra `DIRS` en `voces.js` (una por idioma), con la forma `<personaje>/<momento><n>.mp3`. Las historias están en `snd/relatos-pj-v1/<es|en>/<personaje>.mp3` y solo suenan con el botón «Escuchar» o en la tarjeta de historia. Para cambiarlas basta con reemplazar esos archivos y repetir este paso.

## 2. Probar en el simulador (sin firma)

```bash
cd apple/FiestaNativa && ./Prueba.sh ~/pruebas-fiesta "10 10"
```

Compila, abre la app en el simulador y guarda una captura tras cada espera indicada, en segundos.

### Formas ya calculadas (recomendado antes de firmar)

```bash
apple/FiestaNativa/Exportar/hornea.sh
```

Abre una vez cada personaje y cada tablero en el simulador y guarda lo que el juego calcula al abrirlos (unos 19 MB en `Datos/juego/horno`). Después hay que compilar otra vez. Sin ese paso la app funciona igual, pero tarda más en cargar. Si cambian los guiones 3D, la versión guardada deja de valer sola y conviene repetirlo.

### Compilar para TestFlight (sirve en una Mac limpia)

```bash
bash apple/FiestaNativa/Exportar/todo.sh
cd apple/FiestaNativa
xcodebuild -project FiestaNativa.xcodeproj -scheme FiestaNativa -configuration Release -destination 'generic/platform=tvOS' MARKETING_VERSION=0.1.0 CURRENT_PROJECT_VERSION=<número> SWIFT_ACTIVE_COMPILATION_CONDITIONS=TIENDA -archivePath FiestaNativa.xcarchive archive
```

`TIENDA` quita los argumentos y ajustes de prueba. El equipo y la firma se pasan desde fuera; no se escriben en el proyecto. `Exportar/grabado.tar.xz` (4.5 MB) trae lo que graba `hornea.sh` y `todo.sh` lo repone solo; para renovarlo, repetir `hornea.sh` y volver a empacar `Datos/juego/horno`. El proyecto se queda en Swift 5: el modo Swift 6 convertiría en errores los avisos de concurrencia.

## 3. Instalar en un Apple TV

1. Con la Mac y el Apple TV en la misma red, en el Apple TV abrir Ajustes › Controles y dispositivos › App Remota y dispositivos.
2. En Xcode, Window › Devices and Simulators, elegir el Apple TV y escribir el código que sale en la tele.
3. Abrir `apple/FiestaNativa/FiestaNativa.xcodeproj`. En la pestaña Signing & Capabilities, elegir tu equipo.
4. Arriba, elegir el Apple TV como destino y pulsar ▶.

Con una cuenta gratuita de Apple la app deja de abrir a los 7 días; se vuelve a instalar con ▶.

**Antes de guardar cambios en git:** al elegir equipo, Xcode escribe su identificador (`DEVELOPMENT_TEAM`) en `project.pbxproj`. Este repositorio es público, así que no hay que subir esa línea.

## Menús y mandos de la tele

Los guiones del juego web no se tocan: `Exportar/juego.sh` copia y ajusta solo la copia de la app.

- `Exportar/tele.css` y `tele-menu.css`: tamaños y diseño para verse de lejos. La página mide 1280x720 y se ve 1.5 veces más grande.
- `App/motor/tele.js`: barra de acciones, botones de cada jugador en el minijuego, pantalla de carga y «Conecta tu mando».
- `Exportar/mandos.py`: símbolos según el mando conectado (Nintendo, PlayStation, Xbox o control remoto). Los mandos de Nintendo llegan por letra y los demás por posición; 0 siempre es aceptar y 1 volver.
- `Exportar/carga.py`: abre los tableros por pasos, con la pantalla de carga encima.

## Carpetas

- `App/`: la app. `motor/` es el navegador mínimo y el dibujo 3D (JavaScript); `pagina/` son los menús (Swift).
- `Exportar/`: preparación de recursos y comparación con la versión web.
- `Prueba.sh`, `PruebaControl/`, `PruebaSonido/`: pruebas en el simulador, del control remoto y del sonido.

## Medidas y calidad

La app anota velocidad y errores en `Library/Caches/medidas.txt`, dentro de sus datos. Si no sostiene 60 cuadros por segundo, baja sola la calidad (sombras, resolución de la escena y desenfoque) y la recupera cuando puede.

Para buscar qué pesa en un aparato sin volver a firmar, `Exportar/ajusta.sh <aparato|simulador> '<json>'` cambia estos ajustes con la app abierta: `nivel` (0 a 3), `escala`, `muestras` (al abrir), `sombras`, `escena`, `efectos`, `interfaz`, `medir` (tiempo de gráfica por pasada) y `capas` (inventario de los menús). Con `{}` vuelve a lo normal.

La página dibuja como mucho 8 ms de imágenes nuevas por cuadro (`Pagina.tope`) y deja el resto para el siguiente. Todo cuadro de más de 50 ms queda en el registro como `tirón`, con lo que gastó cada parte.

## Fotos de la lista de minijuegos

`Exportar/fotos.swift` saca una foto del final de cada video de `img/fiesta/clips`. Los juegos sin video usan las de `Exportar/fotos/`.

## Fondos ya pintados

`Exportar/fondos.sh` recorre menús, explicaciones y partidas en el simulador y guarda en `Datos/juego/fondos` los fondos que tardan en pintarse (unos 60 MB). Después hay que compilar otra vez. Si cambia el CSS o el pintor, el fondo guardado deja de coincidir y se pinta en el momento: la app sigue igual, solo más lenta la primera vez.

## Decisiones del tablero

`App/motor/tele.js` (`decideTele`) deja un botón resaltado al abrirse la tienda, las rutas, el sello o un aviso, y pone encima el símbolo que lo acepta. Las rutas se llaman 一, 二 y 三 para no confundirlas con los botones A y B.

## Funciones en pausa

Sin JIT (así corre en el Apple TV), JavaScriptCore tira el código de una función que lleva unos segundos sin usarse, aunque esté esperando en un `await`, y al volver lo genera otra vez. En `vsSpace` el rival volvía convertido en el número de la apuesta: bastaba pensar 9 segundos para que el duelo muriera. La app pone `JSC_forceCodeBlockLiveness=1` antes de crear el motor. `--pausa` lo comprueba (escribe `PAUSA BIEN` o `PAUSA MAL` en el registro) y `--codigo-viejo` quita el arreglo para comparar.

## Memoria

Una partida abandonada en un minijuego quedaba viva entera (unos 100 MB). La sostenían las teclas puestas en la ventana, el conteo, la cámara, `FZ_RITMO` y la última vista del motor. `suelta()` en `tele.js` las quita al salir y `nBasura` recoge. Tras 12 minijuegos seguidos: de 1,848 a 344 MB en el simulador.

Durante la partida, `PUESTAS` solo guarda las teclas que siguen puestas: si conservara las que el juego ya quitó, cada minijuego jugado se quedaría entero (unos 30 MB). `Lienzo.aligera` suelta la copia descomprimida de las fotos grandes, que se vuelven a leer del archivo si hacen falta.

## Fluidez

- **Sombreadores ya compilados.** `App/Traducidos.metal` y `App/Traducidos.swift` los escribe `Exportar/sombras.sh`: son los sombreadores del juego ya traducidos y la lista de tubos que usa. `App/Sombras.swift` los arma en otro hilo al abrir la app. Antes se traducían y compilaban en plena partida, y cada uno detenía la imagen entre 70 y 150 ms. Para renovarlos: jugar en el simulador (guarda en `Caches/sombras` solo los que falten) y correr `Exportar/sombras.sh carpeta` con esos archivos y los anteriores. Si falta uno, el juego funciona igual: lo compila en el momento.
- **Ruletas.** Cuando solo cambia dónde va una pieza o cuánto se ve, `Pagina.soloCorre` mueve su capa sin rehacer estilo ni acomodo. `ensaya` (tele.js) dibuja las dos ruletas una vez detrás del tren de carga.
- **Paso parejo.** Si una pantalla no llega a 60 cuadros por segundo, `Cadencia` baja a 30 constantes y vuelve a 60 cuando hay margen.
- **Medir.** `App/Ritmo.swift` guarda lo que gastó cada cuadro del último minuto. En la pausa sale una línea con los cuadros por segundo y el cuadro más largo de cada pantalla. No sale del aparato.
- **Cambios al juego.** `Exportar/fluidez.py`; la página publicada no cambia.
