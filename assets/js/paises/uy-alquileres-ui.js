/* Página uy/alquileres.html: cuánto sube el alquiler según lo que diga el contrato, la inflación y cuánto vale hoy un monto de antes.
   Datos en vivo de datosuruguay.com (CC BY 4.0). Los coeficientes que todavía no están ahí salen de uy-casa.js. */
(function () {
  'use strict';
  const C = window.Calc, API = window.URUGUAY_DATOS || 'https://datosuruguay.com/api/v1/', CLAVE = 'calc:alquiler-uy';
  const $ = id => document.getElementById(id);
  const pedir = u => fetch(API + u).then(r => r.ok ? r.json() : Promise.reject(new Error(u + ' ' + r.status))).then(r => r.data);
  const serie = (l, s) => Object.fromEntries(l.filter(x => !s || x.series === s).map(x => [x.date.slice(0, s === 'ui' || s === 'usd' ? 10 : 7), +x.value]));
  const plata = (n, d = 0) => '$ ' + n.toLocaleString('es-UY', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' }).replace(/ /g, '');
  const pct = n => n.toLocaleString('es-UY', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%';
  const mas = (m, n) => { const [a, b] = m.split('-').map(Number), t = a * 12 + b - 1 + n; return `${Math.floor(t / 12)}-${String(t % 12 + 1).padStart(2, '0')}`; };
  const nombre = m => new Date(m + '-15T12:00:00').toLocaleDateString('es-UY', { month: 'long', year: 'numeric' });
  const hoy = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Montevideo' }), MES = hoy.slice(0, 7);
  /* Valor diario que regía al empezar el mes: si ese día no hay, el último anterior */
  const alDia = (s, m) => { const f = Object.keys(s).filter(d => d <= m + '-01').sort().pop(); return f && s[f]; };
  let d, est = { a: 25000, mes: '', forma: 'ley', monto: 10000, desde: mas(MES, -61) };
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(est)); } catch (e) {} };
  const cociente = (a, b) => a && b ? a / b : null;
  const FORMAS = {
    ley: ['Con el coeficiente oficial', m => d.coef[m] || null], ui: ['En Unidades Indexadas (UI)', m => cociente(alDia(d.ui, m), alDia(d.ui, mas(m, -12)))], ipc: ['Con la inflación (IPC)', m => cociente(d.ipc[mas(m, -1)], d.ipc[mas(m, -13)])],
    ur: ['En Unidades Reajustables (UR)', m => cociente(d.ur[m], d.ur[mas(m, -12)])], usd: ['En dólares', m => cociente(alDia(d.usd, m), alDia(d.usd, mas(m, -12)))]
  };
  const numero = s => +String(s).replace(/\D/g, '') || 0;

  function fichas() {
    const mc = Object.keys(d.coef).filter(m => m <= MES).sort().pop(), mi = Object.keys(d.anual).sort().pop(), fu = Object.keys(d.ui).filter(f => f <= hoy).sort().pop(), mr = Object.keys(d.ur).sort().pop();
    const f = [['Reajuste de alquiler', pct((d.coef[mc] - 1) * 100), `Contratos que cumplen el año en ${nombre(mc)}${d.estimado === mc ? ' (estimado)' : ''}`], ['Inflación en un año', pct(d.anual[mi]), `Hasta ${nombre(mi)}. En el mes, ${pct(d.mensual[mi])}`], ['Unidad Indexada', plata(d.ui[fu], 4), 'Valor de hoy'], ['Unidad Reajustable', plata(d.ur[mr], 2), `Valor de ${nombre(mr)}`]];
    $('al-fichas').innerHTML = f.map(x => `<div class="ficha-dolar"><h3>${x[0]}</h3><p class="grande">${x[1]}</p><p>${x[2]}</p></div>`).join('');
    $('al-fecha').textContent = `Con datos hasta ${nombre(mi)}`;
  }
  function reajuste() {
    const caja = $('al-r'), l = Object.entries(FORMAS).map(([k, [t, f]]) => [k, t, f(est.mes)]).filter(x => x[2]), e = l.find(x => x[0] === est.forma);
    if (!est.a) { caja.innerHTML = '<p>Escribí cuánto pagás de alquiler.</p>'; return; }
    if (!e) { caja.innerHTML = '<p>Todavía no está ese dato para el mes que elegiste. Probá con otro mes.</p>'; return; }
    const nuevo = est.a * e[2], max = Math.max(...l.map(x => x[2])), dif = nuevo - est.a, sube = dif >= 0;
    caja.innerHTML = `<p class="principal-l">Desde ${nombre(est.mes)} pagás</p><p class="principal">${plata(nuevo)}</p><p>Son <strong>${plata(Math.abs(dif))}</strong> ${sube ? 'más' : 'menos'} por mes: ${sube ? 'sube' : 'baja'} ${pct(Math.abs(e[2] - 1) * 100)}.${est.forma === 'ley' && d.estimado === est.mes ? ' El coeficiente de ese mes es una estimación: esperá el decreto para cerrar el monto.' : ''}</p>
      <h3>Cómo quedaría según el contrato</h3><ol class="ga-lista ri-lista">${l.sort((a, b) => a[2] - b[2]).map(x => `<li${x[0] === est.forma ? ' class="tuyo"' : ''}><span class="ga-n">${x[1]}${x[0] === est.forma ? ' <small>Tu contrato</small>' : ''}</span><strong>${plata(est.a * x[2])}</strong><span class="ch-b"><i style="width:${(x[2] / max * 100).toFixed(1)}%"></i></span><small>${x[2] >= 1 ? 'Sube' : 'Baja'} ${pct(Math.abs(x[2] - 1) * 100)}</small></li>`).join('')}</ol>`;
  }
  function antes() {
    const caja = $('al-antes-r'), ult = Object.keys(d.ipc).sort().pop(), a = d.ipc[est.desde];
    if (!est.monto || !a) { caja.innerHTML = '<p>Escribí un monto y elegí un mes que ya tenga el índice publicado.</p>'; return; }
    const k = d.ipc[ult] / a;
    caja.innerHTML = `<p class="principal-l">${plata(est.monto)} de ${nombre(est.desde)} equivalen hoy a</p><p class="principal">${plata(est.monto * k)}</p><p>Los precios subieron ${pct((k - 1) * 100)} hasta ${nombre(ult)}. Si hoy tenés los mismos ${plata(est.monto)}, comprás lo que entonces costaba ${plata(est.monto / k)}.</p>`;
  }
  function grafico() {
    const caja = $('al-grafico'), desde = mas(MES, -60), ms = Object.keys(d.anual).filter(m => m >= desde).sort(), S = [['Inflación en un año', '#2fa9ae', m => d.anual[m]], ['Reajuste de alquiler', '#f7e463', m => d.coef[m] && (d.coef[m] - 1) * 100]];
    const W = Math.max(300, Math.min(caja.clientWidth - 38 || 700, 1100)), H = W < 500 ? 260 : 320, m = { a: 14, d: 14, b: 30, i: 44 }, todos = S.flatMap(s => ms.map(s[2]).filter(Boolean)), y1 = Math.ceil(Math.max(...todos) / 2) * 2, X = i => m.i + i / (ms.length - 1) * (W - m.i - m.d), Y = v => H - m.b - v / y1 * (H - m.a - m.b);
    let g = ''; for (let q = 0; q <= y1; q += 2) g += `<line x1="${m.i}" x2="${W - m.d}" y1="${Y(q)}" y2="${Y(q)}" class="grilla"/><text x="${m.i - 8}" y="${Y(q) + 4}" text-anchor="end">${q}%</text>`;
    const n = W < 500 ? 3 : 5; for (let i = 0; i < n; i++) { const j = Math.round((ms.length - 1) * i / (n - 1)); g += `<text x="${X(j)}" y="${H - 8}" text-anchor="${i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}">${new Date(ms[j] + '-15').toLocaleDateString('es-UY', { month: 'short', year: 'numeric' })}</text>`; }
    caja.innerHTML = `<p class="al-claves">${S.map(s => `<span><i style="background:${s[1]}"></i>${s[0]}</span>`).join('')}</p><div class="lienzo"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Inflación y reajuste de alquileres, mes a mes, en los últimos cinco años">${g}${S.map(s => `<path d="M${ms.map((x, i) => s[2](x) ? `${X(i).toFixed(1)},${Y(s[2](x)).toFixed(1)}` : '').filter(Boolean).join('L')}" fill="none" stroke="${s[1]}" stroke-width="2" stroke-linejoin="round"/>`).join('')}<g class="cursor" visibility="hidden"><line y1="${m.a}" y2="${H - m.b}"/></g></svg><div class="globo" hidden></div></div>
      <details class="comparar"><summary>Ver los últimos doce meses en una tabla</summary><div class="tabla-ancha"><table><thead><tr><th scope="col">Mes</th><th scope="col">Inflación del mes</th><th scope="col">En un año</th><th scope="col">Reajuste</th></tr></thead><tbody>${ms.slice(-12).reverse().map(x => `<tr><th scope="row">${nombre(x)}</th><td>${pct(d.mensual[x])}</td><td>${pct(d.anual[x])}</td><td>${d.coef[x] ? pct((d.coef[x] - 1) * 100) : 'Sin dato'}</td></tr>`).join('')}</tbody></table></div></details>`;
    const svg = caja.querySelector('svg'), cur = caja.querySelector('.cursor'), globo = caja.querySelector('.globo');
    const mover = e => {
      const r = svg.getBoundingClientRect(), i = Math.max(0, Math.min(ms.length - 1, Math.round(((e.clientX - r.left) * W / r.width - m.i) / (W - m.i - m.d) * (ms.length - 1)))), px = X(i) * r.width / W;
      cur.setAttribute('visibility', 'visible'); cur.children[0].setAttribute('x1', X(i)); cur.children[0].setAttribute('x2', X(i));
      globo.hidden = false; globo.innerHTML = `<strong>${nombre(ms[i])}</strong>${S.map(s => s[2](ms[i]) ? `<span>${s[0]}: ${pct(s[2](ms[i]))}</span>` : '').join('')}`; globo.style.top = '8px'; globo.style.left = Math.max(0, px > r.width / 2 ? px - globo.offsetWidth - 12 : px + 12) + 'px';
    };
    svg.addEventListener('pointermove', mover); svg.addEventListener('pointerdown', mover); svg.addEventListener('pointerleave', () => { cur.setAttribute('visibility', 'hidden'); globo.hidden = true; });
  }

  C.paginaAlquileresUY = () => {
    C.fijarPais('uy');
    C.paginaTexto('../');
    try { Object.assign(est, JSON.parse(localStorage.getItem(CLAVE)) || {}); } catch (e) {}
    Promise.all([pedir('rental-adjustment?limit=62'), pedir('inflation?limit=420'), pedir('indexed-units/ui?limit=800'), pedir('indexed-units/ur?limit=30'), pedir('exchange-rates/usd?limit=600')]).then(([r, i, ui, ur, usd]) => {
      const oficial = serie(r, 'coefficient'), extra = Object.fromEntries((C.coefAlquiler || []).map(x => [x[0], x[2]]));
      d = { coef: { ...extra, ...oficial }, estimado: oficial['2026-12'] ? '' : '2026-12', ipc: serie(i, 'index_total_country'), anual: serie(i, 'annual_12m_total_country'), mensual: serie(i, 'monthly_total_country'), ui: serie(ui, 'ui'), ur: serie(ur, 'ur'), usd: serie(usd, 'usd') };
      const meses = Array.from({ length: 12 }, (_, k) => mas(MES, -k)); if (!meses.includes(est.mes)) est.mes = meses.find(m => d.coef[m]) || meses[0];
      $('al-mes').innerHTML = meses.map(m => `<option value="${m}"${m === est.mes ? ' selected' : ''}>${nombre(m)}</option>`).join('');
      $('al-forma').innerHTML = Object.entries(FORMAS).map(([k, f]) => `<option value="${k}"${k === est.forma ? ' selected' : ''}>${f[0]}</option>`).join('');
      const num = n => n ? n.toLocaleString('es-UY', { useGrouping: 'always' }) : '';
      $('al-a').value = num(est.a); $('al-monto').value = num(est.monto); const [da, dm] = est.desde.split('-');
      $('al-dm').innerHTML = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')).map(m => `<option value="${m}"${m === dm ? ' selected' : ''}>${new Date(`2024-${m}-15`).toLocaleDateString('es-UY', { month: 'long' })}</option>`).join('');
      $('al-da').innerHTML = Array.from({ length: +MES.slice(0, 4) - 1993 }, (_, i) => +MES.slice(0, 4) - i).map(a => `<option${String(a) === da ? ' selected' : ''}>${a}</option>`).join('');
      ['al-dm', 'al-da'].forEach(id => $(id).addEventListener('change', () => { est.desde = `${$('al-da').value}-${$('al-dm').value}`; guardar(); antes(); }));
      $('al-panel').hidden = false; fichas(); reajuste(); antes(); grafico();
      [['al-a', 'a', reajuste], ['al-monto', 'monto', antes]].forEach(([id, k, f]) => $(id).addEventListener('input', e => { est[k] = numero(e.target.value); e.target.value = num(est[k]); guardar(); f(); }));
      [['al-mes', 'mes', reajuste], ['al-forma', 'forma', reajuste]].forEach(([id, k, f]) => $(id).addEventListener('change', e => { est[k] = e.target.value; guardar(); f(); }));
      let ancho = innerWidth; addEventListener('resize', () => { if (innerWidth !== ancho) { ancho = innerWidth; grafico(); } });
    }).catch(() => { $('al-fecha').textContent = 'No pudimos traer los datos. Probá de nuevo en unos minutos.'; });
  };
})();
