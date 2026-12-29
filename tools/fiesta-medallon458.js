// El lector conserva la última expresión mientras llega la imagen. No abre un contexto 3D.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const raiz=path.resolve(__dirname,'..');
const src=fs.readFileSync(path.join(raiz,'fiesta-minis.js'),'utf8');
const G={},win={localStorage:{},matchMedia:()=>({matches:quieto})};
let quieto=false;
const pendientes=[];
class Foto {
  constructor(){pendientes.push(this);}
  cargar(){
    const buf=fs.readFileSync(path.join(raiz,this.src));
    assert.equal(buf.toString('ascii',0,4),'RIFF');
    assert.equal(buf.toString('ascii',8,16),'WEBPVP8X');
    this.naturalWidth=buf.readUIntLE(24,3)+1;
    this.naturalHeight=buf.readUIntLE(27,3)+1;
    assert.equal(this.naturalHeight,128);
    assert.equal(this.naturalWidth,768);
    this.onload();
  }
}
const reparto=new Function('G','Image','window',src.slice(src.indexOf('const tiras=new Set'),src.indexOf('// marcador por jugador'))+'return tiras;')(G,Foto,win);
assert.equal(reparto.size,18);
for(const pj of reparto){
  let pulsos=0;
  const img={style:{},src:'base',animate(){pulsos++;}};
  const gesto=G.FZ_MEDALLON(img,pj);
  gesto('susto');gesto('pena');
  assert.equal(img.src,'base');
  pendientes.pop().cargar();
  assert.equal(img.style.objectPosition,'60% 50%');
  assert.match(img.style.background,/transparent 100%/);
  assert.equal(img.style.pointerEvents,'none');
  ['reposo','atento','alegria','pena','susto','triunfo'].forEach((estado,i)=>{
    gesto(estado);gesto(estado);
    assert.equal(img.style.objectPosition,i*20+'% 50%');
  });
  assert.equal(pulsos,4);
  assert.equal(pendientes.length,0);
}
quieto=true;
const img={src:'base',style:{},animate(){assert.fail('movimiento reducido');}};
const gesto=G.FZ_MEDALLON(img,'neko');
pendientes.pop().cargar();
gesto('reposo');gesto('triunfo');
assert.equal(img.style.objectPosition,'100% 50%');
const respaldo={src:'base',style:{}};
G.FZ_MEDALLON(respaldo,'neko')('pena');
pendientes.pop().onload();
assert.equal(respaldo.src,'base');
assert.equal(G.FZ_MEDALLON(img,'desconocido'),undefined);
win.localStorage.kFzVida='0';
assert.equal(G.FZ_MEDALLON(img,'tengu'),undefined);
assert.equal(pendientes.length,0);
console.log('18 personajes con 6 estados, carga diferida, movimiento reducido y respaldo correctos.');
