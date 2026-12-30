/* Páginas co, uy, bo, pe y ve/dolar.html: el dólar de hoy, su historia, un conversor y cuánto valía en una fecha.
   Lo que cambia de un país a otro está en PAISES: `serie(desde)` devuelve [[día, precio]…] de viejo a nuevo; `enFecha(día)`, el precio que regía ese día. */
(function () {
  'use strict';
  const C = window.Calc;
  const $ = id => document.getElementById(id);
  const pedir = u => fetch(u).then(r => r.ok ? r.json() : Promise.reject(new Error(r.status)));
  const TRM = q => pedir((window.COLOMBIA_DATOS || 'https://www.datos.gov.co/resource/') + '32sa-8pi3.json?' + new URLSearchParams({ $select: 'vigenciadesde,valor', ...q })).then(l => l.map(x => [x.vigenciadesde.slice(0, 10), +x.valor]));
  const UY = window.URUGUAY_DATOS || 'https://datosuruguay.com/api/v1/';
  const URUGUAY = u => pedir(UY + u).then(r => r.data.map(x => [x.date, +x.value]).reverse());
  let todoUY;
  /* Bolivia y Perú: los arma herramientas/dolar-datos.py y quedan en la rama "datos-dolar" */
  const RAMA = a => pedir((window.DOLAR_DATOS || 'https://raw.githubusercontent.com/influia/calculadoras/datos-dolar/') + a);
  const FIJO = 6.96; // bolivianos por dólar, desde 2012 hasta el 26/6/2026
  /* Venezuela: DolarApi pide citar la fuente, guardar una copia y consultar como mucho cada tres horas */
  const VE = u => {
    const k = 'calc:ve-dolarapi:' + u; let g; try { g = JSON.parse(localStorage.getItem(k)); } catch (e) {}
    if (g && Date.now() - g.t < 3 * 3600e3) return Promise.resolve(g.d);
    return pedir((window.VENEZUELA_DATOS || 'https://ve.dolarapi.com/v1/') + u).then(l => {
      const d = l.filter(x => x.promedio > 0).map(x => [x.fecha || x.fuente, x.promedio, x.fechaActualizacion]);
      if (!d.length) throw new Error('sin datos');
      try { localStorage.setItem(k, JSON.stringify({ t: Date.now(), d })); } catch (e) {}
      return d;
    }).catch(e => { if (g) return g.d; throw e; }); // sin conexión sirve la copia anterior
  };
  const PAISES = {
    co: {
      clave: 'dolar:co', locale: 'es-CO', zona: 'America/Bogota', dec: 2, nombre: 'la TRM', moneda: 'pesos', primera: '1991-12-02',
      serie: desde => TRM({ $where: `vigenciadesde>='${desde}'`, $order: 'vigenciadesde', $limit: 5000 }),
      enFecha: f => TRM({ $where: `vigenciadesde<='${f}'`, $order: 'vigenciadesde DESC', $limit: 1 }).then(l => l[0])
    },
    uy: {
      clave: 'dolar:uy', locale: 'es-UY', zona: 'America/Montevideo', dec: 2, vos: true, nombre: 'el dólar interbancario', precio: 'El dólar interbancario del', moneda: 'pesos', primera: '2000-08-14',
      serie: () => URUGUAY('exchange-rates/usd?limit=1400'), enFecha: f => (todoUY = todoUY || Promise.all([5000, 0].map(o => URUGUAY(`exchange-rates/usd?limit=5000&offset=${o}`))).then(l => l.flat()).catch(e => { todoUY = null; throw e; })).then(l => l.filter(x => x[0] <= f).pop()),
      mostrador: () => Promise.all([pedir(UY + 'exchange-rates/quotes'), URUGUAY('exchange-rates/ars?limit=400'), URUGUAY('exchange-rates/brl?limit=10')])
    },
    bo: {
      clave: 'dolar:bo', locale: 'es-BO', zona: 'America/La_Paz', dec: 2, vos: true, signo: 'Bs ', nombre: 'el dólar oficial', precio: 'El dólar oficial del', moneda: 'bolivianos', primera: '2012-01-02', extra: paralelo,
      serie: () => RAMA('bo.json').then(d => { const l = []; for (let a = 2012; a <= 2025; a++) for (let m = 1; m <= 12; m++) l.push([`${a}-${String(m).padStart(2, '0')}-02`, FIJO]); return [...l, ...d.oficial]; })
    },
    pe: {
      clave: 'dolar:pe', locale: 'es-PE', zona: 'America/Lima', dec: 3, signo: 'S/ ', nombre: 'el dólar interbancario', precio: 'El dólar interbancario del', moneda: 'soles', primera: '1997-01-02', extra: puntas,
      serie: () => RAMA('pe.json').then(d => { compra = d.compra; return d.dolar; })
    },
    ve: {
      clave: 'dolar:ve', locale: 'es-VE', zona: 'America/Caracas', dec: 2, signo: 'Bs. ', nombre: 'el dólar del BCV', precio: 'El dólar del BCV del', moneda: 'bolívares', primera: '2023-01-03', todo: 'Desde 2023', extra: brecha,
      serie: () => Promise.all([VE('historicos/dolares/oficial'), VE('dolares').catch(() => [])]).then(([l, v]) => {
        const o = v.find(x => x[0] === 'oficial'), f = o && o[2] && new Date(o[2]).toLocaleDateString('en-CA', { timeZone: 'America/Caracas' });
        return f && f > l[l.length - 1][0] ? [...l, [f, o[1]]] : l; // la historia puede ir un día atrás del precio vivo
      })
    }
  };
  let P, serie = [], hoy, manana, compra, rango = 365;
  const v = (tu, vos) => P.vos ? vos : tu;
  const plata = (n, d = P.dec) => (P.signo || '$') + n.toLocaleString(P.locale, { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' });
  const pct = n => Math.abs(n).toLocaleString(P.locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%';
  const isoHoy = () => new Date().toLocaleDateString('en-CA', { timeZone: P.zona });
  const restar = (f, n) => { const d = new Date(f + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); };
  const dia = (f, o = { day: 'numeric', month: 'long', year: 'numeric' }) => new Date(f + 'T12:00:00').toLocaleDateString(P.locale, o);
  const rige = f => { let r = null; for (const x of serie) { if (x[0] > f) break; r = x; } return r; };
  const numero = s => { const n = parseFloat(P.locale === 'es-PE' ? String(s).replace(/[^\d.]/g, '') : String(s).replace(/[^\d,]/g, '').replace(',', '.')); return n > 0 ? n : 0; };

  function fichas() {
    const c = [[7, 'En una semana'], [30, 'En un mes'], [365, 'En un año']].map(([d, t]) => {
      const a = rige(restar(isoHoy(), d)); if (!a) return '';
      const v = hoy[1] - a[1];
      return `<div class="ficha-dolar"><h3>${t}</h3><p class="grande">${Math.abs(v) < 0.005 ? 'Igual' : (v > 0 ? '▲ ' : '▼ ') + pct(v / a[1] * 100)}</p><p>${Math.abs(v) < 0.005 ? 'Sin cambios' : `${v > 0 ? 'Subió' : 'Bajó'} ${plata(Math.abs(v))}. Estaba en ${plata(a[1])}`}</p></div>`;
    });
    $('dp-fichas').innerHTML = `<div class="ficha-dolar"><h3>Dólar hoy</h3><p class="grande">${plata(hoy[1])}</p><p>${P.precio ? `${P.precio} ${dia(hoy[0], { day: 'numeric', month: 'long' })}` : `${P.nombre[0].toUpperCase() + P.nombre.slice(1)} vigente el ${dia(isoHoy(), { day: 'numeric', month: 'long' })}`}</p></div>` + c.join('');
    const anio = serie.filter(x => x[0] >= restar(isoHoy(), 365) && x[0] <= isoHoy()), min = anio.reduce((a, b) => b[1] < a[1] ? b : a), max = anio.reduce((a, b) => b[1] > a[1] ? b : a);
    $('dp-resumen').innerHTML = `${manana ? `Ya se conoce ${P.nombre} que sigue: <strong>${plata(manana[1])}</strong> desde el ${dia(manana[0], { weekday: 'long', day: 'numeric', month: 'long' })}, ${plata(Math.abs(manana[1] - hoy[1]))} ${manana[1] >= hoy[1] ? 'más' : 'menos'} que hoy. ` : ''}En los últimos doce meses, el más barato fue ${plata(min[1])} (${dia(min[0])}) y el más caro, ${plata(max[1])} (${dia(max[0])}).`;
  }
  function convertir(desde) {
    const a = $('dp-usd'), b = $('dp-local');
    if (desde === 'local') { const n = numero(b.value); a.value = n ? (n / hoy[1]).toLocaleString(P.locale, { maximumFractionDigits: 2 }) : ''; }
    else { const n = numero(a.value); b.value = n ? Math.round(n * hoy[1]).toLocaleString(P.locale, { useGrouping: 'always' }) : ''; }
    const ofrecen = numero($('dp-ofrecen').value), usd = numero(a.value), r = $('dp-ofrecen-r');
    if (!ofrecen) { r.textContent = v('Escribe', 'Escribí') + ' el precio de la casa de cambio o de tu banco y te decimos qué tan lejos está.'; return; }
    const d = (ofrecen / hoy[1] - 1) * 100;
    r.innerHTML = Math.abs(d) > 50 ? v('Revisa', 'Revisá') + ' el precio: está muy lejos del dólar de hoy.' : `Es ${pct(d)} ${d >= 0 ? 'más' : 'menos'} que ${P.nombre}.${usd ? ` Por ${usd.toLocaleString(P.locale)} dólares son <strong>${plata(Math.abs(ofrecen - hoy[1]) * usd, 0)}</strong> de diferencia: ${d >= 0 ? v('bien si vendes, caro si compras', 'bien si vendés, caro si comprás') : v('bien si compras, poco si vendes', 'bien si comprás, poco si vendés')}.` : ''}`;
  }
  let pedido = 0;
  function enFecha() {
    const f = $('dp-dia').value, caja = $('dp-dia-r'), n = ++pedido;
    if (!f || f < P.primera || f > isoHoy()) { caja.innerHTML = `<p>${v('Elige', 'Elegí')} un día entre el ${dia(P.primera)} y hoy.</p>`; return; }
    const usd = numero($('dp-dia-usd').value);
    (rige(f) ? Promise.resolve(rige(f)) : P.enFecha(f)).then(x => {
      if (n !== pedido) return;
      const c = (hoy[1] / x[1] - 1) * 100, dif = (hoy[1] - x[1]) * usd;
      caja.innerHTML = `<p class="principal-l">El ${dia(f)} un dólar valía</p><p class="principal">${plata(x[1])}</p><p>Desde entonces ${Math.abs(c) < 0.05 ? 'está igual' : `${c > 0 ? 'subió' : 'bajó'} ${pct(c)}`}.${usd ? ` ${usd.toLocaleString(P.locale)} dólares costaban ${plata(x[1] * usd, 0)} y hoy valen ${plata(hoy[1] * usd, 0)}: ${plata(Math.abs(dif), 0)} ${dif >= 0 ? 'más' : 'menos'}, sin contar la inflación.` : ''}</p>`;
    }).catch(() => { if (n === pedido) caja.innerHTML = `<p>No pudimos traer ese día. ${v('Intenta', 'Probá')} de nuevo en unos minutos.</p>`; });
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
    caja.innerHTML = `<div class="chips" role="group" aria-label="Período">${RANGOS.map(([d, x]) => `<button type="button" data-rango="${d}" aria-pressed="${d === rango}">${d > 1000 && P.todo || x}</button>`).join('')}</div>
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

  /* Precios de compra y venta del banco, y cuánto da cambiar ahí */
  const MONEDAS = { usd: ['Dólar', 'dólares'], eur: ['Euro', 'euros'], brl: ['Real', 'reales'], ars: ['Peso argentino', 'pesos argentinos'] };
  function mostrador() {
    const caja = $('dp-banco');
    P.mostrador().then(([q, ars, brl]) => {
      const b = Object.fromEntries(q.data.map(x => [x.currency, x])), a = ars[ars.length - 1], antes = ars.filter(x => x[0] <= restar(a[0], 365)).pop(), hora = new Date(b.usd.as_of).toLocaleTimeString(P.locale, { hour: '2-digit', minute: '2-digit', timeZone: P.zona, hour12: false });
      caja.innerHTML = `<div class="tabla-ancha cotizaciones"><table><thead><tr><th scope="col">Moneda</th><th scope="col">Si vendés, te pagan</th><th scope="col">Si comprás, te cobran</th></tr></thead><tbody>${Object.entries(MONEDAS).filter(([k]) => b[k]).map(([k, [n]]) => `<tr><th scope="row">${n}</th><td><strong>${plata(b[k].buy)}</strong></td><td><strong>${plata(b[k].sell)}</strong></td></tr>`).join('')}</tbody></table></div><p class="aviso">Precios del BROU de las ${hora}. El dólar es el de la web y la aplicación (eBROU), que es mejor que el de la ventanilla.</p>`;
      const cuenta = () => {
        const k = $('dp-cam-moneda').value, compra = $('dp-cam-op').value === 'compra', n = numero($('dp-cam-n').value), t = n * (compra ? b[k].sell : b[k].buy), r = $('dp-cam-r'), ref = { usd: hoy[1], ars: a[1], brl: brl[brl.length - 1][1] }[k];
        if (!n) { r.innerHTML = '<p>Escribí cuánto querés cambiar.</p>'; return; }
        const de = ref ? Math.abs(t - n * ref) : 0;
        r.innerHTML = `<p class="principal-l">${compra ? 'Pagás' : 'Te dan'}</p><p class="principal">${plata(t)}</p>${ref ? `<p>${k === 'ars' ? 'Al valor de referencia' : 'Al interbancario'} serían ${plata(n * ref)}. La diferencia, <strong>${plata(de)}</strong>, es lo que te cuesta cambiar.</p>` : ''}${k === 'ars' ? '<p class="aviso">El BROU casi no trabaja con pesos argentinos y su precio es muy malo. Conviene una casa de cambio, o pagar con tarjeta en Argentina.</p>' : ''}`;
      };
      $('dp-cam-moneda').innerHTML = Object.entries(MONEDAS).filter(([k]) => b[k]).map(([k, [, n]]) => `<option value="${k}">${n[0].toUpperCase() + n.slice(1)}</option>`).join('');
      ['dp-cam-moneda', 'dp-cam-op', 'dp-cam-n'].forEach(i => $(i).addEventListener('input', cuenta)); $('dp-cambio').hidden = false; cuenta();
      const rinde = 1 / a[1], c = antes && (rinde * antes[1] - 1) * 100;
      $('dp-ars').innerHTML = `<p>Con un peso uruguayo se compran <strong>${rinde.toLocaleString(P.locale, { maximumFractionDigits: 1 })} pesos argentinos</strong>, y mil pesos argentinos valen <strong>${plata(a[1] * 1000)}</strong> uruguayos.${antes ? ` Hace un año se compraban ${(1 / antes[1]).toLocaleString(P.locale, { maximumFractionDigits: 1 })}: el peso argentino ${c >= 0 ? 'bajó' : 'subió'} ${pct(c >= 0 ? (1 - a[1] / antes[1]) * 100 : (a[1] / antes[1] - 1) * 100)} contra el uruguayo.` : ''} En la calle el precio puede ser otro.</p>`;
    }).catch(() => { caja.innerHTML = '<p>No pudimos traer los precios del BROU. Probá de nuevo en unos minutos.</p>'; });
  }

  /* Bolivia: el oficial contra el paralelo (Binance), en vivo */
  function paralelo() {
    const caja = $('dp-paralelo');
    pedir('https://bo.dolarapi.com/v1/dolares').then(l => {
      const o = l.find(x => x.casa === 'oficial'), b = l.find(x => x.casa === 'binance'), br = (b.venta / o.venta - 1) * 100, hora = new Date(b.fechaActualizacion).toLocaleString(P.locale, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: P.zona, hour12: false });
      caja.innerHTML = `<div class="tabla-ancha cotizaciones"><table><thead><tr><th scope="col">Dólar</th><th scope="col">Si vendés, te pagan</th><th scope="col">Si comprás, te cobran</th></tr></thead><tbody>${[['Oficial', o], ['Paralelo (Binance)', b]].map(([n, x]) => `<tr><th scope="row">${n}</th><td><strong>${plata(x.compra)}</strong></td><td><strong>${plata(x.venta)}</strong></td></tr>`).join('')}</tbody></table></div><p>${Math.abs(br) < 0.5 ? 'Hoy cuestan casi lo mismo.' : `El paralelo está <strong>${pct(br)} ${br > 0 ? 'más caro' : 'más barato'}</strong> que el oficial.`}</p><p class="aviso">Precio del ${hora.replace(', ', ' a las ')}. El oficial es una referencia: tu banco puede cobrarte otro.</p>`;
      const cuenta = () => {
        const n = numero($('dp-cam-n').value), compro = $('dp-cam-op').value === 'compra', r = $('dp-cam-r'), k = compro ? 'venta' : 'compra', a = n * o[k], p = n * b[k], gana = compro ? a <= p : a >= p;
        if (!n) { r.innerHTML = '<p>Escribí cuántos dólares.</p>'; return; }
        r.innerHTML = `<p class="principal-l">${compro ? 'Pagás' : 'Te dan'}, al ${gana ? 'oficial' : 'paralelo'}</p><p class="principal">${plata(gana ? a : p)}</p><p>Al ${gana ? 'paralelo' : 'oficial'} serían ${plata(gana ? p : a)}: ${Math.abs(a - p) < 0.005 ? 'lo mismo' : `<strong>${plata(Math.abs(a - p))}</strong> ${compro ? 'más' : 'menos'}`}.</p><p>Con el dólar a ${plata(FIJO)}, como hasta junio de 2026, ${n.toLocaleString(P.locale)} dólares eran ${plata(n * FIJO)}.</p>`;
      };
      ['dp-cam-op', 'dp-cam-n'].forEach(i => $(i).addEventListener('input', cuenta)); $('dp-cambio').hidden = false; cuenta();
    }).catch(() => { caja.innerHTML = '<p>No pudimos traer el dólar paralelo. Probá de nuevo en unos minutos.</p>'; });
  }
  /* Venezuela: BCV, paralelo y euro, la brecha y con qué tasa te cobraron */
  function brecha() {
    const caja = $('dp-paralelo');
    Promise.all([VE('dolares'), VE('euros').catch(() => []), VE('historicos/dolares/paralelo').catch(() => [])]).then(([l, e, h]) => {
      const de = (x, k) => (x.find(y => y[0] === k) || [])[1], o = de(l, 'oficial') || hoy[1], p = de(l, 'paralelo'), eur = de(e, 'oficial');
      if (!p) throw new Error('sin paralelo');
      const br = (p / o - 1) * 100, t = l.find(x => x[0] === 'paralelo')[2], filas = [['Dólar del BCV', o, 'Tiendas, bancos y contratos'], ['Dólar paralelo', p, 'Comprar o vender entre personas'], ...(eur ? [['Euro del BCV', eur, 'Pagos fijados en euros']] : [])];
      const antes = [[30, 'Hace un mes'], [90, 'Hace tres meses'], [180, 'Hace seis meses']].map(([d, n]) => { const f = restar(isoHoy(), d), a = rige(f), b = h.filter(x => x[0] <= f).pop(); return a && b ? `<tr><th scope="row">${n}</th><td>${plata(a[1])}</td><td>${plata(b[1])}</td><td><strong>${pct((b[1] / a[1] - 1) * 100)}</strong></td></tr>` : ''; }).join('');
      caja.innerHTML = `<div class="tabla-ancha cotizaciones"><table><thead><tr><th scope="col">Moneda</th><th scope="col">Precio</th><th scope="col">Para qué se usa</th></tr></thead><tbody>${filas.map(([n, x, u]) => `<tr><th scope="row">${n}</th><td><strong>${plata(x)}</strong></td><td>${u}</td></tr>`).join('')}</tbody></table></div><p>${Math.abs(br) < 0.5 ? 'Hoy el BCV y el paralelo cuestan casi lo mismo.' : `El paralelo está <strong>${pct(br)} ${br > 0 ? 'más caro' : 'más barato'}</strong> que el del BCV. ${br > 0 ? `Quien cobra 100 dólares al BCV recibe ${plata(100 * o, 0)}, y con eso compra ${(100 * o / p).toLocaleString(P.locale, { maximumFractionDigits: 0 })} dólares en la calle.` : ''}`}</p>${antes ? `<details class="comparar"><summary>Ver cómo cambió la distancia</summary><div class="tabla-ancha cotizaciones"><table><thead><tr><th scope="col">Cuándo</th><th scope="col">BCV</th><th scope="col">Paralelo</th><th scope="col">Distancia</th></tr></thead><tbody>${antes}<tr><th scope="row">Hoy</th><td>${plata(o)}</td><td>${plata(p)}</td><td><strong>${pct(br)}</strong></td></tr></tbody></table></div></details>` : ''}${t ? `<p class="aviso">Paralelo del ${new Date(t).toLocaleString(P.locale, { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', timeZone: P.zona }).replace(', ', ' a las ')}</p>` : ''}`;
      const cuenta = () => {
        const u = numero($('dp-cam-usd').value), b = numero($('dp-cam-bs').value), r = $('dp-cam-r');
        if (!u || !b) { r.innerHTML = '<p>Escribe el precio en dólares y lo que te cobraron.</p>'; return; }
        const x = b / u, de = b - u * o, c = [['del BCV', o], ['del paralelo', p], ...(eur ? [['del euro', eur]] : [])].sort((a, z) => Math.abs(x / a[1] - 1) - Math.abs(x / z[1] - 1))[0], cerca = Math.abs(x / c[1] - 1) < 0.02;
        r.innerHTML = Math.abs(x / o - 1) > 3 ? '<p>Revisa los montos: están muy lejos de la tasa de hoy.</p>' : `<p class="principal-l">Te cobraron cada dólar a</p><p class="principal">${plata(x)}</p><p>${cerca ? `Es la tasa ${c[0]}${Math.abs(x / c[1] - 1) < 0.001 ? '' : ', más o menos'}.` : 'No coincide con ninguna de las tasas de hoy.'} ${Math.abs(de) < u * o * 0.002 ? 'Está bien cobrado.' : de > 0 ? `Pagaste <strong>${plata(de)} de más</strong> (${pct(de / (u * o) * 100)}). A la tasa del BCV eran ${plata(u * o)}.` : `Pagaste ${plata(-de)} menos que a la tasa del BCV.`}</p>`;
      };
      $('dp-cam-bs').value = Math.round(20 * (eur || p)).toLocaleString(P.locale, { useGrouping: 'always' });
      ['dp-cam-usd', 'dp-cam-bs'].forEach(i => $(i).addEventListener('input', cuenta)); $('dp-cambio').hidden = false; cuenta();
    }).catch(() => { caja.innerHTML = '<p>No pudimos traer el dólar paralelo. Intenta de nuevo en unos minutos.</p>'; });
  }
  /* Perú: compra y venta entre bancos, y cuánto se queda quien te cambia */
  function puntas() {
    $('dp-puntas').innerHTML = `<p>El último día publicado, los bancos compraban a <strong>${plata(compra)}</strong> y vendían a <strong>${plata(hoy[1])}</strong> entre ellos.</p>`;
    const cuenta = () => {
      const n = numero($('dp-cam-n').value), c = numero($('dp-cam-c').value), v = numero($('dp-cam-v').value), r = $('dp-cam-r');
      if (!n || !c || !v) { r.innerHTML = '<p>Copia los dos precios que te muestran: el de compra y el de venta.</p>'; return; }
      if (v < c) { r.innerHTML = '<p>Revisa: el precio de venta siempre es mayor que el de compra.</p>'; return; }
      if (Math.abs(c / hoy[1] - 1) > 0.5 || Math.abs(v / hoy[1] - 1) > 0.5) { r.innerHTML = '<p>Revisa los precios: están muy lejos del dólar de hoy.</p>'; return; }
      const m = (v - c) / ((v + c) / 2) * 100;
      r.innerHTML = `<p class="principal-l">Si vendes ${n.toLocaleString(P.locale)} dólares te dan</p><p class="principal">${plata(n * c, 2)}</p><p>Si los compras, pagas ${plata(n * v, 2)}. La diferencia entre los dos precios es ${pct(m)}: ${m < 1 ? 'es poco, buen lugar para cambiar' : m < 2.5 ? 'es normal, pero compara con otra casa de cambio' : 'es mucho, busca otro lugar'}.</p>`;
    };
    $('dp-cam-c').value = (hoy[1] - 0.03).toFixed(3); $('dp-cam-v').value = (hoy[1] + 0.03).toFixed(3);
    ['dp-cam-n', 'dp-cam-c', 'dp-cam-v'].forEach(i => $(i).addEventListener('input', cuenta)); cuenta();
  }

  C.paginaDolarPais = pais => {
    P = PAISES[pais];
    C.fijarPais(pais);
    C.paginaTexto('../');
    P.serie(restar(isoHoy(), 1840)).then(l => {
      serie = l.filter(x => x[1] > 0); hoy = rige(isoHoy()); manana = serie.find(x => x[0] > isoHoy());
      if (!hoy) throw new Error('sin datos');
      const vieja = Date.now() - Date.parse(hoy[0]) > 7 * 864e5;
      $('dp-fecha').textContent = vieja ? `Último dato: ${dia(hoy[0])}. La fuente todavía no publica otro más nuevo` : P.precio ? `Precio de referencia del ${dia(hoy[0], { weekday: 'long', day: 'numeric', month: 'long' })}` : `Actualizado para hoy, ${dia(isoHoy(), { weekday: 'long', day: 'numeric', month: 'long' })}`;
      $('dp-panel').hidden = false;
      $('dp-dia').min = P.primera; $('dp-dia').max = isoHoy(); $('dp-dia').value = restar(isoHoy(), 365);
      fichas(); convertir(); enFecha(); grafico(); ultimos(); if (P.mostrador) mostrador(); if (P.extra) P.extra();
    }).catch(() => { $('dp-fecha').textContent = `No pudimos traer el dólar de hoy. ${v('Intenta', 'Probá')} de nuevo en unos minutos.`; });
    $('dp-usd').addEventListener('input', () => convertir()); $('dp-local').addEventListener('input', () => convertir('local')); $('dp-ofrecen').addEventListener('input', () => convertir());
    $('dp-dia').addEventListener('change', enFecha); $('dp-dia-usd').addEventListener('input', enFecha);
    $('dp-grafico').addEventListener('click', e => { const b = e.target.closest('[data-rango]'); if (b) { rango = +b.dataset.rango; grafico(); } });
    let ancho = innerWidth; addEventListener('resize', () => { if (innerWidth !== ancho && hoy) { ancho = innerWidth; grafico(); } });
  };
})();
