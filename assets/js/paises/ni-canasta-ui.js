/* Página ni/canasta.html: cuánto subió cada producto de la canasta básica y cuánto subió tu compra.
   Los datos los arma herramientas/canasta-ni.py (INIDE) y quedan en la rama "datos-ni". Usa los estilos de la feria de Chile y del dólar. */
(function () {
  'use strict';
  const C = window.Calc, CLAVE = 'calc:canasta-ni';
  const BASE = window.NICARAGUA_DATOS || 'https://raw.githubusercontent.com/influia/calculadoras/datos-ni/';
  const $ = id => document.getElementById(id);
  const plata = n => 'C$' + n.toLocaleString('en-US', n > 0 && n < .1 ? { minimumFractionDigits: 3, maximumFractionDigits: 3 } : n < 1000 ? { minimumFractionDigits: 2, maximumFractionDigits: 2 } : { maximumFractionDigits: 0 });
  const pct = n => Math.abs(n) < .05 ? '0%' : (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toLocaleString('en-US', { maximumFractionDigits: Math.abs(n) < 10 ? 1 : 0 }) + '%';
  const mes = (m, o = { month: 'long', year: 'numeric' }) => new Date(m + '-15T12:00:00').toLocaleDateString('es-NI', o);
  /* Nombre y medida de los 53 productos, en el orden del INIDE */
  const NOMBRES = ['Arroz|libra', 'Frijoles|libra', 'Azúcar|libra', 'Aceite|litro', 'Posta de res|libra', 'Posta de cerdo|libra', 'Pollo|libra', 'Chuleta de pescado|libra', 'Leche|litro', 'Huevos|docena', 'Queso seco|libra', 'Tortilla|libra', 'Pinolillo|libra', 'Pastas|libra', 'Pan|libra', 'Tomate|libra', 'Cebolla blanca|libra', 'Papas|libra', 'Ayote|libra', 'Chiltoma|libra', 'Plátano verde|libra', 'Naranja|libra', 'Repollo|libra',
    'Jabón de lavar|unidad', 'Detergente|bolsita de 40 g', 'Pasta dental|unidad de 115 g', 'Fósforos|cajita', 'Escoba|unidad', 'Papel higiénico|rollo', 'Jabón de baño|unidad', 'Toallas sanitarias|bolsa de 10', 'Desodorante|unidad', 'Cepillo dental|unidad', 'Alquiler|mes', 'Gas butano|cilindro de 25 libras', 'Luz|kWh', 'Agua|galón', 'Pasaje de bus|unidad',
    'Jeans de hombre|unidad', 'Camisa de hombre|unidad', 'Calzoncillo|unidad', 'Calcetines de hombre|par', 'Zapatos de cuero de hombre|par', 'Blusa|unidad', 'Jeans de mujer|unidad', 'Vestido|unidad', 'Calzón de mujer|unidad', 'Brasier|unidad', 'Sandalias de mujer|par', 'Traje de niño o niña|unidad', 'Calzón de niña|unidad', 'Calcetines de niño o niña|par', 'Zapatos de niño o niña|par'].map(x => x.split('|'));
  const GRUPOS = [['Granos y básicos', 0, 4], ['Carnes', 4, 8], ['Leche, huevos y queso', 8, 11], ['Pan, tortilla y pastas', 11, 15], ['Verduras y frutas', 15, 23], ['Limpieza e higiene', 23, 33], ['Ropa y zapatos', 38, 53]];
  const GAS = 34, enLista = i => i < 33 || i === GAS || i > 37; // el alquiler, la luz, el agua y el bus no se llevan en la bolsa
  /* La compra con la que se abre la página: {producto: cantidad} */
  const EJEMPLO = { 0: 20, 1: 12, 2: 10, 3: 3, 4: 4, 6: 8, 8: 12, 9: 4, 10: 3, 11: 20, 14: 6, 15: 6, 16: 4, 17: 5, 19: 2, 20: 8, 23: 4, 28: 8, 34: 1 };
  const est = { grupo: 0, lista: { ...EJEMPLO }, ver: 'total', rango: 60, contra: 60 };
  let M, prod, tot, ult;
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(est)); } catch (e) {} };
  const menos = k => { const d = new Date(M[ult] + '-15T12:00:00Z'); d.setUTCMonth(d.getUTCMonth() - k); return d.toISOString().slice(0, 7); };
  /* Índice del mes pedido o, si el INIDE no lo publicó, del anterior con dato */
  const en = m => { let r = 0; for (let i = 0; i <= ult; i++) { if (M[i] > m) break; r = i; } return r; };
  const cambio = (p, k) => { const a = p[4][en(menos(k))], b = p[4][ult]; return (b / a - 1) * 100; };
  const serie = v => v === 'total' ? tot.map(t => t[0] + t[1] + t[2]) : v === 'comida' ? tot.map(t => t[0]) : prod[+v][4];
  const nombre = v => v === 'total' ? 'la canasta completa' : v === 'comida' ? 'los alimentos de la canasta' : `${NOMBRES[v][0]} (${NOMBRES[v][1]})`;
  const suma = i => Object.entries(est.lista).reduce((t, [p, q]) => t + prod[p][4][i] * q, 0);

  function fichas() {
    const h = en(menos(12)), ca = (i, k) => k === undefined ? tot[i].reduce((a, b) => a + b, 0) : tot[i][k];
    $('ca-fichas').innerHTML = [['Canasta completa'], ['Alimentos', 0], ['Usos del hogar', 1], ['Ropa y zapatos', 2]].map(([t, k]) => `<div class="ficha-dolar"><h3>${t}</h3><p class="grande">${plata(ca(ult, k))}</p><p>${pct((ca(ult, k) / ca(h, k) - 1) * 100)} en un año: costaba ${plata(ca(h, k))}.</p></div>`).join('');
  }
  function lista() {
    const [, a, b] = GRUPOS[est.grupo], ids = [...prod.keys()].slice(a, b);
    if (est.grupo === 5) ids.push(GAS);
    $('ca-lista').innerHTML = ids.map(i => {
      const p = prod[i], k = est.lista[i] || 0, [t, u] = NOMBRES[i];
      return `<li><span class="ga-n">${t} <small>${u}</small></span><span class="ch-cant"><button type="button" class="sec" data-menos="${i}" aria-label="Quitar ${t}"${k ? '' : ' disabled'}>−</button><b>${k}</b><button type="button" class="sec" data-mas="${i}" aria-label="Agregar ${t}">+</button></span>
        <span class="fe-precios"><span>Ahora <b>${plata(p[4][ult])}</b></span><span>Hace un año <b>${plata(p[4][en(menos(12))])}</b></span><span class="${cambio(p, 12) <= -1 ? 'gana' : ''}"><b>${pct(cambio(p, 12))}</b></span></span></li>`;
    }).join('');
  }
  function total() {
    const ids = Object.keys(est.lista), caja = $('ca-total');
    $('ca-cuenta').textContent = ids.length ? `(${ids.length === 1 ? '1 producto' : `${ids.length} productos`})` : '';
    if (!ids.length) { caja.innerHTML = '<p>Agregá productos con el botón + y acá vas a ver cuánto subió tu compra.</p>'; return; }
    const i = en(menos(est.contra)), hoy = suma(ult), antes = suma(i), d = hoy - antes, ap = ids.map(p => [p, (prod[p][4][ult] - prod[p][4][i]) * est.lista[p]]).sort((a, b) => b[1] - a[1]);
    caja.innerHTML = `<p class="principal-l">Tu compra cuesta ahora</p><p class="principal">${plata(hoy)}</p>
      <div class="campo"><label for="ca-contra">Comparar con</label><select id="ca-contra">${[[12, 'hace 1 año'], [36, 'hace 3 años'], [60, 'hace 5 años'], [120, 'hace 10 años'], [999, 'el primer dato']].map(([k, t]) => `<option value="${k}"${k === est.contra ? ' selected' : ''}>${t} (${mes(M[en(menos(k))], { month: 'short', year: 'numeric' })})</option>`).join('')}</select></div>
      <p>En ${mes(M[i])} esa misma compra costaba <strong>${plata(antes)}</strong>. ${Math.abs(d) < 1 ? 'Cuesta casi lo mismo.' : `${d > 0 ? 'Subió' : 'Bajó'} <strong>${plata(Math.abs(d))}</strong>: ${pct(d / antes * 100)}.`}</p>
      ${d > 1 ? `<p>Con lo que gastabas entonces, hoy te alcanza para el <strong>${Math.round(antes / hoy * 100)}%</strong> de la compra.</p>` : ''}
      <div class="fe-lugar"><h3>Lo que más pesa en la diferencia</h3><ul>${ap.slice(0, 5).filter(x => Math.abs(x[1]) >= .01).map(([p, x]) => `<li><span>${NOMBRES[p][0]} <small>× ${est.lista[p]}</small></span><span>${x > 0 ? '+' : '−'}${plata(Math.abs(x))}</span></li>`).join('')}</ul></div>`;
  }
  function cambios() {
    const l = [...prod.keys()].filter(enLista).map(i => [i, cambio(prod[i], 12)]).sort((a, b) => b[1] - a[1]);
    const caja = (t, ps) => ps.length ? `<div><h3>${t}</h3><ul>${ps.map(([i, x]) => `<li><span>${NOMBRES[i][0]}</span><span>${pct(x)} <small>${plata(prod[i][4][ult])}</small></span></li>`).join('')}</ul></div>` : '';
    $('ca-cambios').innerHTML = caja('Subió', l.filter(x => x[1] >= 1).slice(0, 7)) + caja('Bajó', l.filter(x => x[1] <= -1).reverse().slice(0, 7));
    $('ca-titular').innerHTML = `En un año, de los ${l.length} productos que comparamos subieron <strong>${l.filter(x => x[1] >= 1).length}</strong> y bajaron <strong>${l.filter(x => x[1] <= -1).length}</strong>. Lo que más subió: ${NOMBRES[l[0][0]][0].toLowerCase()} (<strong>${pct(l[0][1])}</strong>).`;
  }
  const RANGOS = [[12, '1 año'], [60, '5 años'], [120, '10 años'], [999, 'Todo']];
  function grafico() {
    const caja = $('ca-grafico'), s = serie(est.ver), i0 = en(menos(est.rango)), l = []; for (let i = i0; i <= ult; i++) l.push([M[i], s[i]]);
    const W = Math.max(280, Math.min(caja.clientWidth - 38 || 700, 1100)), H = W < 500 ? 260 : 340, m = { a: 14, d: 14, b: 30, i: 66 }, ms = f => Date.parse(f + '-15T12:00:00Z'), t0 = ms(l[0][0]), t1 = ms(l[l.length - 1][0]);
    const v = l.map(x => x[1]), min = Math.min(...v), max = Math.max(...v), bruto = Math.max(max - min, max * .08) / 4, mag = 10 ** Math.floor(Math.log10(bruto)), paso = [1, 2, 2.5, 5, 10].map(x => x * mag).find(x => x >= bruto);
    const y0 = Math.floor(min / paso) * paso, y1 = Math.max(Math.ceil(max / paso) * paso, y0 + paso), X = f => m.i + (ms(f) - t0) / (t1 - t0) * (W - m.i - m.d), Y = n => H - m.b - (n - y0) / (y1 - y0) * (H - m.a - m.b);
    const eje = q => 'C$' + q.toLocaleString('en-US', { maximumFractionDigits: paso < .1 ? 3 : paso < 1 ? 2 : paso % 1 ? 1 : 0 });
    let g = ''; const n = W < 500 ? 3 : 5;
    for (let q = y0; q <= y1 + paso / 100; q += paso) g += `<line x1="${m.i}" x2="${W - m.d}" y1="${Y(q)}" y2="${Y(q)}" class="grilla"/><text x="${m.i - 8}" y="${Y(q) + 4}" text-anchor="end">${eje(q)}</text>`;
    for (let i = 0; i < n; i++) { const f = new Date(t0 + (t1 - t0) * i / (n - 1)).toISOString().slice(0, 7); g += `<text x="${X(f)}" y="${H - 8}" text-anchor="${i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}">${mes(f, { month: 'short', year: 'numeric' })}</text>`; }
    const d = l.map((x, i) => `${i ? 'L' : 'M'}${X(x[0]).toFixed(1)},${Y(x[1]).toFixed(1)}`).join(''), a = v[0], b = v[v.length - 1];
    caja.innerHTML = `<div class="chips" role="group" aria-label="Período">${RANGOS.map(([r, x]) => `<button type="button" data-rango="${r}" aria-pressed="${r === est.rango}">${x}</button>`).join('')}</div>
      <div class="lienzo"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Precio de ${nombre(est.ver)}: ${plata(a)} al empezar y ${plata(b)} en el último mes">${g}<path d="${d}" fill="none" stroke="#2fa9ae" stroke-width="2" stroke-linejoin="round"/><g class="cursor" visibility="hidden"><line y1="${m.a}" y2="${H - m.b}"/><circle r="5" fill="#2fa9ae"/></g></svg><div class="globo" hidden></div></div>
      <p>${mes(l[0][0]).replace(/^./, c => c.toUpperCase())}: ${plata(a)}. ${mes(M[ult]).replace(/^./, c => c.toUpperCase())}: <strong>${plata(b)}</strong> (${pct((b / a - 1) * 100)}).${max > b * 1.005 ? ` Lo más caro fue ${plata(max)}, en ${mes(l[v.indexOf(max)][0])}.` : ''}</p>`;
    const svg = caja.querySelector('svg'), cur = caja.querySelector('.cursor'), globo = caja.querySelector('.globo');
    const mover = e => {
      const r = svg.getBoundingClientRect(), t = t0 + ((e.clientX - r.left) * W / r.width - m.i) / (W - m.i - m.d) * (t1 - t0), x = l.reduce((p, q) => Math.abs(ms(q[0]) - t) < Math.abs(ms(p[0]) - t) ? q : p);
      cur.setAttribute('visibility', 'visible'); cur.children[0].setAttribute('x1', X(x[0])); cur.children[0].setAttribute('x2', X(x[0])); cur.children[1].setAttribute('cx', X(x[0])); cur.children[1].setAttribute('cy', Y(x[1]));
      globo.hidden = false; globo.innerHTML = `<strong>${mes(x[0])}</strong><span>${plata(x[1])}</span>`;
      const px = X(x[0]) * r.width / W; globo.style.top = '8px'; globo.style.left = Math.max(0, px > r.width / 2 ? px - globo.offsetWidth - 12 : px + 12) + 'px';
    };
    svg.addEventListener('pointermove', mover); svg.addEventListener('pointerdown', mover); svg.addEventListener('pointerleave', () => { cur.setAttribute('visibility', 'hidden'); globo.hidden = true; });
  }
  function tabla() {
    $('ca-tabla').innerHTML = `<details class="comparar"><summary>Ver los 53 productos en una tabla</summary><div class="tabla-ancha cotizaciones"><table><thead><tr>${['Producto', 'Medida', 'Por mes, 6 personas', 'Precio', 'En un año', 'En 5 años'].map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${prod.map((p, i) => `<tr><th scope="row">${NOMBRES[i][0]}</th><td>${NOMBRES[i][1]}</td><td>${p[2].toLocaleString('en-US')}</td><td>${plata(p[4][ult])}</td><td>${pct(cambio(p, 12))}</td><td>${pct(cambio(p, 60))}</td></tr>`).join('')}</tbody></table></div></details>`;
  }

  C.paginaCanastaNi = () => {
    C.fijarPais('ni');
    C.paginaTexto('../');
    fetch(BASE + 'canasta.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => {
      M = d.meses; prod = d.productos; tot = d.totales; ult = M.length - 1;
      try { Object.assign(est, JSON.parse(localStorage.getItem(CLAVE)) || {}); } catch (e) {}
      if (!GRUPOS[est.grupo]) est.grupo = 0;
      Object.keys(est.lista).forEach(k => { if (!prod[k]) delete est.lista[k]; });
      $('ca-fecha').textContent = `Precios de ${mes(M[ult])}, los últimos que publicó el INIDE`;
      $('ca-grupos').innerHTML = GRUPOS.map((g, i) => `<button type="button" class="sec" data-grupo="${i}" aria-pressed="${i === est.grupo}">${g[0]}</button>`).join('');
      $('ca-ver').innerHTML = `<option value="total">La canasta completa</option><option value="comida">Solo los alimentos</option>` + NOMBRES.map(([t, u], i) => `<option value="${i}">${t} (${u})</option>`).join('');
      $('ca-ver').value = est.ver; if (!$('ca-ver').value) $('ca-ver').value = est.ver = 'total';
      $('ca-panel').hidden = false;
      fichas(); lista(); total(); cambios(); grafico(); tabla();
    }).catch(() => { $('ca-fecha').textContent = 'No pudimos traer los precios. Probá de nuevo en unos minutos.'; });
    $('ca-ver').addEventListener('change', e => { est.ver = e.target.value; guardar(); grafico(); });
    $('ca-total').addEventListener('change', e => { if (e.target.id !== 'ca-contra') return; est.contra = +e.target.value; guardar(); total(); $('ca-contra').focus(); });
    document.querySelector('main').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const { grupo, mas, menos: quita, rango } = b.dataset, n = mas || quita;
      if (grupo) { est.grupo = +grupo; document.querySelectorAll('[data-grupo]').forEach(x => x.setAttribute('aria-pressed', x === b)); lista(); }
      else if (n) {
        const k = Math.min(99, (est.lista[n] || 0) + (mas ? 1 : -1)), clave = mas ? 'mas' : 'menos';
        if (k > 0) est.lista[n] = k; else delete est.lista[n];
        lista(); total();
        const igual = document.querySelector(`[data-${clave}="${n}"]`); // el foco sigue en el mismo botón
        if (igual) (igual.disabled ? igual.parentNode.querySelector('[data-mas]') : igual).focus();
      } else if (rango) { est.rango = +rango; grafico(); $('ca-grafico').querySelector(`[data-rango="${rango}"]`).focus(); }
      else if (b.id === 'ca-vaciar') { est.lista = {}; lista(); total(); }
      else if (b.id === 'ca-ejemplo') { est.lista = { ...EJEMPLO }; lista(); total(); }
      else return;
      guardar();
    });
    let ancho = innerWidth; addEventListener('resize', () => { if (innerWidth !== ancho && M) { ancho = innerWidth; grafico(); } });
  };
})();
