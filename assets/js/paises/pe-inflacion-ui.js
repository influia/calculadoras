/* Página pe/inflacion.html: sueldo contra inflación y cuánto vale hoy un monto de antes.
   El índice lo arma herramientas/dolar-datos.py y queda en la rama "datos-dolar". */
(function () {
  'use strict';
  const C = window.Calc, CLAVE = 'calc:inflacion-pe', $ = id => document.getElementById(id);
  const plata = n => 'S/ ' + Math.round(n).toLocaleString('es-PE', { useGrouping: 'always' });
  const pct = n => n.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%';
  const mas = (m, n) => { const [a, b] = m.split('-').map(Number), t = a * 12 + b - 1 + n; return `${Math.floor(t / 12)}-${String(t % 12 + 1).padStart(2, '0')}`; };
  const nombre = (m, o = { month: 'long', year: 'numeric' }) => new Date(m + '-15T12:00:00').toLocaleDateString('es-PE', o);
  const numero = s => +String(s).replace(/\D/g, '') || 0, num = n => n ? n.toLocaleString('es-PE', { useGrouping: 'always' }) : '';
  let ipc, ult, est;
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(est)); } catch (e) {} };
  const sube = (m, n) => (ipc[m] / ipc[mas(m, -n)] - 1) * 100;

  function fichas() {
    const min = C.paises.pe.datos.rmv, f = [['En un año', pct(sube(ult, 12)), `Hasta ${nombre(ult)}`], ['En el mes', pct(sube(ult, 1)), nombre(ult)], ['En lo que va del año', pct((ipc[ult] / ipc[`${+ult.slice(0, 4) - 1}-12`] - 1) * 100), `Desde diciembre de ${+ult.slice(0, 4) - 1}`], ['Sueldo mínimo', plata(min), 'Desde octubre de 2026']];
    $('in-fichas').innerHTML = f.map(x => `<div class="ficha-dolar"><h3>${x[0]}</h3><p class="grande">${x[1]}</p><p>${x[2]}</p></div>`).join('');
    $('in-fecha').textContent = `Con datos hasta ${nombre(ult)}`;
  }
  function sueldo() {
    const caja = $('in-r'), a = ipc[est.desde];
    if (!est.antes || !a) { caja.innerHTML = '<p>Escribe cuánto ganabas y elige un mes con índice publicado.</p>'; return; }
    const k = ipc[ult] / a, meta = est.antes * k, d = est.hoy - meta;
    caja.innerHTML = `<p class="principal-l">Para comprar lo mismo tendrías que ganar</p><p class="principal">${plata(meta)}</p><p>Desde ${nombre(est.desde)} los precios subieron ${pct((k - 1) * 100)}.</p>${est.hoy ? `<p class="diferencia">${Math.abs(d) < meta * 0.002 ? 'Estás igual: tu sueldo subió lo mismo que los precios.' : d > 0 ? `Le ganaste a la inflación: ganas <strong>${plata(d)} más</strong> de lo necesario por mes (${pct(d / meta * 100)}).` : `Perdiste contra la inflación: te faltan <strong>${plata(-d)} por mes</strong>. Con tu sueldo de hoy compras ${pct(-d / meta * 100)} menos que antes.`}</p>` : ''}`;
  }
  function antes() {
    const caja = $('in-monto-r'), a = ipc[est.mdesde];
    if (!est.monto || !a) { caja.innerHTML = '<p>Escribe un monto y elige un mes con índice publicado.</p>'; return; }
    const k = ipc[ult] / a;
    caja.innerHTML = `<p class="principal-l">${plata(est.monto)} de ${nombre(est.mdesde)} equivalen hoy a</p><p class="principal">${plata(est.monto * k)}</p><p>Los precios subieron ${pct((k - 1) * 100)} hasta ${nombre(ult)}. Si guardaste esos ${plata(est.monto)} en casa, hoy compras lo que entonces costaba ${plata(est.monto / k)}.</p>`;
  }
  function grafico() {
    const caja = $('in-grafico'), ms = Array.from({ length: 61 }, (_, i) => mas(ult, i - 60)), v = ms.map(m => sube(m, 12));
    const W = Math.max(300, Math.min(caja.clientWidth - 38 || 700, 1100)), H = W < 500 ? 260 : 320, m = { a: 14, d: 14, b: 30, i: 44 }, y0 = Math.min(0, Math.floor(Math.min(...v) / 2) * 2), y1 = Math.ceil(Math.max(...v) / 2) * 2, X = i => m.i + i / 60 * (W - m.i - m.d), Y = q => H - m.b - (q - y0) / (y1 - y0) * (H - m.a - m.b);
    let g = ''; for (let q = y0; q <= y1; q += 2) g += `<line x1="${m.i}" x2="${W - m.d}" y1="${Y(q)}" y2="${Y(q)}" class="grilla"/><text x="${m.i - 8}" y="${Y(q) + 4}" text-anchor="end">${q}%</text>`;
    const n = W < 500 ? 3 : 5; for (let i = 0; i < n; i++) { const j = Math.round(60 * i / (n - 1)); g += `<text x="${X(j)}" y="${H - 8}" text-anchor="${i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}">${nombre(ms[j], { month: 'short', year: 'numeric' })}</text>`; }
    caja.innerHTML = `<div class="lienzo"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Inflación en un año, mes a mes, en los últimos cinco años: ${pct(v[60])} en ${nombre(ult)}">${g}<path d="M${v.map((q, i) => `${X(i).toFixed(1)},${Y(q).toFixed(1)}`).join('L')}" fill="none" stroke="#2fa9ae" stroke-width="2" stroke-linejoin="round"/><g class="cursor" visibility="hidden"><line y1="${m.a}" y2="${H - m.b}"/></g></svg><div class="globo" hidden></div></div>
      <details class="comparar"><summary>Ver los últimos doce meses en una tabla</summary><div class="tabla-ancha cotizaciones"><table><thead><tr><th scope="col">Mes</th><th scope="col">En el mes</th><th scope="col">En un año</th></tr></thead><tbody>${ms.slice(-12).reverse().map(x => `<tr><th scope="row">${nombre(x)}</th><td>${pct(sube(x, 1))}</td><td>${pct(sube(x, 12))}</td></tr>`).join('')}</tbody></table></div></details>`;
    const svg = caja.querySelector('svg'), cur = caja.querySelector('.cursor'), globo = caja.querySelector('.globo');
    const mover = e => {
      const r = svg.getBoundingClientRect(), i = Math.max(0, Math.min(60, Math.round(((e.clientX - r.left) * W / r.width - m.i) / (W - m.i - m.d) * 60))), px = X(i) * r.width / W;
      cur.setAttribute('visibility', 'visible'); cur.children[0].setAttribute('x1', X(i)); cur.children[0].setAttribute('x2', X(i));
      globo.hidden = false; globo.innerHTML = `<strong>${nombre(ms[i])}</strong><span>En un año: ${pct(v[i])}</span><span>En el mes: ${pct(sube(ms[i], 1))}</span>`; globo.style.top = '8px'; globo.style.left = Math.max(0, px > r.width / 2 ? px - globo.offsetWidth - 12 : px + 12) + 'px';
    };
    svg.addEventListener('pointermove', mover); svg.addEventListener('pointerdown', mover); svg.addEventListener('pointerleave', () => { cur.setAttribute('visibility', 'hidden'); globo.hidden = true; });
  }

  C.paginaInflacionPE = () => {
    C.fijarPais('pe');
    C.paginaTexto('../');
    fetch((window.DOLAR_DATOS || 'https://raw.githubusercontent.com/influia/calculadoras/datos-dolar/') + 'pe-ipc.json').then(r => r.ok ? r.json() : Promise.reject(new Error(r.status))).then(d => {
      ipc = Object.fromEntries(d.ipc); ult = d.ipc[d.ipc.length - 1][0];
      est = { antes: 2000, hoy: 2100, desde: mas(ult, -36), monto: 1000, mdesde: mas(ult, -120) };
      try { Object.assign(est, JSON.parse(localStorage.getItem(CLAVE)) || {}); } catch (e) {}
      const fecha = (mes, anio, k, f) => {
        const [a, m] = est[k].split('-');
        $(mes).innerHTML = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')).map(x => `<option value="${x}"${x === m ? ' selected' : ''}>${nombre('2024-' + x, { month: 'long' })}</option>`).join('');
        $(anio).innerHTML = Array.from({ length: +ult.slice(0, 4) - 1991 }, (_, i) => +ult.slice(0, 4) - i).map(x => `<option${String(x) === a ? ' selected' : ''}>${x}</option>`).join('');
        [mes, anio].forEach(id => $(id).addEventListener('change', () => { est[k] = `${$(anio).value}-${$(mes).value}`; guardar(); f(); }));
      };
      fecha('in-sm', 'in-sa', 'desde', sueldo); fecha('in-mm', 'in-ma', 'mdesde', antes);
      [['in-antes', 'antes', sueldo], ['in-hoy', 'hoy', sueldo], ['in-monto', 'monto', antes]].forEach(([id, k, f]) => { $(id).value = num(est[k]); $(id).addEventListener('input', e => { est[k] = numero(e.target.value); e.target.value = num(est[k]); guardar(); f(); }); });
      $('in-panel').hidden = false; fichas(); sueldo(); antes(); grafico();
      let ancho = innerWidth; addEventListener('resize', () => { if (innerWidth !== ancho) { ancho = innerWidth; grafico(); } });
    }).catch(() => { $('in-fecha').textContent = 'No pudimos traer los datos. Intenta de nuevo en unos minutos.'; });
  };
})();
