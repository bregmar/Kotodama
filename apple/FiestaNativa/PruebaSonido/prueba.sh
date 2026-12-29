#!/bin/bash
# Compara el mezclador con Chrome: volumen cada 50 ms por lado y tono.
set -e; cd "$(dirname "$0")/.."; T=${TMPDIR:-/tmp}/sonoro; mkdir -p $T
clang++ -std=c++17 -O2 -c App/Sonoro.cpp -o $T/s.o & (cd PruebaSonido; python3 web.py $T/web.json) & wait
swiftc -O -import-objc-header App/Puente.h App/Audio.swift PruebaSonido/main.swift $T/s.o -lc++ -framework Accelerate -framework AVFoundation -framework JavaScriptCore -o $T/p && $T/p $T/app.json "$PWD/Datos/juego" "$1"
python3 - $T <<'P'
import json,re,sys,html
T=sys.argv[1]; A=json.load(open(T+'/app.json')); W=json.load(open(T+'/web.json'))
for k in W:
    a,w=A[k],W[k]; mx=max(max(x[0],x[1]) for x in w) or 1; e=max(max(abs(x[0]-y[0]),abs(x[1]-y[1])) for x,y in zip(a,w))/mx; c=max(abs(x[2]-y[2]) for x,y in zip(a,w) if y[0]>mx*.02); print(f"{k:10s} volumen dif {e*100:5.1f}%  tono dif {c} cruces  (pico web {mx:.3f}, app {max(max(x[0],x[1]) for x in a):.3f})")
P
