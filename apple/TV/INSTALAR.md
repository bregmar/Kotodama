# Kotodama Fiesta Japón

Prueba familiar 0.1 para Apple TV HD y Apple TV 4K con tvOS 16 o posterior. En inglés se presenta como Kotodama Fiesta Japan. El proyecto usa UIKit, GameController, JavaScriptCore y AVFoundation. No requiere servidor, AirPlay, micrófono, inicio de sesión ni instalación de dependencias.

## Instalar desde tu Mac

1. Descomprime el archivo completo. Conserva juntos la carpeta `apple` y los seis archivos de juego que están a su lado. Abre `apple/TV/Fiesta.xcodeproj` en Xcode. Elige la plataforma tvOS si Xcode propone descargarla.
2. Para comprobar primero en el Mac, selecciona el esquema **Fiesta** y un simulador de Apple TV. Pulsa **Run**. En el menú del simulador, abre el mando de Apple TV. La primera acción es elegir entre una ruta de cinco rondas y el salón.
3. En Xcode, abre **Settings > Accounts** y agrega tu cuenta de Apple. En el proyecto azul **Fiesta**, elige el destino **Fiesta**, abre **Signing & Capabilities** y activa **Automatically manage signing**. Elige tu equipo en **Team**. Si la cuenta muestra **Personal Team**, prueba esa opción. Si Apple no admite la firma de tvOS con tu cuenta, necesitarás un equipo habilitado para el Apple Developer Program para instalar en el aparato. El simulador no necesita firma.
4. Cambia **Bundle Identifier** a un valor único de tu equipo, por ejemplo `com.tuidentificador.fiestajapon`. Conserva el mismo equipo e identificador en las siguientes compilaciones.
5. Conecta el Mac y el Apple TV a la misma red. En el Apple TV abre **Ajustes > Mandos y dispositivos > App Remote y dispositivos**. En el Mac abre **Window > Devices and Simulators**, selecciona el Apple TV y enlázalo con el código de la tele. Si tvOS pide activar el modo de desarrollador, sigue las indicaciones en el Apple TV y confirma después del reinicio.
6. En la barra superior de Xcode elige el Apple TV físico como destino. Pulsa **Run**. Tras la instalación abre la app directamente en la pantalla de inicio del Apple TV. Para volver a firmar, repite el paso 6. La firma de desarrollo gratuita puede caducar a los siete días.

## Jugar en la tele

- Entra en **Configurar** para elegir español o inglés, nivel de la CPU, sonido y margen. Reduce el tamaño hasta ver las cuatro esquinas. El ajuste se guarda en este Apple TV.
- Usa el botón central del Siri Remote y las direcciones, o conecta mandos desde **Ajustes > Mandos y dispositivos > Bluetooth**. Con mandos de juego, el botón principal inferior confirma y el de la derecha vuelve. El mando de la primera plaza navega por los menús. Cada jugador elige su personaje y decide su turno. Al conectar mandos de juego, el Siri Remote deja de ocupar una plaza.
- El salón tiene 35 juegos. Izquierda o derecha cambia una posición y arriba o abajo cambia cinco. Las plazas sin mando se completan con CPU. Si hay más mandos que plazas, se usan los primeros para esa prueba.
- En **Ruta de Shibuya**, cuatro fichas recorren 24 casillas durante cinco rondas. El azul da dos monedas, el rojo quita hasta dos y una gema da tres. Un cruce permite elegir entre avanzar tres pasos o recoger dos monedas. Al pasar por un templo se puede comprar un sello por diez. Se juega un minijuego distinto por ronda y ganan los sellos, con monedas como desempate.
- **Menú** pausa. Al desconectar un mando conectado se interrumpe la acción. Si sales al inicio, **Continuar ruta** abre el punto guardado. Un minijuego a medias se repite desde las instrucciones. Las partidas se guardan localmente. tvOS puede eliminar datos locales, por lo que no se garantiza su conservación.

## Actualizar la prueba

Esta es una edición independiente de pixel art. El tablero 3D de la web, sus otros minijuegos, los perfiles familiares, la tienda, las voces y los modos de idiomas, RPG y Arena no están incluidos. Los juegos del salón usan los mismos archivos que la web. El motor, las reglas de la ruta y la interfaz están dentro del paquete firmado. No se instala código a distancia.

Para una revisión nueva, descarga el proyecto actualizado o actualiza el repositorio en el Mac, conserva el mismo equipo e identificador y vuelve a ejecutar **Run**. No borres la app del Apple TV entre revisiones. TestFlight exige una cuenta de distribución y una compilación firmada aparte.

## Verificación técnica

Desde la raíz se pueden ejecutar las pruebas opcionales con Node 20 o posterior.

```sh
node tools/prueba-pinceltv.js
node tools/prueba-fiesta-tv.js
xcodebuild -project apple/TV/Fiesta.xcodeproj -scheme Fiesta -sdk appletvos -destination 'generic/platform=tvOS' CODE_SIGNING_ALLOWED=NO build
```

Las pruebas del motor comprueban el dibujo de los 35 juegos y la navegación desde el menú, incluida la reanudación y el cambio de idioma. La construcción sin firma verifica el proyecto nativo. El funcionamiento del mando, la latencia del televisor, el sonido, la temperatura y la memoria tras varios ciclos de suspensión requieren comprobación en el equipo real.
