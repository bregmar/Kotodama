# Une todos los guiones, en su orden, en uno solo para compilarlo con hermesc. Uso: une.py Datos/juego salida.js
import re,sys
D,S=sys.argv[1:3]; o=[]
for f in open(D+'/guiones.txt').read().split():
    t=open('%s/%s.js'%(D,f),encoding='utf8').read()
    if f=='recuerdo': assert t.count('await import(')==1; t=t.replace('await import(','await (async()=>{throw new Error("sin fotos en la tele")})(') # las fotos de recuerdo no existen en la tele
    if f in ('nav','dibujo'): t=re.sub(r'(?m)^(const|let) ','var ',t)
    if f=='core': o.append("document.body.innerHTML='<main id=app></main>';")
    o.append(t)
    if f=='dom': o.append("window.KFJ_TV=1;navigator.language=nInicio(0);repon(JSON.parse(nInicio(1)));")
    if f=='fiesta-japon-ini': o+=['if(window.KFJ&&KFJ.en){',open(D+'/fiesta-japon-en.js',encoding='utf8').read(),'}']
open(S,'w',encoding='utf8').write('\n;\n'.join(o))
