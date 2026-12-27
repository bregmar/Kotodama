# Expediente de procedencia de Kotodama

## Qué se ha verificado

Se comparó el [árbol de 2.18](https://github.com/bregmar/Kotodama/tree/6389b41d3bb41a59fd794f898b4e1bb17edaeafa) con revisiones que cambiaron estos directorios. La comparación exige la misma ruta y el mismo objeto Git. Las 1.967 coincidencias sirven para solicitar pruebas por lote y evitar revisar cada expresión a mano. Una coincidencia demuestra presencia en el repositorio. La titularidad y el permiso de distribución requieren pruebas separadas.

- Arena reúne 319 imágenes de base y escenarios, 1.236 expresiones y 311 modelos.
- Fiesta reúne 78 demostraciones y 23 modelos. Se incluyen versiones antiguas que siguen en Git.
- [Listado de rutas y objetos](lotes.tsv) con una revisión coincidente por archivo. Es la primera encontrada entre las examinadas. La fecha de un commit no determina cuándo se contrató una licencia.
- Para verificar una fila en una copia con historial completo, usar `git ls-tree -r REVISION -- RUTA` y comparar el identificador con la columna `objeto`. El inventario omite la asociación si cambia el archivo o su ruta.

## Qué pedir primero

1. Tripo. Cotejar los [311 modelos de Arena y 15 de Fiesta](modelos.md) con sus respectivas exportaciones. Guardar la exportación, la fecha, los derechos sobre las imágenes de partida, el plan de la cuenta durante cada creación y los términos vigentes ese día. El identificador del conversor glTF por sí solo no demuestra qué servicio creó un modelo.
2. Arte de Arena. Los 1.220 rostros de los dos primeros lotes y los 16 de villanos necesitan las fuentes de los retratos, un registro de cómo se transformaron y el permiso sobre la imagen base. No asignarles la licencia de los modelos.
3. Meshy y animación. Para Inoshishi separar modelo y animación. Para las cuatro figuras ambientales revisar ambos derechos. Las referencias generales en el código de Fiesta no determinan por sí solas quién creó cada figura.
4. Demostraciones. Relacionar cada grabación con la versión del juego y comprobar el permiso de las imágenes y el audio que contiene. Verificar por separado las animaciones CC0.
5. Audio. Verificar en privado los derechos de cada voz, el plan de generación y los términos sobre el uso en videojuegos. La incorporación de una pista al repositorio no acredita proveedor ni contrato.

[Descargar la plantilla vacía actual](plantilla.csv) y completar una copia privada. Para regenerar una hoja de trabajo local desde la raíz, redirigiendo la salida a una carpeta privada fuera del proyecto. El archivo contiene un grupo por familia, estado y revisión, con las decisiones inicialmente pendientes. No añadir contratos, nombres de cuenta ni facturas a este repositorio público.

```sh
python3 tools/inventario-apple.py --expediente > "$HOME/kotodama-derechos.csv"
```

## Tipografías locales

Se cotejaron familia, versión, autoría y enlace OFL de los registros internos de los dos WOFF2. Se incluyó el texto de la licencia SIL Open Font License 1.1 de cada familia, con finales de línea y espacios finales normalizados. [Registro de archivos y licencias](fuentes.tsv). El inventario comprueba ambos identificadores antes de dar por citada cada licencia.

|Archivo y versión local|Contenido|Texto para distribuir|Fuente pública|
|---|---|---|---|
|Baloo 2 1.700|230 puntos de código|[Licencia local](../../../fonts/baloo2/LICENSE.txt)|[Google Fonts](https://github.com/google/fonts/blob/8e0cd05881f3ae5e933ba4161103005a3e841ce0/ofl/baloo2/OFL.txt)|
|Potta One 1.000|12 puntos de código|[Licencia local](../../../fonts/potta-digits/LICENSE.txt)|[Google Fonts](https://github.com/google/fonts/blob/9a4e0fa082388b270a531a794a00845291230db5/ofl/pottaone/OFL.txt)|

La OFL permite distribuir las fuentes con software de pago sujeto a sus condiciones. Conservar autoría y licencia en el paquete distribuido, mantener las fuentes bajo OFL y comprobar las condiciones de las versiones modificadas y de cualquier nombre reservado. La revisión no determina quién produjo los subconjuntos. Al preparar un paquete nativo, verificar que se incluyan los dos avisos y que puedan consultarse.

## Lotes encontrados

|Revisión|Familia|Archivos actuales|Indicio específico|
|---|---|---:|---|
|[d62d0ee2](https://github.com/bregmar/Kotodama/commit/d62d0ee2dd28a9a6e2fba42df73f93502791dafb)|Arena · imágenes|64|Solo trazabilidad|
|[e7f9f05e](https://github.com/bregmar/Kotodama/commit/e7f9f05eedff27e84bb7e3a3696344ee65c83ca0)|Arena · imágenes|4|Solo trazabilidad|
|[d3504ba2](https://github.com/bregmar/Kotodama/commit/d3504ba23eee83407259a3ac5e5b82852aa81462)|Arena · imágenes|36|Solo trazabilidad|
|[2659bdd7](https://github.com/bregmar/Kotodama/commit/2659bdd782f46100d3f77cf677d96d3d91a8c445)|Arena · imágenes|48|Solo trazabilidad|
|[c18e3647](https://github.com/bregmar/Kotodama/commit/c18e364768df0e712f078924cedcef1cf88eea01)|Arena · imágenes|48|Solo trazabilidad|
|[fb48541c](https://github.com/bregmar/Kotodama/commit/fb48541c4b958410de7285ac995815adb3e2c8b5)|Arena · imágenes|108|Solo trazabilidad|
|[c38a64e2](https://github.com/bregmar/Kotodama/commit/c38a64e222f555912a7b284cf586a14adb115961)|Arena · imágenes|7|Solo trazabilidad|
|[f38829f9](https://github.com/bregmar/Kotodama/commit/f38829f99f57083074971e2b3363a00853b1f855)|Arena · expresiones|495|Solo trazabilidad|
|[88bf752e](https://github.com/bregmar/Kotodama/commit/88bf752e89d5cbfefc853973616269ca2be97047)|Arena · expresiones|725|Solo trazabilidad|
|[5750c0ad](https://github.com/bregmar/Kotodama/commit/5750c0ad381894034677e16252e969b649982b7d)|Arena · imágenes|4|Solo trazabilidad|
|[2fce33e2](https://github.com/bregmar/Kotodama/commit/2fce33e23a5dc7a1a0823c926e7a886a24ff770b)|Arena · expresiones|16|Solo trazabilidad|
|[4af39aed](https://github.com/bregmar/Kotodama/commit/4af39aeda50bda2919194aea7c01ad034c1409b1)|Arena · modelos|192|Tripo|
|[db12a9a2](https://github.com/bregmar/Kotodama/commit/db12a9a2a465950f562fe5330c4323f3d4b64946)|Arena · modelos|108|Solo trazabilidad|
|[ad158a1d](https://github.com/bregmar/Kotodama/commit/ad158a1dd66bc5f078bacc41ad1f8f9cba3fb1fc)|Arena · modelos|7|Solo trazabilidad|
|[c3b9a2f0](https://github.com/bregmar/Kotodama/commit/c3b9a2f0e67c3dd841f392f2fef3d8537387bcea)|Arena · modelos|4|Solo trazabilidad|
|[38998288](https://github.com/bregmar/Kotodama/commit/38998288edeec3ce9b53a73737041b448e6d9008)|Fiesta · clips|68|Solo trazabilidad|
|[1c5be517](https://github.com/bregmar/Kotodama/commit/1c5be5172f1196264a22998018ac6a2e436ce3a4)|Fiesta · clips|6|Solo trazabilidad|
|[78cbe462](https://github.com/bregmar/Kotodama/commit/78cbe4622ccbfa96956fa630861fb50316cfd96a)|Fiesta · clips|1|Solo trazabilidad|
|[7733b120](https://github.com/bregmar/Kotodama/commit/7733b1205e2d8750b733f0f6baa7147329aa1119)|Fiesta · clips|1|Solo trazabilidad|
|[272143e5](https://github.com/bregmar/Kotodama/commit/272143e54d3d89d1b39f8cde2a66fb178960350a)|Fiesta · clips|1|Solo trazabilidad|
|[1369e54e](https://github.com/bregmar/Kotodama/commit/1369e54e4d9f3e03b1d140688a6e9bd028232b0e)|Fiesta · clips|1|Solo trazabilidad|
|[e37483d1](https://github.com/bregmar/Kotodama/commit/e37483d1518a77b8fec517404ae99f75aff3e269)|Fiesta · modelos|8|Solo trazabilidad|
|[b7578216](https://github.com/bregmar/Kotodama/commit/b757821647281041e752c8e7c35aa552d8856825)|Fiesta · modelos|5|Solo trazabilidad|
|[0db07354](https://github.com/bregmar/Kotodama/commit/0db07354d5dc88befa2ef72c57862a257e7f16ad)|Fiesta · modelos|1|Modelo Tripo HD y animaciones Meshy|
|[bb91326d](https://github.com/bregmar/Kotodama/commit/bb91326d21a19565b4258edd4a80e12a85f3a7c9)|Fiesta · modelos|1|Solo trazabilidad|
|[50023052](https://github.com/bregmar/Kotodama/commit/500230526595415743b409f212ccb61ee40d8adb)|Fiesta · modelos|1|Solo trazabilidad|
|[f5ae83ca](https://github.com/bregmar/Kotodama/commit/f5ae83ca323e1969cf78c0dc87a0633a3ae5911b)|Fiesta · modelos|1|Solo trazabilidad|
|[2b4dc898](https://github.com/bregmar/Kotodama/commit/2b4dc898310b558de6dc0c99bcb1cf7fa627942b)|Fiesta · modelos|1|Solo trazabilidad|
|[10464cbb](https://github.com/bregmar/Kotodama/commit/10464cbba5ebafdb5bd64e5f5675b80e2b12a2ad)|Fiesta · modelos|4|Meshy|
|[2f3f0eda](https://github.com/bregmar/Kotodama/commit/2f3f0eda37aeeff08abb8efcbaa92c99cdb7c0da)|Fiesta · modelos|1|Solo trazabilidad|
