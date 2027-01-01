"""Arte estático original de sala. Ejecutar con Inkscape e ImageMagick al revisar los diseños."""
from pathlib import Path
import math, subprocess, tempfile
dest=Path(__file__).parent/'arte'
def pintar(nombre, contenido,w=1280,h=720):
    with tempfile.TemporaryDirectory() as d:
        a=Path(d)/'trazo.svg'
        a.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{w}" height="{h}" viewBox="0 0 {w} {h}">'+contenido+'</svg>')
        subprocess.run(['inkscape',str(a),'-o',str(a.with_suffix('.png'))],check=True)
        subprocess.run(['convert',str(a.with_suffix('.png')),'-quality','91',str(dest/(nombre+'.webp'))],check=True)
def motivo(nombre,x,y,s=1,a=0):
    return f'<use xlink:href="#{nombre}" transform="translate({x} {y}) rotate({a}) scale({s})"/>'
def pico(x,y,w,l,ang):
    return f'<path d="M{x-w} {y}l{w} {-l} {w} {l}Z" transform="rotate({ang} {x} {y})"/>'
def haz(x,y,n,w,l):
    return ''.join(pico(x,y,w,l,i*360/n) for i in range(n))
defs='''<defs>
<radialGradient id="noche" cx="50%" cy="36%" r="78%"><stop stop-color="#356287"/><stop offset=".64" stop-color="#252354"/><stop offset="1" stop-color="#141334"/></radialGradient>
<radialGradient id="sol"><stop stop-color="#fff8c5"/><stop offset=".42" stop-color="#ffd775"/><stop offset=".68" stop-color="#f17442"/><stop offset=".89" stop-color="#b42244"/><stop offset="1" stop-color="#661c43"/></radialGradient>
<radialGradient id="farol"><stop stop-color="#ffe9a2"/><stop offset=".59" stop-color="#ff992f"/><stop offset="1" stop-color="#df3740"/></radialGradient>
<g id="hoja"><path fill="#ffcfc3" d="M0 0Q-19-7-10-26L-4-22L0-29Q12-13 0 0"/><path fill="#fff2d8" d="M-3-6Q-10-10-9-20Z"/></g>
<g id="flor">'''+''.join(motivo('hoja',0,0,1,i*72) for i in range(5))+'''<circle r="6" fill="#fa983d"/></g>
<g id="luz"><path stroke="#ffc977" stroke-width="2" d="M0-136V68"/>
<path d="M-16-35Q-37-30-32 14Q-29 38 0 38Q29 38 32 14Q37-30 16-35Z" fill="url(#farol)" stroke="#ffe181" stroke-width="2"/>
<rect x="-19" y="-40" width="38" height="8" rx="3" fill="#261a43"/>
<rect x="-19" y="35" width="38" height="8" rx="3" fill="#261a43"/>
<path d="M0 45L-5 71H5Z" fill="#fa6237"/>'''+''.join(f'<path d="M-30 {i}q30 4 60 0" stroke="#ab3232" stroke-width="1.5" fill="none" opacity=".44"/>' for i in range(-27,30,7))+motivo('flor',0,0,.58)+'''</g>
<pattern id="ola" width="80" height="40" patternUnits="userSpaceOnUse">'''+''.join(f'<path d="M{x-r} {y}a{r} {r} 0 0 1 {r*2} 0" fill="none" stroke="#fff3cf" stroke-width="1.3"/>' for x,y in [(0,20),(80,20),(40,40),(40,0),(0,60),(80,60)] for r in range(7,40,7))+'''</pattern>
<g id="chispa"><path d="M0-14Q1-1 10 0Q1 1 0 14Q-1 1-10 0Q-1-1 0-14Z" fill="#fff8ad"/></g></defs>'''
def fondo(fiesta):
    s=defs+f'<rect width="1280" height="720" fill="url(#{("sol" if fiesta else "noche")})"/>'
    if fiesta:
        s+='<g stroke="#ffe784" stroke-width="30" opacity=".13">'+''.join(f'<path transform="rotate({i*10} 640 285)" d="M640 285V-600"/>' for i in range(36))+'</g>'
        s+=''.join(f'<circle cx="640" cy="285" r="{r}" stroke="#fff4b8" stroke-width="{l}" fill="none" opacity="{o}"/>' for r,l,o in [(217,3,.8),(224,1,.9),(232,8,.36),(340,2,.22)])
        s+='<path d="M0 0Q130 420 650 483Q1150 420 1280 0V720H0Z" fill="#411b45"/><path d="M0 0Q120 430 640 483Q1160 430 1280 0" fill="none" stroke="#f7bb62" stroke-width="5"/>'
    s+='<rect width="1280" height="720" opacity=".075" fill="url(#ola)"/>'
    for i in range(2):
        s+=f'<g transform="translate({i*1280} 0) scale({1-2*i} 1)">'
        if fiesta:
            s+='<path d="M0 0H432Q252 14 130 220Q110 236 0 390Z" fill="#6e193a"/><path d="M0 0H330Q214 30 110 165Q60 230 0 250Z" fill="#b1243d" stroke="#f9a643" stroke-width="4"/>'
            s+=motivo('luz',129,145,1.48)+motivo('luz',233,77,.79)
            for j in range(23):
                s+=motivo(['flor','chispa','hoja'][j%3],(j*77)%391,185+(j*131)%366,.39+(j*27%10)/11,j*22)
        else:
            s+=motivo('luz',27,38,.71)+motivo('luz',19,182,.98)+motivo('luz',25,342,.71)
        for j in range(14):s+=motivo('hoja',j*13,614+j*31%117,.43+j%4*.13,j*79)
        s+='</g>'
    return s
pintar('sala',fondo(False))
pintar('telon',fondo(True))
pintar('destello',defs+''.join(motivo('chispa',230+math.cos(j*math.pi/8)*195,230+math.sin(j*math.pi/8)*195,1+j%3*.54,j*37) for j in range(16)),460,460)
