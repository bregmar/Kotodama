// node tools/fiesta-pelicula.js. Simula únicamente los lienzos privados del juego.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const localStorage={},copias=[],pantallas=[];
let coste=0,t=0,lento=false;
const G={FZ_MINI:{carritos:{n:'Carritos'},caballitos:{n:'Caballitos'},sumo:{n:'Sumo'}}};
const listeners={};
const document={
  addEventListener(n,fn){listeners[n]=fn;},
  createElement(){
    const cv={getContext:()=>({drawImage:(origen,...coords)=>{copias.push([origen,...coords]);t+=coste;}})};
    pantallas.push(cv);return cv;
  }
};
const ctx={localStorage,K:{games:G},document,performance:{now:()=>t},matchMedia:()=>({matches:lento}),window:{}};
const src=fs.readFileSync(require.resolve('../fiesta-album.js'),'utf8');
vm.runInNewContext(src.replace('G.FZ_ALBUM={','G.FZ_ALBUM={montaje,'),ctx);
const a=G.FZ_ALBUM,orden=(x,y)=>Object.assign([1,2,0,3],{sc:[x,y,0,0]});
for(let j=0;j<25;j++){
  const cv={width:2048,height:1472};
  const st={r:{domElement:cv},s:{},toma:{}};
  const s={st,round:1,rounds:25,bi:7,pl:[0,1,2,3].map(i=>({name:'Prueba '+i}))};
  G._fz=()=>s;
  const filmar=(frames=12)=>{
    for(let i=0;i<frames;i++)st.filmando?.(t+=85);
  };
  const peli=()=>a.montaje(s,a.lista(s));
  a.descubrir(s,4,'fuji');a.descubrir(s,0,'toString');assert.equal(a.lista(s).length,0);
  a.descubrir(s,0,'shibuya');filmar();
  a.descubrir(s,0,'shibuya');assert(!st.filmando);
  s.round=2;a.descubrir(s,1,'shibuya');
  assert.equal(a.lista(s).length,2);assert.equal(peli().length,1);
  assert.equal(peli()[0].elenco.join(','),'0,1');
  assert.equal(peli()[0].clip.n,12);
  a.travesura(s,0,'zorro');a.zorro(s,0);filmar();
  s.round=3;
  a.carrera(st,'caballitos',orden(-8201,-8210));filmar();a.reto(s,'caballitos',orden(-8201,-8210));
  assert.equal(s.album.ajustada.ms,9);
  assert(peli().every(p=>p.clip));assert.equal(peli().length,3);
  s.round=4;
  a.jugada(st,G.FZ_MINI.sumo,s.pl,{},360,259,19);a.reto(s,'sumo',orden(40,35));
  assert.equal(s.album.ajustada.ms,9);assert.equal(peli()[2].clip.id,'caballitos');
  s.round=5;
  a.carrera(st,'carritos',orden(89123,89120));filmar();a.reto(s,'carritos',orden(89123,89120));
  assert.equal(s.album.ajustada.ms,3);assert.equal(peli()[2].clip.id,'carritos');
  assert.equal(pantallas.filter(c=>c.width>0).length,3);
  assert(pantallas.every(c=>c.width*c.height<=12*43000));
  const json=JSON.stringify(s.album);
  assert(json.length<500 && !/Prueba|canvas|src|data:/.test(json));
  const restaurado={...s,album:JSON.parse(json),st:{}};
  assert(a.montaje(restaurado,a.lista(restaurado)).every(p=>!p.clip));
  assert.equal(a.lista(restaurado).length,4);
  a.soltar(st);a.soltar(st);
  // El zorro se graba únicamente en la ronda de su travesura.
  s.round=s.album.risa.r;
  assert(!pantallas.some(c=>c.width));
  for(const tipo of ['giro','lento','oculto','presion','cancelar']){
    st.lk={bajoPresion:()=>tipo==='presion'};
    a.zorro(s,0);
    if(tipo==='giro')cv.height++;
    if(tipo==='lento')coste=15;
    if(tipo==='oculto')document.hidden=true;
    if(tipo==='cancelar')a.soltar(st);
    filmar();
    assert(!st.filmando && !pantallas.some(c=>c.width));
    document.hidden=false;coste=0;
  }
  st.lk=null;st.movil=true;
  const pix={width:400,height:256,hidden:false};
  st.neo={escena:{cv:pix}};
  a.zorro(s,0);filmar(1);
  assert.equal(copias.at(-1)[0],pix);
  pix.hidden=true;filmar(1);
  assert(!st.filmando && !pantallas.some(c=>c.width));
  a.zorro(s,0);filmar(1);
  assert.equal(copias.at(-1)[0],cv);
  listeners.webglcontextlost({target:pix});assert(st.filmando);
  listeners.webglcontextlost({target:cv});
  assert(!st.filmando && !pantallas.some(c=>c.width));
  a.zorro(s,0);filmar(12);
  document.hidden=true;listeners.visibilitychange();
  assert(!pantallas.some(c=>c.width));document.hidden=false;
  delete st.neo;
  const n=pantallas.length;
  lento=true;a.zorro(s,0);lento=false;
  for(const key of ['kFzPelicula','kFzAlbum','kCine','kFzRepetir','kFzRepeticion']){
    localStorage[key]='0';a.zorro(s,0);delete localStorage[key];
  }
  assert.equal(pantallas.length,n);
  delete s.album;
  a.travesura(s,3,'equipo',2,1);
  assert.equal(a.lista(s)[0].elenco.join(','),'3,2,1');
  a.reto(s,'sumo',Object.assign([1,3,2,0],{sc:[4,4,4,4]}));
  assert.equal(a.lista(s)[0].elenco.join(','),'1,3,2,0');
}
console.log('Película. 25 ciclos con viajes compartidos, equipos, empates, meta, giros, carga, guardado, restauración y cierre.');
