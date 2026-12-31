/* Página pa/gasolina.html: precio máximo por zona y qué estaciones cobran menos.
   Los máximos de hoy están en pa.js (D.gasolina, cada 14 días). Las estaciones las arma herramientas/acodeco-pa.py y quedan en la rama "datos-pa".
   Acodeco no publica todas las semanas: por eso se ordena por cuánto cobra cada una por debajo del máximo de ese día. */
(function () {
  'use strict';
  const C = window.Calc, { D, litros } = C.paises.pa.util, CLAVE = 'calc:gasolina-pa';
  const BASE = window.PANAMA_DATOS || 'https://raw.githubusercontent.com/influia/calculadoras/datos-pa/';
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const bal = (n, d = 2) => 'B/. ' + n.toLocaleString('es-PA', { minimumFractionDigits: d, maximumFractionDigits: d });
  const TIPOS = [['91', 'Gasolina de 91', 'gasolina de 91'], ['95', 'Gasolina de 95', 'gasolina de 95'], ['d', 'Diésel', 'diésel']];
  /* Zona de Acodeco: precio máximo de hoy que le toca */
  const TOPE = { Panama: 'ciudad', PEste: 'ciudad', Colon: 'ciudad', POeste: 'oeste', Cocle: 'central', Herrera: 'azuero', LSantos: 'tablas', Veraguas: 'azuero', Chiriqui: 'david', Bocas: 'changuinola' };
  let dat, est = { zona: 'Panama', sector: '', tipo: 0, litros: 40 }, todas = false;
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(est)); } catch (e) {} };
  const dia = (f, o = { day: 'numeric', month: 'long' }) => new Date(f + 'T12:00:00').toLocaleDateString('es-PA', o);
  const vigente = () => new Date() < new Date(D.gasolinaVence + 'T06:00:00');

  function sectores() {
    const z = dat.zonas.find(x => x.id === est.zona), s = [...new Set(z.est.map(e => e[3]))].filter(Boolean).sort((a, b) => a.localeCompare(b, 'es'));
    if (!s.includes(est.sector)) est.sector = '';
    $('pg-sector').innerHTML = `<option value="">Todos</option>${s.map(x => `<option${x === est.sector ? ' selected' : ''}>${esc(x)}</option>`).join('')}`;
    $('pg-sector-campo').hidden = s.length < 2;
  }
  function pintar() {
    const z = dat.zonas.find(x => x.id === est.zona), t = est.tipo, k = TOPE[z.id], hoy = vigente() ? litros(TIPOS[t][0], k) : 0, base = hoy || z.tope[t], lt = est.litros;
    const l = z.est.filter(e => e[4 + t] && (!est.sector || e[3] === est.sector)).map(e => ({ n: e[0], m: e[1], d: e[2], s: e[3], p: e[4 + t], b: Math.max(0, z.tope[t] - e[4 + t]) })).sort((a, b) => b.b - a.b || a.n.localeCompare(b.n, 'es'));
    if (!l.length) { $('pg-resultado').innerHTML = '<p>No hay estaciones con ese combustible en este sector.</p>'; return; }
    const a = l[0], igual = l.filter(e => e.p === a.p).length, alTope = l.filter(e => e.b < .0005).length, ver = todas ? l : l.slice(0, 10), lejos = Date.now() - new Date(z.fecha + 'T12:00:00') > 45 * 864e5;
    const cent = b => b < .0005 ? 'Cobraba el máximo' : `${(b * 100).toLocaleString('es-PA', { maximumFractionDigits: 1 })} centavos menos que el máximo`;
    $('pg-resultado').innerHTML = `<p class="principal-l">${hoy ? `Precio máximo de hoy, ${esc(D.gasolina[k][0])}` : `Precio máximo del ${dia(z.fecha)}`}</p><p class="principal">${bal(base, 3)}<small> por litro</small></p>
      <p>Llenar ${lt} litros cuesta hasta <strong>${bal(lt * base)}</strong>. El galón sale ${bal(base * D.galon)}.</p>
      ${a.b >= .0005 ? `<p><strong>${esc(a.n)}</strong> (${esc(a.m)}), ${esc(a.d)}, era la que menos cobraba el ${dia(z.fecha)}: ${(a.b * 100).toLocaleString('es-PA', { maximumFractionDigits: 1 })} centavos menos por litro. En ${lt} litros te ahorras <strong>${bal(lt * a.b)}</strong>.${igual > 1 ? ` Otra${igual > 2 ? `s ${igual - 1} cobraban` : ' cobraba'} lo mismo.` : ''}</p>` : `<p>El ${dia(z.fecha)} todas cobraban el precio máximo.</p>`}
      ${lejos ? `<p class="aviso">Acodeco publicó esta lista el ${dia(z.fecha, { day: 'numeric', month: 'long', year: 'numeric' })} y todavía no hay otra más nueva para esta zona. Úsala para saber quién suele cobrar menos y confirma en la bomba.</p>` : ''}
      <ol class="ga-lista">${ver.map(e => `<li${e === a && a.b ? ' class="primero"' : ''}><span class="ga-n">${esc(e.n)} <small>${esc(e.m)}</small></span><strong>${hoy ? 'cerca de ' : ''}${bal(base - e.b, 3)}</strong><small>${esc(e.d)}${e.s && !est.sector && e.s !== e.d ? ` · ${esc(e.s)}` : ''}<br>${cent(e.b)} · ${bal(e.p, 3)} el ${dia(z.fecha)}</small><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${e.m} ${e.n} ${e.d} ${z.nombre} Panamá`)}" target="_blank" rel="noopener" aria-label="Buscar ${esc(e.n)} en el mapa">Mapa</a></li>`).join('')}</ol>
      ${l.length > 10 && !todas ? `<button type="button" class="sec" id="pg-todas">Ver las ${l.length} estaciones</button>` : ''}
      <p class="aviso">${alTope} de ${l.length} estaciones cobraban el máximo.${hoy ? ' «Cerca de» es el máximo de hoy menos lo que cada una cobraba por debajo del máximo ese día.' : ''}</p>`;
  }
  function tabla() {
    const t = est.tipo, l = Object.values(D.gasolina).map(z => [z[0], z[{ 0: 2, 1: 1, 2: 3 }[t]]]), base = l[0][1];
    $('pg-tabla').innerHTML = `<p>${vigente() ? `Vigentes hasta el ${D.gasolinaHasta}.` : `Rigieron hasta el ${D.gasolinaHasta}. Los nuevos los cargamos apenas los confirmamos.`} La zona más barata es la capital y Colón.</p><div class="tabla-ancha"><table><thead><tr><th scope="col">Zona</th><th scope="col">Por litro</th><th scope="col">Por galón</th><th scope="col">Más que en la capital, en 40 litros</th></tr></thead><tbody>${l.map(z => `<tr><th scope="row">${esc(z[0])}</th><td>${bal(z[1], 3)}</td><td>${bal(z[1] * D.galon)}</td><td>${z[1] > base ? bal((z[1] - base) * 40) : '—'}</td></tr>`).join('')}</tbody></table></div>`;
    const h = dat ? dat.historia.slice(-60) : []; $('pg-evolucion').hidden = h.length < 12; if (h.length < 12) return;
    const v = h.map(x => x[1 + t]), max = Math.max(...v), min = Math.min(...v), mes = s => dia(s + '-15', { month: 'long', year: 'numeric' }), im = v.indexOf(max);
    const pts = v.map((x, i) => `${(10 + i / (v.length - 1) * 580).toFixed(1)},${(105 - (x - min) / (max - min) * 90).toFixed(1)}`);
    $('pg-evolucion-caja').innerHTML = `<svg viewBox="0 0 600 120" role="img" aria-label="Precio promedio del litro de ${TIPOS[t][2]}, de ${mes(h[0][0])} a ${mes(h[h.length - 1][0])}"><polyline points="${pts.join(' ')}" fill="none" stroke="#4fc1c6" stroke-width="3" stroke-linejoin="round"/></svg><p class="leyenda"><span>${mes(h[0][0])}: ${bal(v[0])}</span><span>${mes(h[h.length - 1][0])}: ${bal(v[v.length - 1])}</span></p><p>El más caro de estos años fue ${mes(h[im][0])}: ${bal(max)} por litro en promedio.</p>`;
  }

  C.paginaGasolinaPa = () => {
    C.fijarPais('pa');
    C.paginaTexto('../');
    try { Object.assign(est, JSON.parse(localStorage.getItem(CLAVE)) || {}); } catch (e) {}
    $('pg-tipo').innerHTML = TIPOS.map((t, i) => `<option value="${i}"${i === est.tipo ? ' selected' : ''}>${t[1]}</option>`).join('');
    $('pg-litros').value = est.litros;
    tabla();
    fetch(BASE + 'gasolina.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => {
      dat = d;
      if (!d.zonas.some(z => z.id === est.zona)) est.zona = d.zonas[0].id;
      $('pg-zona').innerHTML = d.zonas.map(z => `<option value="${z.id}"${z.id === est.zona ? ' selected' : ''}>${esc(z.nombre)}</option>`).join('');
      $('pg-fecha').textContent = `${d.zonas.reduce((t, z) => t + z.est.length, 0)} estaciones revisadas por Acodeco. ${vigente() ? `Precios máximos hasta el ${D.gasolinaHasta}` : 'Falta cargar el precio máximo nuevo'}`;
      $('pg-panel').hidden = false;
      sectores(); pintar(); tabla();
    }).catch(() => { $('pg-fecha').textContent = 'No pudimos traer la lista de estaciones. Abajo están los precios máximos por zona.'; });

    const cambio = () => { todas = false; guardar(); if (dat) pintar(); };
    $('pg-zona').addEventListener('change', e => { est.zona = e.target.value; est.sector = ''; sectores(); cambio(); });
    $('pg-sector').addEventListener('change', e => { est.sector = e.target.value; cambio(); });
    $('pg-tipo').addEventListener('change', e => { est.tipo = +e.target.value; cambio(); tabla(); });
    $('pg-litros').addEventListener('input', e => { const v = parseFloat(e.target.value); if (v >= 1 && v <= 1000) { est.litros = v; cambio(); } });
    $('pg-resultado').addEventListener('click', e => { if (e.target.id === 'pg-todas') { todas = true; pintar(); } });
  };
})();
