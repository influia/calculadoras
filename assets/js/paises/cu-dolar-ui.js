/* Página cu/dolar.html: cada precio del dólar y del euro en Cuba, cuál conviene y cómo viene el oficial.
   Los precios se cargan a mano en cu.js (D.cambio y D.cambioDia). No se traen de elTOQUE en vivo: sus condiciones permiten citar la tasa con su fecha, no copiar la serie. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.cu.util, { D, $f, n, usd } = U, K = D.cambio;
  const $ = id => document.getElementById(id);
  /* Tasa flotante del Banco Central, el último día de cada mes */
  const SERIE = [['2025-12-18', 410], ['2026-05-31', 514], ['2026-06-30', 589], ['2026-07-31', 611], ['2026-08-31', 634], ['2026-09-30', 684], ['2026-10-31', 768], ['2026-11-30', 879], ['2026-12-30', 934]];
  const MON = { usd: ['dólar', 'dólares', x => usd(x)], eur: ['euro', 'euros', x => '€ ' + n(x)] };
  const dia = (f, o = { day: 'numeric', month: 'long', year: 'numeric' }) => new Date(f + 'T12:00:00').toLocaleDateString('es-CU', o);
  const LUGARES = ['informal', 'cadeca', 'banco', 'bcc'], NOMBRE = { informal: 'Calle', cadeca: 'CADECA', banco: 'BPA y BANDEC', bcc: 'Banco Central' };
  const EN = { informal: 'en la calle', cadeca: 'en CADECA', banco: 'en el banco' };

  function fichas() {
    $('cd-fichas').innerHTML = LUGARES.map(k => { const [, c, v] = K.usd[k]; return `<div class="ficha-dolar"><h3>${NOMBRE[k]}</h3><p class="grande">${n(v)}</p><p>${c === v ? (k === 'bcc' ? 'pesos: tasa flotante oficial' : 'pesos: promedio de elTOQUE') : `pesos si compras; ${n(c)} si vendes`}</p></div>`; }).join('');
  }
  function tabla() {
    $('cd-tabla').innerHTML = `<div class="tabla-ancha cotizaciones"><table><thead><tr><th scope="col">Dónde</th><th scope="col">Dólar: te pagan</th><th scope="col">Dólar: te cobran</th><th scope="col">Euro: te pagan</th><th scope="col">Euro: te cobran</th></tr></thead><tbody>${LUGARES.map(k => `<tr><th scope="row">${NOMBRE[k]}</th><td>${n(K.usd[k][1])}</td><td>${n(K.usd[k][2])}</td><td>${n(K.eur[k][1])}</td><td>${n(K.eur[k][2])}</td></tr>`).join('')}</tbody></table></div>`;
  }
  function cuenta() {
    const m = $('cd-mon').value, vende = $('cd-op').value === 'venta', c = C.leerNumero($('cd-n').value), o = C.leerNumero($('cd-o').value), caja = $('cd-r');
    if (!(c > 0)) { caja.innerHTML = '<p>Escribe la cantidad.</p>'; return; }
    const l = Object.keys(EN).map(k => ({ k, t: EN[k], n: NOMBRE[k], p: K[m][k][vende ? 1 : 2] })); if (o > 0) l.push({ k: 'tuyo', t: 'con el precio que te ofrecen', n: 'El que te ofrecen', p: o });
    l.sort((a, b) => vende ? b.p - a.p : a.p - b.p); const a = l[0], z = l[l.length - 1], max = Math.max(...l.map(x => x.p)), ref = K[m].informal[1], lejos = o > 0 && Math.abs(o / ref - 1) > 0.3;
    caja.innerHTML = `<p class="principal-l">${vende ? 'Donde más te dan es' : 'Donde menos pagas es'} <strong>${a.t}</strong></p><p class="principal">${$f(a.p * c)}</p><p>${z.p === a.p ? 'En todos lados es igual.' : `${z.t[0].toUpperCase() + z.t.slice(1)} serían ${$f(z.p * c)}: <strong>${$f(Math.abs(a.p - z.p) * c)}</strong> ${vende ? 'menos' : 'más'}.`}</p>
      ${lejos ? '<p class="aviso">Ese precio está muy lejos de los demás. Revísalo antes de cambiar.</p>' : ''}
      <ol class="ga-lista ri-lista">${l.map((x, i) => `<li class="${i ? '' : 'primero'}${x.k === 'tuyo' ? ' tuyo' : ''}"><span class="ga-n">${x.n}</span><strong>${$f(x.p * c)}</strong><span class="ch-b"><i style="width:${(x.p / max * 100).toFixed(1)}%"></i></span><small>${n(x.p)} pesos por ${MON[m][0]}</small></li>`).join('')}</ol>`;
  }
  /* Conversor de ida y vuelta, con la tasa que se elija */
  function convertir(desde) {
    const t = K.usd[$('cd-tasa').value][1], a = $('cd-usd'), b = $('cd-cup'), v = C.leerNumero((desde === 'cup' ? b : a).value), otro = desde === 'cup' ? a : b;
    otro.value = v > 0 ? n(desde === 'cup' ? v / t : v * t) : '';
    const d = desde === 'cup' ? v / t : v; $('cd-conv').innerHTML = d > 0 ? `Son <strong>${n(d / (D.minimo / K.usd.informal[1]), 1)}</strong> salarios mínimos al precio de la calle.` : '';
  }
  function grafico() {
    const caja = $('cd-grafico'), W = Math.max(300, Math.min(caja.clientWidth - 38 || 700, 1000)), H = W < 500 ? 250 : 320, m = { a: 26, d: 22, b: 30, i: 44 }, t = f => Date.parse(f), t0 = t(SERIE[0][0]), t1 = t(SERIE[SERIE.length - 1][0]);
    const X = f => m.i + (t(f) - t0) / (t1 - t0) * (W - m.i - m.d), Y = v => H - m.b - (v - 300) / 700 * (H - m.a - m.b);
    let g = ''; for (const q of [400, 600, 800, 1000]) g += `<line x1="${m.i}" x2="${W - m.d}" y1="${Y(q)}" y2="${Y(q)}" class="grilla"/><text x="${m.i - 8}" y="${Y(q) + 4}" text-anchor="end">${n(q)}</text>`;
    const eje = [0, 2, 4, 6, 8].filter(i => W > 500 || i % 4 === 0);
    g += eje.map(i => `<text x="${X(SERIE[i][0])}" y="${H - 8}" text-anchor="${i === 0 ? 'start' : i === 8 ? 'end' : 'middle'}">${dia(SERIE[i][0], { month: 'short', year: '2-digit' })}</text>`).join('');
    caja.innerHTML = `<div class="lienzo"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="La tasa flotante oficial pasó de 410 pesos en diciembre de 2025 a 934 en diciembre de 2026">${g}<path d="M${SERIE.map(x => X(x[0]).toFixed(1) + ',' + Y(x[1]).toFixed(1)).join('L')}" fill="none" stroke="#2fa9ae" stroke-width="2" stroke-linejoin="round"/>${SERIE.map((x, i) => `<circle cx="${X(x[0])}" cy="${Y(x[1])}" r="4" fill="#2fa9ae"/>${i === 0 || i === 8 || W > 500 ? `<text x="${X(x[0])}" y="${Y(x[1]) - 11}" text-anchor="${i === 0 ? 'start' : i === 8 ? 'end' : 'middle'}">${n(x[1])}</text>` : ''}`).join('')}</svg></div>
      <details class="comparar"><summary>Ver los números en una tabla</summary><div class="tabla-ancha cotizaciones"><table><thead><tr><th scope="col">Fecha</th><th scope="col">Pesos por dólar</th><th scope="col">Cambio</th></tr></thead><tbody>${SERIE.map((x, i) => `<tr><th scope="row">${dia(x[0])}</th><td><strong>${n(x[1])}</strong></td><td>${i ? '+' + n((x[1] / SERIE[i - 1][1] - 1) * 100, 1) + '%' : ''}</td></tr>`).reverse().join('')}</tbody></table></div></details>`;
  }

  C.paginaDolarCu = () => {
    C.fijarPais('cu'); C.paginaTexto('../');
    const viejo = (Date.now() - Date.parse(D.cambioDia + 'T12:00:00')) / 864e5 > 10;
    $('cd-fecha').textContent = `Precios del ${dia(D.cambioDia)}`;
    $('cd-vieja').hidden = !viejo;
    $('cd-tasa').innerHTML = U.TASAS.map(([k, l]) => `<option value="${k}">${l}</option>`).join('');
    $('cd-panel').hidden = false;
    fichas(); tabla(); cuenta(); convertir(); grafico();
    ['cd-mon', 'cd-op', 'cd-n', 'cd-o'].forEach(i => $(i).addEventListener('input', cuenta));
    $('cd-usd').addEventListener('input', () => convertir()); $('cd-tasa').addEventListener('input', () => convertir()); $('cd-cup').addEventListener('input', () => convertir('cup'));
    let ancho = innerWidth; addEventListener('resize', () => { if (innerWidth !== ancho) { ancho = innerWidth; grafico(); } });
  };
})();
