/* Páginas bo/combustibles.html, ec/combustibles.html y py/combustibles.html: llenar el tanque, gasto por mes y cómo cambió el precio.
   LOS PRECIOS VAN A MANO: cambiá `p` (o `marcas`), sumá el cambio a `h` y actualizá `al`.
   Bolivia: el diésel puede cambiar cada cuatro días (ANH). Ecuador: el 12 de cada mes. Paraguay: cuando avisa cada emblema. */
(function () {
  'use strict';
  const C = window.Calc, $ = id => document.getElementById(id);
  const PAISES = {
    bo: {
      al: '2026-12-30', locale: 'es-BO', vos: true, signo: 'Bs ', dec: 2, u: 'litro', us: 'litros', tanque: 45, rinde: 11, modo: 'km', mes: 1000, plata: 100,
      l: [
        { id: 'especial', n: 'Gasolina especial', p: 6.96, h: [['2026-01-01', 6.96]], nota: 'Está congelada por decreto. El Gobierno dijo el 28 de diciembre que no sube en enero.' },
        { id: 'premium', n: 'Gasolina premium', p: 11 },
        { id: 'etanol', n: 'Súper etanol 92', p: 8.28 },
        { id: 'diesel', n: 'Diésel', p: 17.18, h: [['2026-01-01', 9.8], ['2026-09-19', 17.95], ['2026-11-24', 20.57], ['2026-11-30', 18.86], ['2026-12-04', 18.55], ['2026-12-10', 17.83], ['2026-12-15', 17.67], ['2026-12-24', 17.18]], nota: 'La ANH puede cambiarlo cada cuatro días: mirá el cartel antes de cargar.' }
      ],
      otros: [['GNV, por metro cúbico', 2.73], ['Garrafa de 10 kilos', 22.5]]
    },
    ec: {
      al: '2026-12-12', hasta: '2027-01-11', locale: 'es-EC', signo: '$', dec: 3, u: 'galón', us: 'galones', tanque: 12, rinde: 40, modo: 'km', mes: 1000, plata: 20,
      l: [
        { id: 'extra', n: 'Extra o Ecopaís', p: 3.081, h: [2.671, 2.763, 2.89, 3.024, 3.164, 3.312, 3.265, 3.242, 3.212, 3.17, 3.124, 3.081] },
        { id: 'diesel', n: 'Diésel prémium', p: 3.019, h: [2.712, 2.7, 2.828, 2.962, 3.103, 3.251, 3.204, 3.181, 3.151, 3.11, 3.063, 3.019] },
        { id: 'super', n: 'Súper', p: 4.7, nota: 'Es el precio sugerido. Cada gasolinera pone el suyo: varias cobran entre $4,70 y $4,80.' }
      ]
    },
    py: {
      al: '2026-12-05', locale: 'es-PY', vos: true, signo: 'Gs. ', dec: 0, u: 'litro', us: 'litros', tanque: 45, rinde: 8, modo: '100', mes: 1000, plata: 100000,
      l: [
        { id: 'n93', n: 'Nafta 93 o 95', h: [['2026-02-01', 5690], ['2026-10-28', 7490], ['2026-11-13', 7190]] },
        { id: 'n88', n: 'Nafta 88 o 89', h: [['2026-02-01', 5190], ['2026-10-28', 6990], ['2026-11-13', 6690]] },
        { id: 'n97', n: 'Nafta 96 o 97', h: [['2026-02-01', 7040], ['2026-10-28', 8990], ['2026-11-13', 8690]] },
        { id: 'dc', n: 'Diésel común', h: [['2026-02-01', 6250], ['2026-10-28', 9285], ['2026-12-01', 8685]] },
        { id: 'dp', n: 'Diésel premium', h: [['2026-02-01', 8050], ['2026-10-28', 11395], ['2026-12-01', 11095]] }
      ],
      soloTabla: 'Precios de Petropar. En el medio hubo otros cambios.',
      marcas: { // n88, n93, n97, diésel común, diésel premium
        Petropar: [6690, 7190, 8690, 8685, 11095], Copetrol: [6690, 7190, 8890, 8690, 11190], Shell: [6990, 7190, 8890, 8735, 11490], Petrobras: [6990, 7190, 9190, 8685, 11490], Puma: [6990, 7190, 8690, 8990, 11490], Enex: [6990, 7190, 8890, 8990, 11490],
        Petromax: [6990, 7190, 8840, 9050, 11490], Petrosur: [6990, 7190, 8890, 8990, 11490], 'Barcos y Rodados': [6990, 7190, 8890, 8990, 11490], Energy: [6990, 7190, 8890, 8990, 11490]
      }, orden: ['n88', 'n93', 'n97', 'dc', 'dp']
    }
  };
  let P, est, ancho = 0;
  const v = (tu, vos) => P.vos ? vos : tu;
  const plata = (n, d = P.dec && 2) => P.signo + n.toLocaleString(P.locale, { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' });
  const precio = n => plata(n, P.dec), num = (n, d = 1) => n.toLocaleString(P.locale, { maximumFractionDigits: d });
  const dia = (f, o = { day: 'numeric', month: 'long', year: 'numeric' }) => new Date(f + 'T12:00:00').toLocaleDateString(P.locale, o);
  const hoy = new Date().toLocaleDateString('en-CA');
  const guardar = () => { try { localStorage.setItem('calc:tanque-' + P.id, JSON.stringify(est)); } catch (e) {} };
  const elegido = () => P.l.find(x => x.id === est.c) || P.l[0];
  const porKm = () => est.r > 0 ? (P.modo === 'km' ? 1 / est.r : est.r / 100) : 0;

  function cuenta() {
    const caja = $('ta-r'), e = elegido();
    if (!(est.t > 0)) { caja.innerHTML = `<p>${v('Escribe', 'Escribí')} cuántos ${P.us} entran en tu tanque.</p>`; return; }
    const total = est.t * e.p, km = porKm(), a = e.h && e.h[0], mx = Math.max(...P.l.map(x => x.p));
    let h = `<p class="principal-l">Llenar el tanque con ${e.n}${P.marcas ? ', al mejor precio,' : ''} cuesta</p><p class="principal">${plata(total)}</p><p>A ${precio(e.p)} el ${P.u}.${km ? ` Con un tanque ${v('haces', 'hacés')} unos ${num(est.t / km, 0)} km.` : ''}</p>`;
    if (a && Math.abs(a[1] - e.p) > 0.001 && !P.marcas) h += `<p class="diferencia">En ${dia(a[0], { month: 'long', year: 'numeric' })} ese tanque costaba ${plata(est.t * a[1])}: <strong>${plata(Math.abs(total - est.t * a[1]))} ${total > est.t * a[1] ? 'menos' : 'más'}</strong> que hoy.</p>`;
    if (km && est.k > 0) h += `<p>En el mes ${v('gastas', 'gastás')} <strong>${plata(est.k * km * e.p)}</strong>, y en el año ${plata(est.k * km * e.p * 12)}. Cada 100 km son ${plata(100 * km * e.p)}.</p>`;
    if (e.nota) h += `<p class="aviso">${e.nota}</p>`;
    if (P.marcas) {
      const i = P.orden.indexOf(e.id), l = Object.entries(P.marcas).map(([n, p]) => [n, p[i]]).sort((x, y) => x[1] - y[1]), max = l[l.length - 1][1];
      h += `<h3>Por marca</h3>${max === l[0][1] ? `<p>Hoy todas cobran lo mismo en este combustible: ${l.map(x => x[0]).join(', ')}. Mirá los otros: ahí sí hay diferencia.</p>` : `<p>Entre la más barata y la más cara hay ${plata((max - l[0][1]) * est.t)} por tanque.</p><ol class="ga-lista ri-lista">${l.map(([n, p]) => `<li class="${p === l[0][1] ? 'primero' : ''}"><span class="ga-n">${n}</span><strong>${precio(p)}</strong><span class="ch-b"><i style="width:${(p / max * 100).toFixed(1)}%"></i></span><small>El tanque: ${plata(p * est.t)}${p > l[0][1] ? `, ${plata((p - l[0][1]) * est.t)} más` : ''}</small></li>`).join('')}</ol>`}`;
    } else h += `<h3>Con los otros combustibles</h3><ol class="ga-lista ri-lista">${[...P.l].sort((x, y) => x.p - y.p).map(x => `<li${x === e ? ' class="tuyo"' : ''}><span class="ga-n">${x.n}${x === e ? ` <small>El tuyo</small>` : ''}</span><strong>${plata(x.p * est.t)}</strong><span class="ch-b"><i style="width:${(x.p / mx * 100).toFixed(1)}%"></i></span><small>${precio(x.p)} el ${P.u}</small></li>`).join('')}</ol>`;
    caja.innerHTML = h;
  }
  function conPlata() {
    const e = elegido(), km = porKm(), l = est.m / e.p;
    $('ta-m-r').innerHTML = est.m > 0 ? `<p class="principal-l">Con ${plata(est.m)} de ${e.n} ${v('cargas', 'cargás')}</p><p class="principal">${num(l, 2)} ${P.us}</p><p>${km ? `Te alcanzan para unos ${num(l / km, 0)} km.` : ''}${est.t > 0 ? ` Es ${l >= est.t ? 'más que un tanque lleno' : `el ${num(l / est.t * 100, 0)}% de tu tanque`}.` : ''}</p>` : `<p>${v('Escribe', 'Escribí')} cuánta plata ${v('quieres', 'querés')} poner.</p>`;
  }
  function historia() {
    const e = elegido(), caja = $('ta-h'), l = e.h || [];
    $('ta-h-t').textContent = `Cómo cambió: ${e.n}`;
    if (l.length < 2) { caja.innerHTML = `<p>${l.length ? `Cuesta ${precio(e.p)} desde que empezó el año. No cambió.` : `No tenemos la historia de este combustible. ${v('Elige', 'Elegí')} otro arriba para ver la suya.`}</p>`; return; }
    const tabla = `<div class="tabla-ancha cotizaciones"><table><thead><tr><th scope="col">Desde</th><th scope="col">Por ${P.u}</th><th scope="col">Cambio</th><th scope="col">Tu tanque</th></tr></thead><tbody>${l.map((x, i) => { const d = i ? x[1] - l[i - 1][1] : 0; return `<tr><th scope="row">${dia(x[0], i || !P.soloTabla ? { day: 'numeric', month: 'short', year: 'numeric' } : { month: 'long', year: 'numeric' })}</th><td><strong>${precio(x[1])}</strong></td><td>${i ? (d > 0 ? '+' : d < 0 ? '−' : '') + precio(Math.abs(d)) : ''}</td><td>${plata(x[1] * (est.t || 0))}</td></tr>`; }).reverse().join('')}</tbody></table></div>`;
    if (P.soloTabla) { caja.innerHTML = tabla + `<p class="aviso">${P.soloTabla}</p>`; return; }
    const W = Math.max(300, Math.min(caja.clientWidth - 38 || 700, 1100)), H = W < 500 ? 240 : 300, m = { a: 14, d: 14, b: 30, i: 62 }, t = f => Date.parse(f + 'T12:00:00Z'), fin = P.hasta && P.hasta < hoy ? P.hasta : hoy, t0 = t(l[0][0]), t1 = Math.max(t(fin), t(l[l.length - 1][0]) + 864e5);
    const vs = l.map(x => x[1]), min = Math.min(...vs), max = Math.max(...vs), bruto = (max - min) / 3, mag = 10 ** Math.floor(Math.log10(bruto)), paso = [1, 2, 2.5, 5, 10].map(x => x * mag).find(x => x >= bruto), y0 = Math.floor(min / paso) * paso, y1 = Math.ceil(max / paso) * paso, X = f => m.i + (t(f) - t0) / (t1 - t0) * (W - m.i - m.d), Y = n => H - m.b - (n - y0) / (y1 - y0) * (H - m.a - m.b);
    let g = ''; for (let q = y0; q <= y1 + paso / 100; q += paso) g += `<line x1="${m.i}" x2="${W - m.d}" y1="${Y(q)}" y2="${Y(q)}" class="grilla"/><text x="${m.i - 8}" y="${Y(q) + 4}" text-anchor="end">${plata(q, paso < 1 ? 2 : 0)}</text>`;
    const n = W < 500 ? 3 : 5; for (let i = 0; i < n; i++) { const f = new Date(t0 + (t1 - t0) * i / (n - 1)).toISOString().slice(0, 10); g += `<text x="${X(f)}" y="${H - 8}" text-anchor="${i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}">${dia(f, { month: 'short', year: 'numeric' })}</text>`; }
    /* En escalones: el precio rige hasta el cambio siguiente */
    const d = l.map((x, i) => `${i ? 'H' : 'M'}${X(x[0]).toFixed(1)}${i ? 'V' : ','}${Y(x[1]).toFixed(1)}`).join('') + `H${W - m.d}`;
    caja.innerHTML = `<div class="panel-dolar"><div class="lienzo"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${e.n}: de ${precio(l[0][1])} a ${precio(e.p)} por ${P.u}">${g}<path d="${d}" fill="none" stroke="#2fa9ae" stroke-width="2.5" stroke-linejoin="round"/></svg></div></div><details class="comparar"><summary>Ver cada cambio en una tabla</summary>${tabla}</details>`;
  }
  const todo = () => { cuenta(); conPlata(); historia(); };

  C.paginaTanque = pais => {
    P = { id: pais, ...PAISES[pais] };
    C.fijarPais(pais);
    C.paginaTexto('../');
    if (pais === 'ec') P.l.forEach(x => { if (x.h) x.h = x.h.map((p, i) => [`2026-${String(i + 1).padStart(2, '0')}-12`, p]); });
    if (P.marcas) P.l.forEach(x => { x.p = Math.min(...Object.values(P.marcas).map(m => m[P.orden.indexOf(x.id)])); });
    est = { c: P.l[0].id, t: P.tanque, r: P.rinde, k: P.mes, m: P.plata };
    try { Object.assign(est, JSON.parse(localStorage.getItem('calc:tanque-' + pais)) || {}); } catch (e) {}
    $('ta-fecha').textContent = P.hasta ? (hoy <= P.hasta ? `Precios del ${dia(P.al)} al ${dia(P.hasta)}` : `Estos precios rigieron hasta el ${dia(P.hasta)}. Pronto cargamos los nuevos`) : `Precios al ${dia(P.al)}`;
    $('ta-c').innerHTML = P.l.map(x => `<option value="${x.id}"${x.id === est.c ? ' selected' : ''}>${x.n}</option>`).join('');
    $('ta-precios').innerHTML = P.l.map(x => `<div class="ficha-dolar"><h3>${x.n}</h3><p class="grande">${precio(x.p)}</p><p>${P.marcas ? 'La marca más barata, por litro' : 'Por ' + P.u}</p></div>`).join('') + (P.otros || []).map(x => `<div class="ficha-dolar"><h3>${x[0]}</h3><p class="grande">${precio(x[1])}</p><p>Precio regulado</p></div>`).join('');
    [['ta-t', 't'], ['ta-r-n', 'r'], ['ta-k', 'k'], ['ta-m', 'm']].forEach(([id, k]) => { $(id).value = est[k]; $(id).addEventListener('input', e => { est[k] = +e.target.value || 0; guardar(); todo(); }); });
    $('ta-c').addEventListener('change', e => { est.c = e.target.value; guardar(); todo(); });
    todo();
    ancho = innerWidth; addEventListener('resize', () => { if (innerWidth !== ancho) { ancho = innerWidth; historia(); } });
  };
})();
