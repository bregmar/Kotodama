// Recuerdos de una partida. Se guardan plazas y marcas, nunca imágenes ni nombres.
(() => {
  const G = K.games, activo = () => localStorage.kFzAlbum !== '0';
  function datos(s) {
    if (!s || !activo() || !s.pl?.length) return;
    if (!s.album || !Array.isArray(s.album.origen)) s.album = {origen:[]};
    return s.album;
  }
  function puestos(s) {
    const a = datos(s);
    if (!a) return;
    const r = Math.min(s.round, s.rounds);
    s.pl.forEach((p,i)=>{
      const lugar=1+s.pl.filter(q=>q.lan>p.lan || (q.lan===p.lan && q.f>p.f)).length;
      const antes=a.origen[i];
      if (!antes || lugar>antes.lugar) a.origen[i]={lugar,r};
      else if (antes.lugar-lugar>(a.subida?.valor||0))
        a.subida={i,r,desde:antes.r,antes:antes.lugar,lugar,valor:antes.lugar-lugar};
    });
  }
  function reto(s, id, orden) {
    const a=datos(s), puntos=orden?.sc;
    if(!a || !orden || orden.length<2 || !Array.isArray(puntos) || !puntos.slice(0,2).every(Number.isFinite))return;
    const [x,y]=puntos, margen=Math.abs(x-y);
    if(!margen){travesura(s,orden[0],'empate',orden[1]);return;}
    // Se compara la diferencia relativa, sin confundir los milisegundos de una carrera con puntos.
    const tiempo=id==='carritos' && x>=55000 && y>=55000;
    const diferencia=margen/(tiempo?Math.max(1,100000-y):Math.max(1,Math.abs(x),Math.abs(y)));
    if(!a.ajustada||diferencia<a.ajustada.diferencia)
      a.ajustada={i:orden[0],j:orden[1],r:s.round,id,diferencia,ms:tiempo?margen:0};
  }
  const anecdotas={
    equipo:['¡Menudo equipo!',1], empate:['¡Como dos gotas de agua!',2],
    vuelo:['Un viaje en estrella',3], zorro:['¡Por ahí va el zorro!',4], solo:['¡Uno contra todos!',5]
  };
  function travesura(s,i,tipo,j) {
    const a=datos(s), nivel=anecdotas[tipo]?.[1];
    if(a && nivel && nivel>(a.risa?.nivel||0)) a.risa={i,j,r:s.round,tipo,nivel};
  }
  function lista(s){
    const a=s.album||{}, recuerdos=[];
    function foto(k,ev,titulo,detalle){
      if(!ev || !Number.isInteger(ev.i)||!s.pl[ev.i])return;
      const elenco=[ev.i,ev.j].filter(i=>Number.isInteger(i)&&s.pl[i]);
      recuerdos.push({k,elenco,r:ev.r,titulo,detalle});
    }
    const u=a.subida, f=a.ajustada, b=a.risa;
    if(u) foto('salto',u,'La gran remontada', 'Del '+u.antes+'.º al '+u.lugar+'.º puesto');
    if(f && G.FZ_MINI?.[f.id]) foto('meta',f,'La victoria más ajustada',
      G.FZ_MINI[f.id].n+(f.ms?' · '+f.ms+' ms':''));
    if(b && Object.prototype.hasOwnProperty.call(anecdotas,b.tipo))foto(b.tipo,b,anecdotas[b.tipo][0],{
      zorro:'La visita más traviesa',vuelo:'Un atajo entre destellos',solo:'Victoria en solitario',
      empate:'Compartieron el primer puesto',equipo:'Ganaron juntos'
    }[b.tipo]);
    return recuerdos;
  }
  function mostrar(s,contenedor,retrato){
    if(!activo())return;
    const serie=lista(s), botonFin=contenedor.querySelector('#ok');
    if(!serie.length||!botonFin)return;
    const album=document.createElement('section');
    album.className='fza-libro';album.setAttribute('aria-label','Álbum familiar');
    album.innerHTML='<div class="fza-hoja"></div><div class="fza-pie"><span></span><button type="button">Siguiente recuerdo</button></div>';
    const hoja=album.firstElementChild, boton=album.querySelector('button');
    let pagina=0;
    function pintar(){
      const f=serie[pagina], p=f.elenco.map(i=>s.pl[i]);
      hoja.dataset.tema=f.k;
      hoja.innerHTML='<div class="fza-figuras"></div><div class="fza-texto"><small></small><strong></strong><span></span><b></b></div>';
      const figuras=hoja.firstElementChild;
      for(const jugador of p){
        const img=new Image();
        img.alt='';img.src=retrato(jugador.c);
        img.onerror=()=>{img.onerror=null;img.src=G._fzImg(jugador.c);};
        figuras.append(img);
      }
      const lineas=['Álbum familiar · Ronda '+f.r, f.titulo,f.detalle,p.map(j=>j.name).join(f.k==='meta'?' frente a ':' y ')];
      Array.from(hoja.lastElementChild.children).forEach((e,i)=>e.textContent=lineas[i]);
      album.querySelector('.fza-pie span').textContent=(pagina+1)+' de '+serie.length;
      boton.textContent=serie.length===1?'Volver a ver':pagina===serie.length-1?'Volver al inicio':'Siguiente recuerdo';
    }
    boton.onclick=e=>{
      e.stopPropagation();
      pagina=(pagina+1)%serie.length;
      pintar();
      K.sfx?.tap?.();
      const tema=hoja.dataset.tema;
      K.VOZ?.dialogo?.(['salto','meta','zorro','equipo'].includes(tema)?tema:'otra',album,true)?.catch(()=>{});
    };
    pintar();
    botonFin.before(album);
  }
  G.FZ_ALBUM={puestos,reto,travesura,lista,mostrar};
})();
