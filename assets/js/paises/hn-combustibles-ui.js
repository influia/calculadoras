/* Página hn/combustibles.html: el precio máximo de la semana en cada municipio, cuánto cuesta llenar el tanque, el año en un gráfico y el chimbo.
   Los datos los arma herramientas/combustibles-hn.py (Secretaría de Energía) y quedan en la rama "datos-hn".
   El PDF por municipio sale con atraso. Hasta que sale, se estima: último precio del municipio más lo que cambiaron en promedio Tegucigalpa y San Pedro Sula. */
(function () {
  'use strict';
  const C = window.Calc, CLAVE = 'calc:combustibles-hn';
  const BASE = window.HONDURAS_DATOS || 'https://raw.githubusercontent.com/influia/calculadoras/datos-hn/';
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const L = (n, d = 2) => (n < 0 ? '-L ' : 'L ') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const TIPOS = ['Súper', 'Regular', 'Diésel', 'Kerosene', 'GLP vehicular'], LA = ['la súper', 'la regular', 'el diésel', 'el kerosene', 'el GLP vehicular'];
  const CIUDADES = ['Tegucigalpa', 'San Pedro Sula'], EXACTAS = ['Distrito Central', 'San Pedro Sula'], COLORES = ['#4fc1c6', '#f5b83d'];
  const est = { tipo: 1, galones: 10, depto: 'Francisco Morazán', muni: 'Distrito Central' };
  let dat, sem, ult, base, munis, todos = false;
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(est)); } catch (e) {} };
  const dia = (f, o = { day: 'numeric', month: 'long', year: 'numeric' }) => new Date(f + 'T12:00:00').toLocaleDateString('es-HN', o);
  const corto = { day: 'numeric', month: 'long' };
  const mas = (f, n) => { const d = new Date(f + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const hoy = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Tegucigalpa' });
  const estimado = () => dat.municipios.semana !== ult[0];
  const nombre = m => m === 'Distrito Central' ? 'Tegucigalpa y Comayagüela (Distrito Central)' : m;
  const mudo = (a, b) => Math.abs(a - b) < .005 ? 0 : a - b;
  /* Precio de esta semana en un municipio. En las dos ciudades siempre es el oficial */
  function precio(f, t) {
    if (!f[2 + t]) return 0;
    const c = EXACTAS.indexOf(f[1]);
    if (c >= 0) return ult[1 + c][t];
    return Math.round((f[2 + t] + (ult[1][t] - base[1][t] + ult[2][t] - base[2][t]) / 2) * 100) / 100;
  }

  function fichas() {
    const antes = sem[sem.length - 2], anio = [...sem].reverse().find(s => s[0] <= mas(ult[0], -364));
    $('hn-fichas').innerHTML = TIPOS.map((n, t) => {
      const [p, q] = [ult[1][t], ult[2][t]], d = mudo(p, antes[1][t]), a = anio && mudo(p, anio[1][t]);
      return `<div class="ficha-dolar"><h3>${n}</h3><p class="grande">${L(p)}</p><p>en Tegucigalpa y <strong>${L(q)}</strong> en San Pedro Sula.</p><p>${d ? `${d > 0 ? '▲ Subió' : '▼ Bajó'} ${L(Math.abs(d))} en Tegucigalpa esta semana.` : 'Igual que la semana pasada.'}${a ? ` En un año ${a > 0 ? 'subió' : 'bajó'} ${Math.abs(a / anio[1][t] * 100).toFixed(0)}%.` : ''}</p></div>`;
    }).join('');
  }
  function municipio() {
    const t = est.tipo, l = munis.filter(f => f[0] === est.depto), m = l.find(f => f[1] === est.muni) || l[0], p = precio(m, t), cap = ult[1][t], g = est.galones, d = mudo(p, cap);
    est.muni = m[1];
    $('hn-muni').innerHTML = l.map(f => `<option value="${esc(f[1])}"${f === m ? ' selected' : ''}>${esc(nombre(f[1]))}</option>`).join('');
    const antes = sem[sem.length - 2], cambio = EXACTAS.includes(m[1]) ? mudo(p, antes[1 + EXACTAS.indexOf(m[1])][t]) : mudo((ult[1][t] - antes[1][t] + ult[2][t] - antes[2][t]) / 2, 0), est2 = estimado() && !EXACTAS.includes(m[1]);
    $('hn-muni-r').innerHTML = `<p class="principal-l">${TIPOS[t]} en ${esc(nombre(m[1]))}${est2 ? ', estimado' : ''}</p><p class="principal">${L(p)}<small> por galón</small></p>
      <p>Son ${L(p / 3.785)} por litro. ${g} ${g === 1 ? 'galón cuesta' : 'galones cuestan'} <strong>${L(p * g)}</strong>${cambio ? `, ${est2 ? 'unos ' : ''}${L(Math.abs(cambio * g))} ${cambio > 0 ? 'más' : 'menos'} que la semana pasada` : ''}.</p>
      ${m[1] === 'Distrito Central' ? '' : `<p>${d ? `El galón cuesta ${L(Math.abs(d))} ${d > 0 ? 'más' : 'menos'} que en Tegucigalpa.` : 'Cuesta lo mismo que en Tegucigalpa.'}</p>`}
      <ul class="filas">${TIPOS.map((n, i) => precio(m, i) ? `<li><span>${n}</span><strong>${L(precio(m, i))}</strong></li>` : '').join('')}</ul>
      <p class="aviso">${est2 ? `La Secretaría de Energía todavía no publicó la tabla de municipios de esta semana. Al último precio oficial, ${L(m[2 + t])} del ${dia(dat.municipios.semana, corto)}, le sumamos lo que cambiaron Tegucigalpa y San Pedro Sula. Suele quedar a menos de un lempira del precio final.` : 'Es el precio máximo oficial de esta semana. La gasolinera puede cobrar menos, no más.'}</p>`;
  }
  function ranking() {
    const t = est.tipo, l = munis.map(f => [f, precio(f, t)]).filter(x => x[1]).sort((a, b) => a[1] - b[1]), a = l[0], z = l[l.length - 1], yo = l.findIndex(x => x[0][0] === est.depto && x[0][1] === est.muni);
    const ver = todos ? l : [...l.slice(0, 5), null, ...l.slice(-5)], caros = l.filter(x => x[1] < l[yo][1]).length;
    $('hn-ranking').innerHTML = `<p>De ${l.length} lugares, ${LA[t]} más barat${t < 2 ? 'a' : 'o'} está en <strong>${esc(a[0][1])}</strong> (${esc(a[0][0])}), a ${L(a[1])}, y ${t < 2 ? 'la' : 'el'} más car${t < 2 ? 'a' : 'o'} en <strong>${esc(z[0][1])}</strong> (${esc(z[0][0])}), a ${L(z[1])}: ${L(z[1] - a[1])} de diferencia por galón.${caros ? ` En ${caros} lugares cuesta menos que en ${esc(est.muni)}.` : ` En ${esc(est.muni)} pagás el precio más bajo del país.`}</p>
      <ol class="ga-lista">${ver.map(x => x ? `<li${x === l[yo] ? ' class="primero"' : ''}><span class="ga-n">${esc(x[0][1])} <small>${esc(x[0][0])}</small></span><strong>${L(x[1])}</strong></li>` : '<li aria-hidden="true"><span class="ga-n">…</span></li>').join('')}</ol>
      <button type="button" class="sec" data-todos aria-expanded="${todos}">${todos ? 'Ver menos' : `Ver los ${l.length}`}</button>`;
  }
  function grafico() {
    const caja = $('hn-grafico'), t = est.tipo, W = Math.max(280, Math.min(caja.clientWidth - 38 || 700, 1100)), H = W < 500 ? 260 : 330, m = { a: 14, d: 14, b: 30, i: 58 }, ms = f => Date.parse(f + 'T12:00:00Z');
    const fin = mas(ult[0], 6), t0 = ms(sem[0][0]), t1 = ms(fin), v = [0, 1].map(c => sem.map(s => s[1 + c][t])), tod = v.flat(), min = Math.min(...tod), max = Math.max(...tod), bruto = Math.max(max - min, max * .08) / 4, mag = 10 ** Math.floor(Math.log10(bruto)), paso = [1, 2, 2.5, 5, 10].map(x => x * mag).find(x => x >= bruto);
    const y0 = Math.floor(min / paso) * paso, y1 = Math.max(Math.ceil(max / paso) * paso, y0 + paso), X = f => m.i + (ms(f) - t0) / (t1 - t0) * (W - m.i - m.d), Y = n => H - m.b - (n - y0) / (y1 - y0) * (H - m.a - m.b);
    let g = ''; const n = W < 500 ? 3 : 5;
    for (let q = y0; q <= y1 + paso / 100; q += paso) g += `<line x1="${m.i}" x2="${W - m.d}" y1="${Y(q)}" y2="${Y(q)}" class="grilla"/><text x="${m.i - 8}" y="${Y(q) + 4}" text-anchor="end">${L(q, paso % 1 ? 1 : 0)}</text>`;
    for (let i = 0; i < n; i++) { const f = new Date(t0 + (t1 - t0) * i / (n - 1)).toISOString().slice(0, 10); g += `<text x="${X(f)}" y="${H - 8}" text-anchor="${i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}">${dia(f, { month: 'short', year: 'numeric' })}</text>`; }
    /* Escalones: el precio rige de lunes a domingo */
    const linea = c => { let d = `M${X(sem[0][0]).toFixed(1)},${Y(v[c][0]).toFixed(1)}`; for (let i = 1; i < sem.length; i++) d += `H${X(sem[i][0]).toFixed(1)}V${Y(v[c][i]).toFixed(1)}`; return `<path d="${d}H${X(fin).toFixed(1)}" fill="none" stroke="${COLORES[c]}" stroke-width="2.5" stroke-linejoin="round"/>`; };
    const alto = sem[v[0].indexOf(Math.max(...v[0]))], bajo = sem[v[0].indexOf(Math.min(...v[0]))];
    caja.innerHTML = `<p class="hn-leyenda">${CIUDADES.map((c, i) => `<span><i style="background:${COLORES[i]}"></i>${c}</span>`).join('')}</p>
      <div class="lienzo"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Precio de ${LA[t]} en Tegucigalpa: ${L(v[0][0])} al empezar y ${L(ult[1][t])} ahora">${g}${linea(1)}${linea(0)}<g class="cursor" visibility="hidden"><line y1="${m.a}" y2="${H - m.b}"/><circle r="5" fill="${COLORES[0]}"/></g></svg><div class="globo" hidden></div></div>
      <p>En Tegucigalpa, lo más caro fue ${L(alto[1][t])}, desde el ${dia(alto[0])}, y lo más barato ${L(bajo[1][t])}, desde el ${dia(bajo[0])}.</p>
      <details class="comparar"><summary>Ver las semanas en una tabla</summary><div class="tabla-ancha cotizaciones"><table><thead><tr><th scope="col">Desde el</th>${CIUDADES.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${[...sem].reverse().map(s => `<tr><th scope="row">${dia(s[0], { day: 'numeric', month: 'short', year: 'numeric' })}</th><td>${L(s[1][t])}</td><td>${L(s[2][t])}</td></tr>`).join('')}</tbody></table></div></details>`;
    const svg = caja.querySelector('svg'), cur = caja.querySelector('.cursor'), globo = caja.querySelector('.globo');
    const mover = e => {
      const r = svg.getBoundingClientRect(), f = new Date(Math.min(t1, Math.max(t0, t0 + ((e.clientX - r.left) * W / r.width - m.i) / (W - m.i - m.d) * (t1 - t0)))).toISOString().slice(0, 10), s = [...sem].reverse().find(x => x[0] <= f) || sem[0];
      cur.setAttribute('visibility', 'visible'); cur.children[0].setAttribute('x1', X(s[0])); cur.children[0].setAttribute('x2', X(s[0])); cur.children[1].setAttribute('cx', X(s[0])); cur.children[1].setAttribute('cy', Y(s[1][t]));
      globo.hidden = false; globo.innerHTML = `<strong>Semana del ${dia(s[0], { day: 'numeric', month: 'short', year: 'numeric' })}</strong><span>Tegucigalpa ${L(s[1][t])}</span><span>San Pedro ${L(s[2][t])}</span>`;
      const px = X(s[0]) * r.width / W; globo.style.top = '8px'; globo.style.left = Math.max(0, px > r.width / 2 ? px - globo.offsetWidth - 12 : px + 12) + 'px';
    };
    svg.addEventListener('pointermove', mover); svg.addEventListener('pointerdown', mover); svg.addEventListener('pointerleave', () => { cur.setAttribute('visibility', 'hidden'); globo.hidden = true; });
  }
  function chimbo() {
    const c = dat.cilindro;
    $('hn-chimbo').innerHTML = c ? `<ul class="filas">${CIUDADES.map((n, i) => `<li><span>${n}</span><strong>${L(c[1 + i])}</strong></li>`).join('')}</ul><p>Es el precio máximo del chimbo de 25 libras en la semana del ${dia(c[0])}: sale a ${L(c[1] / 25)} por libra en Tegucigalpa. La entrega a domicilio se cobra aparte.</p>` : '<p>No hay precio publicado.</p>';
  }
  const todo = () => { municipio(); ranking(); grafico(); $('hn-de').textContent = LA[est.tipo]; };

  C.paginaCombustiblesHn = () => {
    C.fijarPais('hn');
    C.paginaTexto('../');
    fetch(BASE + 'combustibles.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => {
      dat = d; sem = d.semanas; ult = sem[sem.length - 1]; base = sem.find(s => s[0] === d.municipios.semana);
      munis = d.municipios.filas.map(f => [f[0], f[1].replace(/\(\s+/g, '(').replace(/\s+\)/g, ')'), ...f.slice(2)]);
      try { Object.assign(est, JSON.parse(localStorage.getItem(CLAVE)) || {}); } catch (e) {}
      if (!TIPOS[est.tipo]) est.tipo = 1;
      const deptos = [...new Set(munis.map(f => f[0]))].sort((a, b) => a.localeCompare(b, 'es')), fin = mas(ult[0], 6);
      if (!deptos.includes(est.depto)) est.depto = 'Francisco Morazán';
      $('hn-fecha').textContent = `${hoy() > fin ? 'Últimos precios publicados, de la' : 'Precios de la'} semana del ${dia(ult[0], ult[0].slice(0, 4) === fin.slice(0, 4) ? corto : undefined)} al ${dia(fin)}`;
      $('hn-tipo').innerHTML = TIPOS.map((n, i) => `<option value="${i}"${i === est.tipo ? ' selected' : ''}>${n}</option>`).join('');
      $('hn-depto').innerHTML = deptos.map(x => `<option${x === est.depto ? ' selected' : ''}>${esc(x)}</option>`).join('');
      $('hn-galones').value = est.galones;
      $('hn-panel').hidden = false;
      fichas(); todo(); chimbo();
    }).catch(() => { $('hn-fecha').textContent = 'No pudimos traer los precios. Probá de nuevo en unos minutos.'; });
    const al = (id, f) => $(id).addEventListener('change', e => { f(e.target.value); todo(); guardar(); });
    al('hn-tipo', v => { est.tipo = +v; }); al('hn-depto', v => { est.depto = v; est.muni = ''; }); al('hn-muni', v => { est.muni = v; });
    $('hn-galones').addEventListener('input', e => { const v = parseFloat(e.target.value); if (v > 0 && v <= 500) { est.galones = v; guardar(); municipio(); } });
    $('hn-ranking').addEventListener('click', e => { if (e.target.closest('[data-todos]')) { todos = !todos; ranking(); $('hn-ranking').querySelector('[data-todos]').focus(); } });
    let ancho = innerWidth; addEventListener('resize', () => { if (innerWidth !== ancho && dat) { ancho = innerWidth; grafico(); } });
  };
})();
