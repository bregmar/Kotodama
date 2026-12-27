// arena-panel.js — tablillas de poderes y retratos de los combatientes activos.
(() => {
  const A = window.ARENA; if (!A) return;
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const KJ = { agua: '水', fuego: '火', planta: '木', tierra: '土', rayo: '雷', espiritu: '霊', neutro: '秘' };
  const ic = (n) => window.KICO ? KICO.svg(n) : '';

  const statusHint = { quemado: 'Puede quemar', empapado: 'Puede frenar', enraizado: 'Puede enraizar', aturdido: 'Puede aturdir', paralizado: 'Puede paralizar', maldito: 'Puede debilitar' };
  // Una línea para la consecuencia principal y otra para el rasgo que
  // diferencia esta técnica. Las cifras ya incluyen tipo, clima y equipo.
  function describe(m, o) {
    if (m.pow) {
      const damage = m.hits ? m.hits.map(h => h * o.damage).join('–') : o.damage;
      const status = m.stx || (m.st && A.TYPES[m.t].status);
      const hint = m.hits ? m.hits.join('–') + ' golpes'
        : m.drain ? 'Absorbe vida' : m.recoil ? 'Te hace daño'
        : m.sure ? 'No falla' : m.prio ? 'Con prioridad' : m.desp ? 'Mejor con poca vida'
        : m.crit ? 'Más críticos' : statusHint[status] || 'Puntería ' + o.aim + '%';
      return ['Daño ≈' + damage, hint];
    }
    if (m.heal) return [o.heal ? 'Cura ' + o.heal : 'Vida llena',
      m.buff ? 'Sube tu ataque' : m.cleanse ? 'Quita estados' : m.kig ? '+' + m.kig + ' Ki' : 'Para ti'];
    if (m.debuff) return [m.debuff === 'acc' ? 'Baja puntería' : 'Baja ataque', 'Al rival'];
    return [m.buff === 'both' ? 'Ataque y defensa' : m.buff === 'atk' ? 'Sube ataque' : 'Sube defensa', 'Para ti'];
  }

  A.moveBtn = (m, id, o) => {
    const { ok, e, r } = o, t = m.t, col = t === 'neutro' ? '#b38737' : A.TYPES[t].c;
    const [main, hint] = describe(m, o);
    const cost = m.ki ? m.ki + ' Ki' : 'Libre', need = m.ki - o.ki;
    const effect = e === 2 ? 'Fuerte' : e === .5 ? 'Débil' : '';
    const note = !ok ? (need === 1 ? 'Falta 1 Ki' : 'Faltan ' + need + ' Ki') : hint;
    return `<button class="ar-mb ar-ofu ${ok ? '' : 'no'} ${m.ki >= 7 ? 'ult' : ''} ${e === 2 ? 'sup' : ''}" data-mv="${id}" style="--c:${col}" ${ok ? '' : 'disabled'}>
      <span class="mb-kj" aria-hidden="true">${KJ[t] || '秘'}</span>
      <span class="mb-seal"><span class="mb-ic">${ic(t === 'neutro' ? 'brillo' : t)}</span><span class="mb-cost">${cost}</span></span>
      <span class="mb-tx"><b>${esc(m.n)}${r ? ` <i class="mb-rk">${A.RANKS[r]}</i>` : ''}</b>
        <span class="mb-main">${main}${effect ? ` <span class="mb-ef ${e === 2 ? 'good' : 'bad'}">${effect}</span>` : ''}</span>
        <span class="mb-hint">${note}</span></span></button>`;
  };
})();
