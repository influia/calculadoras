/* Página hn/feria-o-super.html: compara feria, mercado y supermercado, y muestra cómo cambió cada producto.
   Los datos los arma herramientas/canasta-hn.py (OBSAN-UNAH) y quedan en la rama "datos-hn". Usa los estilos de la feria de Chile. */
(function () {
  'use strict';
  const C = window.Calc, CLAVE = 'calc:feria-hn';
  const BASE = window.HONDURAS_DATOS || 'https://raw.githubusercontent.com/influia/calculadoras/datos-hn/';
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const L = n => 'L ' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const LUGARES = ['Feria', 'Mercado', 'Súper'], EN = ['la feria', 'el mercado', 'el súper'], COLORES = ['#f5b83d', '#4fc1c6', '#b9a4ff'];
  const GRUPOS = ['Carnes y huevos', 'Lácteos', 'Verduras y frutas', 'Granos, pan y pasta', 'Despensa'];
  /* La compra con la que se abre la página: [producto, cantidad] */
  const TIPICA = { 'Pollo entero': 5, 'Tajo de res': 2, 'Huevos medianos': 1, 'Leche en bolsa': 4, 'Mantequilla crema': 1, 'Queso fresco': 1, 'Cebolla amarilla': 2, Papa: 3, 'Tomate pera': 3, 'Plátano maduro': 6, 'Arroz a granel': 10, 'Frijol rojo': 5, 'Tortilla de maíz': 50, 'Aceite vegetal': 2, 'Azúcar blanca': 4, 'Café molido': 1 };
  let prod = [], serie = [], est = { grupo: 0, lista: { ...TIPICA }, ejemplo: true, ver: 'Frijol rojo' };

  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(est)); } catch (e) {} };
  const barato = p => p.reduce((m, x, i) => x && (m < 0 || x < p[m]) ? i : m, -1);
  const medida = u => u === 'unidad' ? 'cada uno' : /^\d/.test(u) ? u : (/^(libra|bolsa)/.test(u) ? 'la ' : 'el ') + u;
  const fecha = (s, o) => new Date(s + 'T12:00:00').toLocaleDateString('es-HN', o);
  const mediana = l => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

  function lista() {
    $('fe-lista').innerHTML = prod.filter(p => p.g === est.grupo).map(p => {
      const m = barato(p.p), k = est.lista[p.n] || 0;
      return `<li><span class="ga-n">${esc(p.n)} <small>${medida(p.u)}</small></span><span class="ch-cant"><button type="button" class="sec" data-menos="${esc(p.n)}" aria-label="Quitar ${esc(p.n)}"${k ? '' : ' disabled'}>−</button><b>${k}</b><button type="button" class="sec" data-mas="${esc(p.n)}" aria-label="Agregar ${esc(p.n)}">+</button></span>
        <span class="fe-precios">${p.p.map((x, i) => x ? `<span${i === m ? ' class="gana"' : ''}>${LUGARES[i]} <b>${L(x)}</b></span>` : '').join('')}</span></li>`;
    }).join('');
  }
  function total() {
    const l = prod.filter(p => est.lista[p.n]), sin = Object.keys(est.lista).filter(n => est.lista[n] && !prod.some(p => p.n === n));
    $('fe-cuenta').textContent = l.length ? `(${l.length === 1 ? '1 producto' : `${l.length} productos`})` : '';
    $('fe-atajo').hidden = !l.length;
    if (!l.length) { $('fe-total').innerHTML = '<p>Agregá productos con el botón + y acá vas a ver dónde comprar cada cosa.</p>'; return; }
    const lugares = LUGARES.map(() => []);
    l.forEach(p => lugares[barato(p.p)].push(p));
    const suma = (ps, i) => ps.reduce((t, p) => t + p.p[i] * est.lista[p.n], 0), mejor = lugares.reduce((t, ps, i) => t + suma(ps, i), 0);
    /* Todo en un solo lugar: solo cuentan los que tienen precio de todo */
    const enteros = LUGARES.map((x, i) => [i, l.every(p => p.p[i]) ? suma(l, i) : 0]).filter(x => x[1]).sort((a, b) => a[1] - b[1]), faltan = LUGARES.map((x, i) => [i, l.filter(p => !p.p[i]).length]).filter(x => x[1]);
    const [uno, solo] = enteros[0], dif = solo - mejor;
    $('fe-atajo').innerHTML = `Tu compra: <strong>${L(mejor)}</strong>${dif >= 1 ? `, ${L(dif)} menos que todo en ${EN[uno]}` : ''}. <span>Ver dónde comprar</span>`;
    const usados = lugares.map((ps, i) => ps.length ? i : -1).filter(i => i >= 0).sort((a, b) => suma(lugares[b], b) - suma(lugares[a], a));
    const cant = p => p.u === 'libra' ? `${est.lista[p.n]} lb` : p.u === 'unidad' ? `${est.lista[p.n]}` : `${est.lista[p.n]} × ${p.u}`;
    $('fe-total').innerHTML = `<p class="principal-l">${dif >= .01 ? 'Comprando cada cosa donde cuesta menos' : `Todo en ${EN[uno]}`}</p><p class="principal">${L(mejor)}</p>`
      + `<ul class="filas">${enteros.map(([i, s]) => `<li><span>Todo en ${EN[i]}</span><strong>${L(s)}</strong></li>`).join('')}</ul>`
      + faltan.map(([i, n]) => `<p class="aviso">No hay precio de ${n === 1 ? 'un producto' : `${n} productos`} en ${EN[i]}, y por eso no sumamos todo ahí.</p>`).join('')
      + (dif >= 1 ? `<p>Repartiendo la compra gastás <strong>${L(dif)}</strong> menos que comprando todo en ${EN[uno]}: ${(dif / solo * 100).toFixed(dif / solo < 0.095 ? 1 : 0)}% de ahorro. Fijate si te compensa el pasaje.</p>` : '<p>Para esta lista no hace falta ir a otro lugar.</p>')
      + usados.map(i => `<div class="fe-lugar"><h3>En ${EN[i]} <strong>${L(suma(lugares[i], i))}</strong></h3><ul>${lugares[i].map(p => `<li><span>${esc(p.n)} <small>${cant(p)}</small></span><span>${L(p.p[i] * est.lista[p.n])}</span></li>`).join('')}</ul></div>`).join('')
      + (sin.length && !est.ejemplo ? `<p class="aviso">Sin precio para comparar ahora: ${sin.map(esc).join(', ')}.</p>` : '');
  }
  function titular() {
    const gana = i => prod.filter(p => barato(p.p) === i).length, mas = Math.round((mediana(prod.map(p => p.p[2] / Math.min(p.p[0], p.p[1]))) - 1) * 100);
    $('fe-titular').innerHTML = `De ${prod.length} productos, el precio más bajo está en la feria en <strong>${gana(0)}</strong>, en el mercado en <strong>${gana(1)}</strong> y en el súper en <strong>${gana(2)}</strong>.${mas > 2 ? ` La diferencia típica del súper es de <strong>${mas}% más</strong> que en el mejor de los otros dos.` : ''}`;
  }
  /* Contra la fecha publicada más cercana a un año atrás, con el promedio de los tres lugares */
  function cambios() {
    const ult = serie[serie.length - 1], meta = Date.parse(ult[0]) - 365 * 864e5, a = serie.reduce((m, s) => Math.abs(Date.parse(s[0]) - meta) < Math.abs(Date.parse(m[0]) - meta) ? s : m);
    if (Math.abs(Date.parse(a[0]) - meta) > 45 * 864e5) return;
    const med = p => (p[0] + p[1] + p[2]) / 3, l = prod.filter(p => a[1][p.n]).map(p => ({ p, c: Math.round((med(p.p) / med(a[1][p.n]) - 1) * 100) })).sort((x, y) => x.c - y.c), bajan = l.filter(x => x.c <= -4).slice(0, 6), suben = l.filter(x => x.c >= 4).reverse().slice(0, 6);
    const caja = (t, xs) => xs.length ? `<div><h3>${t}</h3><ul>${xs.map(({ p, c }) => `<li><span>${esc(p.n)}</span><span>${c > 0 ? '+' : '−'}${Math.abs(c)}% <small>${L(med(p.p))} ${medida(p.u)}</small></span></li>`).join('')}</ul></div>` : '';
    $('fe-cambios').hidden = !(bajan.length || suben.length);
    $('fe-cambios-n').textContent = `Promedio de los tres lugares, contra el ${fecha(a[0], { day: 'numeric', month: 'long', year: 'numeric' })}.`;
    $('fe-cambios-caja').innerHTML = caja('Subió', suben) + caja('Bajó', bajan);
  }
  function evolucion() {
    const h = serie.filter(s => s[1][est.ver]), p = prod.find(x => x.n === est.ver), v = [0, 1, 2].map(i => h.map(s => s[1][est.ver][i])), tod = v.flat(), min = Math.min(...tod), max = Math.max(...tod), W = Math.max(280, Math.min($('fe-evolucion').clientWidth - 38 || 700, 1000)), H = W < 500 ? 240 : 300, ms = f => Date.parse(f), t0 = ms(h[0][0]), t1 = ms(h[h.length - 1][0]);
    const bruto = Math.max(max - min, max * .08) / 4, mag = 10 ** Math.floor(Math.log10(bruto)), paso = [1, 2, 2.5, 5, 10].map(x => x * mag).find(x => x >= bruto), y0 = Math.floor(min / paso) * paso, y1 = Math.max(Math.ceil(max / paso) * paso, y0 + paso), X = f => 58 + (ms(f) - t0) / (t1 - t0) * (W - 70), Y = n => H - 30 - (n - y0) / (y1 - y0) * (H - 44), n = W < 500 ? 3 : 5;
    let g = '';
    for (let q = y0; q <= y1 + paso / 100; q += paso) g += `<line x1="58" x2="${W - 12}" y1="${Y(q)}" y2="${Y(q)}" class="grilla"/><text x="50" y="${Y(q) + 4}" text-anchor="end">L ${q.toFixed(paso < 1 ? 1 : 0)}</text>`;
    for (let i = 0; i < n; i++) { const f = new Date(t0 + (t1 - t0) * i / (n - 1)).toISOString().slice(0, 10); g += `<text x="${X(f)}" y="${H - 8}" text-anchor="${i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}">${fecha(f, { month: 'short', year: 'numeric' })}</text>`; }
    $('fe-evolucion').innerHTML = `<p class="hn-leyenda">${LUGARES.map((x, i) => `<span><i style="background:${COLORES[i]}"></i>${x} <b>${L(p.p[i])}</b></span>`).join('')}</p>
      <div class="lienzo"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Precio de ${esc(est.ver)} en la feria, el mercado y el súper desde ${fecha(h[0][0], { month: 'long', year: 'numeric' })}">${g}${v.map((y, i) => `<polyline points="${h.map((s, j) => X(s[0]).toFixed(1) + ',' + Y(y[j]).toFixed(1)).join(' ')}" fill="none" stroke="${COLORES[i]}" stroke-width="2.5" stroke-linejoin="round"/>`).join('')}</svg></div>
      <details class="comparar"><summary>Ver las fechas en una tabla</summary><div class="tabla-ancha cotizaciones"><table><thead><tr><th scope="col">Fecha</th>${LUGARES.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${[...h].reverse().map(s => `<tr><th scope="row">${fecha(s[0], { day: 'numeric', month: 'short', year: 'numeric' })}</th>${s[1][est.ver].map(x => `<td>${L(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
  }

  C.paginaFeriaHn = () => {
    C.fijarPais('hn');
    C.paginaTexto('../');
    fetch(BASE + 'canasta.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => {
      try { Object.assign(est, JSON.parse(localStorage.getItem(CLAVE)) || {}); } catch (e) {}
      if (!GRUPOS[est.grupo]) est.grupo = 0;
      prod = d.productos.map(p => ({ n: p[0], u: p[1], g: p[2], p: p.slice(3, 6) })); serie = d.serie;
      if (!prod.some(p => p.n === est.ver)) est.ver = prod[0].n;
      const vieja = Date.now() - new Date(d.fecha + 'T12:00:00') > 45 * 864e5;
      $('fe-fecha').textContent = `Precios promedio al ${fecha(d.fecha, { day: 'numeric', month: 'long', year: 'numeric' })}${vieja ? '. Todavía no se publicaron otros más nuevos' : ', los últimos publicados'}`;
      $('fe-ver').innerHTML = GRUPOS.map((g, i) => `<optgroup label="${g}">${prod.filter(p => p.g === i).map(p => `<option${p.n === est.ver ? ' selected' : ''}>${esc(p.n)}</option>`).join('')}</optgroup>`).join('');
      $('fe-grupos').innerHTML = GRUPOS.map((g, i) => `<button type="button" class="sec" data-grupo="${i}" aria-pressed="${i === est.grupo}">${g}</button>`).join('');
      $('fe-panel').hidden = false;
      lista(); total(); cambios(); titular(); evolucion();
    }).catch(() => { $('fe-fecha').textContent = 'No pudimos traer los precios. Probá de nuevo en unos minutos.'; });

    $('fe-ver').addEventListener('change', e => { est.ver = e.target.value; evolucion(); guardar(); });
    let ancho = innerWidth; addEventListener('resize', () => { if (innerWidth !== ancho && serie.length) { ancho = innerWidth; evolucion(); } });
    document.querySelector('main').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const { grupo, mas, menos } = b.dataset, n = mas || menos;
      if (grupo) { est.grupo = +grupo; document.querySelectorAll('[data-grupo]').forEach(x => x.setAttribute('aria-pressed', x === b)); lista(); }
      else if (n) {
        const k = Math.min(200, (est.lista[n] || 0) + (mas ? 1 : -1)), clave = mas ? 'mas' : 'menos';
        if (k > 0) est.lista[n] = k; else delete est.lista[n];
        est.ejemplo = false; lista(); total();
        const igual = [...document.querySelectorAll(`[data-${clave}]`)].find(x => x.dataset[clave] === n); // el foco sigue en el mismo botón
        if (igual) (igual.disabled ? igual.parentNode.querySelector('[data-mas]') : igual).focus();
      } else if (b.id === 'fe-vaciar') { est.lista = {}; est.ejemplo = false; lista(); total(); }
      else if (b.id === 'fe-tipica') { est.lista = { ...TIPICA }; est.ejemplo = true; lista(); total(); }
      else return;
      guardar();
    });
  };
})();
