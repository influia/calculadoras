/* Página do/colmado-o-super.html: compara supermercado, mercado popular y colmado.
   Los datos los arma herramientas/mercado-do.py (MICM) y quedan en la rama "datos-do". Usa los estilos de la feria de Chile. */
(function () {
  'use strict';
  const C = window.Calc, CLAVE = 'calc:colmado-do';
  const BASE = window.DOMINICANA_DATOS || 'https://raw.githubusercontent.com/influia/calculadoras/datos-do/';
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pesos = n => 'RD$' + Math.round(n).toLocaleString('en-US');
  const LUGARES = ['Súper', 'Mercado', 'Colmado'], EN = ['el súper', 'el mercado', 'el colmado'];
  const GRUPOS = ['Víveres y vegetales', 'Frutas', 'Carnes y pescados', 'Arroz y granos', 'Huevos y lácteos', 'Despensa'];
  /* La compra con la que se abre la página: [producto, cantidad] */
  const TIPICA = { 'Arroz selecto': 10, 'Habichuelas rojas': 2, 'Pollo fresco': 5, 'Huevos económicos': 1, 'Plátano verde': 10, Papa: 3, 'Cebolla roja': 2, 'Ajo importado': 1, 'Aceite de soya Crisol': 2, 'Azúcar crema': 3, 'Leche líquida Listamilk': 2, 'Salami Induveca de mallita': 1, 'Café Santo Domingo': 5, 'Espaguetis Milano': 2 };
  let prod = [], est = { grupo: 0, lista: { ...TIPICA }, ejemplo: true };

  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(est)); } catch (e) {} };
  const barato = p => p.reduce((m, x, i) => x && (m < 0 || x < p[m]) ? i : m, -1);
  const medida = u => u === 'unidad' ? 'cada uno' : /^\d/.test(u) ? u : (/^(libra|lata|funda|botella|tableta)/.test(u) ? 'la ' : 'el ') + u;
  const fecha = (s, o) => new Date(s + 'T12:00:00').toLocaleDateString('es-DO', o);
  const mediana = l => { const s = [...l].sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };

  function lista() {
    $('fe-lista').innerHTML = prod.filter(p => p.g === est.grupo).map(p => {
      const m = barato(p.p), k = est.lista[p.n] || 0;
      return `<li><span class="ga-n">${esc(p.n)} <small>${medida(p.u)}</small></span><span class="ch-cant"><button type="button" class="sec" data-menos="${esc(p.n)}" aria-label="Quitar ${esc(p.n)}"${k ? '' : ' disabled'}>−</button><b>${k}</b><button type="button" class="sec" data-mas="${esc(p.n)}" aria-label="Agregar ${esc(p.n)}">+</button></span>
        <span class="fe-precios">${p.p.map((x, i) => x ? `<span${i === m ? ' class="gana"' : ''}>${LUGARES[i]} <b>${pesos(x)}</b>${p.v[i] ? ` (${fecha(p.v[i], { month: 'long' })})` : ''}</span>` : '').join('')}</span></li>`;
    }).join('');
  }
  function total() {
    const l = prod.filter(p => est.lista[p.n]), sin = Object.keys(est.lista).filter(n => est.lista[n] && !prod.some(p => p.n === n));
    $('fe-cuenta').textContent = l.length ? `(${l.length === 1 ? '1 producto' : `${l.length} productos`})` : '';
    $('fe-atajo').hidden = !l.length;
    if (!l.length) { $('fe-total').innerHTML = '<p>Agrega productos con el botón + y aquí verás dónde comprar cada cosa.</p>'; return; }
    const lugares = LUGARES.map(() => []);
    l.forEach(p => lugares[barato(p.p)].push(p));
    const suma = (ps, i) => ps.reduce((t, p) => t + p.p[i] * est.lista[p.n], 0), mejor = lugares.reduce((t, ps, i) => t + suma(ps, i), 0);
    /* Todo en un solo lugar: solo cuentan los que tienen precio de todo */
    const enteros = LUGARES.map((x, i) => [i, l.every(p => p.p[i]) ? suma(l, i) : 0]).filter(x => x[1]).sort((a, b) => a[1] - b[1]), faltan = LUGARES.map((x, i) => [i, l.filter(p => !p.p[i]).length]).filter(x => x[1]);
    const [uno, solo] = enteros[0], dif = solo - mejor;
    $('fe-atajo').innerHTML = `Tu compra: <strong>${pesos(mejor)}</strong>${dif >= 1 ? `, ${pesos(dif)} menos que todo en ${EN[uno]}` : ''}. <span>Ver dónde comprar</span>`;
    const usados = lugares.map((ps, i) => ps.length ? i : -1).filter(i => i >= 0).sort((a, b) => suma(lugares[b], b) - suma(lugares[a], a));
    const cant = p => p.u === 'libra' ? `${est.lista[p.n]} lb` : p.u === 'unidad' ? `${est.lista[p.n]}` : `${est.lista[p.n]} × ${p.u}`;
    $('fe-total').innerHTML = `<p class="principal-l">${dif >= 1 ? 'Comprando cada cosa donde cuesta menos' : `Todo en ${EN[uno]}`}</p><p class="principal">${pesos(mejor)}</p>`
      + `<ul class="filas">${enteros.map(([i, s]) => `<li><span>Todo en ${EN[i]}</span><strong>${pesos(s)}</strong></li>`).join('')}</ul>`
      + faltan.map(([i, n]) => `<p class="aviso">No hay precio de ${n === 1 ? 'un producto' : `${n} productos`} en ${EN[i]}, y por eso no sumamos todo ahí.</p>`).join('')
      + (dif >= 1 ? `<p>Repartiendo la compra gastas <strong>${pesos(dif)}</strong> menos que comprando todo en ${EN[uno]}: ${(dif / solo * 100).toFixed(dif / solo < 0.095 ? 1 : 0)}% de ahorro. Fíjate si te compensa el pasaje.</p>` : '<p>Para esta lista no hace falta ir a otro lugar.</p>')
      + usados.map(i => `<div class="fe-lugar"><h3>En ${EN[i]} <strong>${pesos(suma(lugares[i], i))}</strong></h3><ul>${lugares[i].map(p => `<li><span>${esc(p.n)} <small>${cant(p)}</small></span><span>${pesos(p.p[i] * est.lista[p.n])}</span></li>`).join('')}</ul></div>`).join('')
      + (sin.length && !est.ejemplo ? `<p class="aviso">Sin precio para comparar ahora: ${sin.map(esc).join(', ')}.</p>` : '');
  }
  function titular() {
    const gana = i => prod.filter(p => barato(p.p) === i).length, con = prod.filter(p => p.p[2]), mas = Math.round((mediana(con.map(p => p.p[2] / Math.min(...p.p.slice(0, 2).filter(Boolean)))) - 1) * 100);
    $('fe-titular').innerHTML = `De ${prod.length} productos, el más barato está en el mercado en <strong>${gana(1)}</strong>, en el súper en <strong>${gana(0)}</strong> y en el colmado en <strong>${gana(2)}</strong>.${mas > 2 ? ` La diferencia típica de comprar en el colmado es de <strong>${mas}% más</strong> que en el mejor de los otros dos.` : ''}`;
  }
  function cambios() {
    const l = prod.filter(p => p.c !== null).sort((a, b) => a.c - b.c), bajan = l.filter(p => p.c <= -8).slice(0, 6), suben = l.filter(p => p.c >= 8).reverse().slice(0, 6);
    const caja = (t, ps) => ps.length ? `<div><h3>${t}</h3><ul>${ps.map(p => `<li><span>${esc(p.n)}</span><span>${p.c > 0 ? '+' : '−'}${Math.abs(p.c)}% <small>${pesos(p.p[0])} ${medida(p.u)}</small></span></li>`).join('')}</ul></div>` : '';
    $('fe-cambios').hidden = !(bajan.length || suben.length);
    $('fe-cambios-caja').innerHTML = caja('Bajó', bajan) + caja('Subió', suben);
  }

  C.paginaColmado = () => {
    C.fijarPais('do');
    C.paginaTexto('../');
    fetch(BASE + 'mercado.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => {
      try { Object.assign(est, JSON.parse(localStorage.getItem(CLAVE)) || {}); } catch (e) {}
      if (!GRUPOS[est.grupo]) est.grupo = 0;
      prod = d.productos.map(p => ({ n: p[0], u: p[1], g: p[2], p: p.slice(3, 6), c: p[6], v: Object.fromEntries(p[7]) }));
      const [a, b] = d.semanas, vieja = Date.now() - new Date(b + 'T12:00:00') > 60 * 864e5;
      $('fe-fecha').textContent = `Precios promedio del ${fecha(a, { day: 'numeric', month: 'long' })} al ${fecha(b, { day: 'numeric', month: 'long', year: 'numeric' })}${vieja ? '. El ministerio todavía no publica otros más nuevos' : ', los últimos que publicó el ministerio'}`;
      $('fe-grupos').innerHTML = GRUPOS.map((g, i) => `<button type="button" class="sec" data-grupo="${i}" aria-pressed="${i === est.grupo}">${g}</button>`).join('');
      $('fe-panel').hidden = false;
      lista(); total(); cambios(); titular();
    }).catch(() => { $('fe-fecha').textContent = 'No pudimos traer los precios. Intenta de nuevo en unos minutos.'; });

    document.querySelector('main').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const { grupo, mas, menos } = b.dataset, n = mas || menos;
      if (grupo) { est.grupo = +grupo; document.querySelectorAll('[data-grupo]').forEach(x => x.setAttribute('aria-pressed', x === b)); lista(); }
      else if (n) {
        const k = Math.min(99, (est.lista[n] || 0) + (mas ? 1 : -1)), clave = mas ? 'mas' : 'menos';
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
