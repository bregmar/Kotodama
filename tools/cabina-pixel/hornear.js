// node tools/cabina-pixel/hornear.js <carpeta de salida> samurai kitsune …   (sin nombres: todos)
// Guía: docs/tecnica-pixel-3d.md
'use strict';
const fs=require('fs'),path=require('path'),http=require('http'),{chromium}=require('playwright');
const raiz=path.resolve(__dirname,'../..'),[salida,...ids]=process.argv.slice(2);
if(!salida){console.error('Falta la carpeta de salida');process.exit(1);}
const TIPOS={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css'};
(async()=>{
  const srv=http.createServer((q,s)=>{
    const f=path.join(raiz,decodeURIComponent(q.url.split('?')[0]));
    if(!f.startsWith(raiz)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end();}
    s.writeHead(200,{'content-type':TIPOS[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s);
  }).listen(0,'127.0.0.1');
  await new Promise(ok=>srv.once('listening',ok));
  const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  let mal=0;
  try{
    const guion=JSON.parse(fs.readFileSync(path.join(__dirname,'guion.json')));
    const lista=ids.length?ids:fs.readdirSync(path.join(raiz,'img/fiesta/pj3d')).filter(f=>f.endsWith('.glb')).map(f=>f.slice(0,-4));
    fs.mkdirSync(salida,{recursive:true});
    const cola=[...lista];
    // Cuatro a la vez, cada uno en su página.
    await Promise.all([0,1,2,3].map(async()=>{for(let pj;pj=cola.shift();){
      const p=await b.newPage();
      p.on('pageerror',e=>console.warn(pj,String(e).slice(0,200)));
      try{
        await p.goto(`http://127.0.0.1:${srv.address().port}/tools/cabina-pixel/cabina.html`);
        const o=await p.evaluate(([a,g])=>window.hornear(a,g),[pj,guion]);
        for(const k of ['color','normal'])fs.writeFileSync(path.join(salida,`${pj}-${k}.png`),Buffer.from(o[k].split(',')[1],'base64'));
        fs.writeFileSync(path.join(salida,pj+'.json'),JSON.stringify(o.ficha));
        console.log(pj,'listo',o.faltan.length?'· faltan '+o.faltan:'',o.cortado?'· '+o.cortado+' puntos tocan el borde de la celda':'');
      }catch(e){mal++;console.error(pj,'FALLÓ',String(e).slice(0,300));}
      await p.close();
    }}));
  }finally{await b.close();srv.close();}
  process.exitCode=mal?1:0;
})();
