/* Páginas ar/changuito.html y mx/super.html: comparan la misma compra en los supermercados de una zona.
   Los datos los arman herramientas/changuito.py (cada día, rama "datos") y herramientas/super-mx.py (cada mes, rama "datos-mx"). */
(function () {
  'use strict';
  const C = window.Calc, REPO = 'https://raw.githubusercontent.com/influia/calculadoras/';
  /* Lo que cambia de un país a otro: datos, moneda y textos */
  const PAISES = {
    ar: {
      clave: 'calc:changuito', base: window.CHANGUITO_DATOS || REPO + 'datos/', locale: 'es-AR', zona: 'GBA', prefijo: '$\u00a0', dec: 0, pct: ' ',
      vacia: 'Todavía no hay nada. Buscá un producto o elegí una lista armada.', suma: 'Sumá productos y acá vas a ver dónde sale menos.', pocos: 'En esta zona no hay precios suficientes de estos productos. Probá con otros o cambiá la zona.',
      menosEn: 'Sale menos en', donde: 'Donde sale menos', noFigura: 'No figura acá. Usamos el promedio de los demás.', toca: 'Tocá un supermercado para ver producto por producto.', cuesta: 'cuesta',
      optimo: (a, b, t) => `Si compraras cada producto donde está más barato, gastarías <strong>${a}</strong>: ${b} menos que en ${t}.`, mas: n => `Hay ${n} más. Escribí la marca o el tamaño para encontrarlo.`,
      nada: 'No lo encontramos en esta zona. Probá con menos palabras, por ejemplo «yerba 1kg».', error: 'No pudimos traer los precios. Probá de nuevo en unos minutos.', titulo: 'Mi changuito en Todacuenta',
      fecha: (c, f) => `Precios del ${f.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' })}${Date.now() - f > 4 * 864e5 ? '. El Estado todavía no publicó otros más nuevos' : ''}`
    },
    mx: {
      clave: 'calc:super-mx', base: (window.MEXICO_DATOS || REPO + 'datos-mx/') + 'super/', locale: 'es-MX', zona: 'ciudad-de-mexico', prefijo: '$', dec: 2, pct: '',
      vacia: 'Todavía no hay nada. Busca un producto o elige una lista armada.', suma: 'Agrega productos y aquí verás dónde cuesta menos.', pocos: 'En esta ciudad no hay precios suficientes de estos productos. Prueba con otros o cambia la ciudad.',
      menosEn: 'Cuesta menos en', donde: 'Donde cuesta menos', noFigura: 'Sin precio aquí. Usamos el promedio de los demás.', toca: 'Toca un supermercado para ver producto por producto.', cuesta: 'costaba',
      optimo: (a, b, t) => `Si compraras cada producto donde está más barato, gastarías <strong>${a}</strong>: ${b} menos que en ${t}.`, mas: n => `Hay ${n} más. Escribe la marca o el tamaño para encontrarlo.`,
      nada: 'No lo encontramos en esta ciudad. Prueba con menos palabras, por ejemplo «frijol negro».', error: 'No pudimos traer los precios. Intenta de nuevo en unos minutos.', titulo: 'Mi lista del súper en Todacuenta',
      fecha: (c, f) => `Precios que Profeco registró hasta ${f.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' })}, los últimos que publicó`
    }
  };
  let P = PAISES.ar;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pesos = n => P.prefijo + n.toLocaleString(P.locale, { minimumFractionDigits: P.dec, maximumFractionDigits: P.dec });
  const normal = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const cuantos = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
  const leer = () => { try { return JSON.parse(localStorage.getItem(P.clave)) || {}; } catch (e) { return {}; } };
  const pedir = n => fetch(P.base + n).then(r => { if (!r.ok) throw new Error(n + ' ' + r.status); return r.json(); });

  let cat, zona, lugar = {}, buscables = [], pedido = 0;
  let est = { zona: 'GBA', lista: {}, ofertas: false }; // lista: { código de barras: cantidad }

  function guardar() { try { localStorage.setItem(P.clave, JSON.stringify(est)); } catch (e) {} }
  /* Lista compartida en la dirección: #z=GBA&l=779….2,779….1 */
  function deLaDireccion() {
    const q = new URLSearchParams(location.hash.slice(1)), l = {};
    (q.get('l') || '').split(',').forEach(x => { const [e, n] = x.split('.'); if (e in lugar) l[e] = Math.min(99, Math.max(1, parseInt(n, 10) || 1)); });
    return Object.keys(l).length ? { zona: q.get('z'), lista: l } : null;
  }
  const canasta = id => Object.fromEntries((cat.canastas.find(c => c.id === id) || cat.canastas[0]).productos);

  /* Precio de un producto en una tienda, con la oferta si se pidió */
  function precio(t, i) {
    const p = t.precios[i], o = p && est.ofertas && t.ofertas[i];
    return o ? o[0] : p;
  }
  function comparar() {
    const items = Object.entries(est.lista).map(([e, n]) => ({ e, n, i: lugar[e], nombre: cat.productos[lugar[e]][1] }));
    items.forEach(x => {
      const l = zona.tiendas.map(t => precio(t, x.i)).filter(Boolean);
      x.min = l.length ? Math.min(...l) : 0;
      x.medio = l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0;
    });
    const hay = items.filter(x => x.min), sin = items.filter(x => !x.min);
    const filas = zona.tiendas.map(t => {
      const faltan = hay.filter(x => !precio(t, x.i));
      const propio = hay.reduce((s, x) => s + precio(t, x.i) * x.n, 0);
      return { t, faltan, propio, total: propio + faltan.reduce((s, x) => s + x.medio * x.n, 0) };
    });
    // Si le falta más de un tercio de la lista, compararla sería inventar
    const sirven = filas.filter(f => f.faltan.length * 3 <= hay.length).sort((a, b) => a.total - b.total);
    return { hay, sin, sirven, afuera: filas.filter(f => !sirven.includes(f)), optimo: hay.reduce((s, x) => s + x.min * x.n, 0) };
  }

  function pintarLista() {
    const l = Object.entries(est.lista);
    $('ch-lista').innerHTML = l.length ? l.map(([e, n]) => {
      const m = esc(cat.productos[lugar[e]][1]);
      return `<li><span>${m}</span><span class="ch-cant"><button type="button" class="sec" data-menos="${e}" aria-label="${n > 1 ? 'Uno menos de' : 'Sacar'} ${m}">${n > 1 ? '−' : '×'}</button><b>${n}</b><button type="button" class="sec" data-mas="${e}" aria-label="Uno más de ${m}">+</button></span></li>`;
    }).join('') : `<li class="aviso">${P.vacia}</li>`;
    $('ch-vaciar').hidden = !l.length;
    $('ch-cuenta').textContent = l.length ? `(${cuantos(l.length, 'producto', 'productos')})` : '';
  }

  function pintarResultado() {
    const caja = $('ch-resultado');
    if (!zona) return;
    $('ch-atajo').hidden = true;
    if (!Object.keys(est.lista).length) { caja.innerHTML = `<p>${P.suma}</p>`; $('ch-compartir').hidden = true; return; }
    const { hay, sin, sirven, afuera, optimo } = comparar();
    $('ch-compartir').hidden = false;
    if (!hay.length || !sirven.length) { caja.innerHTML = `<p>${P.pocos}</p>`; return; }
    const a = sirven[0], z = sirven[sirven.length - 1], dif = z.total - a.total;
    $('ch-atajo').hidden = false; // en el celular el resultado queda abajo de la lista
    $('ch-atajo').innerHTML = `${P.menosEn} <strong>${esc(a.t.nombre)}</strong>: ${a.faltan.length ? '≈\u00a0' : ''}${pesos(a.total)} <span>Ver todos ↓</span>`;
    const detalle = f => `<div class="tabla-ancha"><table><thead><tr><th scope="col">Producto</th><th scope="col">Precio</th></tr></thead><tbody>${hay.map(x => {
      const p = precio(f.t, x.i), o = f.t.ofertas[x.i], usa = o && est.ofertas;
      const nota = !p ? P.noFigura : o ? (usa ? `Oferta. Precio de lista: ${pesos(f.t.precios[x.i])}. ` : `En oferta a ${pesos(o[0])}. `) + zona.leyendas[o[1]] : p === x.min && sirven.length > 1 ? 'El más barato de la zona' : '';
      return `<tr><th scope="row">${esc(x.nombre)}${x.n > 1 ? ` × ${x.n}` : ''}${nota ? `<small>${esc(nota)}</small>` : ''}</th><td>${p ? pesos(p * x.n) : '≈\u00a0' + pesos(x.medio * x.n)}</td></tr>`;
    }).join('')}</tbody></table></div>`;
    caja.innerHTML = `<p class="principal-l">${P.donde}</p><p class="principal">${esc(a.t.nombre)}</p><p class="ch-total">${a.faltan.length ? '≈\u00a0' : ''}${pesos(a.total)}</p>
      ${sirven.length > 1 && dif >= 1 ? `<p>Son <strong>${pesos(dif)} menos</strong> que en ${esc(z.t.nombre)}, el más caro para esta compra.</p>` : ''}
      <ol class="ch-ranking">${sirven.map((f, k) => `<li><details${k ? '' : ' class="primero"'}><summary><span class="ch-n">${esc(f.t.nombre)}</span><span class="ch-p">${f.faltan.length ? '≈\u00a0' : ''}${pesos(f.total)}</span><span class="ch-b"><i style="width:${(f.total / z.total * 100).toFixed(1)}%"></i></span><small>${k ? `${pesos(f.total - a.total)} más` : 'El más barato'}${f.faltan.length ? ` · ${f.faltan.length === 1 ? 'falta' : 'faltan'} ${cuantos(f.faltan.length, 'producto', 'productos')}` : ''} · ${cuantos(f.t.sucursales, 'sucursal', 'sucursales')}</small></summary>${detalle(f)}</details></li>`).join('')}</ol>
      <p class="aviso">${P.toca}${sirven.some(f => f.faltan.length) ? ' El signo ≈ indica que falta algún producto y sumamos lo que cuesta en promedio en los demás.' : ''}</p>
      ${sirven.some(f => f.t.id === 'maxi') ? '<p class="aviso">Carrefour Maxi es mayorista: puede pedir que lleves varias unidades para darte ese precio.</p>' : ''}
      ${sirven.length > 1 && a.total - optimo >= 1 ? `<p class="diferencia">${P.optimo(pesos(optimo), pesos(a.total - optimo), esc(a.t.nombre))}</p>` : ''}
      ${afuera.length ? `<p class="aviso">No comparamos ${esc(afuera.map(f => f.t.nombre).join(', '))}: le falta más de un tercio de tu lista.</p>` : ''}
      ${sin.length ? `<p class="aviso">Sin precio en esta zona: ${esc(sin.map(x => x.nombre).join(', '))}.</p>` : ''}`;
  }

  function buscar() {
    const q = normal($('ch-buscar').value.trim()), caja = $('ch-hallados');
    if (q.length < 2) { caja.innerHTML = ''; return; }
    const pal = q.split(/\s+/), l = [];
    // Primero los que están en más supermercados y tienen lo buscado cerca del principio: «leche» antes que «dulce de leche»
    const lejos = i => Math.max(0, buscables[i].split(' ').findIndex(w => w.startsWith(pal[0])) - 2); // 2: suele ir la marca adelante
    const da = i => zona && zona.tiendas.filter(t => t.precios[i]).length;
    for (let i = 0; i < buscables.length; i++) if (pal.every(p => (' ' + buscables[i]).includes(' ' + p))) { const n = da(i); if (n !== 0) l.push([i, (n || 0) - 2 * lejos(i)]); }
    l.sort((a, b) => b[1] - a[1]);
    caja.innerHTML = l.length ? l.slice(0, 12).map(([i]) => {
      const [e, m] = cat.productos[i], p = zona ? zona.tiendas.map(t => precio(t, i)).filter(Boolean) : [];
      return `<li><button type="button" class="sec" data-sumar="${e}"><span>${esc(m)}</span><small>${p.length ? 'desde ' + pesos(Math.min(...p)) : ''}</small><b aria-hidden="true">${est.lista[e] ? '✓' : '+'}</b></button></li>`;
    }).join('') + (l.length > 12 ? `<li class="aviso">${P.mas(l.length - 12)}</li>` : '') : `<li class="aviso">${P.nada}</li>`;
  }

  function evolucion() {
    const h = cat.historia; if (h.length < 2) return;
    const u = h[h.length - 1], p = h[0], dia = f => new Date(f + 'T12:00:00').toLocaleDateString(P.locale, { day: 'numeric', month: 'long' });
    const pct = (u[1] / p[1] - 1) * 100, max = Math.max(...h.map(x => x[1])), min = Math.min(...h.map(x => x[1])), alto = Math.max(max - min, max * 0.06); // una variación chica se tiene que ver chica
    const t0 = Date.parse(p[0]), ancho = (Date.parse(u[0]) - t0) || 1;
    const pts = h.map(x => `${(10 + (Date.parse(x[0]) - t0) / ancho * 580).toFixed(1)},${(60 - (x[1] - (max + min) / 2) / alto * 90).toFixed(1)}`);
    $('ch-evolucion').hidden = false;
    $('ch-evolucion-caja').innerHTML = `<p>La <strong>compra de la semana</strong> ${P.cuesta} en promedio <strong>${pesos(u[1])}</strong> en todo el país. ${Math.abs(pct) < 0.05 ? 'Está igual' : `${pct > 0 ? 'Subió' : 'Bajó'} ${Math.abs(pct).toLocaleString(P.locale, { maximumFractionDigits: 1 })}${P.pct}%`} desde el ${dia(p[0])}.</p>
      <svg viewBox="0 0 600 120" role="img" aria-label="De ${pesos(p[1])} el ${dia(p[0])} a ${pesos(u[1])} el ${dia(u[0])}"><polyline points="${pts.join(' ')}" fill="none" stroke="#4fc1c6" stroke-width="3" stroke-linejoin="round"/><circle cx="${pts[pts.length - 1].split(',')[0]}" cy="${pts[pts.length - 1].split(',')[1]}" r="5" fill="#f7e463"/></svg>
      <p class="leyenda"><span>${dia(p[0])}: ${pesos(p[1])}</span><span>${dia(u[0])}: ${pesos(u[1])}</span></p>`;
  }

  function cambio() { guardar(); pintarLista(); pintarResultado(); buscar(); }
  function cargarZona() {
    const n = ++pedido;
    $('ch-resultado').innerHTML = '<p class="aviso">Buscando los precios de la zona…</p>';
    return pedir(`zona-${est.zona}.json`).then(z => {
      if (n !== pedido) return; // ya eligieron otra
      // Catálogo y zona de días distintos: los lugares no coinciden
      if (z.fecha !== cat.fecha) throw new Error('Fechas distintas');
      zona = z; pintarResultado(); buscar();
    }).catch(() => { if (n === pedido) { zona = null; $('ch-resultado').innerHTML = `<p>${P.error}</p>`; } });
  }

  C.paginaChanguito = (pais = 'ar') => {
    P = PAISES[pais]; est.zona = P.zona;
    if (pais !== 'ar') C.fijarPais(pais);
    C.paginaTexto('../');
    pedir('catalogo.json').then(c => {
      cat = c;
      c.productos.forEach(([e, m], i) => { lugar[e] = i; buscables.push(normal(m).replace(/[^a-z0-9.,]+/g, ' ')); });
      const g = leer(), d = deLaDireccion();
      Object.assign(est, { zona: g.zona || est.zona, ofertas: !!g.ofertas, lista: g.lista || canasta('semana') }, d ? { lista: d.lista, zona: d.zona || g.zona || est.zona } : {});
      Object.keys(est.lista).forEach(e => { if (!(e in lugar)) delete est.lista[e]; });
      if (!c.zonas.some(z => z[0] === est.zona)) est.zona = c.zonas[0][0];
      $('ch-zona').innerHTML = c.zonas.map(([k, n]) => `<option value="${k}"${k === est.zona ? ' selected' : ''}>${esc(n)}</option>`).join('');
      if ($('ch-ofertas')) $('ch-ofertas').checked = est.ofertas; // no todas las fuentes informan ofertas
      $('ch-armadas').innerHTML = c.canastas.map(k => `<button type="button" class="sec" data-canasta="${k.id}">${esc(k.nombre)}</button>`).join('');
      $('ch-fecha').textContent = P.fecha(c, new Date(c.fecha + 'T12:00:00'));
      $('ch-panel').hidden = false;
      pintarLista(); evolucion();
      return cargarZona();
    }).catch(() => { $('ch-fecha').textContent = P.error; });

    $('ch-zona').addEventListener('change', e => { est.zona = e.target.value; guardar(); cargarZona(); });
    if ($('ch-ofertas')) $('ch-ofertas').addEventListener('change', e => { est.ofertas = e.target.checked; cambio(); });
    $('ch-buscar').addEventListener('input', buscar);
    $('ch-panel').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const { sumar, mas, menos, canasta: k } = b.dataset, l = est.lista;
      if (sumar || mas) l[sumar || mas] = Math.min(99, (l[sumar || mas] || 0) + 1);
      else if (menos) { if (l[menos] > 1) l[menos]--; else delete l[menos]; }
      else if (k) est.lista = canasta(k);
      else if (b.id === 'ch-vaciar') est.lista = {};
      else if (b.id === 'ch-compartir') { compartir(b); return; }
      else return;
      cambio();
      const foco = mas || menos; // la lista se rearma: devolver el foco al mismo botón
      if (foco) { const n = document.querySelector(`[data-${mas ? 'mas' : 'menos'}="${foco}"]`); if (n) n.focus(); }
      else if (sumar) { const n = document.querySelector(`[data-sumar="${sumar}"]`); if (n) n.focus(); }
    });
  };
  function compartir(b) {
    const url = `${location.origin}${location.pathname}#z=${est.zona}&l=${Object.entries(est.lista).map(x => x.join('.')).join(',')}`;
    const listo = t => { b.textContent = t; setTimeout(() => { b.textContent = 'Compartir mi lista'; }, 2500); };
    if (navigator.share) navigator.share({ title: P.titulo, url }).catch(() => {});
    else navigator.clipboard.writeText(url).then(() => listo('Enlace copiado'), () => listo('No se pudo copiar'));
  }
})();
