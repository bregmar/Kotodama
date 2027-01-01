// Índice común a la voz y al mezclador. Sólo se expande la toma que va a sonar.
// Cada pareja codifica mandíbula, aire y redondeo en 12 bits. Si cambia el
// fichero o el decodificador añade más de dos cuadros se usa la medida local.
const tomasTV=__PARTITURAS__;
const alfabetoTV='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
function prepararBocaTV(id,b){
  const fila=tomasTV[id];
  if(!fila||Math.abs(b.duration*1000-fila[0])>42)return;
  const [ms,lo,hi,rms,pico,tira]=fila, n=tira.length/2,hz=50;
  const levels=new Float32Array(n),aire=new Uint8Array(n),redondeo=new Uint8Array(n),tonica=new Uint8Array(n),acentos=[];
  for(let j=0;j<n;j++){
    const a=alfabetoTV.indexOf(tira[2*j+1]);
    levels[j]=alfabetoTV.indexOf(tira[2*j])*.015;
    aire[j]=Math.round((a>>3)*255/7);
    redondeo[j]=Math.round((a&7)*167/7);
  }
  let previo=-20;
  for(let j=1;j<n-1;j++){
    const v=levels[j]*(1-aire[j]/255);
    tonica[j]=Math.round(247*v);
    if(v>.24 && levels[j]>=levels[j-1] && levels[j]>levels[j+1]){
      if(j-previo>8)acentos.push(j);
      else if(tonica[j]>tonica[previo])acentos[acentos.length-1]=j;
      else continue;
      previo=j;
    }
  }
  acentos.sort((a,b)=>tonica[b]-tonica[a]);acentos.length=Math.min(4,acentos.length);acentos.sort((a,b)=>a-b);
  envelopes.set(b,{levels,aire,redondeo,tonica,acentos,hz,rms,pico,trim:Math.min(1,Math.max(.75,.145/rms)),inicio:lo/hz,fin:Math.min(hi/hz,b.duration)});
}
