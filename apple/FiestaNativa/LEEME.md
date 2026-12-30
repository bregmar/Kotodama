# Fiesta Japón para Apple TV

App nativa de tvOS, en español e inglés. Ejecuta el código original de `fiesta-japon.html` con JavaScriptCore, dibuja el 3D con Metal y pinta los menús con un motor propio en Swift. No usa una página web por dentro.

## Qué hace falta

- Una Mac con Xcode 15.4 y la plataforma tvOS 17.5 (Xcode › Settings › Platforms).
- Un Apple TV con tvOS 16 o posterior, o el simulador «Apple TV 4K».
- Unos 2 GB libres. No hay que instalar nada más.

## 1. Preparar los recursos

Las imágenes, voces, música, modelos y guiones no están repetidos en esta carpeta: se toman del propio repositorio. Desde la raíz del repositorio:

```bash
bash apple/FiestaNativa/Exportar/juego.sh
```

Crea `apple/FiestaNativa/Datos/juego` (unos 214 MB, fuera de git). Tarda alrededor de medio minuto. Hay que repetirlo cada vez que cambien el juego web, las imágenes o los audios. Los avisos «Couldn't load texture» son normales: en ese paso solo se calculan formas y animaciones.

Las voces salen de las dos carpetas que nombra `DIRS` en `voces.js` (una por idioma), con la forma `<personaje>/<momento><n>.mp3`. Las historias están en `snd/relatos-pj-v1/<es|en>/<personaje>.mp3` y solo suenan con el botón «Escuchar» o en la tarjeta de historia. Para cambiarlas basta con reemplazar esos archivos y repetir este paso.

## 2. Probar en el simulador (sin firma)

```bash
cd apple/FiestaNativa && ./Prueba.sh ~/pruebas-fiesta "10 10"
```

Compila, abre la app en el simulador y guarda una captura tras cada espera indicada, en segundos.

## 3. Instalar en un Apple TV

1. Con la Mac y el Apple TV en la misma red, en el Apple TV abrir Ajustes › Controles y dispositivos › App Remota y dispositivos.
2. En Xcode, Window › Devices and Simulators, elegir el Apple TV y escribir el código que sale en la tele.
3. Abrir `apple/FiestaNativa/FiestaNativa.xcodeproj`. En la pestaña Signing & Capabilities, elegir tu equipo.
4. Arriba, elegir el Apple TV como destino y pulsar ▶.

Con una cuenta gratuita de Apple la app deja de abrir a los 7 días; se vuelve a instalar con ▶.

**Antes de guardar cambios en git:** al elegir equipo, Xcode escribe su identificador (`DEVELOPMENT_TEAM`) en `project.pbxproj`. Este repositorio es público, así que no hay que subir esa línea.

## Carpetas

- `App/`: la app. `motor/` es el navegador mínimo y el dibujo 3D (JavaScript); `pagina/` son los menús (Swift).
- `Exportar/`: preparación de recursos y comparación con la versión web.
- `Prueba.sh`, `PruebaControl/`, `PruebaSonido/`: pruebas en el simulador, del control remoto y del sonido.

## Medidas y calidad

La app anota velocidad y errores en `Library/Caches/medidas.txt`, dentro de sus datos. Si no sostiene 60 cuadros por segundo, baja sola la calidad (sombras, resolución de la escena y desenfoque) y la recupera cuando puede.
