/* Página ec/donde-rinde-mas.html: qué banco o cooperativa paga más por una póliza (depósito a plazo fijo).
   LAS TASAS VAN A MANO, cada mes, del tarifario que publica cada entidad. t: [desde qué día, tasa anual], para el tramo de monto min–max.
   La del Banco Central (BCE) es el promedio de todas las entidades. */
(function () {
  'use strict';
  const C = window.Calc, CLAVE = 'calc:rinde-ec', $ = id => document.getElementById(id);
  const D = {
    mes: 'diciembre de 2026', ret: 3, exento: 180, seguro: 32000,
    bce: { mes: 'noviembre de 2026', t: [[30, 3.96], [61, 4.20], [91, 4.38], [121, 4.28], [181, 4.83], [361, 6.19]] },
    l: [
      { n: 'Cooperativa Oscus', coop: 1, min: 100, max: 1e9, t: [[30, 3.90], [61, 4.45], [91, 4.70], [121, 5.00], [181, 5.75], [271, 6.00], [361, 6.60]], u: 'https://firebasestorage.googleapis.com/v0/b/oscus-75618.appspot.com/o/pdfs%2FTasa-Pasiva%2FTASAS%20DE%20INTER%C3%89S%20PASIVAS%20DICIEMBRE%202026?alt=media&token=0c7ea1ba-761e-4ca6-ac3d-ae130ef248b5' },
      { n: 'Banco VisionFund', min: 300, max: 10000, t: [[31, 3.00], [61, 3.25], [91, 3.40], [121, 3.65], [151, 4.10], [181, 4.60], [271, 5.30], [361, 5.50]], u: 'https://visionfund.ec/docs/transparencia/diciembretarifario26ok.pdf' },
      { n: 'Cooperativa Jardín Azuayo', coop: 1, min: 1, max: 1e9, t: [[30, 3.80], [60, 4.10], [90, 4.30], [180, 4.60], [270, 4.80], [360, 5.45]], de: 'noviembre', u: 'https://www.jardinazuayo.fin.ec/wp-content/uploads/2026/11/Pizarra-Informativa-6-noviembre-2026.pdf' },
      { n: 'Cooperativa JEP', coop: 1, min: 100, max: 20000.99, t: [[31, 3.90], [61, 4.10], [91, 4.30], [121, 4.50], [181, 4.70], [271, 4.90], [361, 5.35]], u: 'https://www.jep.coop/documents/20182/0/Costos-Financieros-Diciembre-2026.pdf/' },
      { n: 'Banco del Austro', min: 1000, max: 9999.99, t: [[31, 3.20], [61, 3.35], [91, 3.80], [121, 4.15], [181, 4.80], [271, 5.00], [361, 5.15]], por: 'por internet', u: 'https://www.bancodelaustro.com/Portals/0/Tarifarios/TasasPasivas.pdf' },
      { n: 'Banco Internacional', min: 1000, max: 25000, t: [[31, 3.20], [61, 3.40], [91, 3.60], [121, 4.00], [181, 4.35], [271, 4.50], [361, 4.70]], por: 'por internet', u: 'https://www.bancointernacional.com.ec/info-tarifarios/interes-pasivas' },
      { n: 'Banco Pichincha', min: 500, max: 4999.99, t: [[31, 2.65], [61, 2.85], [91, 3.05], [121, 3.75], [181, 4.05], [241, 4.10], [301, 4.15], [361, 4.20]], por: 'por internet', u: 'https://www.pichincha.com/sites/default/files/documents/2026-12/tarifario-web-diciembre-2026-3.pdf' },
      { n: 'Banco Bolivariano', min: 1, max: 50000, t: [[31, 2.95], [61, 3.05], [91, 3.15], [121, 3.25], [181, 3.50], [361, 3.75]], u: 'https://portalbb-multimedia.bolivariano.com/docs/default-source/general-pdf/gobierno-corporativo/transparencia-de-la-informaci%C3%B3n/tasasoficinas_01122026.pdf' },
      { n: 'Banco del Pacífico', min: 1000, max: 3999.99, t: [[1, 2.10], [31, 2.25], [61, 2.50], [91, 2.75], [121, 3.20], [181, 3.50], [271, 3.85]], por: 'hasta 360 días', u: 'https://www.bancodelpacifico.com/BancoPacifico/media/pdf/TranspInformacion/2026/Tasas-Pasivas.pdf' }
    ]
  };
  const PLAZOS = [[31, '1 mes (31 días)'], [61, '2 meses (61 días)'], [91, '3 meses (91 días)'], [181, '6 meses (181 días)'], [271, '9 meses (271 días)'], [361, '1 año (361 días)']];
  let est = { monto: 2000, plazo: 361, banco: '', of: '' };
  const plata = n => '$' + n.toLocaleString('es-EC', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' }), pct = n => n.toLocaleString('es-EC', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%';
  const tasa = (t, d) => { let r = null; for (const [x, y] of t) if (d >= x) r = y; return r; };
  const gana = t => est.monto * t / 100 * est.plazo / 360, neto = g => est.plazo >= D.exento ? g : g * (1 - D.ret / 100);
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(est)); } catch (e) {} };
  const enlace = b => `<a href="${b.u}" target="_blank" rel="noopener">${b.n}</a>`;

  function pintar() {
    const caja = $('re-r'); if (!(est.monto > 0)) { caja.innerHTML = '<p>Escribe cuánto dinero tienes.</p>'; return; }
    const l = D.l.filter(b => est.monto >= b.min).map(b => ({ ...b, x: tasa(b.t, est.plazo) })).sort((a, b) => b.x - a.x), m = l[0], g = gana(m.x), tuyo = l.find(b => b.n === est.banco), bce = tasa(D.bce.t, est.plazo), of = parseFloat(String(est.of).replace(',', '.'));
    const nom = PLAZOS.find(p => p[0] === est.plazo)[1].replace(/ \(.*/, '');
    let h = `<p class="principal-l">A ${nom}, la que más paga de esta lista es <strong>${m.n}</strong>. Ganas</p><p class="principal">${plata(neto(g))}</p><p>Es una tasa de ${pct(m.x)} por año. ${est.plazo >= D.exento ? 'A ese plazo no te retienen impuesto.' : `Ya restamos ${plata(g - neto(g))} de retención: ${D.ret}% de lo que ganas.`} Al final recibes <strong>${plata(est.monto + neto(g))}</strong>.</p>`;
    if (est.banco) h += `<p class="diferencia">${!tuyo ? `${est.banco} pide un monto mayor para abrir una póliza.` : tuyo.x === m.x ? 'Tu entidad es la que más paga de la lista.' : `En ${tuyo.n} ganarías ${plata(neto(gana(tuyo.x)))}: <strong>${plata(neto(g) - neto(gana(tuyo.x)))} menos</strong>.`}</p>`;
    if (of > 0) h += `<p class="diferencia">${of > 15 ? 'Cuidado: una tasa tan alta no es normal en Ecuador. Comprueba que la entidad esté autorizada antes de entregar tu dinero.' : `Te ofrecen ${pct(of)}: ganarías ${plata(neto(gana(of)))}. ${of >= m.x ? 'Es mejor que todas las de la lista. Confirma que la entidad tenga seguro de depósitos.' : `Está ${of >= bce ? 'por encima' : 'por debajo'} del promedio del país para ese plazo (${pct(bce)}).`}`}</p>`;
    if (est.monto > D.seguro) h += `<p class="aviso">El seguro de depósitos cubre hasta ${plata(D.seguro)} por persona en los bancos y en las cooperativas más grandes. Con tu monto conviene repartir entre dos o más.</p>`;
    h += `<ol class="ga-lista ri-lista">${l.map(b => `<li class="${b === m ? 'primero' : ''}${b === tuyo ? ' tuyo' : ''}"><span class="ga-n">${b.n}${b === tuyo ? ' <small>La tuya</small>' : ''}</span><strong>${pct(b.x)}</strong><span class="ch-b"><i style="width:${(b.x / m.x * 100).toFixed(1)}%"></i></span><small>Ganas ${plata(neto(gana(b.x)))}${b.por ? ` · ${b.por}` : ''}${b.de ? ` · tasa de ${b.de}` : ''}${est.monto > b.max ? ' · por tu monto puede pagar más' : ''}</small></li>`).join('')}</ol><p class="aviso">Promedio de todas las entidades del país a ese plazo: ${pct(bce)} (Banco Central, ${D.bce.mes}).</p>`;
    caja.innerHTML = h;
  }
  function tabla() {
    $('re-tabla').innerHTML = `<div class="tabla-ancha"><table><thead><tr><th scope="col">Entidad</th>${PLAZOS.map(p => `<th scope="col">${p[1].replace(/ \(.*/, '')}</th>`).join('')}</tr></thead><tbody>${D.l.map(b => `<tr><th scope="row">${enlace(b)}</th>${PLAZOS.map(p => `<td>${pct(tasa(b.t, p[0]))}</td>`).join('')}</tr>`).join('')}<tr><th scope="row">Promedio del país</th>${PLAZOS.map(p => `<td><strong>${pct(tasa(D.bce.t, p[0]))}</strong></td>`).join('')}</tr></tbody></table></div>`;
  }
  C.paginaRindeEC = () => {
    C.fijarPais('ec');
    C.paginaTexto('../');
    try { Object.assign(est, JSON.parse(localStorage.getItem(CLAVE)) || {}); } catch (e) {}
    $('re-fecha').textContent = `Tasas publicadas por cada entidad en ${D.mes}`;
    const num = n => n ? n.toLocaleString('es-EC', { useGrouping: 'always' }) : '';
    $('re-monto').value = num(est.monto); $('re-of').value = est.of;
    $('re-plazo').innerHTML = PLAZOS.map(p => `<option value="${p[0]}"${p[0] === est.plazo ? ' selected' : ''}>${p[1]}</option>`).join('');
    $('re-banco').innerHTML = '<option value="">No comparar</option>' + D.l.map(b => b.n).sort((a, b) => a.localeCompare(b, 'es')).map(n => `<option${n === est.banco ? ' selected' : ''}>${n}</option>`).join('');
    $('re-monto').addEventListener('input', e => { est.monto = +e.target.value.replace(/\D/g, ''); e.target.value = num(est.monto); guardar(); pintar(); });
    [['re-plazo', 'plazo'], ['re-banco', 'banco'], ['re-of', 'of']].forEach(([id, k]) => $(id).addEventListener('input', e => { est[k] = k === 'plazo' ? +e.target.value : e.target.value; guardar(); pintar(); }));
    pintar(); tabla();
  };
})();
