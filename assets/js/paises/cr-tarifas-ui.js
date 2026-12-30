/* Páginas cr/buses.html y cr/luz.html. Los datos los arma herramientas/aresep-cr.py y quedan en la rama "datos-cr". */
(function () {
  'use strict';
  const C = window.Calc, $ = id => document.getElementById(id), esc = C.esc;
  const BASE = window.COSTARICA_DATOS || 'https://raw.githubusercontent.com/influia/calculadoras/datos-cr/';
  const pedir = n => fetch(BASE + n).then(r => { if (!r.ok) throw new Error(n + ' ' + r.status); return r.json(); });
  const $f = n => C.fmt(Math.round(n), 'dinero', 'cr'), num = (n, d = 1) => n.toLocaleString('es-CO', { maximumFractionDigits: d });
  const normal = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const dia = f => new Date(f + 'T12:00:00').toLocaleDateString('es-CR', { day: 'numeric', month: 'long', year: 'numeric' });
  const mesDe = m => new Date(m + '-15T12:00:00').toLocaleDateString('es-CR', { month: 'long', year: 'numeric' });
  const leer = (k, d) => { try { return Object.assign(d, JSON.parse(localStorage.getItem(k))); } catch (e) { return d; } }, guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  const entre = (v, a, b) => { const n = parseFloat(v); return n >= a && n <= b ? n : null; };
  const falla = () => { $('cr-fecha').textContent = 'No pudimos traer las tarifas. Intentá de nuevo en unos minutos.'; };

  /* ---------- Buses ---------- */
  C.paginaBusesCr = () => {
    C.fijarPais('cr'); C.paginaTexto('../');
    const CLAVE = 'calc:buses-cr', est = leer(CLAVE, { desde: 'San José', hasta: 'Heredia', viajes: 2, dias: 22 });
    let dat, elegida = null, cuantas = 12, hallados = [];
    const EJ = [['San José', 'Heredia'], ['San José', 'Liberia'], ['San José', 'Jacó'], ['San José', 'Limón'], ['Alajuela', 'San José'], ['Cartago', 'San José']];
    /* La ruta que une justo esos dos lugares va antes que otra más larga que pasa por ellos */
    const propia = (r, a, b) => { const p = r.split(' - '), x = p[0], y = p[p.length - 1]; return (x.startsWith(a) && y.startsWith(b)) || (x.startsWith(b) && y.startsWith(a)); };
    function buscar() {
      const a = normal(est.desde.trim()), b = normal(est.hasta.trim());
      if (a.length < 2 && b.length < 2) return [];
      const l = [];
      dat.filas.forEach((f, i) => {
        const [r, t] = f.n, va = !a || t.includes(a) || r.includes(a), vb = !b || t.includes(b) || r.includes(b);
        if (!va || !vb) return;
        /* Primero los tramos que van justo de un lugar al otro; después los que solo lo nombran en el recorrido */
        const p = t.split(' - '), punta = q => !q || p[0].startsWith(q) || p[p.length - 1].startsWith(q);
        l.push([punta(a) && punta(b) && p.length > 1 ? 0 : (!a || t.includes(a)) && (!b || t.includes(b)) ? 2 : /minima/.test(t) ? 4 : 3, i, (a && b && !propia(r, a, b) ? 2 : 0) + (/emergencia/.test(r + t) ? 4 : 0) + (p.every(x => x === a || x === b) ? 0 : 1)]);
      });
      return l.sort((x, y) => x[0] - y[0] || x[2] - y[2] || dat.filas[y[1]][5] - dat.filas[x[1]][5] || x[1] - y[1]).map(x => x[1]);
    }
    const tramo = f => /m[ií]nima/i.test(f[2]) ? `${f[2]} en ${f[1]}` : f[2];
    const mayor = f => f[4] ? $f(f[4]) : 'no paga';
    function pintar() {
      const caja = $('bu-resultado');
      if (!hallados.length) { caja.innerHTML = est.desde.trim() || est.hasta.trim() ? '<p>No encontramos ese viaje. Probá con un pueblo cercano, o dejá vacío uno de los dos lugares.</p><p class="aviso">Si hay que hacer trasbordo, buscá cada bus por separado.</p>' : '<p>Escribí de dónde a dónde vas.</p>'; return; }
      if (!hallados.includes(elegida)) elegida = hallados[0];
      const f = dat.filas[elegida], [cod, emp] = dat.rutas[f[0]], k = est.viajes * est.dias;
      caja.innerHTML = `<p class="principal-l">${esc(tramo(f))}</p><p class="principal">${$f(f[3])}</p>
        <p>Adulto mayor: <strong>${mayor(f)}</strong>. Ruta ${esc(cod)}${emp ? `, ${esc(emp)}` : ''}.${f[6] ? ` Tarifa vigente desde el ${dia(f[6])}.` : ''}</p>
        <p class="diferencia">Con ${num(est.viajes, 0)} ${est.viajes === 1 ? 'bus' : 'buses'} por día, ${num(est.dias, 0)} días, gastás <strong>${$f(f[3] * k)}</strong> por mes.${f[4] ? ` Un adulto mayor, ${$f(f[4] * k)}.` : ''}</p>
        <h2 class="bu-t">${hallados.length === 1 ? 'Una tarifa encontrada' : `${num(hallados.length, 0)} tarifas encontradas`}</h2>
        <ol class="ga-lista">${hallados.slice(0, cuantas).map(i => { const x = dat.filas[i]; return `<li${i === elegida ? ' class="primero"' : ''}><span class="ga-n">${esc(tramo(x))}</span><strong>${$f(x[3])}</strong><small>Ruta ${esc(dat.rutas[x[0]][0])}${normal(x[1]) !== normal(x[2]) && !/m[ií]nima/i.test(x[2]) ? ` · recorrido ${esc(x[1])}` : ''} · adulto mayor ${mayor(x)}</small>${i === elegida ? '<span class="aviso">Elegida</span>' : `<button type="button" class="sec bu-elegir" data-fila="${i}" aria-label="Elegir ${esc(tramo(x))}">Elegir</button>`}</li>`; }).join('')}</ol>
        ${hallados.length > cuantas ? '<button type="button" class="sec" data-mas>Ver más</button>' : ''}`;
    }
    const nueva = () => { cuantas = 12; elegida = null; guardar(CLAVE, est); hallados = buscar(); pintar(); };
    pedir('buses.json').then(d => {
      dat = d; d.filas.forEach(f => { f.n = [normal(f[1]), normal(f[2])]; });
      $('bu-ejemplos').innerHTML = EJ.map(([a, b], i) => `<button type="button" data-ej="${i}">${a} a ${b}</button>`).join('');
      $('bu-desde').value = est.desde; $('bu-hasta').value = est.hasta; $('bu-viajes').value = est.viajes; $('bu-dias').value = est.dias;
      $('cr-fecha').textContent = `${num(d.filas.length, 0)} tarifas de ${num(d.rutas.length, 0)} rutas. Lista de la Aresep consultada el ${dia(d.fecha)}`;
      $('cr-panel').hidden = false; nueva();
    }).catch(falla);
    let espera; const luego = () => { clearTimeout(espera); espera = setTimeout(nueva, 200); };
    [['bu-desde', 'desde'], ['bu-hasta', 'hasta']].forEach(([id, k]) => { $(id).addEventListener('input', e => { est[k] = e.target.value.slice(0, 80); luego(); }); $(id).addEventListener('focus', e => e.target.select()); });
    [['bu-viajes', 'viajes', 20], ['bu-dias', 'dias', 31]].forEach(([id, k, m]) => $(id).addEventListener('input', e => { const v = entre(e.target.value, 1, m); if (v) { est[k] = v; guardar(CLAVE, est); pintar(); } }));
    document.querySelector('main').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.ej) { [est.desde, est.hasta] = EJ[b.dataset.ej]; $('bu-desde').value = est.desde; $('bu-hasta').value = est.hasta; nueva(); }
      else if (b.dataset.fila) { elegida = +b.dataset.fila; pintar(); $('bu-resultado').scrollIntoView({ block: 'nearest' }); }
      else if ('mas' in b.dataset) { cuantas += 20; pintar(); }
    });
  };

  /* ---------- Luz ---------- */
  const EMPRESAS = { ICE: ['ICE', 'casi todo el país'], CNFL: ['CNFL', 'San José y alrededores'], ESPH: ['ESPH', 'Heredia'], JASEC: ['Jasec', 'Cartago'], COOPELESCA: ['Coopelesca', 'San Carlos y zona norte'], COOPEGUANACASTE: ['Coopeguanacaste', 'Guanacaste'], COOPESANTOS: ['Coopesantos', 'zona de Los Santos'], COOPEALFARORUIZ: ['Coopealfaroruiz', 'Zarcero'] };
  /* Cargo fijo del bloque donde cae el consumo, más cada kWh al precio de su bloque */
  function recibo(tr, k) {
    let desde = 0, e = 0; const partes = [], b = tr.find(t => t[0] == null || k <= t[0]);
    for (const [h, , p] of tr) { const x = Math.max(0, Math.min(k, h == null ? Infinity : h) - desde); if (x > 0) { e += x * p; partes.push([desde, h, x, p]); } desde = h; if (h == null || k <= h) break; }
    return { fijo: b[1], total: b[1] + e, partes, ultimo: b[2] };
  }
  C.reciboLuzCr = recibo;
  C.paginaLuzCr = () => {
    C.fijarPais('cr'); C.paginaTexto('../');
    const CLAVE = 'calc:luz-cr', est = leer(CLAVE, { empresa: 'ICE', kwh: 200 });
    let dat, mes, meses;
    const de = (e, m) => { const l = dat.empresas[e].filter(x => x[0] <= m); return l.length ? l[l.length - 1][1] : dat.empresas[e][0][1]; };
    function pintar() {
      const k = est.kwh, t = de(est.empresa, mes), r = recibo(t, k), i = meses.indexOf(mes), otro = i > 0 ? meses[i - 1] : meses[i + 1], v = otro && recibo(de(est.empresa, otro), k).total, d = otro && (i > 0 ? r.total - v : v - r.total), base = i > 0 ? v : r.total;
      const tope = t.map(x => x[0]).filter(h => h && h < k).pop(), menos = tope && k - tope <= k * 0.25 ? r.total - recibo(t, tope).total : 0;
      $('lu-resultado').innerHTML = `<p class="principal-l">Con ${num(k)} kWh en ${EMPRESAS[est.empresa][0]}</p><p class="principal">${$f(r.total)}</p><p>Sin alumbrado público, Bomberos ni IVA. Cada kWh te sale en promedio ${C.fmt(r.total / k, 'dinero', 'cr')}.</p>
        ${otro ? `<p class="diferencia">${i > 0 ? `Es <strong>${$f(Math.abs(d))} ${d >= 0 ? 'más' : 'menos'}</strong> que con la tarifa anterior` : `Desde ${mesDe(otro)} vas a pagar <strong>${$f(v)}</strong>: ${$f(Math.abs(d))} ${d >= 0 ? 'más' : 'menos'}`} (${d >= 0 ? '+' : '−'}${num(Math.abs(d) / base * 100)}%).</p>` : ''}
        <ul class="filas"><li><span>Cargo fijo${r.partes[0] && !r.partes[0][3] ? `, incluye ${r.partes[0][1]} kWh` : ''}</span><b>${$f(r.fijo)}</b></li>${r.partes.filter(p => p[3]).map(p => `<li><span>${num(p[2])} kWh a ${C.fmt(p[3], 'dinero', 'cr')}</span><b>${$f(p[2] * p[3])}</b></li>`).join('')}</ul>
        ${menos ? `<p>Si bajás a ${tope} kWh cambiás de bloque y ahorrás <strong>${$f(menos)}</strong> por mes.</p>` : ''}`;
      const l = Object.keys(EMPRESAS).filter(e => dat.empresas[e]).map(e => [e, recibo(de(e, mes), k).total]).sort((a, b) => a[1] - b[1]), max = l[l.length - 1][1];
      $('lu-tabla').innerHTML = `<p>Por ${num(k)} kWh, la más barata es <strong>${EMPRESAS[l[0][0]][0]}</strong> y la más cara, <strong>${EMPRESAS[l[l.length - 1][0]][0]}</strong>: ${$f(max - l[0][1])} de diferencia por mes.</p><ol class="ranking">${l.map(([e, x]) => `<li><span class="lu-e">${e === est.empresa ? `<strong>${EMPRESAS[e][0]}</strong>` : EMPRESAS[e][0]}</span><i><b style="width:${x / max * 100}%"></b></i><span>${$f(x)}</span></li>`).join('')}</ol>`;
    }
    pedir('luz.json').then(d => {
      dat = d; const hoy = new Date(), ya = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}`;
      meses = [...new Set(Object.values(d.empresas).flatMap(l => l.map(x => x[0])))].sort(); mes = meses.filter(m => m <= ya).pop() || meses[0];
      if (!d.empresas[est.empresa]) est.empresa = 'ICE';
      $('lu-empresa').innerHTML = Object.entries(EMPRESAS).filter(([e]) => d.empresas[e]).map(([e, [n, z]]) => `<option value="${e}"${e === est.empresa ? ' selected' : ''}>${n} (${z})</option>`).join('');
      $('lu-mes').innerHTML = meses.map(m => `<option value="${m}"${m === mes ? ' selected' : ''}>Desde ${mesDe(m)}</option>`).join('');
      $('lu-kwh').value = est.kwh; $('cr-fecha').textContent = `Tarifas de la Aresep, consultadas el ${dia(d.fecha)}`;
      $('cr-panel').hidden = $('lu-todas').hidden = false; pintar();
    }).catch(falla);
    $('lu-empresa').addEventListener('change', e => { est.empresa = e.target.value; guardar(CLAVE, est); pintar(); });
    $('lu-mes').addEventListener('change', e => { mes = e.target.value; pintar(); });
    $('lu-kwh').addEventListener('input', e => { const v = entre(e.target.value, 1, 5000); if (v) { est.kwh = v; guardar(CLAVE, est); pintar(); } });
  };
})();
