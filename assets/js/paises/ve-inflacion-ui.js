/* Página ve/inflacion.html: sueldo contra precios y contra el dólar, canasta y valor de un monto de antes.
   Los datos están en ve.js (D.inpc y D.cierre) y se cargan a mano cada mes. */
(function () {
  'use strict';
  const C = window.Calc, D = C.paises.ve.datos, CLAVE = 'calc:inflacion-ve', $ = id => document.getElementById(id);
  const ipc = D.indice, dol = D.dolarMes, ult = D.ultimoIndice;
  const plata = n => 'Bs. ' + n.toLocaleString('es-VE', { maximumFractionDigits: n < 100 ? 2 : 0, minimumFractionDigits: n < 100 ? 2 : 0, useGrouping: 'always' });
  const usd = n => 'US$ ' + n.toLocaleString('es-VE', { maximumFractionDigits: 0, useGrouping: 'always' });
  const pct = (n, d = 1) => n.toLocaleString('es-VE', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' }) + '%';
  const mas = (m, n) => { const [a, b] = m.split('-').map(Number), t = a * 12 + b - 1 + n; return `${Math.floor(t / 12)}-${String(t % 12 + 1).padStart(2, '0')}`; };
  const nombre = (m, o = { month: 'long', year: 'numeric' }) => new Date(m + '-15T12:00:00').toLocaleDateString('es-VE', o);
  const numero = s => +String(s).replace(/\D/g, '') || 0, num = n => n ? n.toLocaleString('es-VE', { useGrouping: 'always' }) : '';
  const sube = (m, n) => (ipc[m] / ipc[mas(m, -n)] - 1) * 100;
  let est;
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(est)); } catch (e) {} };
  /* Lo que subieron los precios medidos en dólares del BCV */
  const enDolares = m => ipc[ult] / ipc[m] / (dol[ult] / dol[m]);
  const viejo = m => m < '2021-10' ? '<p class="aviso">Los montos de antes de octubre de 2021 van con seis ceros menos: divide entre un millón.</p>' : '';

  function fichas() {
    const d = (enDolares(mas(ult, -12)) - 1) * 100;
    $('in-fichas').innerHTML = [['En un año', pct(sube(ult, 12)), `Hasta ${nombre(ult)}`], ['En el mes', pct(sube(ult, 1)), nombre(ult)], ['En dólares del BCV, en un año', pct(d), d > 0 ? 'Los precios subieron más que el dólar' : 'El dólar subió más que los precios'], ['Canasta de alimentos', usd(D.canasta), 'Familia de cinco personas, noviembre de 2026']]
      .map(x => `<div class="ficha-dolar"><h3>${x[0]}</h3><p class="grande">${x[1]}</p><p>${x[2]}</p></div>`).join('');
    $('in-fecha').textContent = `Con datos hasta ${nombre(ult)}`;
  }
  function sueldo() {
    const caja = $('in-r'), a = ipc[est.desde];
    if (!est.antes || !a) { caja.innerHTML = '<p>Escribe cuánto ganabas y elige un mes con inflación publicada.</p>'; return; }
    const k = ipc[ult] / a, meta = est.antes * k, d = est.hoy - meta, dA = dol[est.desde] && est.antes / dol[est.desde], dH = est.hoy / dol[ult];
    caja.innerHTML = `<p class="principal-l">Para comprar lo mismo tendrías que ganar</p><p class="principal">${plata(meta)}</p><p>Desde ${nombre(est.desde)} los precios se multiplicaron por ${k.toLocaleString('es-VE', { maximumFractionDigits: k < 10 ? 2 : 0 })}.</p>${est.hoy ? `<p class="diferencia">${Math.abs(d) < meta * 0.002 ? 'Estás igual: tu sueldo subió lo mismo que los precios.' : d > 0 ? `Le ganaste a la inflación: ganas <strong>${plata(d)} más</strong> de lo necesario por mes.` : `Te faltan <strong>${plata(-d)} por mes</strong>. Con tu sueldo de hoy compras ${pct(-d / meta * 100)} menos que antes.`}</p>${dA ? `<p>En dólares del BCV ganabas ${usd(dA)} y ahora ganas ${usd(dH)}.</p>` : ''}` : ''}${viejo(est.desde)}`;
  }
  function dolares() {
    const caja = $('in-usd-r');
    if (!est.usd || !ipc[est.udesde] || !dol[est.udesde]) { caja.innerHTML = '<p>Escribe tu sueldo y elige un mes desde octubre de 2021.</p>'; return; }
    const k = enDolares(est.udesde), meta = est.usd * k;
    caja.innerHTML = `<p class="principal-l">Para comprar lo mismo que en ${nombre(est.udesde)} necesitas</p><p class="principal">${usd(meta)}</p><p>${Math.abs(k - 1) < 0.005 ? 'Los precios subieron casi lo mismo que el dólar del BCV: compras igual que antes.' : k > 1 ? `Los precios subieron ${pct((k - 1) * 100)} más que el dólar del BCV. Si sigues ganando ${usd(est.usd)}, compras ${pct((1 - 1 / k) * 100)} menos.` : `El dólar del BCV subió más que los precios. Con los mismos ${usd(est.usd)} compras ${pct((1 / k - 1) * 100)} más.`}</p>`;
  }
  function canasta() {
    const caja = $('in-can-r'), per = Math.min(20, est.per), costo = D.canasta / 5 * per;
    if (!est.ing || !per) { caja.innerHTML = '<p>Escribe el ingreso de la casa y cuántas personas viven.</p>'; return; }
    const p = est.ing / costo * 100, d = est.ing - costo;
    caja.innerHTML = `<p class="principal-l">Tu ingreso cubre</p><p class="principal">${pct(p, 0)} de la canasta</p><p>La comida del mes para ${per === 1 ? 'una persona' : per + ' personas'} cuesta unos ${usd(costo)}. ${d < 0 ? `Faltan <strong>${usd(-d)}</strong>.` : `Quedan <strong>${usd(d)}</strong> para todo lo demás.`}</p><p>El ingreso mínimo integral, de ${usd(D.integral)}, cubre ${pct(D.integral / costo * 100, 0)}.</p>`;
  }
  function antes() {
    const caja = $('in-monto-r'), a = ipc[est.mdesde];
    if (!est.monto || !a) { caja.innerHTML = '<p>Escribe un monto y elige un mes con inflación publicada.</p>'; return; }
    const k = ipc[ult] / a;
    caja.innerHTML = `<p class="principal-l">${plata(est.monto)} de ${nombre(est.mdesde)} equivalen hoy a</p><p class="principal">${plata(est.monto * k)}</p><p>Si los guardaste en bolívares, hoy compras lo que entonces costaba ${plata(est.monto / k)}.${dol[est.mdesde] ? ` Si los hubieras pasado a dólares del BCV, tendrías ${plata(est.monto / dol[est.mdesde] * dol[ult])}.` : ''}</p>${viejo(est.mdesde)}`;
  }
  function grafico() {
    const caja = $('in-grafico'), ms = Object.keys(ipc).filter(m => ipc[mas(m, -12)]), v = ms.map(m => sube(m, 12)), N = ms.length - 1;
    const W = Math.max(300, Math.min(caja.clientWidth - 38 || 700, 1100)), H = W < 500 ? 260 : 320, m = { a: 14, d: 14, b: 30, i: 54 }, y1 = Math.ceil(Math.max(...v) / 100) * 100, X = i => m.i + i / N * (W - m.i - m.d), Y = q => H - m.b - q / y1 * (H - m.a - m.b);
    let g = ''; for (let q = 0; q <= y1; q += 100) g += `<line x1="${m.i}" x2="${W - m.d}" y1="${Y(q)}" y2="${Y(q)}" class="grilla"/><text x="${m.i - 8}" y="${Y(q) + 4}" text-anchor="end">${q}%</text>`;
    const n = W < 500 ? 3 : 5; for (let i = 0; i < n; i++) { const j = Math.round(N * i / (n - 1)); g += `<text x="${X(j)}" y="${H - 8}" text-anchor="${i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}">${nombre(ms[j], { month: 'short', year: 'numeric' })}</text>`; }
    caja.innerHTML = `<div class="lienzo"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Inflación en un año, mes a mes, desde ${nombre(ms[0])}: ${pct(v[N])} en ${nombre(ult)}">${g}<path d="M${v.map((q, i) => `${X(i).toFixed(1)},${Y(q).toFixed(1)}`).join('L')}" fill="none" stroke="#2fa9ae" stroke-width="2" stroke-linejoin="round"/><g class="cursor" visibility="hidden"><line y1="${m.a}" y2="${H - m.b}"/></g></svg><div class="globo" hidden></div></div>
      <details class="comparar"><summary>Ver los últimos doce meses en una tabla</summary><div class="tabla-ancha cotizaciones"><table><thead><tr><th scope="col">Mes</th><th scope="col">En el mes</th><th scope="col">En un año</th><th scope="col">Dólar BCV al cierre</th></tr></thead><tbody>${ms.slice(-12).reverse().map(x => `<tr><th scope="row">${nombre(x)}</th><td>${pct(sube(x, 1))}</td><td>${pct(sube(x, 12))}</td><td>Bs. ${dol[x].toLocaleString('es-VE', { minimumFractionDigits: 2 })}</td></tr>`).join('')}</tbody></table></div></details>`;
    const svg = caja.querySelector('svg'), cur = caja.querySelector('.cursor'), globo = caja.querySelector('.globo');
    const mover = e => {
      const r = svg.getBoundingClientRect(), i = Math.max(0, Math.min(N, Math.round(((e.clientX - r.left) * W / r.width - m.i) / (W - m.i - m.d) * N))), px = X(i) * r.width / W;
      cur.setAttribute('visibility', 'visible'); cur.children[0].setAttribute('x1', X(i)); cur.children[0].setAttribute('x2', X(i));
      globo.hidden = false; globo.innerHTML = `<strong>${nombre(ms[i])}</strong><span>En un año: ${pct(v[i])}</span><span>En el mes: ${pct(sube(ms[i], 1))}</span>`; globo.style.top = '8px'; globo.style.left = Math.max(0, px > r.width / 2 ? px - globo.offsetWidth - 12 : px + 12) + 'px';
    };
    svg.addEventListener('pointermove', mover); svg.addEventListener('pointerdown', mover); svg.addEventListener('pointerleave', () => { cur.setAttribute('visibility', 'hidden'); globo.hidden = true; });
  }

  C.paginaInflacionVe = () => {
    C.fijarPais('ve');
    C.paginaTexto('../');
    est = { antes: 30000, hoy: 95000, desde: mas(ult, -12), usd: 300, udesde: mas(ult, -12), ing: 500, per: 4, monto: 1000, mdesde: mas(ult, -36) };
    try { Object.assign(est, JSON.parse(localStorage.getItem(CLAVE)) || {}); } catch (e) {}
    const fecha = (mes, anio, k, f) => {
      const [a, m] = est[k].split('-');
      $(mes).innerHTML = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')).map(x => `<option value="${x}"${x === m ? ' selected' : ''}>${nombre('2024-' + x, { month: 'long' })}</option>`).join('');
      $(anio).innerHTML = Array.from({ length: +ult.slice(0, 4) - 2020 }, (_, i) => +ult.slice(0, 4) - i).map(x => `<option${String(x) === a ? ' selected' : ''}>${x}</option>`).join('');
      [mes, anio].forEach(id => $(id).addEventListener('change', () => { est[k] = `${$(anio).value}-${$(mes).value}`; guardar(); f(); }));
    };
    fecha('in-sm', 'in-sa', 'desde', sueldo); fecha('in-um', 'in-ua', 'udesde', dolares); fecha('in-mm', 'in-ma', 'mdesde', antes);
    [['in-antes', 'antes', sueldo], ['in-hoy', 'hoy', sueldo], ['in-usd', 'usd', dolares], ['in-ing', 'ing', canasta], ['in-per', 'per', canasta], ['in-monto', 'monto', antes]].forEach(([id, k, f]) => { $(id).value = num(est[k]); $(id).addEventListener('input', e => { est[k] = numero(e.target.value); e.target.value = num(est[k]); guardar(); f(); }); });
    $('in-panel').hidden = false; fichas(); sueldo(); dolares(); canasta(); antes(); grafico();
    let ancho = innerWidth; addEventListener('resize', () => { if (innerWidth !== ancho) { ancho = innerWidth; grafico(); } });
  };
})();
