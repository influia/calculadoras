/* Página es/luz-por-horas.html: precio de la luz en el mercado, hora por hora, más peajes, cargos e impuestos.
   Los datos los arma herramientas/es-precios.py y quedan en la rama "datos-es". */
(function () {
  'use strict';
  const C = window.Calc, BASE = window.ES_DATOS || 'https://raw.githubusercontent.com/influia/calculadoras/datos-es/';
  const $ = id => document.getElementById(id);
  /* Peajes + cargos de la energía, tarifa 2.0TD, €/kWh sin impuestos: [punta, llano, valle].
     2026: Resolución CNMC de 18/12/2025 y Orden TED/1524/2025. 2027: Resolución CNMC de 23/12/2026 (BOE-A-2026-27471) y Orden TED/1395/2026.
     CADA ENERO: sumar el año. Si falta, la página usa el último y lo avisa. */
  const REGULADO = { 2026: [0.097553, 0.029267, 0.003292], 2027: [0.092542, 0.027513, 0.00315] };
  const IMPUESTOS = 1.0511 * 1.21; // impuesto eléctrico 5,11 % e IVA 21 %
  const PERIODOS = ['punta', 'llano', 'valle'];
  /* Festivos nacionales de fecha fija que son valle todo el día, más el 6 de enero (Circular 3/2020 de la CNMC, art. 7) */
  const FESTIVOS = ['01-01', '01-06', '05-01', '08-15', '10-12', '11-01', '12-06', '12-08', '12-25'];
  /* Consumo de un uso, en kWh, y horas que dura. Orientativos */
  const APARATOS = { lavadora: ['Lavadora', 0.8, 2], lavavajillas: ['Lavavajillas', 1, 2], secadora: ['Secadora', 2, 2], horno: ['Horno', 1.5, 1], termo: ['Termo eléctrico', 3, 2], coche: ['Coche eléctrico', 22, 6] };

  const n = (x, d) => x.toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d });
  const kwh = x => n(x, 3) + '\u00a0€', eur = x => n(x, 2) + '\u00a0€', hh = h => String(h % 24).padStart(2, '0') + ':00';
  const tramo = (h, horas = 1) => `de ${hh(h)} a ${hh(h + horas)}`;
  const madrid = () => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value])); return { dia: `${p.year}-${p.month}-${p.day}`, hora: +p.hour }; };
  const sumar = (dia, k) => { const d = new Date(dia + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + k); return d.toISOString().slice(0, 10); };
  const largo = dia => new Date(dia + 'T12:00:00Z').toLocaleDateString('es-ES', { timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long' });
  const corto = dia => new Date(dia + 'T12:00:00Z').toLocaleDateString('es-ES', { timeZone: 'UTC', day: 'numeric', month: 'short' });

  function periodo(dia, h) {
    const s = new Date(dia + 'T12:00:00Z').getUTCDay();
    if (s === 0 || s === 6 || FESTIVOS.includes(dia.slice(5)) || h < 8) return 2;
    return (h >= 10 && h < 14) || (h >= 18 && h < 22) ? 0 : 1;
  }
  const regulado = dia => REGULADO[dia.slice(0, 4)] || REGULADO[Math.max(...Object.keys(REGULADO))];
  /* Horas de un día con su precio final y su nivel: las 8 más baratas y las 8 más caras */
  function armar(dia, filas) {
    const l = filas.map(([h, m], i) => { const p = periodo(dia, h); return { dia, h, i, p, m, t: (m + regulado(dia)[p]) * IMPUESTOS }; });
    l.slice().sort((a, b) => a.t - b.t).forEach((x, k) => { x.nivel = k < 8 ? 'barata' : k >= l.length - 8 ? 'cara' : 'media'; });
    return l;
  }
  C.luz = { periodo, armar, REGULADO, IMPUESTOS };

  let dias = {}, ahora, visto, elegida = null;

  function pintarDia() {
    const l = dias[visto], hoy = visto === ahora.dia, max = Math.max(...l.map(x => x.t)), actual = hoy ? l.find(x => x.h === ahora.hora) : null;
    const sel = elegida != null && l[elegida] ? l[elegida] : actual || l.reduce((a, b) => b.t < a.t ? b : a);
    const orden = l.slice().sort((a, b) => a.t - b.t), min = orden[0], cara = orden[orden.length - 1];
    $('lz-grafico').innerHTML = `<div class="lz-barras" role="group" aria-label="Precio de cada hora">${l.map((x, i) => `<button type="button" class="lz-${x.nivel}${x === sel ? ' on' : ''}${x === actual ? ' ahora' : ''}" data-i="${i}" aria-pressed="${x === sel}" aria-label="${tramo(x.h)}: ${kwh(x.t)} por kWh, hora ${x.nivel}"><i style="height:calc((100% - 22px) * ${Math.max(0.03, x.t / max).toFixed(3)})"></i><span>${x.h % 3 ? '' : x.h}</span></button>`).join('')}</div>
      <p class="leyenda lz-leyenda"><span class="lz-barata">Las 8 más baratas</span><span class="lz-media">Intermedias</span><span class="lz-cara">Las 8 más caras</span></p>`;
    $('lz-detalle').innerHTML = `<p class="principal-l">${sel === actual ? `Ahora mismo, ${tramo(sel.h)}` : `${hoy ? 'Hoy' : 'Mañana'}, ${tramo(sel.h)}`}</p><p class="principal">${kwh(sel.t)} <small>por kWh</small></p>
      <p><span class="lz-chip lz-${sel.nivel}">Hora ${sel.nivel}</span> Periodo ${PERIODOS[sel.p]}</p>
      <ul class="filas"><li><span>Precio en el mercado</span><span>${kwh(sel.m)}</span></li><li><span>Peajes y cargos (${PERIODOS[sel.p]})</span><span>${kwh(regulado(visto)[sel.p])}</span></li><li><span>Impuesto eléctrico e IVA</span><span>${kwh(sel.t - sel.t / IMPUESTOS)}</span></li></ul>`;
    $('lz-resumen').innerHTML = `<div><dt>La hora más barata</dt><dd>${tramo(min.h)}<small>${kwh(min.t)}</small></dd></div><div><dt>La más cara</dt><dd>${tramo(cara.h)}<small>${kwh(cara.t)}</small></dd></div><div><dt>Media del día</dt><dd>${kwh(l.reduce((s, x) => s + x.t, 0) / l.length)}</dd></div>`;
    $('lz-tabla').innerHTML = `<table><thead><tr><th scope="col">Hora</th><th scope="col">Periodo</th><th scope="col">Precio por kWh</th></tr></thead><tbody>${l.map(x => `<tr><th scope="row">${hh(x.h)} a ${hh(x.h + 1)}</th><td>${PERIODOS[x.p]}</td><td>${kwh(x.t)}</td></tr>`).join('')}</tbody></table>`;
    document.querySelectorAll('[data-dia]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.dia === visto)));
  }

  /* Mejor hueco de varias horas seguidas, de ahora en adelante */
  function planificar() {
    const k = Math.max(0, parseFloat($('lz-kwh').value.replace(',', '.')) || 0), d = +$('lz-horas').value;
    const f = [...(dias[ahora.dia] || []).filter(x => x.h >= ahora.hora), ...(dias[sumar(ahora.dia, 1)] || [])];
    const caja = $('lz-plan');
    if (!k) { caja.innerHTML = '<p>Escribe el consumo para ver el resultado.</p>'; return; }
    if (f.length < d) { caja.innerHTML = '<p>Quedan pocas horas con precio publicado. Los de mañana salen a primera hora de la tarde.</p>'; return; }
    const op = []; for (let i = 0; i + d <= f.length; i++) op.push({ x: f[i], c: f.slice(i, i + d).reduce((s, y) => s + y.t, 0) / d * k });
    const m = op.reduce((a, b) => b.c < a.c ? b : a), p = op.reduce((a, b) => b.c > a.c ? b : a), ya = op[0], cuando = m.x.dia === ahora.dia ? 'Hoy' : 'Mañana';
    const mismo = op.filter(o => o.x.dia === m.x.dia), ahorro = Math.max(...mismo.map(o => o.c)) - m.c; // dentro de un mismo día
    caja.innerHTML = `<p class="principal-l">El mejor momento que queda</p><p class="principal">${m === ya ? 'Ahora' : cuando + ' a las ' + hh(m.x.h)}</p>
      <ul class="filas"><li><span>Te cuesta</span><span>${eur(m.c)}</span></li><li><span>Si lo pones ahora</span><span>${eur(ya.c)}</span></li><li><span>En el peor momento</span><span>${eur(p.c)}</span></li></ul>
      <p class="aviso">${ahorro < 0.05 ? 'La diferencia es de céntimos: ponlo cuando te venga bien.' : `Con una diferencia como la de ${cuando.toLowerCase()}, elegir bien todos los días ahorra unos ${eur(ahorro * 30)} al mes.`}</p>`;
  }

  function evolucion(crudo) {
    const l = Object.keys(crudo).sort().filter(d => d <= ahora.dia).slice(-30).map(d => [d, crudo[d].reduce((s, x) => s + x[1], 0) / crudo[d].length]);
    if (l.length < 7) return;
    const max = Math.max(...l.map(x => x[1]), 0.01), W = 600, a = W / l.length, media = l.reduce((s, x) => s + x[1], 0) / l.length, hoy = l[l.length - 1], dif = (hoy[1] / media - 1) * 100;
    $('lz-evolucion').hidden = false;
    $('lz-evolucion-caja').innerHTML = `<p>${hoy[0] === ahora.dia ? 'Hoy' : 'El ' + corto(hoy[0])} la luz cuesta en el mercado <strong>${kwh(hoy[1])}</strong> por kWh de media, sin peajes ni impuestos. ${Math.abs(dif) < 3 ? 'Está en línea con' : `Es un ${n(Math.abs(dif), 0)}\u00a0% ${dif > 0 ? 'más' : 'menos'} que`} la media de los últimos ${l.length} días.</p>
      <div class="lienzo"><svg viewBox="0 0 ${W} 150" role="img" aria-label="Precio medio de cada día, del ${corto(l[0][0])} al ${corto(hoy[0])}">${l.map(([d, v], i) => { const al = Math.max(2, Math.max(0, v) / max * 130); return `<rect x="${(i * a + 2).toFixed(1)}" y="${(148 - al).toFixed(1)}" width="${(a - 4).toFixed(1)}" height="${al.toFixed(1)}" rx="3" fill="${i === l.length - 1 ? '#f7e463' : '#4fc1c6'}"><title>${corto(d)}: ${kwh(v)}</title></rect>`; }).join('')}</svg></div>
      <p class="leyenda lz-fechas"><span>${corto(l[0][0])}</span><span>${corto(hoy[0])}</span></p>`;
  }

  C.paginaLuz = () => {
    C.fijarPais('es'); C.paginaTexto('../');
    ahora = madrid();
    $('lz-aparato').addEventListener('change', e => { const x = APARATOS[e.target.value]; if (x) { $('lz-kwh').value = n(x[1], 1); $('lz-horas').value = x[2]; } planificar(); });
    ['lz-kwh', 'lz-horas'].forEach(i => $(i).addEventListener('input', planificar));
    fetch(BASE + 'luz.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(j => {
      const manana = sumar(ahora.dia, 1);
      [ahora.dia, manana].forEach(d => { if (j.dias[d]) dias[d] = armar(d, j.dias[d]); });
      if (!dias[ahora.dia]) { $('lz-fecha').textContent = 'Todavía no tenemos los precios de hoy. Prueba de nuevo dentro de un rato.'; evolucion(j.dias); return; }
      visto = ahora.dia;
      $('lz-fecha').textContent = `Precios del ${largo(ahora.dia)}${dias[manana] ? ' y de mañana' : '. Los de mañana salen a primera hora de la tarde'}`;
      $('lz-dias').innerHTML = [[ahora.dia, 'Hoy'], [manana, 'Mañana']].filter(([d]) => dias[d]).map(([d, t]) => `<button type="button" data-dia="${d}">${t}</button>`).join('');
      $('lz-panel').hidden = false;
      if (!REGULADO[ahora.dia.slice(0, 4)]) $('lz-viejo').hidden = false;
      pintarDia(); planificar(); evolucion(j.dias);
    }).catch(() => { $('lz-fecha').textContent = 'No hemos podido traer los precios. Prueba de nuevo dentro de unos minutos.'; });
    $('lz-dias').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { visto = b.dataset.dia; elegida = null; pintarDia(); } });
    $('lz-grafico').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { elegida = +b.dataset.i; pintarDia(); const f = document.querySelector(`[data-i="${elegida}"]`); if (f) f.focus(); } });
  };
})();
