# Kotodama para Apple · preparación comercial

**Decisión propuesta al 27 de diciembre de 2026**

Mantener la distribución familiar mientras se prepara una edición de prueba con perfiles vacíos, partidas locales, controles táctiles y mando. Para el primer ensayo público, dejar fuera la sincronización, invitaciones y servicios de voz o conversación que aún requieran credenciales familiares o carezcan de una evaluación infantil. Las funciones actuales de la PWA siguen intactas.

[Inventario por familia, tamaño y evidencia](inventario.md)

## Derechos y procedencia

[Mapa de los 17 lotes de Arena](arena.md) · [Cómo documentar sus permisos](#permisos-de-arena)

[Revisión de los 338 modelos y animaciones GLB](modelos.md) · [Relación por archivo](modelos.tsv)

[Detalle de las 30 revisiones y licencias tipográficas](rastreo.md). El archivo de trabajo privado se obtiene con `python3 tools/inventario-apple.py --expediente`. Guardar el resultado fuera del repositorio.

El recuento cubre 3.822 rutas. Hay referencias de licencia por archivo para 17, descripción del proceso para 1.160 e indicios para 639. Para 2.006 falta acreditar la procedencia con las fuentes consultadas. **Ninguna categoría certifica el derecho de venta.** Una ruta sin documentación localizada puede corresponder a arte propio.

|Prioridad|Hallazgo local|Qué debe quedar resuelto antes de distribuir|
|---|---|---|
|1. Arena y Fiesta|Arena concentra 1.555 imágenes y 311 modelos. Hay [marcas de Tripo](modelos.md) en 311 modelos de Arena y 15 de Fiesta. En Fiesta hay comentarios que asocian modelos a Meshy, además de recortes, retratos y 78 clips.|Por lote, recuperar proyecto original o contrato, autoría, fecha, derechos de los insumos y de sus transformaciones, permiso de distribución comercial y condiciones vigentes al crear. Vincular cada derivado a su original. Revisar marcas y semejanzas también en clips, tienda y tráiler. Retirar o rehacer lo que siga en duda.|
|2. Cine del RPG|Los seis vídeos de historia están descritos en [su ficha](../../../img/rpg/vid/LEEME.md). Las 300 rutas de poderes ocupan unos 267 MiB y [el código](../../../rpg-cine.js) menciona otras herramientas.|Separar las pruebas de imagen, animación, voz, música y efectos incorporados en cada montaje. Revisar tanto vídeos como pistas de audio separadas. Las licencias de un grupo no cubren por sí solas al otro.|
|3. Sonido|La [lista de música](../../../snd/musica/LEEME.md) identifica 38 pistas. Falta relacionar `snd/musica/shibuya.mp3`. El [generador](../../../tools/voces2/generar.py) distingue dos idiomas.|Recuperar plan, fecha, condiciones del proveedor, derechos de sincronización y distribución en juegos. Verificar que cada toma viene del proceso descrito y que las voces cuentan con permiso. Acreditar por separado juez, rondas, tienda, premios y final.|
|4. Fotografías y animaciones|[Lugares](../../../lugares.js) cita cuatro fotos CC BY y nueve CC BY-SA. [El módulo de recuerdos](../../../recuerdo.js) dibuja el crédito. Hay [dos animaciones declaradas CC0](../../../img/fiesta/anim/LICENSE.txt).|Comprobar los originales, sus versiones y enlaces. En postales, revisar crédito legible, licencia, indicación de cambios y obligaciones de compartir igual al recortar, componer y exportar. Ensayar con una imagen de prueba. Distinguir animaciones, modelos y texturas.|
|5. Bibliotecas y tipografía|Se adjuntan las dos licencias OFL locales. Queda revisar fuentes remotas, Three.js, PeerJS, SDK de voz e IA, procesador de audio y MediaPipe con un texto Apache en su carpeta.|Inventariar versiones y componentes incluidos en cada paquete. Validar por separado modelo de segmentación, motor y avisos de terceros. Verificar derechos de redistribución, subconjuntos de fuentes y avisos en la app.|

Para cada lote guardar **en privado** el identificador de objeto Git, origen, alcance por territorio y plataforma, autorización, fecha, versión de términos, responsable, caducidad y resolución. Vincular otro objeto si se sustituye el fichero. Mantener recibos, identidades, claves y ejemplos personales fuera de este repositorio.

## Datos infantiles y permisos

Este mapa parte de una lectura estática de la PWA. Algunos destinos dependen de la configuración. Antes de declarar datos en App Store Connect, comparar cada fila con el tráfico de la compilación real usando perfiles ficticios, sin grabar voces ni fotos de menores en los informes.

|Flujo y archivos|Comprobación de salida|
|---|---|
|Perfiles y controles de adultos en [core.js](../../../core.js) y [app.js](../../../app.js)|Eliminar perfiles familiares, fechas reales y PIN predeterminado de la edición comercial. Revisar en privado el historial y las copias existentes. Exigir configuración de adulto, probar aislamiento entre familias, borrar y reinstalar. Evitar que las claves del proveedor se guarden en el cliente o viajen en un código de enlace.|
|Voz y transcripción en [core.js](../../../core.js), [core2.js](../../../core2.js) y [talk.js](../../../talk.js)|Distinguir dictado del sistema, síntesis, evaluación de pronunciación y reconocimiento de Azure. Verificar destino, retención y borrado de audio y texto. Pedir micrófono al iniciar, cerrar al salir o ir a segundo plano, permitir denegar sin bloquear el avance. No asumir procesamiento local del dictado.|
|Conversación y generación de contenido en [talk.js](../../../talk.js)|Hay llamadas configurables a Anthropic desde el navegador. Validar destinatarios, edad, consentimiento aplicable, límites de entrada y respuesta, moderación, retención y eliminación antes de habilitarlas. No enviar identificadores familiares.|
|Recuerdos en [recuerdo.js](../../../recuerdo.js)|La segmentación se carga localmente. Comprobar con la red desactivada la cámara, selector, cancelación y cierre. Impedir que el nombre del perfil aparezca en el archivo exportado. Proteger compartir y salidas a otras apps con control adulto.|
|Progreso e invitaciones en [core2.js](../../../core2.js) e [invitar.js](../../../invitar.js)|Las escrituras configurables usan la API de GitHub. El vencimiento de una invitación no borra su historial Git. Diseñar almacenamiento por familia con acceso mínimo, revocación y borrado efectivo de perfiles, partidas, invitaciones y copias.|
|Mesas en [live.js](../../../live.js)|Revisar señalización PeerJS, STUN y posibles relés TURN. Evaluar exposición de IP y metadatos, suplantación, contactos, bloqueo y caducidad. Probar que un tercero ajeno al grupo no puede unirse.|
|Inicio, caché y red en [index.html](../../../index.html), [offline.js](../../../offline.js) y [sw.js](../../../sw.js)|Identificar red de primera apertura, Google Fonts y consultas a GitHub, incluso sin cuenta. Ensayar recursos locales con licencia, instalación limpia sin conexión, actualización y recuperación sin pérdida de progreso.|

Para cada servicio aprobado documentar finalidad, datos, destinatarios, países, retención, borrado, vínculo a una identidad y posible uso para seguimiento. Revisar obligaciones por edad y mercado con asesoría competente. Un control de adultos en la interfaz no sustituye el consentimiento que exija la ley.

## Ruta de entrega

1. **Producto y distribución.** El árbol revisado trae [manifest.json](../../../manifest.json) y service worker. No localicé proyecto Xcode ni manifiesto nativo de privacidad. Elegir PWA o una app iOS/iPadOS empaquetada con valor propio. Definir por separado una eventual versión tvOS y su navegación completa con mando. Revisar funcionalidad mínima, contenido ejecutable descargable, compras digitales y clasificación por edad en las [directrices de revisión](https://developer.apple.com/app-store/review/guidelines/).
2. **Infancia.** Decidir público y categoría. Contrastar las reglas vigentes sobre [apps para niños](https://developer.apple.com/app-store/kids-apps/), enlaces, compras, publicidad, analítica y terceros. Preparar política accesible dentro y fuera de la app, canal de atención y borrado. Si se crean cuentas, implementar el inicio de su eliminación dentro de la app.
3. **Permisos y SDK.** En el destino nativo justificar solo capacidades usadas. Comprobar `NSMicrophoneUsageDescription`, `NSCameraUsageDescription` y, si se usan sus APIs, reconocimiento de voz y acceso o escritura en fotos. Revisar los [manifiestos de privacidad](https://developer.apple.com/documentation/bundleresources/privacy-manifest-files), firmas de [SDK aplicables](https://developer.apple.com/support/third-party-SDK-requirements/) y [declaraciones de datos](https://developer.apple.com/app-store/app-privacy-details/) con el binario archivado.
4. **Prueba de aceptación.** En una compilación firmada y con perfiles ficticios, verificar instalación, denegación de permisos, guardado al suspender, reanudación sin conexión, mando desconectado, 25 rondas de Fiesta, combates largos de Arena y giros de cámara del RPG. Medir memoria máxima y tiempos de cuadro en el aparato mínimo previsto. Revisar cierres y pérdida de progreso antes de ampliar TestFlight. Preparar notas de revisión y acceso de demostración sin credenciales de producción.

Este informe orienta la preparación. No incluye una evaluación jurídica, aprobación de Apple, prueba de red ni medición en dispositivo.

## Cómo repetir el inventario

Con Git y Python 3 desde la raíz, sin instalar paquetes. Se analiza el último commit local, incluso con checkout parcial. Los cambios sin confirmar quedan fuera.

```sh
python3 tools/test-inventario-apple.py
python3 tools/inventario-apple.py --check
python3 tools/inventario-apple.py --json > /tmp/kotodama-recursos.json
python3 tools/inventario-apple.py > docs/revision/pro-apple/inventario.md
```

- El listado JSON incluye cada ruta, objeto Git, bytes, familia, categoría y referencias. La huella del informe cambia incluso al sustituir un archivo por otro de igual tamaño. Revisar las diferencias antes de actualizar la tabla y este resumen. Un resultado correcto de `--check` solo indica que la tabla coincide con el inventario calculado.
- Se cuentan las rutas en `img/`, `snd/`, `fonts/` y `vendor/`, más formatos multimedia reconocidos en otras ubicaciones y el procesador de audio de la raíz. Se omiten documentación, herramientas y archivos de licencia como recursos. El script lee metadatos de Git y textos de referencia locales. Las dos copias del procesador cuentan por separado.
- Las reglas enlazan créditos explícitos por ruta, listas y patrones de producción, o indicios en comentarios y textos de carpeta. Se expanden las abreviaturas de la primera columna de la tabla de música, incluidos los prefijos de temas del RPG. No se inspecciona el contenido de los binarios, medios incrustados, código artístico o musical de la app, servicios remotos ni dependencias internas de cada paquete. Contrastar con lo que finalmente se distribuye.

## Permisos de Arena

La [tabla](arena.md) conecta 311 formas y ocho fondos con 1.866 archivos. Para cada forma cotejar por separado el modelo, el retrato y las expresiones. Un permiso sobre un modelo solo cubre sus imágenes de origen si así consta expresamente. En `kiwi4` las expresiones pertenecen a dos revisiones distintas. En `drako2` y `loto3` faltan archivos WebP de expresiones. Documentar aparte cualquier dibujo generado en código.

1. Regenerar el mapa público con `python3 tools/inventario-apple.py --arena`. La lista de formas procede de `img/arena3d/lista.json`. Las revisiones de [lotes.tsv](lotes.tsv) solo cuentan si coinciden ruta y objeto en HEAD. Los dos archivos JSON quedan fuera de los 1.866 medios.
2. Crear la hoja una vez con `python3 tools/inventario-apple.py --arena-privado /ruta/privada/arena.csv`. Usar una carpeta local protegida fuera de Git. Conservar las cuatro primeras columnas exactas. En la hoja solo anotar referencias a la documentación, nunca datos de cuenta. Cada conjunto se identifica por las rutas y objetos de todos sus archivos.
3. Mantener `Pendiente` o `Excluir` hasta cotejar autor o proveedor, plan activo y fecha de creación, derechos sobre insumos, distribución, atribución, referencia de prueba y responsable. Marcar `Documentado` solo si el respaldo cubre **todos** los archivos del conjunto. Si hace falta, adjuntar varios comprobantes en el archivo privado. En los campos que no correspondan, explicar el motivo.
4. Ejecutar `python3 tools/inventario-apple.py --arena-revisar /ruta/privada/arena.csv`. Una forma sigue pendiente si falta cualquiera de sus lotes. La herramienta devuelve un error si hay pendientes, exclusiones, campos obligatorios vacíos o cambios de archivos. En ese caso revisar los cambios y migrar las referencias aún válidas a una hoja nueva. La comprobación solo verifica cobertura documental. La autorización comercial exige revisar los documentos.

### Clones parciales

El mapa de Arena y la plantilla por lotes funcionan sin leer los medios. Se necesitan los documentos de referencia de HEAD. Si el inventario general carece de tamaños locales, se pueden proporcionar los metadatos del árbol publicado con GitHub CLI.

```sh
gh api "repos/bregmar/Kotodama/git/trees/$(git rev-parse HEAD)?recursive=1" > /tmp/kotodama-arbol.json
python3 tools/inventario-apple.py --check --metadatos /tmp/kotodama-arbol.json
```

Solo se completan tamaños ausentes para la misma ruta y objeto. Se rechazan respuestas truncadas, duplicadas o con tamaños inválidos. Estos datos no asignan licencias.
