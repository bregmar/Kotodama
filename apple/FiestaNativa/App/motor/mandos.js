// Arranque de la edición de tele y prueba automática.
var PRUEBA=null;
function abre(o){ const t=document.querySelector('.kt');if(t)t.remove(); if(o&&o.tablero){const pj=['zumian','inoshishi','samurai','kitsune'];G._fzOpen(pj.map((k,i)=>({name:G.PJ?.[k]||k,c:{pj:k,nick:k},kind:o.humanos>i?'human':'cpu',lvl:1})),o.rondas||10,0)} if(o&&o.auto)PRUEBA=setInterval(()=>{const b=document.querySelector('.fz-hskip')||document.querySelector('.fz-host button')||[...document.querySelectorAll('.ar-ov button')].filter(x=>!x.disabled).slice(-1)[0];b&&b.click()},900) }
