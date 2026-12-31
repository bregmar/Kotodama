#!/usr/bin/env python3
# Edición de la tele: las preguntas que aún quedaban sueltas en la partida se resuelven solas.
# Siguen las decisiones propias del tablero: rutas, compras, peajes y la casilla en la que uno cae.
import sys
D = sys.argv[1]
def v(f, *P):
    t = open(D + '/' + f).read()
    for a, b in P: assert t.count(a) == 1, (f, a[:90], t.count(a)); t = t.replace(a, b)
    open(D + '/' + f, 'w').write(t)
# Estrellas doradas: el viaje sale solo, sin «¿vas o te quedas?» ni elegir premio al final. Nunca gasta fichas de una persona, salvo en el sello, que es lo que se busca.
v('fiesta-viajes.js', ("preguntar=(h,t,botones,des,auto)=>humano&&!pasaje?", "preguntar=(h,t,botones,des,auto)=>false?"),
  ("plan.opciones,plan.bloqueos,plan.auto)]);", "plan.opciones,plan.bloqueos,humano&&(id==='daruma'||id==='yuki')?1:plan.auto)]);"))
# Semáforo verde de Shibuya: la gente te lleva sin preguntar. Tambores: se empieza a tocar directamente.
v('fiesta-shibuya.js', ("    if(A.human(i)) {\n      const detalle=", "    if(false) {\n      const detalle="))
v('fiesta-cuentos.js', ("  if(A.human(guia)){\n    const k=await A.ask(tambor()", "  if(false){\n    const k=await A.ask(tambor()"))
