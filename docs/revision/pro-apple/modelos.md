# Modelos 3D y permisos de uso

Revisión del 27 de diciembre de 2026 sobre [Kotodama 2.20](https://github.com/bregmar/Kotodama/tree/ed26d8b8b06e7541fa10c7aadeb34983ddb84b13). Las marcas sirven para buscar la exportación correspondiente. La decisión comercial queda pendiente hasta revisar la titularidad y el alcance de cada permiso.

|Grupo|Archivos GLB|Coincide la marca de malla y material|Sin esa coincidencia|
|---|---:|---:|---:|
|Arena|311|311|0|
|Fiesta, modelos y animaciones|27|15|12|
|Total|338|326|12|

El [historial](rastreo.md) relacionaba 192 figuras de Arena con Tripo. El mismo identificador interno aparece en la malla, el material y el nodo de cada una de las otras 119. En Fiesta se encontraron dos campos coincidentes en 14 modelos y tres en Tanuki. La herramienta evita publicar esos identificadores. Los doce archivos restantes incluyen las dos animaciones de Quaternius declaradas CC0. Que no tengan esta marca no dice nada sobre el tipo de licencia.

El material y la malla pueden provenir de una herramienta y la animación de otra. En el caso de Inoshishi, el historial menciona Tripo y Meshy por separado. Antes de considerar resuelto un modelo, revisar también la imagen de partida, su transformación, los movimientos y cualquier textura incorporada. Un nombre interno puede conservarse tras una edición.

## Cómo comprobar el listado

1. Con los objetos Git locales disponibles, ejecutar `python3 tools/procedencia-glb.py --check`. La prueba lee las cabeceras GLB 2 y el bloque JSON de cada objeto de `HEAD` bajo `img/`. Solo admite nombres completos de tipo `tripo_mesh_…` y `tripo_material_…` con el mismo identificador. Rechaza referencias contradictorias. No ejecuta modelos ni descarga archivos.
2. Comparar [la tabla pública](modelos.tsv) con el resultado de `python3 tools/procedencia-glb.py` si cambia un objeto. Actualizar el inventario tras revisar y registrar las diferencias. La clasificación solo se conserva si coinciden la ruta y el objeto Git.
3. Para el cotejo privado, desde el ordenador del titular, ejecutar `python3 tools/procedencia-glb.py --privado ~/kotodama-modelos.csv` con un destino nuevo fuera de cualquier repositorio. El archivo contiene una fila por GLB, también si falta la marca. Conservarlo fuera de Git. No adjuntarlo al PR.
4. Buscar en el historial del proveedor la exportación y el proyecto de origen. Verificar la coincidencia con el recurso y la fecha de creación. El valor del GLB puede diferir del identificador de proyecto del proveedor.
5. Conservar en privado autoría, permiso de insumos, factura, términos vigentes cuando se generó, plan, plataformas, territorios, distribución en juegos de pago y permiso para mostrar en publicidad. Registrar las atribuciones exigidas y una referencia al justificante. Si un permiso o una dependencia queda sin confirmar, mantener la fila pendiente y posponer su distribución comercial o sustituirla.

## Orden de revisión

- Revisar juntos los 311 modelos de Arena y separar cualquier excepción de cuenta, plan o fecha. Vincularlos a sus retratos antes de aprobar derivados.
- Para los 15 de Fiesta, cotejar cada figura con su proyecto original. Revisar las animaciones de forma independiente. Los demás modelos se revisan manualmente, incluidos los personajes de fondo.
- Conservar el estado de música, voces, vídeos y otros recursos en la [plantilla general](plantilla.csv). Una prueba de compra aislada no acredita el derecho de todos los lotes.

## Verificar el expediente sin compartir datos privados

En la copia privada, marcar como `Revisado` únicamente lo comprobado y completar todos los campos. Si un campo de permisos no aplica, explicar el motivo. Ejecutar `python3 tools/procedencia-glb.py --revisar ~/kotodama-modelos.csv` desde la misma revisión. La herramienta cuenta filas incompletas o ausentes y rechaza duplicados, referencias alteradas o modelos sustituidos. Solo informa del recuento o el número de fila. Un resultado completo indica que todos los campos están cubiertos. La validez jurídica del contenido requiere revisión separada.
