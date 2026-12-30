/* Página co/dolar.html: el dólar de hoy, su historia, un conversor y cuánto valía en una fecha.
   Lo que cambia de un país a otro está en PAISES: `serie(desde)` devuelve [[día, precio]…] de viejo a nuevo; `enFecha(día)`, el precio que regía ese día. */
(function () {
  'use strict';
  const C = window.Calc;
  const $ = id => document.getElementById(id);
  const pedir = u => fetch(u).then(r => r.ok ? r.json() : Promise.reject(new Error(r.status)));
  const TRM = q => pedir((window.COLOMBIA_DATOS || 'https://www.datos.gov.co/resource/') + '32sa-8pi3.json?' + new URLSearchParams({ $select: 'vigenciadesde,valor', ...q })).then(l => l.map(x => [x.vigenciadesde.slice(0, 10), +x.valor]));
  const PAISES = {
    co: {
      clave: 'dolar:co', locale: 'es-CO', zona: 'America/Bogota', dec: 2, nombre: 'la TRM', moneda: 'pesos', primera: '1991-12-02',
      serie: desde => TRM({ $where: `vigenciadesde>='${desde}'`, $order: 'vigenciadesde', $limit: 5000 }),
      enFecha: f => TRM({ $where: `vigenciadesde<='${f}'`, $order: 'vigenciadesde DESC', $limit: 1 }).then(l => l[0])
    }
  };
  let P, serie = [], hoy, manana, rango = 365;
  const plata = (n, d = P.dec) => '$' + n.toLocaleString(P.locale, { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' });
  const pct = n => Math.abs(n).toLocaleString(P.locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%';
  const isoHoy = () => new Date().toLocaleDateString('en-CA', { timeZone: P.zona });
  const restar = (f, n) => { const d = new Date(f + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); };
  const dia = (f, o = { day: 'numeric', month: 'long', year: 'numeric' }) => new Date(f + 'T12:00:00').toLocaleDateString(P.locale, o);
  const rige = f => { let r = null; for (const x of serie) { if (x[0] > f) break; r = x; } return r; };
  const numero = s => { const n = parseFloat(String(s).replace(/[^\d,]/g, '').replace(',', '.')); return n > 0 ? n : 0; };

  function fichas() {
    const c = [[7, 'En una semana'], [30, 'En un mes'], [365, 'En un año']].map(([d, t]) => {
      const a = rige(restar(isoHoy(), d)); if (!a) return '';
      const v = hoy[1] - a[1];
      return `<div class="ficha-dolar"><h3>${t}</h3><p class="grande">${Math.abs(v) < 0.005 ? 'Igual' : (v > 0 ? '▲ ' : '▼ ') + pct(v / a[1] * 100)}</p><p>${Math.abs(v) < 0.005 ? 'Sin cambios' : `${v > 0 ? 'Subió' : 'Bajó'} ${plata(Math.abs(v))}. Estaba en ${plata(a[1])}`}</p></div>`;
    });
    $('dp-fichas').innerHTML = `<div class="ficha-dolar"><h3>Dólar hoy</h3><p class="grande">${plata(hoy[1])}</p><p>${P.nombre[0].toUpperCase() + P.nombre.slice(1)} vigente el ${dia(isoHoy(), { day: 'numeric', month: 'long' })}</p></div>` + c.join('');
    const anio = serie.filter(x => x[0] >= restar(isoHoy(), 365) && x[0] <= isoHoy()), min = anio.reduce((a, b) => b[1] < a[1] ? b : a), max = anio.reduce((a, b) => b[1] > a[1] ? b : a);
    $('dp-resumen').innerHTML = `${manana ? `Ya se conoce ${P.nombre} que sigue: <strong>${plata(manana[1])}</strong> desde el ${dia(manana[0], { weekday: 'long', day: 'numeric', month: 'long' })}, ${plata(Math.abs(manana[1] - hoy[1]))} ${manana[1] >= hoy[1] ? 'más' : 'menos'} que hoy. ` : ''}En los últimos doce meses, el más barato fue ${plata(min[1])} (${dia(min[0])}) y el más caro, ${plata(max[1])} (${dia(max[0])}).`;
  }
  function convertir(desde) {
    const a = $('dp-usd'), b = $('dp-local');
    if (desde === 'local') { const n = numero(b.value); a.value = n ? (n / hoy[1]).toLocaleString(P.locale, { maximumFractionDigits: 2 }) : ''; }
    else { const n = numero(a.value); b.value = n ? Math.round(n * hoy[1]).toLocaleString(P.locale, { useGrouping: 'always' }) : ''; }
    const ofrecen = numero($('dp-ofrecen').value), usd = numero(a.value), r = $('dp-ofrecen-r');
    if (!ofrecen) { r.textContent = 'Escribe el precio de la casa de cambio o de tu banco y te decimos qué tan lejos está.'; return; }
    const d = (ofrecen / hoy[1] - 1) * 100;
    r.innerHTML = Math.abs(d) > 50 ? 'Revisa el precio: está muy lejos del dólar de hoy.' : `Es ${pct(d)} ${d >= 0 ? 'más' : 'menos'} que ${P.nombre}.${usd ? ` Por ${usd.toLocaleString(P.locale)} dólares son <strong>${plata(Math.abs(ofrecen - hoy[1]) * usd, 0)}</strong> de diferencia: ${d >= 0 ? 'bien si vendes, caro si compras' : 'bien si compras, poco si vendes'}.` : ''}`;
  }
  let pedido = 0;
  function enFecha() {
    const f = $('dp-dia').value, caja = $('dp-dia-r'), n = ++pedido;
    if (!f || f < P.primera || f > isoHoy()) { caja.innerHTML = `<p>Elige un día entre el ${dia(P.primera)} y hoy.</p>`; return; }
    const usd = numero($('dp-dia-usd').value);
    (rige(f) ? Promise.resolve(rige(f)) : P.enFecha(f)).then(x => {
      if (n !== pedido) return;
      const c = (hoy[1] / x[1] - 1) * 100, dif = (hoy[1] - x[1]) * usd;
      caja.innerHTML = `<p class="principal-l">El ${dia(f)} un dólar valía</p><p class="principal">${plata(x[1])}</p><p>Desde entonces ${Math.abs(c) < 0.05 ? 'está igual' : `${c > 0 ? 'subió' : 'bajó'} ${pct(c)}`}.${usd ? ` ${usd.toLocaleString(P.locale)} dólares costaban ${plata(x[1] * usd, 0)} y hoy valen ${plata(hoy[1] * usd, 0)}: ${plata(Math.abs(dif), 0)} ${dif >= 0 ? 'más' : 'menos'}, sin contar la inflación.` : ''}</p>`;
    }).catch(() => { if (n === pedido) caja.innerHTML = '<p>No pudimos traer ese día. Intenta de nuevo en unos minutos.</p>'; });
  }

  const RANGOS = [[30, '1 mes'], [90, '3 meses'], [365, '1 año'], [1825, '5 años']];
  function grafico() {
    const caja = $('dp-grafico'), fin = isoHoy(), l = serie.filter(x => x[0] >= restar(fin, rango) && x[0] <= fin);
    const W = Math.max(300, Math.min(caja.clientWidth - 38 || 700, 1100)), H = W < 500 ? 260 : 340, m = { a: 14, d: 14, b: 30, i: 58 }, t = f => Date.parse(f + 'T12:00:00Z'), t0 = t(l[0][0]), t1 = t(fin);
    const v = l.map(x => x[1]), min = Math.min(...v), max = Math.max(...v), bruto = (max - min || max * 0.1) / 4, mag = 10 ** Math.floor(Math.log10(bruto)), paso = [1, 2, 2.5, 5, 10].map(x => x * mag).find(x => x >= bruto);
    const y0 = Math.floor(min / paso) * paso, y1 = Math.ceil(max / paso) * paso, X = f => m.i + (t(f) - t0) / (t1 - t0) * (W - m.i - m.d), Y = n => H - m.b - (n - y0) / (y1 - y0) * (H - m.a - m.b);
    let g = ''; const decs = paso < 1 ? 2 : 0, n = W < 500 ? 3 : 5;
    for (let q = y0; q <= y1 + paso / 100; q += paso) g += `<line x1="${m.i}" x2="${W - m.d}" y1="${Y(q)}" y2="${Y(q)}" class="grilla"/><text x="${m.i - 8}" y="${Y(q) + 4}" text-anchor="end">${plata(q, decs)}</text>`;
    for (let i = 0; i < n; i++) { const f = new Date(t0 + (t1 - t0) * i / (n - 1)).toISOString().slice(0, 10); g += `<text x="${X(f)}" y="${H - 8}" text-anchor="${i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}">${dia(f, rango > 90 ? { month: 'short', year: 'numeric' } : { day: 'numeric', month: 'short' })}</text>`; }
    const pts = [...l, [fin, hoy[1]]].map(x => `${X(x[0]).toFixed(1)},${Y(x[1]).toFixed(1)}`).join('L');
    caja.innerHTML = `<div class="chips" role="group" aria-label="Período">${RANGOS.map(([d, x]) => `<button type="button" data-rango="${d}" aria-pressed="${d === rango}">${x}</button>`).join('')}</div>
      <div class="lienzo"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Precio del dólar: ${plata(l[0][1])} al empezar y ${plata(hoy[1])} hoy">${g}<path d="M${pts}" fill="none" stroke="#2fa9ae" stroke-width="2" stroke-linejoin="round"/><g class="cursor" visibility="hidden"><line y1="${m.a}" y2="${H - m.b}"/><circle r="5" fill="#2fa9ae"/></g></svg><div class="globo" hidden></div></div>`;
    const svg = caja.querySelector('svg'), cur = caja.querySelector('.cursor'), globo = caja.querySelector('.globo');
    const mover = e => {
      const r = svg.getBoundingClientRect(), f = new Date(Math.min(t1, Math.max(t0, t0 + ((e.clientX - r.left) * W / r.width - m.i) / (W - m.i - m.d) * (t1 - t0)))).toISOString().slice(0, 10), x = rige(f); if (!x) return;
      cur.setAttribute('visibility', 'visible'); cur.children[0].setAttribute('x1', X(f)); cur.children[0].setAttribute('x2', X(f)); cur.children[1].setAttribute('cx', X(f)); cur.children[1].setAttribute('cy', Y(x[1]));
      globo.hidden = false; globo.innerHTML = `<strong>${dia(f, { day: 'numeric', month: 'short', year: 'numeric' })}</strong><span>${plata(x[1])}</span>`;
      const px = X(f) * r.width / W; globo.style.top = '8px'; globo.style.left = Math.max(0, px > r.width / 2 ? px - globo.offsetWidth - 12 : px + 12) + 'px';
    };
    svg.addEventListener('pointermove', mover); svg.addEventListener('pointerdown', mover); svg.addEventListener('pointerleave', () => { cur.setAttribute('visibility', 'hidden'); globo.hidden = true; });
  }
  function ultimos() {
    const l = serie.filter(x => x[0] <= isoHoy()).slice(-11).reverse();
    $('dp-dias').innerHTML = `<details class="comparar"><summary>Ver los últimos cambios en una tabla</summary><div class="tabla-ancha cotizaciones"><table><thead><tr><th scope="col">Desde el</th><th scope="col">Dólar</th><th scope="col">Cambio</th></tr></thead><tbody>${l.slice(0, 10).map((x, i) => { const d = l[i + 1] ? x[1] - l[i + 1][1] : 0; return `<tr><th scope="row">${dia(x[0], { weekday: 'short', day: 'numeric', month: 'short' })}</th><td><strong>${plata(x[1])}</strong></td><td>${d > 0 ? '+' : d < 0 ? '−' : ''}${plata(Math.abs(d))}</td></tr>`; }).join('')}</tbody></table></div></details>`;
  }

  C.paginaDolarPais = pais => {
    P = PAISES[pais];
    C.fijarPais(pais);
    C.paginaTexto('../');
    P.serie(restar(isoHoy(), 1840)).then(l => {
      serie = l.filter(x => x[1] > 0); hoy = rige(isoHoy()); manana = serie.find(x => x[0] > isoHoy());
      if (!hoy) throw new Error('sin datos');
      const vieja = Date.now() - Date.parse(hoy[0]) > 7 * 864e5;
      $('dp-fecha').textContent = vieja ? `Último dato: ${dia(hoy[0])}. La fuente todavía no publica otro más nuevo` : `Actualizado para hoy, ${dia(isoHoy(), { weekday: 'long', day: 'numeric', month: 'long' })}`;
      $('dp-panel').hidden = false;
      $('dp-dia').min = P.primera; $('dp-dia').max = isoHoy(); $('dp-dia').value = restar(isoHoy(), 365);
      fichas(); convertir(); enFecha(); grafico(); ultimos();
    }).catch(() => { $('dp-fecha').textContent = 'No pudimos traer el dólar de hoy. Intenta de nuevo en unos minutos.'; });
    $('dp-usd').addEventListener('input', () => convertir()); $('dp-local').addEventListener('input', () => convertir('local')); $('dp-ofrecen').addEventListener('input', () => convertir());
    $('dp-dia').addEventListener('change', enFecha); $('dp-dia-usd').addEventListener('input', enFecha);
    $('dp-grafico').addEventListener('click', e => { const b = e.target.closest('[data-rango]'); if (b) { rango = +b.dataset.rango; grafico(); } });
    let ancho = innerWidth; addEventListener('resize', () => { if (innerWidth !== ancho && hoy) { ancho = innerWidth; grafico(); } });
  };
})();
