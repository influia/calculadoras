/* Página do/combustibles.html: el precio de la semana, lo que gastas, la historia desde 2010 y cuánto costaba en una fecha.
   Los datos los arma herramientas/combustibles-do.py (MICM) y quedan en la rama "datos-do". La historia viene sin centavos. */
(function () {
  'use strict';
  const C = window.Calc, CLAVE = 'calc:combustibles-do';
  const BASE = window.DOMINICANA_DATOS || 'https://raw.githubusercontent.com/influia/calculadoras/datos-do/';
  const $ = id => document.getElementById(id);
  const TIPOS = ['Gasolina premium', 'Gasolina regular', 'Gasoil óptimo', 'Gasoil regular', 'GLP (gas licuado)'];
  const LA = ['la gasolina premium', 'la gasolina regular', 'el gasoil óptimo', 'el gasoil regular', 'el GLP'];
  const est = { tipo: 1, tanque: 12, rinde: 40, semana: 200, rango: 365 };
  let dat, h, hoy;
  const plata = (n, d = 0) => 'RD$' + n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const pct = n => Math.abs(n).toLocaleString('en-US', { maximumFractionDigits: 1 }) + '%';
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(est)); } catch (e) {} };
  const isoHoy = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Santo_Domingo' });
  const restar = (f, n) => { const d = new Date(f + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); };
  const dia = (f, o = { day: 'numeric', month: 'long', year: 'numeric' }) => new Date(f + 'T12:00:00').toLocaleDateString('es-DO', o);
  const ahora = t => dat.hoy.precios[t];
  /* La última semana con dato de ese combustible en o antes de esa fecha */
  const rige = (f, t) => { let r = null; for (const x of h) { if (x[0] > f) break; if (x[1 + t]) r = x; } return r; };
  /* Contra la historia sin centavos, menos de un peso es lo mismo */
  const dif = (a, b) => Math.abs(a - b) < 1 ? 0 : a - b;

  function fichas() {
    const antes = dat.hoy.desde, semana = restar(antes, 7), anio = restar(antes, 364);
    $('do-fichas').innerHTML = TIPOS.map((n, t) => {
      const p = ahora(t), s = rige(semana, t), a = rige(anio, t), ds = dif(p, s[1 + t]), da = dif(p, a[1 + t]);
      const reciente = Date.parse(semana) - Date.parse(s[0]) < 35 * 864e5 && s[0] <= semana;
      const sem = dia(s[0], { day: 'numeric', month: 'long' });
      return `<div class="ficha-dolar"><h3>${n}</h3><p class="grande">${plata(p, 2)}</p><p>${!reciente ? '' : ds ? `${ds > 0 ? '▲ Subió' : '▼ Bajó'} unos ${plata(Math.abs(ds))} desde la semana del ${sem}. ` : `Igual que en la semana del ${sem}. `}${da ? `En un año ${da > 0 ? 'subió' : 'bajó'} ${pct(da / a[1 + t] * 100)}: estaba en ${plata(a[1 + t])}.` : 'Cuesta lo mismo que hace un año.'}</p></div>`;
    }).join('');
  }
  function gasto() {
    const { tipo: t, tanque, rinde, semana } = est, p = ahora(t), a = rige(restar(dat.hoy.desde, 364), t)[1 + t];
    const caja = $('do-gasto-r');
    if (!(tanque > 0 && rinde > 0)) { caja.innerHTML = '<p>Escribe los galones de tu tanque y los kilómetros por galón.</p>'; return; }
    const mes = semana * 52 / 12 / rinde, d = dif(p, a) * mes;
    let otra = '';
    if (t === 0) otra = `Con regular, llenar el tanque cuesta ${plata((p - ahora(1)) * tanque)} menos. Cambia solo si el manual de tu carro lo permite.`;
    else if (t === 1) otra = `Con premium, llenar el tanque cuesta ${plata((ahora(0) - p) * tanque)} más.`;
    else if (t === 4) otra = `Con gasolina regular, el mismo recorrido costaría cerca de ${plata(semana * 52 / 12 / (rinde * 1.25) * ahora(1))} al mes, si con ella tu carro rinde 25% más por galón.`;
    else otra = t === 2 ? `Con gasoil regular, llenar el tanque cuesta ${plata((p - ahora(3)) * tanque)} menos. Revisa cuál pide tu motor.` : `Con gasoil óptimo, llenar el tanque cuesta ${plata((ahora(2) - p) * tanque)} más.`;
    caja.innerHTML = `<p class="principal-l">Llenar el tanque cuesta</p><p class="principal">${plata(p * tanque)}</p><p>Te alcanza para unos ${Math.round(tanque * rinde).toLocaleString('en-US')} km: ${plata(p / rinde, 2)} por kilómetro.</p>`
      + (semana > 0 ? `<p>Por mes gastas unos <strong>${plata(mes * p)}</strong>${Math.abs(d) >= 1 ? `, ${plata(Math.abs(d))} ${d > 0 ? 'más' : 'menos'} que hace un año con el mismo recorrido` : ', lo mismo que hace un año'}.</p>` : '') + `<p>${otra}</p>`;
  }
  function enFecha() {
    const f = $('do-dia').value, t = est.tipo, x = f && f >= h[0][0] && f <= isoHoy() && rige(f, t);
    if (!x) { $('do-dia-r').innerHTML = `<p>${f && f >= h[0][0] && f <= isoHoy() ? `No hay precio de ${LA[t]} para ese día.` : `Elige un día entre el ${dia(h[0][0])} y hoy.`}</p>`; return; }
    const c = dif(ahora(t), x[1 + t]) / x[1 + t] * 100;
    $('do-dia-r').innerHTML = `<p class="principal-l">El galón de ${LA[t].replace(/^el /, '').replace(/^la /, '')} costaba</p><p class="principal">${plata(x[1 + t])}</p><p>${c ? `Desde entonces ${c > 0 ? 'subió' : 'bajó'} ${pct(c)}, sin contar la inflación.` : 'Cuesta lo mismo que ahora.'} Llenar tu tanque costaba ${plata(x[1 + t] * est.tanque)}.</p>`;
  }
  const RANGOS = [[365, '1 año'], [1826, '5 años'], [9999, 'Desde 2010']];
  function grafico() {
    const caja = $('do-grafico'), t = est.tipo, fin = dat.hoy.hasta, desde = est.rango === 9999 ? h[0][0] : restar(fin, est.rango), l = h.filter(x => x[0] >= desde && x[1 + t]);
    const W = Math.max(280, Math.min(caja.clientWidth - 38 || 700, 1100)), H = W < 500 ? 260 : 340, m = { a: 14, d: 14, b: 30, i: 62 }, ms = f => Date.parse(f + 'T12:00:00Z'), t0 = ms(l[0][0]), t1 = ms(fin);
    const v = l.map(x => Math.floor(x[1 + t])), min = Math.min(...v), max = Math.max(...v), bruto = Math.max(max - min, max * 0.08) / 4, mag = 10 ** Math.floor(Math.log10(bruto)), paso = [1, 2, 2.5, 5, 10].map(x => x * mag).find(x => x >= bruto);
    const y0 = Math.floor(min / paso) * paso, y1 = Math.max(Math.ceil(max / paso) * paso, y0 + paso), X = f => m.i + (ms(f) - t0) / (t1 - t0) * (W - m.i - m.d), Y = n => H - m.b - (n - y0) / (y1 - y0) * (H - m.a - m.b);
    let g = ''; const n = W < 500 ? 3 : 5;
    for (let q = y0; q <= y1 + paso / 100; q += paso) g += `<line x1="${m.i}" x2="${W - m.d}" y1="${Y(q)}" y2="${Y(q)}" class="grilla"/><text x="${m.i - 8}" y="${Y(q) + 4}" text-anchor="end">${plata(q, paso % 1 ? 1 : 0)}</text>`;
    for (let i = 0; i < n; i++) { const f = new Date(t0 + (t1 - t0) * i / (n - 1)).toISOString().slice(0, 10); g += `<text x="${X(f)}" y="${H - 8}" text-anchor="${i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}">${dia(f, { month: 'short', year: 'numeric' })}</text>`; }
    /* Escalones: el precio rige toda la semana */
    let d = `M${X(l[0][0]).toFixed(1)},${Y(v[0]).toFixed(1)}`;
    for (let i = 1; i < l.length; i++) if (v[i] !== v[i - 1]) d += `H${X(l[i][0]).toFixed(1)}V${Y(v[i]).toFixed(1)}`;
    d += `H${X(fin).toFixed(1)}`;
    const alto = l[v.indexOf(max)];
    caja.innerHTML = `<div class="chips" role="group" aria-label="Período">${RANGOS.map(([r, x]) => `<button type="button" data-rango="${r}" aria-pressed="${r === est.rango}">${x}</button>`).join('')}</div>
      <div class="lienzo"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Precio de ${LA[t]}: ${plata(v[0])} al empezar y ${plata(ahora(t))} ahora">${g}<path d="${d}" fill="none" stroke="#2fa9ae" stroke-width="2" stroke-linejoin="round"/><g class="cursor" visibility="hidden"><line y1="${m.a}" y2="${H - m.b}"/><circle r="5" fill="#2fa9ae"/></g></svg><div class="globo" hidden></div></div>
      <p>En este período, ${dif(max, ahora(t)) ? `lo más caro fue ${plata(max)}, desde el ${dia(alto[0])}` : `lo más caro es el precio de ahora, ${plata(ahora(t), 2)}`}, y lo más barato, ${plata(min)}, desde el ${dia(l[v.indexOf(min)][0])}.</p>`;
    const svg = caja.querySelector('svg'), cur = caja.querySelector('.cursor'), globo = caja.querySelector('.globo');
    const mover = e => {
      const r = svg.getBoundingClientRect(), f = new Date(Math.min(t1, Math.max(t0, t0 + ((e.clientX - r.left) * W / r.width - m.i) / (W - m.i - m.d) * (t1 - t0)))).toISOString().slice(0, 10), x = rige(f, t); if (!x) return;
      cur.setAttribute('visibility', 'visible'); cur.children[0].setAttribute('x1', X(f)); cur.children[0].setAttribute('x2', X(f)); cur.children[1].setAttribute('cx', X(f)); cur.children[1].setAttribute('cy', Y(x[1 + t]));
      globo.hidden = false; globo.innerHTML = `<strong>${dia(f, { day: 'numeric', month: 'short', year: 'numeric' })}</strong><span>${plata(x[1 + t])}</span>`;
      const px = X(f) * r.width / W; globo.style.top = '8px'; globo.style.left = Math.max(0, px > r.width / 2 ? px - globo.offsetWidth - 12 : px + 12) + 'px';
    };
    svg.addEventListener('pointermove', mover); svg.addEventListener('pointerdown', mover); svg.addEventListener('pointerleave', () => { cur.setAttribute('visibility', 'hidden'); globo.hidden = true; });
  }
  function tabla() {
    const anios = [...new Set(h.map(x => x[0].slice(0, 4)))].reverse(), prom = (a, t) => { const v = h.filter(x => x[0].startsWith(a) && x[1 + t]).map(x => x[1 + t]); return v.length ? plata(v.reduce((s, x) => s + x, 0) / v.length) : 's/d'; };
    $('do-tabla').innerHTML = `<details class="comparar"><summary>Ver el promedio de cada año en una tabla</summary><div class="tabla-ancha cotizaciones"><table><thead><tr><th scope="col">Año</th>${['Premium', 'Regular', 'Óptimo', 'Gasoil', 'GLP'].map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${anios.map(a => `<tr><th scope="row">${a}</th>${TIPOS.map((x, t) => `<td>${prom(a, t)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
  }
  const todo = () => { gasto(); enFecha(); grafico(); $('do-de').textContent = LA[est.tipo]; };

  C.paginaCombustibles = () => {
    C.fijarPais('do');
    C.paginaTexto('../');
    fetch(BASE + 'combustibles.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => {
      dat = d; h = d.historia; hoy = isoHoy();
      try { Object.assign(est, JSON.parse(localStorage.getItem(CLAVE)) || {}); } catch (e) {}
      if (!TIPOS[est.tipo]) est.tipo = 1;
      const { desde: a, hasta: b } = d.hoy, corto = { day: 'numeric', month: 'long' };
      $('do-fecha').textContent = `${hoy > b ? 'Último precio publicado, de la' : 'Precios de la'} semana del ${dia(a, a.slice(0, 4) === b.slice(0, 4) ? corto : undefined)} al ${dia(b)}`;
      $('do-tipo').innerHTML = TIPOS.map((n, i) => `<option value="${i}"${i === est.tipo ? ' selected' : ''}>${n}</option>`).join('');
      $('do-tanque').value = est.tanque; $('do-rinde').value = est.rinde; $('do-semana').value = est.semana;
      $('do-dia').min = h[0][0]; $('do-dia').max = hoy; $('do-dia').value = restar(hoy, 1826);
      $('do-panel').hidden = false;
      fichas(); todo(); tabla();
    }).catch(() => { $('do-fecha').textContent = 'No pudimos traer los precios. Intenta de nuevo en unos minutos.'; });
    $('do-tipo').addEventListener('change', e => { est.tipo = +e.target.value; guardar(); todo(); });
    ['tanque', 'rinde', 'semana'].forEach(k => $('do-' + k).addEventListener('input', e => { est[k] = Math.max(0, parseFloat(e.target.value) || 0); guardar(); gasto(); enFecha(); }));
    $('do-dia').addEventListener('change', enFecha);
    $('do-grafico').addEventListener('click', e => { const b = e.target.closest('[data-rango]'); if (b) { est.rango = +b.dataset.rango; guardar(); grafico(); $('do-grafico').querySelector(`[data-rango="${est.rango}"]`).focus(); } });
    let ancho = innerWidth; addEventListener('resize', () => { if (innerWidth !== ancho && dat) { ancho = innerWidth; grafico(); } });
  };
})();
