/* Página ar/dolar.html: completa con datos del día los espacios que deja el HTML fijo */
(function () {
  'use strict';
  const C = window.Calc, D = C.dolar, vivo = D.vivo;
  const COLOR = { oficial: '#2fa9ae', blue: '#8c7bff', bolsa: '#c98a14' };
  const NOMBRE = { oficial: 'Oficial', blue: 'Blue', bolsa: 'MEP' };
  const TODOS = [['oficial', 'Dólar oficial', 'El de los bancos'], ...D.TIPOS_DOLAR];
  const pesos = n => C.fmt(n, 'dinero', 'ar');
  const pct = n => n.toLocaleString('es-AR', { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + ' %';
  const q = k => { const x = (vivo.tipos || {})[k]; return D.vigente(x) ? x : null; };
  const zona = { timeZone: 'America/Argentina/Buenos_Aires' };
  const cuando = t => new Date(t).toLocaleString('es-AR', { ...zona, day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
  const isoHoy = () => new Date().toLocaleDateString('en-CA', zona);
  const restar = (iso, dias) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - dias); return d.toISOString().slice(0, 10); };
  const dia = (iso, op = { day: 'numeric', month: 'long' }) => new Date(iso + 'T12:00:00').toLocaleDateString('es-AR', op);
  const SIN = '<p>No pudimos traer estos precios. Probá de nuevo en un rato.</p>';
  const $ = id => document.getElementById(id);

  /* Serie de un dólar con el precio de hoy al final */
  const serie = k => {
    const l = (vivo.historia[k] || []).slice(), h = q(k), f = isoHoy();
    if (h) { if (l.length && l[l.length - 1][0] === f) l.pop(); l.push([f, h.venta]); }
    return l;
  };
  const cambio = (k, dias) => { const h = q(k), a = D.enFecha(k, restar(isoHoy(), dias)); return h && a ? { v: h.venta - a[1], p: (h.venta / a[1] - 1) * 100 } : null; };
  const signo = c => Math.abs(c.v) < 0.005 ? 'Sin cambios' : `${c.v > 0 ? '▲ Subió' : '▼ Bajó'} ${pesos(Math.abs(c.v))} (${pct(Math.abs(c.p))})`;

  function fichas() {
    const c = ['oficial', 'blue', 'bolsa'].map(k => {
      const x = q(k); if (!x) return '';
      const s = vivo.conHistoria && cambio(k, 7);
      return `<div class="ficha-dolar"><h3><i style="background:${COLOR[k]}"></i>Dólar ${NOMBRE[k] === 'MEP' ? 'MEP' : NOMBRE[k].toLowerCase()}</h3><p class="grande">${pesos(x.venta)}</p><p>Venta · Compra ${pesos(x.compra)}</p>${s ? `<p>${signo(s)} en una semana</p>` : ''}</div>`;
    }).join('');
    $('dolar-fichas').innerHTML = c || '<p>No pudimos traer los precios de hoy. Probá de nuevo en un rato.</p>';
  }
  function tablaTipos() {
    const of = q('oficial'), filas = TODOS.filter(([k]) => q(k));
    if (!filas.length) return;
    $('dolar-tipos').innerHTML = `<div class="tabla-ancha cotizaciones"><table><thead><tr><th scope="col">Tipo</th><th scope="col">Compra</th><th scope="col">Venta</th><th scope="col">Contra el oficial</th></tr></thead><tbody>${filas.map(([k, l, n, uso]) => {
      const x = q(k);
      return `<tr><th scope="row"><a href="#tipo-${k}">${l}</a><small>${n} · ${cuando(x.t)}</small></th><td>${uso === 'compra' ? '—' : pesos(x.compra)}</td><td><strong>${pesos(x.venta)}</strong></td><td>${k === 'oficial' || !of ? '—' : (x.venta >= of.venta ? '+' : '−') + pct(Math.abs(x.venta / of.venta - 1) * 100)}</td></tr>`;
    }).join('')}</tbody></table></div>`;
  }
  function bancos() {
    const l = D.bancos(); if (!l.length) { $('dolar-bancos').innerHTML = SIN; return; }
    $('dolar-bancos').innerHTML = `<div class="tabla-ancha cotizaciones"><table><thead><tr><th scope="col">Banco</th><th scope="col">Venta</th></tr></thead><tbody>${l.map(x => `<tr><th scope="row">${x.l}<small>${cuando(x.t)}</small></th><td><strong>${pesos(x.p)}</strong></td></tr>`).join('')}</tbody></table></div>`;
  }
  function monedas() {
    const l = D.MONEDAS.filter(([k]) => k !== 'USD' && D.vigente((vivo.monedas || {})[k])); if (!l.length) { $('dolar-monedas').innerHTML = SIN; return; }
    $('dolar-monedas').innerHTML = `<div class="tabla-ancha cotizaciones"><table><thead><tr><th scope="col">Moneda</th><th scope="col">Compra</th><th scope="col">Venta</th></tr></thead><tbody>${l.map(([k, n]) => { const x = vivo.monedas[k]; return `<tr><th scope="row">${n}<small>${cuando(x.t)}</small></th><td>${pesos(x.compra)}</td><td><strong>${pesos(x.venta)}</strong></td></tr>`; }).join('')}</tbody></table></div>`;
  }

  /* Resumen del día, escrito con los datos */
  function resumen() {
    const of = q('oficial'), bl = q('blue'), me = q('bolsa'), p = [];
    if (!of) { $('dolar-resumen').innerHTML = '<p>No pudimos traer los datos de hoy. Probá de nuevo en un rato.</p>'; return; }
    const frase = (k, n) => {
      const s = cambio(k, 7), m = cambio(k, 30), a = cambio(k, 365); if (!s || !m || !a) return '';
      const mov = c => Math.abs(c.p) < 0.05 ? 'está igual' : `${c.v > 0 ? 'subió' : 'bajó'} ${pct(Math.abs(c.p))}`;
      return `${n}: en una semana ${mov(s)}, en un mes ${mov(m)} y en un año ${mov(a)}.`;
    };
    p.push(`El dólar oficial se vende a <strong>${pesos(of.venta)}</strong>${bl ? `, el blue a <strong>${pesos(bl.venta)}</strong>` : ''}${me ? ` y el MEP a <strong>${pesos(me.venta)}</strong>` : ''}.`);
    if (bl) { const b = (bl.venta / of.venta - 1) * 100; p.push(Math.abs(b) < 0.05 ? 'El blue y el oficial valen prácticamente lo mismo.' : `El blue está ${pct(Math.abs(b))} por ${b > 0 ? 'encima' : 'debajo'} del oficial. Esa diferencia es la <a href="brecha-cambiaria.html">brecha</a>.`); }
    const f = [frase('oficial', 'Oficial'), frase('blue', 'Blue'), frase('bolsa', 'MEP')].filter(Boolean);
    const anio = (vivo.historia.oficial || []).filter(x => x[0] >= restar(isoHoy(), 365)).map(x => x[1]);
    if (anio.length) p.push(`En los últimos doce meses, el oficial se movió entre ${pesos(Math.min(...anio))} y ${pesos(Math.max(...anio, of.venta))}.`);
    const r = vivo.riesgo; if (r && r.valor && Date.now() - Date.parse(r.fecha) < 10 * 864e5) p.push(`El riesgo país está en ${r.valor.toLocaleString('es-AR')} puntos (dato del ${dia(r.fecha)}).`);
    $('dolar-resumen').innerHTML = `<h3>Resumen del ${dia(isoHoy(), { weekday: 'long', day: 'numeric', month: 'long' })}</h3><p>${p.join(' ')}</p>${f.length ? `<ul>${f.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}`;
  }

  /* Gráfico de líneas */
  const RANGOS = [[30, '1 mes'], [90, '3 meses'], [365, '1 año'], [1825, '5 años']];
  let rango = 365;
  function grafico() {
    const caja = $('dolar-grafico'), desde = restar(isoHoy(), rango);
    const s = D.HISTORICOS.map(([k]) => ({ k, l: serie(k).filter(x => x[0] >= desde) })).filter(x => x.l.length > 1);
    if (!s.length) { caja.innerHTML = '<p>No pudimos traer la historia del dólar. Probá de nuevo en un rato.</p>'; return; }
    const W = Math.max(300, Math.min(caja.clientWidth || 700, 1100)), H = W < 500 ? 260 : 340, m = { a: 14, d: W < 500 ? 12 : 64, b: 30, i: 58 };
    const t = f => Date.parse(f + 'T12:00:00Z'), t0 = t(desde), t1 = t(isoHoy());
    const todos = s.flatMap(x => x.l.map(y => y[1])), min = Math.min(...todos), max = Math.max(...todos);
    const bruto = (max - min || max * 0.1) / 4, mag = 10 ** Math.floor(Math.log10(bruto)), paso = [1, 2, 2.5, 5, 10].map(x => x * mag).find(x => x >= bruto);
    const y0 = Math.floor(min / paso) * paso, y1 = Math.ceil(max / paso) * paso || paso;
    const X = f => m.i + (t(f) - t0) / (t1 - t0) * (W - m.i - m.d), Y = v => H - m.b - (v - y0) / (y1 - y0) * (H - m.a - m.b);
    let g = '';
    for (let v = y0; v <= y1 + paso / 100; v += paso) g += `<line x1="${m.i}" x2="${W - m.d}" y1="${Y(v)}" y2="${Y(v)}" class="grilla"/><text x="${m.i - 8}" y="${Y(v) + 4}" text-anchor="end">$ ${v.toLocaleString('es-AR', { maximumFractionDigits: 1 })}</text>`;
    const n = W < 500 ? 3 : 5;
    for (let i = 0; i < n; i++) {
      const f = new Date(t0 + (t1 - t0) * i / (n - 1)).toISOString().slice(0, 10);
      g += `<text x="${X(f)}" y="${H - 8}" text-anchor="${i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}">${dia(f, rango > 365 ? { month: 'short', year: 'numeric' } : rango > 90 ? { month: 'short', year: '2-digit' } : { day: 'numeric', month: 'short' })}</text>`;
    }
    const lineas = s.map(({ k, l }) => `<path d="M${l.map(x => `${X(x[0]).toFixed(1)},${Y(x[1]).toFixed(1)}`).join('L')}" fill="none" stroke="${COLOR[k]}" stroke-width="2" stroke-linejoin="round"/>`).join('');
    /* Etiquetas al final de cada línea, separadas para que no se pisen */
    let et = '';
    if (m.d > 40) {
      const e = s.map(({ k, l }) => ({ k, y: Y(l[l.length - 1][1]) })).sort((a, b) => a.y - b.y);
      e.forEach((x, i) => { if (i) x.y = Math.max(x.y, e[i - 1].y + 16); });
      et = e.map(x => `<circle cx="${W - m.d + 10}" cy="${x.y}" r="4" fill="${COLOR[x.k]}"/><text x="${W - m.d + 18}" y="${x.y + 4}" class="etq">${NOMBRE[x.k]}</text>`).join('');
    }
    caja.innerHTML = `<div class="chips" role="group" aria-label="Período">${RANGOS.map(([d, l]) => `<button type="button" data-rango="${d}" aria-pressed="${d === rango}">${l}</button>`).join('')}</div>
      <div class="lienzo"><svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Precio de venta del dólar oficial, blue y MEP en ${RANGOS.find(r => r[0] === rango)[1]}">${g}${lineas}${et}<g class="cursor" visibility="hidden"><line y1="${m.a}" y2="${H - m.b}"/>${s.map(({ k }) => `<circle r="5" fill="${COLOR[k]}" data-k="${k}"/>`).join('')}</g></svg><div class="globo" hidden></div></div>
      <div class="leyenda">${s.map(({ k }) => `<span><b style="background:${COLOR[k]}"></b>Dólar ${NOMBRE[k] === 'MEP' ? 'MEP' : NOMBRE[k].toLowerCase()}</span>`).join('')}</div>`;
    const svg = caja.querySelector('svg'), cur = caja.querySelector('.cursor'), globo = caja.querySelector('.globo');
    const mover = ev => {
      const r = svg.getBoundingClientRect(), x = (ev.clientX - r.left) * W / r.width;
      const f = new Date(Math.min(t1, Math.max(t0, t0 + (x - m.i) / (W - m.i - m.d) * (t1 - t0)))).toISOString().slice(0, 10);
      const v = s.map(({ k, l }) => { let y = null; for (const z of l) { if (z[0] > f) break; y = z; } return y && { k, v: y[1] }; }).filter(Boolean);
      if (!v.length) return;
      cur.setAttribute('visibility', 'visible');
      cur.querySelector('line').setAttribute('x1', X(f)); cur.querySelector('line').setAttribute('x2', X(f));
      cur.querySelectorAll('circle').forEach(c => { const y = v.find(z => z.k === c.dataset.k); c.setAttribute('visibility', y ? 'inherit' : 'hidden'); if (y) { c.setAttribute('cx', X(f)); c.setAttribute('cy', Y(y.v)); } });
      globo.hidden = false;
      globo.innerHTML = `<strong>${dia(f, { day: 'numeric', month: 'short', year: 'numeric' })}</strong>${v.map(z => `<span>${NOMBRE[z.k]}: ${pesos(z.v)}</span>`).join('')}`;
      const px = X(f) * r.width / W;
      globo.style.top = '8px'; globo.style.left = Math.max(0, px > r.width / 2 ? px - globo.offsetWidth - 12 : px + 12) + 'px';
    };
    const salir = () => { cur.setAttribute('visibility', 'hidden'); globo.hidden = true; };
    svg.addEventListener('pointermove', mover); svg.addEventListener('pointerdown', mover); svg.addEventListener('pointerleave', salir);
  }
  function dias() {
    const f = [...Array(10)].map((_, i) => restar(isoHoy(), i)), v = (k, d, i) => { const x = i === 0 && q(k) ? [0, q(k).venta] : D.enFecha(k, d); return x ? pesos(x[1]) : '—'; };
    if (!vivo.historia.oficial) return;
    $('dolar-dias').innerHTML = `<details class="comparar"><summary>Ver los últimos 10 días en una tabla</summary><div class="tabla-ancha cotizaciones"><table><thead><tr><th scope="col">Día</th>${D.HISTORICOS.map(([k]) => `<th scope="col">${NOMBRE[k]}</th>`).join('')}</tr></thead><tbody>${f.map((d, i) => `<tr><th scope="row">${dia(d, { weekday: 'short', day: 'numeric', month: 'numeric' })}</th>${D.HISTORICOS.map(([k]) => `<td>${v(k, d, i)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
  }

  C.paginaDolar = function () {
    C.paginaTexto('../');
    $('dolar-grafico').addEventListener('click', e => { const b = e.target.closest('[data-rango]'); if (!b) return; rango = +b.dataset.rango; grafico(); });
    let ancho = innerWidth;
    addEventListener('resize', () => { if (innerWidth !== ancho && vivo.conHistoria) { ancho = innerWidth; grafico(); } });
    D.precios().then(() => { fichas(); tablaTipos(); bancos(); monedas(); });
    Promise.all([D.precios(), D.historia()]).then(() => { fichas(); resumen(); grafico(); dias(); });
  };
})();
