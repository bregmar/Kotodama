#!/bin/bash
# Prueba las reglas con el motor JavaScript de macOS
cd "$(dirname "$0")"; T=$(mktemp); python3 -c "import json,struct;f=open('Datos/tablero.fnt','rb');f.read(4);print(json.dumps(json.loads(f.read(struct.unpack('<I',f.read(4))[0]))['casillas']))" > "$T"
/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc PruebaReglas.js -- "$PWD/App/reglas.js" "$T"; rm -f "$T"
