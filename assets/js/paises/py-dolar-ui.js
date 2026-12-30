/* Página py/dolar.html: qué casa de cambio paga más o cobra menos por dólares, reales, pesos argentinos y euros.
   En vivo de cotizaciones.volpe.com.py, un proyecto abierto que junta lo que publica cada casa y la referencia del Banco Central.
   MENSUAL va a mano: último valor de cada mes del dólar en el Banco Central (BCP). */
(function () {
  'use strict';
  const C = window.Calc, API = window.PARAGUAY_DATOS || 'https://cotizaciones.volpe.com.py/api/exchange/', CLAVE = 'calc:dolar-py', $ = id => document.getElementById(id);
  const MENSUAL = [['2025-01', 7877.48], ['2025-02', 7923.42], ['2025-03', 7994.25], ['2025-04', 8006.85], ['2025-05', 7959.39], ['2025-06', 7784.15], ['2025-07', 7430.78], ['2025-08', 7327.49], ['2025-09', 7002.41], ['2025-10', 7104.85], ['2025-11', 6982.22], ['2025-12', 6575.71],
    ['2026-01', 6658.19], ['2026-02', 6459.98], ['2026-03', 6503.49], ['2026-04', 5977.06], ['2026-05', 6020.72], ['2026-06', 6081.67], ['2026-07', 5965.93], ['2026-08', 5903.31], ['2026-09', 5833.63], ['2026-10', 5944.76], ['2026-11', 6357.79]];
  const MONEDAS = { USD: ['Dólar', 'dólares'], BRL: ['Real', 'reales'], ARS: ['Peso argentino', 'pesos argentinos'], EUR: ['Euro', 'euros'] };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plata = (n, d = 0) => 'Gs. ' + n.toLocaleString('es-PY', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' }), precio = n => plata(n, n < 100 ? 2 : 0);
  const pct = n => n.toLocaleString('es-PY', { maximumFractionDigits: 1 }) + '%', numero = s => +String(s).replace(/\D/g, '') || 0, num = n => n ? n.toLocaleString('es-PY', { useGrouping: 'always' }) : '';
  let datos = {}, est = { mon: 'USD', op: 'compra', n: 100, zona: '' };
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(est)); } catch (e) {} };
  /* Las casas ponen otro precio en cada ciudad. La ciudad sale de la ubicación de la sucursal */
  const ZONAS = { asu: ['Asunción y alrededores', -25.3, -57.55, 0.3], cde: ['Ciudad del Este y alrededores', -25.48, -54.68, 0.3], enc: ['Encarnación', -27.33, -55.87, 0.2], pjc: ['Pedro Juan Caballero', -22.55, -55.74, 0.2], sal: ['Salto del Guairá', -24.06, -54.31, 0.2] };
  const cerca = (s, z) => s.branch && s.branch.latitude && Math.hypot(s.branch.latitude - z[1], s.branch.longitude - z[2]) < z[3];
  const pedir = m => datos[m] ? Promise.resolve(datos[m]) : fetch(API + m).then(r => r.ok ? r.json() : Promise.reject(new Error(r.status))).then(r => {
    const ref = r.data.find(x => x.place.code === 'BCP'), ok = x => x.place.code !== 'BCP' && x.purchasePrice > 0 && x.salePrice >= x.purchasePrice && Date.now() - Date.parse(x.queryDate) < 3 * 864e5 && (!ref || (x.purchasePrice > ref.salePrice * 0.5 && x.salePrice < ref.salePrice * 2));
    return datos[m] = { ref: ref && ref.salePrice, hora: r.lastQueryResult, l: r.data.filter(ok) };
  });
  /* El mejor precio de cada casa */
  function casas(d) {
    const compro = est.op === 'compra', m = {};
    d.l.filter(x => !est.zona || cerca(x, ZONAS[est.zona])).forEach(x => { const p = compro ? x.salePrice : x.purchasePrice, a = m[x.place.name]; if (!a || (compro ? p < a.p : p > a.p)) m[x.place.name] = { n: x.place.name, p, s: x.branch && x.branch.name, banco: x.place.type === 'BANK' }; });
    return Object.values(m).sort((a, b) => compro ? a.p - b.p : b.p - a.p);
  }
  let pedido = 0;
  function pintar() {
    const caja = $('pd-r'), n = ++pedido;
    pedir(est.mon).then(d => {
      if (n !== pedido) return;
      const l = casas(d), compro = est.op === 'compra', nom = MONEDAS[est.mon][1];
      if (!est.n) { caja.innerHTML = `<p>Escribí cuántos ${nom}.</p>`; return; }
      if (!l.length) { caja.innerHTML = '<p>No hay precios de esa moneda en esa zona. Probá con todo el país.</p>'; return; }
      const m = l[0], u = l[l.length - 1], max = Math.max(...l.map(x => x.p));
      caja.innerHTML = `<p class="principal-l">${compro ? 'Donde menos te cobran es' : 'Donde más te pagan es'} <strong>${esc(m.n)}</strong>. ${compro ? 'Pagás' : 'Te dan'}</p><p class="principal">${plata(m.p * est.n)}</p><p>A ${precio(m.p)} por ${MONEDAS[est.mon][0].toLowerCase()}${m.s ? `, en ${esc(m.s)}` : ''}.${l.length > 1 ? ` En ${esc(u.n)} serían ${plata(u.p * est.n)}: <strong>${plata(Math.abs(u.p - m.p) * est.n)} ${compro ? 'más' : 'menos'}</strong>.` : ''}</p>${d.ref ? `<p>La referencia del Banco Central es ${precio(d.ref)}.</p>` : ''}
        <ol class="ga-lista ri-lista">${l.map((x, i) => `<li class="${i ? '' : 'primero'}"><span class="ga-n">${esc(x.n)}</span><strong>${precio(x.p)}</strong><span class="ch-b"><i style="width:${(x.p / max * 100).toFixed(1)}%"></i></span><small>${x.banco ? 'Banco' : x.s ? esc(x.s) : 'Casa de cambio'} · ${compro ? 'pagás' : 'te dan'} ${plata(x.p * est.n)}</small></li>`).join('')}</ol>`;
    }).catch(() => { if (n === pedido) caja.innerHTML = '<p>No pudimos traer los precios. Probá de nuevo en unos minutos.</p>'; });
  }
  function fichas(d) {
    const l = MENSUAL, ref = d.ref, hoy = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Asuncion' }), hace = `${+hoy.slice(0, 4) - 1}${hoy.slice(4, 7)}`, a = l.find(x => x[0] === hace), mejor = (op, f) => { const g = est.op, z = est.zona; est.op = op; est.zona = ''; const r = casas(d)[0]; est.op = g; est.zona = z; return r && f(r); };
    const c = ref && a ? (ref / a[1] - 1) * 100 : 0;
    $('pd-fichas').innerHTML = [ref && ['Referencia del Banco Central', plata(ref), 'Por dólar'], ['Si comprás dólares', mejor('compra', r => plata(r.p)), mejor('compra', r => `Lo más barato, en ${esc(r.n)}`)], ['Si vendés dólares', mejor('venta', r => plata(r.p)), mejor('venta', r => `Lo que más pagan, en ${esc(r.n)}`)], ref && a && ['En un año', `${c > 0 ? '▲' : '▼'} ${pct(Math.abs(c))}`, `Estaba en ${plata(a[1])}`]].filter(Boolean).map(x => `<div class="ficha-dolar"><h3>${x[0]}</h3><p class="grande">${x[1]}</p><p>${x[2]}</p></div>`).join('');
    $('pd-fecha').textContent = `Precios de las ${new Date(d.hora).toLocaleString('es-PY', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Asuncion' })} del ${new Date(d.hora).toLocaleDateString('es-PY', { day: 'numeric', month: 'long', timeZone: 'America/Asuncion' })}`;
  }
  function grafico(ref) {
    const caja = $('pd-grafico'), mes = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Asuncion' }).slice(0, 7), l = ref ? [...MENSUAL.filter(x => x[0] < mes), [mes, ref]] : MENSUAL, W = Math.max(300, Math.min(caja.clientWidth - 38 || 700, 1100)), H = W < 500 ? 250 : 320, m = { a: 14, d: 14, b: 30, i: 74 }, vs = l.map(x => x[1]), y0 = Math.floor(Math.min(...vs) / 500) * 500, y1 = Math.ceil(Math.max(...vs) / 500) * 500, X = i => m.i + i / (l.length - 1) * (W - m.i - m.d), Y = n => H - m.b - (n - y0) / (y1 - y0) * (H - m.a - m.b), nom = (f, o = { month: 'long', year: 'numeric' }) => new Date(f + '-15T12:00:00').toLocaleDateString('es-PY', o);
    let g = ''; for (let q = y0; q <= y1; q += 500) g += `<line x1="${m.i}" x2="${W - m.d}" y1="${Y(q)}" y2="${Y(q)}" class="grilla"/><text x="${m.i - 8}" y="${Y(q) + 4}" text-anchor="end">${num(q)}</text>`;
    const n = W < 500 ? 3 : 5; for (let i = 0; i < n; i++) { const j = Math.round((l.length - 1) * i / (n - 1)); g += `<text x="${X(j)}" y="${H - 8}" text-anchor="${i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}">${nom(l[j][0], { month: 'short', year: 'numeric' })}</text>`; }
    caja.innerHTML = `<div class="panel-dolar"><div class="lienzo"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Dólar de referencia: ${plata(l[0][1])} en ${nom(l[0][0])} y ${plata(l[l.length - 1][1])} ahora">${g}<path d="M${l.map((x, i) => `${X(i).toFixed(1)},${Y(x[1]).toFixed(1)}`).join('L')}" fill="none" stroke="#2fa9ae" stroke-width="2.5" stroke-linejoin="round"/></svg></div></div><details class="comparar"><summary>Ver cada mes en una tabla</summary><div class="tabla-ancha cotizaciones"><table><thead><tr><th scope="col">Fin de</th><th scope="col">Dólar</th><th scope="col">Cambio</th></tr></thead><tbody>${l.map((x, i) => { const c = i ? (x[1] / l[i - 1][1] - 1) * 100 : 0; return `<tr><th scope="row">${i === l.length - 1 && ref ? 'Ahora' : nom(x[0])}</th><td><strong>${plata(x[1])}</strong></td><td>${i ? (c > 0 ? '+' : '−') + pct(Math.abs(c)) : ''}</td></tr>`; }).reverse().join('')}</tbody></table></div></details>`;
  }

  C.paginaDolarPY = () => {
    C.fijarPais('py');
    C.paginaTexto('../');
    try { Object.assign(est, JSON.parse(localStorage.getItem(CLAVE)) || {}); } catch (e) {}
    $('pd-mon').innerHTML = Object.entries(MONEDAS).map(([k, x]) => `<option value="${k}"${k === est.mon ? ' selected' : ''}>${x[1][0].toUpperCase() + x[1].slice(1)}</option>`).join('');
    $('pd-zona').innerHTML = '<option value="">Todo el país</option>' + Object.entries(ZONAS).map(([k, x]) => `<option value="${k}"${k === est.zona ? ' selected' : ''}>${x[0]}</option>`).join('');
    $('pd-op').value = est.op; $('pd-n').value = num(est.n);
    [['pd-mon', 'mon'], ['pd-op', 'op'], ['pd-zona', 'zona']].forEach(([id, k]) => $(id).addEventListener('change', e => { est[k] = e.target.value; guardar(); pintar(); }));
    $('pd-n').addEventListener('input', e => { est.n = numero(e.target.value); e.target.value = num(est.n); guardar(); pintar(); });
    let ref = 0;
    pedir('USD').then(d => { ref = d.ref; $('pd-panel').hidden = false; fichas(d); pintar(); grafico(ref); }).catch(() => { $('pd-fecha').textContent = 'No pudimos traer los precios. Probá de nuevo en unos minutos.'; });
    let ancho = innerWidth; addEventListener('resize', () => { if (innerWidth !== ancho && ref) { ancho = innerWidth; grafico(ref); } });
  };
})();
