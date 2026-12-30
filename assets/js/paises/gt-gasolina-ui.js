/* Página gt/gasolina.html: las gasolineras más baratas de la capital, el precio de referencia de cada municipio, las últimas semanas y el gas propano.
   Los datos los arma herramientas/precios-gt.py (Ministerio de Energía y Minas) y quedan en la rama "datos-gt". */
(function () {
  'use strict';
  const C = window.Calc, CLAVE = 'calc:gasolina-gt';
  const BASE = window.GUATEMALA_DATOS || 'https://raw.githubusercontent.com/influia/calculadoras/datos-gt/';
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const q = (n, d = 2) => (n < 0 ? '-Q' : 'Q') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const dia = (f, o = { day: 'numeric', month: 'long', year: 'numeric' }) => new Date(f + 'T12:00:00').toLocaleDateString('es-GT', o);
  const TIPOS = ['Súper', 'Regular', 'Diésel'], LA = ['la súper', 'la regular', 'el diésel'], MODOS = { auto: 'autoservicio', completo: 'servicio completo' }, LIBRAS = [25, 35, 40, 60, 100];
  const est = { tipo: 1, modo: 'auto', galones: 10, depto: 'Guatemala', muni: '', lb: 25 };
  let dat, todas = false;
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(est)); } catch (e) {} };
  const mapa = e => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`gasolinera ${e[0] === 'Independiente' ? '' : e[0] + ' '}${e[1]}, ${e[2]}, ${e[3]}, Guatemala`)}`;

  function baratas() {
    const t = est.tipo, l = dat[est.modo].filter(e => e[4 + t]).sort((a, b) => a[4 + t] - b[4 + t]), a = l[0], p = a[4 + t], medio = dat.promedio[est.modo][t], otro = est.modo === 'auto' ? 'completo' : 'auto', g = est.galones;
    const ver = todas ? l : l.slice(0, 6), dif = dat.promedio.completo[t] - dat.promedio.auto[t], igual = l.filter(e => e[4 + t] === p).length - 1;
    $('gt-baratas').innerHTML = `<p class="principal-l">${TIPOS[t]} más barata, en ${MODOS[est.modo]}</p><p class="principal">${q(p)}<small> por galón</small></p>
      <p><strong>${esc(a[1])}</strong> (${esc(a[0])}), en ${esc(a[2])}, ${esc(a[3])}. <a href="${mapa(a)}" target="_blank" rel="noopener">Ver en el mapa</a>${igual ? `<br><span class="aviso">${igual === 1 ? 'Otra tiene' : `Otras ${igual} tienen`} el mismo precio.</span>` : ''}</p>
      <p>${g} galones cuestan <strong>${q(p * g)}</strong>${medio - p >= .01 ? `, ${q((medio - p) * g)} menos que en el promedio de la ciudad` : ''}. ${otro === 'completo' ? `En servicio completo pagarías unos ${q(dif * g)} más.` : `En autoservicio pagarías unos ${q(dif * g)} menos.`}</p>
      <ol class="ga-lista">${ver.map(e => `<li${e === a ? ' class="primero"' : ''}><span class="ga-n">${esc(e[1])} <small>${esc(e[0])}</small></span><strong>${q(e[4 + t])}</strong><small>${esc(e[2])}, ${esc(e[3])}<br>${TIPOS.map((n, i) => i !== t && e[4 + i] ? `${n} ${q(e[4 + i])}` : '').filter(Boolean).join(' · ')}</small><a href="${mapa(e)}" target="_blank" rel="noopener" aria-label="Ver ${esc(e[1])} en el mapa">Mapa</a></li>`).join('')}</ol>
      ${l.length > ver.length ? `<button type="button" class="sec" data-todas>Ver las ${l.length}</button>` : ''}
      <p class="aviso">Son las más baratas que encontró el ministerio en su visita del lunes. Antes de desviarte, piensa si el ahorro paga el viaje.</p>`;
  }
  function municipio() {
    const r = dat.referencia, l = r.deptos[est.depto], m = l.find(x => x[0] === est.muni) || l[0], cap = r.deptos.Guatemala[0], d = m[1 + est.tipo] - cap[1 + est.tipo];
    $('gt-muni').innerHTML = l.map(x => `<option${x === m ? ' selected' : ''}>${esc(x[0])}</option>`).join('');
    const orden = [...l].sort((a, b) => a[1 + est.tipo] - b[1 + est.tipo]);
    $('gt-muni-r').innerHTML = `<ul class="filas">${TIPOS.map((n, i) => `<li><span>${n}</span><strong>${q(m[1 + i])}</strong></li>`).join('')}</ul>
      <p>${m === cap ? 'Este es el precio con el que comparamos los demás municipios.' : Math.abs(d) < .01 ? `El galón de ${LA[est.tipo].slice(3)} cuesta lo mismo que en la capital.` : `El galón de ${LA[est.tipo].slice(3)} cuesta ${q(Math.abs(d))} ${d > 0 ? 'más' : 'menos'} que en la capital.`}${orden.length > 1 && orden[0][1 + est.tipo] < orden[orden.length - 1][1 + est.tipo] ? ` En ${esc(est.depto)}, el más barato es ${esc(orden[0][0])} y el más caro, ${esc(orden[orden.length - 1][0])}.` : ''}</p>
      <p class="aviso">Precio de referencia en autoservicio del ${dia(r.fecha)}. El ministerio lo calcula con el precio internacional y el costo del flete: no es el precio de una gasolinera.</p>`;
  }
  function evolucion() {
    const t = est.tipo, h = dat.semanas, v = h.map(x => x[1 + t]), u = v[v.length - 1], max = Math.max(...v), min = Math.min(...v), alto = Math.max(max - min, max * .04), ms = f => Date.parse(f), t0 = ms(h[0][0]), t1 = ms(h[h.length - 1][0]);
    const pts = h.map((x, i) => [10 + (ms(x[0]) - t0) / (t1 - t0) * 580, 65 - (v[i] - (max + min) / 2) / alto * 90]), ant = v[v.length - 2], s = u - ant, tot = u - v[0], corto = { day: 'numeric', month: 'long' };
    $('gt-evolucion').innerHTML = `<p>${Math.abs(s) < .05 ? 'Esta semana casi no cambió' : `Esta semana ${s > 0 ? 'subió' : 'bajó'} ${q(Math.abs(s))}`}. Desde el ${dia(h[0][0], corto)} ${Math.abs(tot) < .05 ? 'está casi igual' : `${tot > 0 ? 'subió' : 'bajó'} <strong>${q(Math.abs(tot))}</strong> por galón`}: de ${q(v[0])} a ${q(u)}.</p>
      <svg viewBox="0 0 600 130" role="img" aria-label="Precio de ${LA[t]}: de ${q(v[0])} a ${q(u)}"><polyline points="${pts.map(p => p.map(x => x.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="#4fc1c6" stroke-width="3" stroke-linejoin="round"/>${pts.length < 30 ? pts.map(p => `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="4" fill="#4fc1c6"/>`).join('') : ''}</svg>
      <details class="comparar"><summary>Ver las semanas en una tabla</summary><div class="tabla-ancha"><table><thead><tr><th scope="col">Semana</th>${TIPOS.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${[...h].reverse().map(x => `<tr><th scope="row">${dia(x[0], { day: 'numeric', month: 'short', year: 'numeric' })}</th>${x.slice(1).map(y => `<td>${q(y)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`;
  }
  function gas() {
    const g = dat.gas, i = LIBRAS.indexOf(est.lb), l = g.empresas.filter(e => e[1 + i]).sort((a, b) => a[1 + i] - b[1 + i]), a = l[0], z = l[l.length - 1], h = g.historia, u = h[h.length - 1], p = h[h.length - 2];
    if (!a) { $('gt-gas').innerHTML = '<p>El ministerio no publica precio para ese cilindro.</p>'; return; }
    $('gt-gas').innerHTML = `<ul class="filas">${l.map(e => `<li><span>${esc(e[0])}</span><strong>${q(e[1 + i])}</strong></li>`).join('')}</ul>
      <p>${z[1 + i] - a[1 + i] >= .01 ? `Elegir ${esc(a[0])} en vez de ${esc(z[0])} te ahorra ${q(z[1 + i] - a[1 + i])} por cilindro.` : 'Todas cobran lo mismo.'} Sale a ${q(a[1 + i] / est.lb)} por libra.</p>
      <p>El cilindro de 25 libras más barato cuesta ${q(u[1], 0)} desde el ${dia(u[0])}. Antes costaba ${q(p[1], 0)}.</p><p class="aviso">Precios del ${dia(g.fecha)} en la planta o el expendio de la empresa. En la tienda y a domicilio puede costar más.</p>`;
  }
  const todo = () => { baratas(); municipio(); evolucion(); gas(); };

  C.paginaGasolinaGt = () => {
    C.fijarPais('gt');
    C.paginaTexto('../');
    fetch(BASE + 'combustibles.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(d => {
      dat = d;
      try { Object.assign(est, JSON.parse(localStorage.getItem(CLAVE)) || {}); } catch (e) {}
      if (!TIPOS[est.tipo]) est.tipo = 1;
      if (!MODOS[est.modo]) est.modo = 'auto';
      if (!d.referencia.deptos[est.depto]) est.depto = 'Guatemala';
      if (!LIBRAS.includes(est.lb)) est.lb = 25;
      const vieja = Date.now() - new Date(d.fecha + 'T12:00:00') > 9 * 864e5;
      $('gt-fecha').textContent = `Precios del ${dia(d.fecha, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}${vieja ? '. El ministerio todavía no publica otros más nuevos' : ''}`;
      const ops = (id, l, v) => { $(id).innerHTML = l.map(([k, x]) => `<option value="${esc(k)}"${String(k) === String(v) ? ' selected' : ''}>${esc(x)}</option>`).join(''); };
      ops('gt-tipo', TIPOS.map((x, i) => [i, x]), est.tipo); ops('gt-modo', [['auto', 'Autoservicio'], ['completo', 'Servicio completo']], est.modo);
      ops('gt-depto', Object.keys(d.referencia.deptos).map(x => [x, x]), est.depto); ops('gt-lb', LIBRAS.map(x => [x, `${x} libras`]), est.lb);
      $('gt-galones').value = est.galones;
      $('gt-panel').hidden = false;
      todo();
    }).catch(() => { $('gt-fecha').textContent = 'No pudimos traer los precios. Intenta de nuevo en unos minutos.'; });
    const al = (id, f) => $(id).addEventListener('change', e => { f(e.target.value); guardar(); todo(); });
    al('gt-tipo', v => { est.tipo = +v; }); al('gt-modo', v => { est.modo = v; }); al('gt-depto', v => { est.depto = v; est.muni = ''; }); al('gt-muni', v => { est.muni = v; }); al('gt-lb', v => { est.lb = +v; });
    $('gt-galones').addEventListener('input', e => { const v = parseFloat(e.target.value); if (v > 0 && v <= 500) { est.galones = v; guardar(); baratas(); } });
    $('gt-baratas').addEventListener('click', e => { if (e.target.closest('[data-todas]')) { todas = true; baratas(); } });
  };
})();
