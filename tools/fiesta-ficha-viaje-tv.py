"""Compara la cabecera con la barra de mando visible en el lienzo de 1280 por 720."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import base64,sys
a=Path('apple/FiestaNativa')
img={f.stem:'data:image/webp;base64,'+base64.b64encode(f.read_bytes()).decode() for f in Path('img/fiesta/pj-busto').glob('*.webp')}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 p=b.new_page(viewport={'width':1280,'height':720},reduced_motion='reduce')
 p.set_content('<style>*{box-sizing:border-box}body{margin:0}button{border:none}.fz-cs{position:fixed;inset:0}</style>')
 p.evaluate("""fotos=>{
   Object.defineProperty(window,'localStorage',{value:{}});
   window.K={games:{FZ_SEL:{bust:k=>fotos[k]}},state:{profiles:{}}};
   Object.defineProperty(navigator,'getGamepads',{value:()=>Array.from({length:4},(_,index)=>({index,id:'Xbox'}))});
   window.KFJ={en:false}
 }""",img)
 for file in ['huellas','elige']:p.add_script_tag(path=a/'App/motor'/(file+'.js'))
 for file in ['tele-menu','elige']:p.add_style_tag(path=a/'Exportar'/(file+'.css'))
 for idioma in ['es','en']:
  cambio=p.evaluate("""en=>{
    KFJ.en=en;
    const G=K.games,keys=Object.keys(G.FZ_HUELLAS.encargo);
    const muestras=['ryu','geisha','hakuryu','samurai'];
    document.body.innerHTML='<div class="fz-cs"></div><div id="tvbar" class="dia"></div>';
    const ov=document.querySelector('.fz-cs');
    const slots=muestras.map((_,pid)=>({pid,kind:'human'}));
    const PJ=Object.fromEntries(keys.map(k=>[k,k[0].toUpperCase()+k.slice(1)]));
    Object.assign(PJ,{ryu:'Ryū',samurai:en?'Samurai':'Samurái',hakuryu:'Hakuryū'});
    G.FZ_ELIGE({slots,chosen:muestras.map(k=>'pj:'+k),rz:slots.map(()=>false),ready:[],opens:()=>keys,PJ,ov,COLS:['#ff8573','#83c8ff','#ffda62','#7de3b2']});
    const bar=document.getElementById('tvbar');
    for(const [j,s] of G.FZ_ELIGE.barra()){
      const item=document.createElement('span');item.innerHTML='<em>'+['A','B','X','Y'][j[0]]+'</em>'+s;bar.appendChild(item);
    }
    const box=e=>e.getBoundingClientRect();
    const r=box(document.querySelector('.el-regla'));
    return ['#tvbar','.el-listo','.el-t','.el-rej'].filter(sel=>{
      const t=box(document.querySelector(sel));return Math.min(t.bottom,r.bottom)>Math.max(t.top,r.top)&&Math.min(t.right,r.right)>Math.max(t.left,r.left);
    })
  }""",idioma=='en')
  print(idioma,'superposición',cambio)
  p.screenshot(path='/tmp/guia-'+sys.argv[1]+'-'+idioma+'.jpg',quality=92)
  if sys.argv[1]!='antes':assert not cambio
 b.close()
