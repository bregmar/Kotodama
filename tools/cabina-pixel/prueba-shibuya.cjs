'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const raiz=path.resolve(__dirname,'../..'),dest=process.argv[2]||'/tmp/muestra-shibuya';
const srv=http.createServer((req,res)=>{
 const f=path.resolve(raiz,'.'+req.url.split('?')[0]);
 if(!f.startsWith(raiz+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':f.endsWith('js')?'text/javascript':'application/octet-stream'});
 fs.createReadStream(f).pipe(res);
});
(async()=>{
 fs.mkdirSync(dest,{recursive:true});
 await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
 const b=await chromium.launch({executablePath:process.env.CHROMIUM});
 try{
  const p=await b.newPage({viewport:{width:1280,height:720}});
  const fallos=[];p.on('pageerror',e=>fallos.push(e));
  const base='http://127.0.0.1:'+srv.address().port+'/';
  await p.route(base+'inicio',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><div id="host" style="width:1280px;height:720px"></div>'}));
  await p.goto(base+'inicio');
  await p.evaluate(()=>window.K={games:{}});
  for(const f of ['vendor/three','fiesta-boards','fiesta-scene','fiesta-scene2','fiesta-shibuya','fiesta-pixel-reparto','fiesta-pixel-3d','fiesta-pixel-ciudad','fiesta-pixel','fiesta-arcade','fiesta-arcade-juegos','fiesta-arcade-mina','fiesta-arcade-paisajes'])await p.addScriptTag({url:base+f+'.js'});
  const save=async(name,src)=>fs.writeFileSync(dest+'/'+name+'.png',Buffer.from(src.split(',')[1],'base64'));
  for(const modo of ['antes','despues']){
   const out=await p.evaluate(async modo=>{
    const G=K.games,F=G.FZ_PIXEL,R=G.FZ_ARCADE,L=F.luz3;
    localStorage.kFzPixel3d=modo==='antes'?'0':'1';
    const ids=['samurai','kitsune','fenix','kappa'];
    const bi=G.FZ_BOARDS.findIndex(x=>x.id==='shibuya'),{N}=G.FZ_LAYOUT[bi]();
    const centro=N.findIndex(n=>n.hub);
    const pos=[centro,...N.map((n,i)=>[i,n]).filter(([i,n])=>i!==centro&&Math.abs(n.x)<9&&Math.abs(n.z)<7).map(([i])=>i)];
    const pl=ids.map((pj,i)=>({c:{pj},name:pj,kind:'human',f:10,pos:pos[i],obj:{visible:true,userData:{},position:new THREE.Vector3(N[pos[i]].x,0,N[pos[i]].z)}}));
    const s={nodes:N,bi,board:{},st:{host:document.querySelector('#host'),neo:{}},who:0,cur:0,pl,mec:{pixel:{desde:2,hasta:8}},round:3};
    s.st.s=s.board;
    const ciudad=F.capa(s),ciclo=L.abrir(pl);
    if(ciclo&&!(await ciclo.lista).every(Boolean))throw Error('Faltan hojas');
    for(let n=1;n<=10;n++)ciudad.dibujar(n*35);
    const fotos={tablero:ciudad.cv.toDataURL()};
    const cv=document.createElement('canvas');cv.width=640;cv.height=376;
    const ctx=cv.getContext('2d');ctx.scale(2,2);const g=R.pincel(ctx,2);
    const a=R.simular('pozo',pl.slice(0,2),448);
    a.p.forEach((q,i)=>{q.pos=q.meta=5*19+(i?12:6);q.x=i?208:112;q.y=94;q.mirar=i?-1:1;});
    a.farol.vivo=true;a.t=10;
    R.fondo(g,'noche');R.paisaje(g,a);a.dibujar(g);fotos.pozo=cv.toDataURL();
    if(ciclo){
      a.farol.vivo=false;a.p[0].magia=5;a.t+=.25;
      a.dibujar(g);fotos.farol=cv.toDataURL();
      const tira=document.createElement('canvas');tira.width=8*70;tira.height=260;
      const d=tira.getContext('2d');d.fillStyle='#272146';d.fillRect(0,0,tira.width,tira.height);
      for(const [j,pj] of ids.entries()){
        const z={};const vistas=new Set();
        for(let i=0;i<8;i++){
          const ang=i*Math.PI/4;
          L.ciudad(d,pj,35+i*70,57+j*65,44,'correr',.2,z,Math.sin(ang),Math.cos(ang));
          vistas.add(z.octante);
        }
        if(vistas.size!==8)throw Error('Rumbos '+vistas.size);
      }
      fotos.rumbos=tira.toDataURL();
      for(let n=0;n<480;n++)L.pozo(ctx,a.p[0],100,100,n/17,{x:n%218,y:40},false);
      if(L.guardados>120)throw Error('Se excedió la caché');
    }
    ciudad.soltar();ciclo?.soltar();
    if(L.actores||L.guardados)throw Error('Recursos sin liberar');
    return fotos;
   },modo);
   for(const [name,src] of Object.entries(out))await save(name+'-'+modo,src);
  }
  if(fallos.length)throw fallos[0];
  console.log('Pozo de luna y tablero, ocho rumbos y cierre correctos');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>srv.close());
