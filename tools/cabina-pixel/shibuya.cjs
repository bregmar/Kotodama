// Una paleta para todos los rumbos. Las botas comparten el anclaje incluso al girar.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../..');
const out=path.join(root,'img/fiesta/pixel3d');
const guion=require('./guion.json');
guion.celda=[96,84];guion.pie=[48,69];
guion.poses.atento={clip:'listo',si_falta:'idle',ojos:'abiertos',fps:4,bucle:true,cuadros:[0,.25,.5,.75]};
guion.poses.alivio={clip:'idle',ojos:'felices',fps:4,bucle:true,cuadros:[.14,.45,.7,.94]};
for(const angulo of [0,2,3,4]){
  for(const nombre of ['idle','correr','saltar']){
    guion.poses[nombre+angulo]={...guion.poses[nombre],angulo:angulo*Math.PI/4,ojos:angulo>2?null:'abiertos'};
  }
}
const srv=http.createServer((q,s)=>{
 const f=path.resolve(root,'.'+q.url.split('?')[0]);
 if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile()){s.writeHead(404);return s.end()}
 const tipo={'.js':'text/javascript','.html':'text/html','.json':'application/json'}[path.extname(f)];
 s.writeHead(200,{'Content-Type':tipo||'application/octet-stream'});fs.createReadStream(f).pipe(s);
});
(async()=>{
 await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const keys=process.argv.slice(2);
  const cola=keys.length?keys:fs.readdirSync(root+'/img/fiesta/pj3d').filter(f=>f.endsWith('.glb')&&!['hakuryu.glb','tanuki.glb'].includes(f)).map(f=>f.slice(0,-4));
  fs.mkdirSync(out,{recursive:true});
  await Promise.all([1,2].map(async()=>{for(let pj;pj=cola.shift();){
   const p=await b.newPage();
   try{
    await p.goto('http://127.0.0.1:'+srv.address().port+'/tools/cabina-pixel/cabina.html');
    const r=await p.evaluate(async([pj,guion])=>{
      const {color,normal,ficha,cortado,faltan}=await window.hornear(pj,guion);
      if(cortado||faltan.length)throw Error(pj+' borde '+cortado+' sin '+faltan);
      const {w,h,cols,poses}=ficha;
      const [c,n]=await Promise.all([color,normal].map(async src=>{
        const im=new Image();im.src=src;await im.decode();
        const cv=document.createElement('canvas');cv.width=im.width;cv.height=im.height;
        const g=cv.getContext('2d');g.drawImage(im,0,0);return g.getImageData(0,0,cv.width,cv.height).data;
      }));
      // 13 bits de posición, 7 de paleta y 12 de normal. Sin píxeles vacíos ni lecturas de la GPU en tvOS.
      const pal=[],offsets=[0],datos=[];
      for(let k=0;k<Object.values(poses).reduce((s,o)=>s+o.n,0);k++){
        for(let y=0;y<h;y++)for(let x=0;x<w;x++){
          const j=4*((Math.floor(k/cols)*h+y)*cols*w+(k%cols)*w+x);
          if(!c[j+3])continue;
          const rgb=(c[j]<<16)|(c[j+1]<<8)|c[j+2];
          let i=pal.indexOf(rgb);if(i<0)i=pal.push(rgb)-1;
          const normal=(n[j]>>4)<<8|(n[j+1]>>4)<<4|(n[j+2]>>4);
          datos.push((x+w*y)|(i<<13)|(normal<<20));
        }
        if(datos.length===offsets[k]||pal.length>128||w*h>8192)throw Error('Cuadro vacío o fuera de formato');
        offsets.push(datos.length);
      }
      let cab=JSON.stringify({...ficha,pal,offsets})+'\n';
      while(cab.length%4)cab+=' ';
      const a=new Uint8Array(cab.length+datos.length*4);
      a.set(new TextEncoder().encode(cab));new Int32Array(a.buffer,cab.length).set(datos);
      let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));
      return btoa(s);
    },[pj,guion]);
    fs.writeFileSync(path.join(out,'s1-'+pj+'.bin'),Buffer.from(r,'base64'));
    console.log(pj,'OK');
   }catch(e){console.error(pj,String(e).slice(0,288));process.exitCode=1}finally{await p.close()}
  }}));
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>srv.close());
