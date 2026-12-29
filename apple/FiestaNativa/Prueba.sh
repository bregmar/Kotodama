#!/bin/bash
# Compila, abre en el Apple TV 4K simulado y toma capturas. Uso: Prueba.sh carpeta "segundos entre capturas" [argumentos de la app]
cd "$(dirname "$0")"; R="$1"; T="$2"; shift 2; mkdir -p "$R"
xcodebuild -project FiestaNativa.xcodeproj -scheme FiestaNativa -configuration Release -sdk appletvsimulator -derivedDataPath "$R/dd" CODE_SIGNING_ALLOWED=NO build > "$R/xcode.txt" 2>&1 || { grep -E 'error:' "$R/xcode.txt" | sort -u; exit 1; }
K=$(xcrun simctl list devices available | grep 'Apple TV 4K' | grep -v 1080p | grep -oE '[0-9A-F-]{36}' | head -1); xcrun simctl boot $K 2>/dev/null; xcrun simctl bootstatus $K -b > /dev/null
xcrun simctl install $K "$R/dd/Build/Products/Release-appletvsimulator/FiestaNativa.app"; xcrun simctl launch --console-pty --terminate-running-process $K jp.kotodama.fiestanativa "$@" > "$R/log.txt" 2>&1 & L=$!; sleep 1
i=0; for t in $T; do sleep $t; i=$((i+1)); xcrun simctl io $K screenshot "$R/$i.png" > /dev/null 2>&1; sips -Z 1600 "$R/$i.png" --out "$R/c$i.png" > /dev/null; done; kill $L 2>/dev/null; grep KTV "$R/log.txt" | cut -d' ' -f4- | cut -c1-260
