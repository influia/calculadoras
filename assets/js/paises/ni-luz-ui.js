/* Página ni/luz.html: el recibo residencial de Disnorte y Dissur y el salto de los 150 kWh. La tarifa está en ni.js (D.luz) y se carga a mano. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.ni.util, { $f, n, reciboLuz } = U, TOPE = U.D.luz.tope, CLAVE = 'calc:luz-ni', $ = id => document.getElementById(id);
  const ZONAS = [['managua', 'Managua'], ['chinandega', 'Chinandega, El Viejo, Somotillo o Santa Teresa'], ['sanjuan', 'San Juan del Sur'], ['resto', 'Otro municipio']];
  /* kWh por mes de usos comunes: potencia típica por horas al día */
  const USOS = [['Aire acondicionado, 1 hora menos por día', 1.2 * 30], ['Refrigeradora vieja, por una eficiente', 35], ['Plancha, 1 hora menos por semana', 1.2 * 4.3], ['Tres abanicos, 4 horas menos por día', .06 * 3 * 4 * 30], ['Cinco bujías viejas de 60 W, por LED', .051 * 5 * 5 * 30]];
  const est = { k: 160, zona: 'managua' };
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(est)); } catch (e) {} };

  function recibo() {
    const { k, zona } = est, caja = $('lz-r');
    if (!(k > 0 && k <= 20000)) { caja.innerHTML = '<p>Escribí los kilovatios de tu recibo.</p>'; $('lz-salto').innerHTML = ''; return; }
    const r = reciboLuz(k, zona), filas = [['Energía', r.energia], ['Cargo fijo de comercialización', r.fijo], ['Alumbrado público', r.alumbrado], ['Regulación del INE', r.regulacion], ['IVA', r.iva]];
    const entero = k <= TOPE && reciboLuz(k, zona, true);
    caja.innerHTML = `<p class="principal-l">Tu recibo del mes</p><p class="principal">${$f(r.total)}</p><ul class="filas">${filas.map(([t, x]) => `<li><span>${t}</span><strong>${t === 'IVA' && !x ? 'No pagás' : $f(x)}</strong></li>`).join('')}</ul>
      <p>Cada kilovatio te sale en promedio ${$f(r.total / k)}.${entero ? ` Sin subsidio pagarías ${$f(entero.total)}: te ahorra <strong>${$f(entero.total - r.total)}</strong>.` : ''}</p>`;
    const justo = reciboLuz(TOPE, zona).total, pasado = reciboLuz(TOPE + 1, zona).total, falta = k - TOPE;
    $('lz-salto').innerHTML = k > TOPE
      ? `<h2 class="ch-sub">${falta <= 80 ? `Estás a ${n(falta, 0)} kWh de pagar mucho menos` : 'Lo que cuesta pasarse de 150'}</h2><p>Con 150 kWh pagarías <strong>${$f(justo)}</strong>. Son ${$f(r.total - justo)} menos por mes.</p>${falta <= 80 ? `<p>Para bajar ${n(falta, 0)} kWh te puede servir:</p><ul>${USOS.map(([t, x]) => `<li>${t}: unos ${n(x, 0)} kWh.</li>`).join('')}</ul>` : `<p>Cada 10 kWh que bajes te ahorran cerca de ${$f(r.total - reciboLuz(k - 10, zona).total)}.</p>`}`
      : `<h2 class="ch-sub">${TOPE - k <= 30 ? 'Ojo: estás cerca del límite' : 'Estás dentro del subsidio'}</h2><p>${k === TOPE ? 'Estás justo en el límite.' : `Te ${TOPE - k === 1 ? 'queda' : 'quedan'} ${n(TOPE - k, 0)} kWh antes del límite.`} Con 150 kWh pagás ${$f(justo)} y con 151, <strong>${$f(pasado)}</strong>: un solo kilovatio cuesta ${$f(pasado - justo)}.</p>`;
  }
  function grafico() {
    const caja = $('lz-grafico'), { zona } = est, max = Math.max(300, Math.min(1000, Math.ceil(est.k * 1.25 / 100) * 100)), W = Math.max(280, Math.min(caja.clientWidth - 38 || 700, 1100)), H = W < 500 ? 260 : 340, m = { a: 14, d: 14, b: 34, i: 66 };
    const tope = reciboLuz(max, zona).total, paso = [100, 200, 250, 500, 1000, 2000, 2500, 5000].find(x => tope / x <= 6), y1 = Math.ceil(tope / paso) * paso, X = k => m.i + k / max * (W - m.i - m.d), Y = v => H - m.b - v / y1 * (H - m.a - m.b);
    let g = ''; for (let q = 0; q <= y1; q += paso) g += `<line x1="${m.i}" x2="${W - m.d}" y1="${Y(q)}" y2="${Y(q)}" class="grilla"/><text x="${m.i - 8}" y="${Y(q) + 4}" text-anchor="end">C$${n(q, 0)}</text>`;
    const px = max <= 300 ? 50 : max <= 600 ? 100 : 200; for (let k = 0; k <= max; k += px) g += `<text x="${X(k)}" y="${H - 10}" text-anchor="${k ? k === max ? 'end' : 'middle' : 'start'}">${n(k, 0)}</text>`;
    const tramo = (a, b) => { let d = ''; for (let k = a; k <= b; k += 5) d += `${d ? 'L' : 'M'}${X(k).toFixed(1)},${Y(k ? reciboLuz(k, zona).total : reciboLuz(1, zona).total).toFixed(1)}`; return d; };
    const pasado = reciboLuz(TOPE + 1, zona).total, k = Math.min(est.k, max), ver = est.k > 0;
    caja.innerHTML = `<p>Total del recibo según el consumo, en kWh por mes.</p><div class="lienzo"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Con 150 kWh pagás ${$f(reciboLuz(TOPE, zona).total)} y con 151, ${$f(pasado)}">${g}<path d="${tramo(0, TOPE)}" fill="none" stroke="#2fa9ae" stroke-width="3"/><line x1="${X(TOPE)}" x2="${X(TOPE)}" y1="${Y(reciboLuz(TOPE, zona).total)}" y2="${Y(pasado)}" stroke="#f0a43a" stroke-width="2" stroke-dasharray="4 4"/><path d="M${X(TOPE + 1)},${Y(pasado)}${tramo(TOPE + 5, max).replace('M', 'L')}" fill="none" stroke="#f0a43a" stroke-width="3"/><text x="${X(TOPE) - 8}" y="${Y(pasado) + 4}" text-anchor="end" class="etq">Se pierde el subsidio</text>${ver ? `<circle cx="${X(k)}" cy="${Y(reciboLuz(k, zona).total)}" r="6" fill="#fff" stroke="#0b1433" stroke-width="2"/>` : ''}</svg></div>`;
  }
  function tabla() {
    $('lz-tabla').innerHTML = `<div class="tabla-ancha cotizaciones"><table><thead><tr><th scope="col">Consumo</th>${['Managua', 'Chinandega*', 'San Juan del Sur', 'Resto del país'].map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${[25, 50, 100, 125, 150, 151, 200, 300, 500, 1000].map(k => `<tr><th scope="row">${n(k, 0)} kWh</th>${ZONAS.map(([z]) => `<td>${$f(reciboLuz(k, z).total)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p>* También El Viejo, Somotillo y Santa Teresa.</p>`;
  }

  C.paginaLuzNi = () => {
    C.fijarPais('ni');
    C.paginaTexto('../');
    try { Object.assign(est, JSON.parse(localStorage.getItem(CLAVE)) || {}); } catch (e) {}
    if (!ZONAS.some(z => z[0] === est.zona)) est.zona = 'managua';
    $('lz-zona').innerHTML = ZONAS.map(([v, t]) => `<option value="${v}"${v === est.zona ? ' selected' : ''}>${t}</option>`).join('');
    $('lz-k').value = est.k || '';
    const todo = () => { recibo(); grafico(); };
    todo(); tabla();
    $('lz-k').addEventListener('input', e => { est.k = Math.max(0, Math.round(parseFloat(e.target.value) || 0)); guardar(); todo(); });
    $('lz-zona').addEventListener('change', e => { est.zona = e.target.value; guardar(); todo(); });
    let ancho = innerWidth; addEventListener('resize', () => { if (innerWidth !== ancho) { ancho = innerWidth; grafico(); } });
  };
})();
