#!/bin/bash
# Compila la app, la abre en un Apple TV simulado y guarda registro y captura. Uso: simular.sh carpeta segundos [argumentos de la app…]
set -e; cd "$(dirname "$0")/.."; S="$1"; T="$2"; shift 2; mkdir -p "$S"
[ -n "$SIN_COMPILAR" ] || xcodebuild -project FiestaTV.xcodeproj -scheme FiestaTV -configuration Release -sdk appletvsimulator -derivedDataPath "$S/dd" CODE_SIGNING_ALLOWED=NO build > "$S/xcode.txt" 2>&1 || { grep -E 'error|FAILED' "$S/xcode.txt"; exit 1; }
id=$(xcrun simctl list devices available -j | /usr/bin/python3 -c "import json,sys;d=json.load(sys.stdin)['devices'];print([x['udid'] for k in sorted(d) if 'tvOS' in k for x in d[k] if '4K' in x['name']][-1])")
xcrun simctl boot "$id" 2>/dev/null || true; xcrun simctl bootstatus "$id" -b >/dev/null
xcrun simctl install "$id" "$S/dd/Build/Products/Release-appletvsimulator/FiestaTV.app"
xcrun simctl launch --console-pty --terminate-running-process "$id" jp.kotodama.fiesta3d "$@" > "$S/log.txt" 2>&1 & p=$!
sleep "$T"; xcrun simctl io "$id" screenshot "$S/captura.png" >/dev/null 2>&1; kill $p 2>/dev/null || true
grep KTV "$S/log.txt" | cut -c1-1500
