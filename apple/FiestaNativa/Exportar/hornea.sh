#!/bin/bash
# Graba horno/: abre una vez cada personaje y cada tablero en el simulador ya instalado (Prueba.sh) y copia los resultados a Datos/juego/horno.
cd "$(dirname "$0")/.." || exit 1
B=jp.kotodama.fiestanativa
K=${SIM_HORNO:-$(xcrun simctl list devices booted | grep 'Apple TV 4K' | grep -v 1080p | grep -oE '[0-9A-F-]{36}' | head -1)}
[[ -n "$K" ]] || exit 1
raiz=$(xcrun simctl get_app_container "$K" "$B" data) || exit 1
[[ "$raiz" = /* && "$raiz" != / && -d "$raiz" ]] || exit 1
C="$raiz/Library/Caches"
H="$C/horno"
rm -rf "$H" || exit 1
ver() { grep -a "$1" "$C/medidas.txt" 2>/dev/null; }
va() { : > "$C/medidas.txt"; xcrun simctl terminate $K $B 2>/dev/null; sleep .7; xcrun simctl launch $K $B "$@" > /dev/null; for i in $(seq ${ESPERA:-14}); do sleep 1; ver 'HORNEADO' > /dev/null && break; done; ver 'HORNEADO\|JS ' | cut -c1-200; }
va --hornea --js 1 "(async()=>{for(const k of ['zumian','inoshishi','samurai','kitsune','tanuki','monje','yukata','shafu','geisha','abuelo','mono','tengu','komaun','komaa','grulla','buda','ryu','raijin','fenix','kappa','neko','kodama','hakuryu'])try{const g=await G._ktv.makeMon({pj:k},1.4)}catch(e){nDi('JS '+k+' '+e)}nDi('HORNEADO personajes '+HORNO.faltan.length)})();''"
for n in ${1:-0 1 2 3 4 5 6 7 8 9}; do va --hornea --auto --tablero $n --js 1 "(()=>{let n=-1,q=0;const v=()=>{const m=new Set(HORNO.faltan.map(x=>x.split(' ')[0])).size;q=m===n&&m>5?q+1:0;n=m;q>2?nDi('HORNEADO tablero $n '+m+': '+[...new Set(HORNO.faltan.map(x=>x.split('-')[0]))].join(' ')):setTimeout(v,600)};v()})();''"; done
xcrun simctl terminate $K $B; mkdir -p Datos/juego/horno && rsync -a --delete "$H/" Datos/juego/horno/ || exit 1; ls Datos/juego/horno | wc -l; du -sh Datos/juego/horno
