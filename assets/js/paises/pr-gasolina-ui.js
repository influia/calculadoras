/* Página pr/gasolina.html: precio de cada marca, lo que gastas y la historia.
   Los datos los arma herramientas/gasolina-pr.py (DACO) y quedan en la rama "datos-pr". Si esa rama no responde, se usan los precios de D.gasolina (pr.js), con su fecha.
   gasolina.json: { hoy: { fecha, marcas: { nombre: [regular, premium, diésel] } }, historia: [[fecha, regular, premium, diésel]] }, en centavos por litro. */
(function () {
  'use strict';
  const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }, escribir = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const C = window.Calc, U = C.paises.pr.util, { $f, n, D } = U, CLAVE = 'calc:gasolina-pr';
  const BASE = window.PUERTORICO_DATOS || 'https://raw.githubusercontent.com/influia/calculadoras/datos-pr/';
  const $ = id => document.getElementById(id), TIPOS = ['Regular', 'Premium', 'Diésel'];
  const est = { tipo: 0, marca: 'Shell', tanque: 14, millas: 230, rinde: 28, rango: 0 };
  let dat;
  const cent = x => x.toFixed(1) + '¢', galon = x => x / 100 * D.galon;
  const guardar = () => escribir(CLAVE, est);
  const dia = (f, o = { day: 'numeric', month: 'long', year: 'numeric' }) => new Date(f + 'T12:00:00').toLocaleDateString('es-PR', o);
  const lista = t => Object.entries(dat.hoy.marcas).filter(x => x[1][t]).map(([m, p]) => ({ m, p: p[t] })).sort((a, b) => a.p - b.p || a.m.localeCompare(b.m));
  const prom = l => l.reduce((s, x) => s + x.p, 0) / l.length;
  const nombres = l => l.length > 3 ? `${l.slice(0, 3).join(', ')} y ${l.length - 3} más` : l.join(', ').replace(/, ([^,]*)$/, ' y $1');

  function fichas() {
    $('pg-fichas').innerHTML = TIPOS.map((t, i) => { const l = lista(i), a = l[0], z = l[l.length - 1], p = prom(l); return `<div class="ficha-dolar"><h3>${t}</h3><p class="grande">${cent(p)}</p><p>Promedio de las marcas, por litro. Son ${$f(galon(p))} por galón.</p><p>La más barata: ${nombres(l.filter(x => x.p === a.p).map(x => x.m))}, ${cent(a.p)}. La más cara: ${cent(z.p)}.</p></div>`; }).join('');
  }
  function gasto() {
    const l = lista(est.tipo), x = l.find(q => q.m === est.marca) || l[0], a = l[0], caja = $('pg-gasto'), { tanque, millas, rinde } = est;
    if (!(tanque > 0 && rinde > 0)) { caja.innerHTML = '<p>Escribe los galones de tu tanque y las millas por galón.</p>'; return; }
    const lleno = galon(x.p) * tanque, mes = millas * 52 / 12 / rinde, d = galon(x.p - a.p);
    caja.innerHTML = `<p class="principal-l">Llenar el tanque en ${x.m} cuesta</p><p class="principal">${$f(lleno)}</p><dl class="datos">${[['Por litro', cent(x.p)], ['Por galón', $f(galon(x.p))], millas > 0 && ['Gastas al mes', $f(mes * galon(x.p))], millas > 0 && ['Cada milla', $f(galon(x.p) / rinde)]].filter(Boolean).map(([q, v]) => `<div><dt>${q}</dt><dd>${v}</dd></div>`).join('')}</dl><p>${d > 0.0001 ? `En ${a.m} ahorras <strong>${$f(d * tanque)}</strong> por tanque${millas > 0 ? ` y ${$f(d * mes * 12)} en un año` : ''}.` : 'Es la marca más barata de la lista.'}</p>`;
  }
  function ranking() {
    const l = lista(est.tipo), min = l[0].p * 0.9, max = l[l.length - 1].p;
    $('pg-ranking').innerHTML = `<ol class="ranking">${l.map(x => `<li${x.m === est.marca ? ' class="yo"' : ''}><em>${x.m}</em><i><b style="width:${(x.p - min) / (max - min) * 100}%"></b></i><span>${cent(x.p)} · ${$f(galon(x.p))}/gal</span></li>`).join('')}</ol><p class="aviso">${TIPOS[est.tipo]}, precios del ${dia(dat.hoy.fecha)}. Las barras empiezan cerca del precio más bajo para que se note la diferencia.</p>`;
  }
  function grafico() {
    const caja = $('pg-grafico'), t = est.tipo, todos = (dat.historia || []).filter(x => x[1 + t]);
    if (todos.length < 3) { $('evolucion').hidden = true; return; }
    $('evolucion').hidden = false;
    const fin = todos[todos.length - 1][0], corte = a => { const d = new Date(fin + 'T12:00:00Z'); d.setUTCFullYear(d.getUTCFullYear() - a); return d.toISOString().slice(0, 10); };
    const RANGOS = [[1, '1 año'], [5, '5 años'], [0, 'Todo']].filter(([r]) => !r || todos[0][0] < corte(r)), l = est.rango ? todos.filter(x => x[0] >= corte(est.rango)) : todos;
    const W = Math.max(280, Math.min(caja.clientWidth - 38 || 700, 1100)), H = W < 500 ? 260 : 340, m = { a: 14, d: 14, b: 30, i: 54 }, ms = f => Date.parse(f + 'T12:00:00Z'), t0 = ms(l[0][0]), t1 = ms(fin), v = l.map(x => x[1 + t]), min = Math.min(...v), max = Math.max(...v);
    const paso = [1, 2, 5, 10, 20, 25, 50].find(p => (max - min) / p <= 5) || 100, y0 = Math.floor(min / paso) * paso, y1 = Math.max(Math.ceil(max / paso) * paso, y0 + paso), X = f => m.i + (ms(f) - t0) / (t1 - t0) * (W - m.i - m.d), Y = q => H - m.b - (q - y0) / (y1 - y0) * (H - m.a - m.b);
    let g = ''; const k = W < 500 ? 3 : 5;
    for (let q = y0; q <= y1; q += paso) g += `<line x1="${m.i}" x2="${W - m.d}" y1="${Y(q)}" y2="${Y(q)}" class="grilla"/><text x="${m.i - 8}" y="${Y(q) + 4}" text-anchor="end">${q}¢</text>`;
    for (let i = 0; i < k; i++) { const f = new Date(t0 + (t1 - t0) * i / (k - 1)).toISOString().slice(0, 10); g += `<text x="${X(f)}" y="${H - 8}" text-anchor="${i === 0 ? 'start' : i === k - 1 ? 'end' : 'middle'}">${dia(f, { month: 'short', year: 'numeric' })}</text>`; }
    const alto = l[v.indexOf(max)], bajo = l[v.indexOf(min)], mesDe = f => dia(f, f.endsWith('-01') ? { month: 'long', year: 'numeric' } : undefined);
    caja.innerHTML = `<div class="chips" role="group" aria-label="Período">${RANGOS.map(([r, x]) => `<button type="button" data-rango="${r}" aria-pressed="${r === est.rango}">${x}</button>`).join('')}</div>
      <div class="lienzo"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Precio promedio por litro: ${cent(v[0])} al empezar y ${cent(v[v.length - 1])} al final">${g}<path d="M${l.map(x => `${X(x[0]).toFixed(1)},${Y(x[1 + t]).toFixed(1)}`).join('L')}" fill="none" stroke="#2fa9ae" stroke-width="2" stroke-linejoin="round"/><g class="cursor" visibility="hidden"><line y1="${m.a}" y2="${H - m.b}"/><circle r="5" fill="#2fa9ae"/></g></svg><div class="globo" hidden></div></div>
      <p>${TIPOS[t]}, promedio por litro. Lo más caro de este período fue ${cent(max)}, en ${mesDe(alto[0])}, y lo más barato, ${cent(min)}, en ${mesDe(bajo[0])}.</p><p class="aviso">Cada mes es el promedio de la encuesta de DACO en las estaciones. Los días que siguen al último mes publicado son el promedio de las marcas.</p>`;
    const svg = caja.querySelector('svg'), cur = caja.querySelector('.cursor'), globo = caja.querySelector('.globo');
    const mover = e => {
      const r = svg.getBoundingClientRect(), q = t0 + ((e.clientX - r.left) * W / r.width - m.i) / (W - m.i - m.d) * (t1 - t0), x = l.reduce((a, b) => Math.abs(ms(b[0]) - q) < Math.abs(ms(a[0]) - q) ? b : a);
      cur.setAttribute('visibility', 'visible'); cur.children[0].setAttribute('x1', X(x[0])); cur.children[0].setAttribute('x2', X(x[0])); cur.children[1].setAttribute('cx', X(x[0])); cur.children[1].setAttribute('cy', Y(x[1 + t]));
      globo.hidden = false; globo.innerHTML = `<strong>${mesDe(x[0])}</strong><span>${cent(x[1 + t])} · ${$f(galon(x[1 + t]))}/gal</span>`;
      const px = X(x[0]) * r.width / W; globo.style.top = '8px'; globo.style.left = Math.max(0, px > r.width / 2 ? px - globo.offsetWidth - 12 : px + 12) + 'px';
    };
    svg.addEventListener('pointermove', mover); svg.addEventListener('pointerdown', mover); svg.addEventListener('pointerleave', () => { cur.setAttribute('visibility', 'hidden'); globo.hidden = true; });
  }
  const todo = () => { gasto(); ranking(); grafico(); };
  function montar(d) {
    dat = d; $('pg-fecha').textContent = `Precios de DACO del ${dia(d.hoy.fecha)}`;
    if (!TIPOS[est.tipo]) est.tipo = 0;
    const m = Object.keys(d.hoy.marcas).sort((a, b) => a.localeCompare(b)); if (!m.includes(est.marca)) est.marca = m[0];
    $('pg-tipo').innerHTML = TIPOS.map((t, i) => `<option value="${i}"${i === est.tipo ? ' selected' : ''}>${t}</option>`).join('');
    $('pg-marca').innerHTML = m.map(x => `<option${x === est.marca ? ' selected' : ''}>${x}</option>`).join('');
    $('pg-panel').hidden = false; fichas(); todo();
  }
  C.paginaGasolinaPr = () => {
    C.fijarPais('pr'); C.paginaTexto('../');
    Object.assign(est, leer(CLAVE, {}));
    ['tanque', 'millas', 'rinde'].forEach(k => { $('pg-' + k).value = est[k]; $('pg-' + k).addEventListener('input', e => { est[k] = Math.max(0, parseFloat(e.target.value) || 0); guardar(); if (dat) gasto(); }); });
    fetch(BASE + 'gasolina.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => { if (!d.hoy || !Object.keys(d.hoy.marcas).length) throw new Error('vacío'); return d; })
      .catch(() => ({ hoy: { fecha: D.gasolinaISO, marcas: D.gasolina }, historia: [] })).then(montar);
    $('pg-tipo').addEventListener('change', e => { est.tipo = +e.target.value; guardar(); todo(); });
    $('pg-marca').addEventListener('change', e => { est.marca = e.target.value; guardar(); gasto(); ranking(); });
    $('pg-grafico').addEventListener('click', e => { const b = e.target.closest('[data-rango]'); if (b) { est.rango = +b.dataset.rango; guardar(); grafico(); $('pg-grafico').querySelector(`[data-rango="${est.rango}"]`).focus(); } });
    let ancho = innerWidth; addEventListener('resize', () => { if (innerWidth !== ancho && dat) { ancho = innerWidth; grafico(); } });
  };
})();
