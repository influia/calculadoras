/* Página es/gasolineras.html: la gasolinera más barata de una zona, contando el desvío.
   Los datos los arma herramientas/es-precios.py y quedan en la rama "datos-es". */
(function () {
  'use strict';
  const C = window.Calc, CLAVE = 'calc:gasolineras', BASE = window.ES_DATOS || 'https://raw.githubusercontent.com/influia/calculadoras/datos-es/';
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const n = (x, d) => x.toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d });
  const litro = x => n(x, 3) + '\u00a0€', eur = x => n(x, 2) + '\u00a0€', km = x => n(x, x < 10 ? 1 : 0) + '\u00a0km';
  const pedir = f => fetch(BASE + 'gasolina/' + f).then(r => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.json(); });
  const titulo = s => s.toLowerCase().replace(/(^|[\s(/.-])([a-záéíóúñü])/g, (m, a, b) => a + b.toUpperCase()).replace(/ (De|Del|La|Las|Los|El|Y|En|Km) /g, x => x.toLowerCase());
  const marca = s => s.length <= 3 ? s : titulo(s); // BP, Q8
  const RODEO = 1.3; // por carretera se hace más que en línea recta

  let res, est = { zona: '28', municipio: '', prod: 'g95', litros: 40, consumo: 6.5 }, lugar = null, lista = [], cuantas = 10, pedido = 0;
  const cache = {};
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(est)); } catch (e) {} };

  /* Distancia en línea recta, en km */
  function distancia(a, b, c, d) {
    const r = Math.PI / 180, x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(x));
  }
  /* «L-V: 07:00-14:00 y 16:00-20:00; S: 08:00-14:00» → true, false o null si no se entiende */
  function abierta(horario, dia, minuto) {
    const D = 'LMXJVSD'; let entendi = false, si = false;
    for (const parte of horario.split(';')) {
      const m = parte.trim().match(/^([LMXJVSD])(?:-([LMXJVSD]))?:\s*(.+)$/); if (!m) continue;
      const a = D.indexOf(m[1]), b = m[2] ? D.indexOf(m[2]) : a, en = d => d >= a && d <= b;
      if (/24\s*H/i.test(m[3])) { entendi = true; if (en(dia)) si = true; continue; }
      for (const t of m[3].matchAll(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/g)) {
        entendi = true;
        const i = +t[1] * 60 + +t[2], f = +t[3] * 60 + +t[4];
        if (f > i ? en(dia) && minuto >= i && minuto < f : (en(dia) && minuto >= i) || (en((dia + 6) % 7) && minuto < f)) si = true;
      }
    }
    return entendi ? si : null;
  }
  function reloj(zona) {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zona === '35' || zona === '38' ? 'Atlantic/Canary' : 'Europe/Madrid', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
    return [['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(p.weekday), +p.hour * 60 + +p.minute];
  }
  C.gasolineras = { distancia, abierta };

  const traer = z => cache[z] || (cache[z] = pedir(z + '.json').then(j => j.estaciones.map(([rotulo, dir, mun, lat, lon, horario, precios]) => ({ z, rotulo, dir, mun, lat, lon, horario, precios }))).catch(e => { delete cache[z]; throw e; }));
  const indice = () => res.productos.findIndex(p => p[0] === est.prod);

  /* Con la ubicación se piden solo las provincias que tocan el radio elegido */
  function cargar() {
    const nro = ++pedido, radio = +$('gs-radio').value;
    $('gs-resultado').innerHTML = '<p class="aviso">Buscando los precios…</p>';
    const zonas = lugar ? res.provincias.filter(([, , , , c]) => distancia(lugar[0], lugar[1], Math.min(Math.max(lugar[0], c[0]), c[2]), Math.min(Math.max(lugar[1], c[1]), c[3])) <= radio).map(p => p[0]) : [est.zona];
    return Promise.all(zonas.map(traer)).then(l => {
      if (nro !== pedido) return;
      lista = l.flat();
      if (!lugar) {
        const m = [...new Set(lista.map(x => x.mun))].sort((a, b) => a.localeCompare(b, 'es'));
        if (!m.includes(est.municipio)) est.municipio = '';
        $('gs-municipio').innerHTML = '<option value="">Toda la provincia</option>' + m.map(x => `<option${x === est.municipio ? ' selected' : ''}>${esc(x)}</option>`).join('');
      }
      pintar();
    }).catch(() => { if (nro === pedido) $('gs-resultado').innerHTML = '<p>No hemos podido traer los precios. Prueba de nuevo dentro de unos minutos.</p>'; });
  }

  function pintar() {
    const k = indice(), radio = +$('gs-radio').value, caja = $('gs-resultado'), L = est.litros || 0, solo = $('gs-abiertas').checked, relojes = {};
    let l = lista.filter(x => x.precios[k] && (lugar || !est.municipio || x.mun === est.municipio)).map(x => {
      const p = x.precios[k], d = lugar ? distancia(lugar[0], lugar[1], x.lat, x.lon) * RODEO : 0, r = relojes[x.z] = relojes[x.z] || reloj(x.z);
      return { ...x, p, d, abre: abierta(x.horario, r[0], r[1]), viaje: 2 * d * (est.consumo || 0) / 100 * p };
    }).filter(x => (!lugar || x.d <= radio) && (!solo || x.abre));
    if (!l.length) { caja.innerHTML = `<p>No hay gasolineras con ${esc(res.productos[k][1])} ${solo ? 'abiertas ahora ' : ''}en esta zona. Prueba con ${lugar ? 'más distancia' : 'toda la provincia'} u otro combustible.</p>`; return; }
    const media = l.reduce((s, x) => s + x.p, 0) / l.length;
    l.forEach(x => { x.total = x.p * L + x.viaje; });
    l.sort((a, b) => a.total - b.total || a.p - b.p);
    const a = l[0], ahorro = media * L - a.total;
    const ruta = x => `https://www.google.com/maps/dir/?api=1&destination=${x.lat},${x.lon}`;
    const estado = x => x.abre === true ? 'Abierta ahora' : x.abre === false ? 'Cerrada ahora' : '';
    caja.innerHTML = `<p class="principal-l">${lugar ? 'La que más te conviene, contando el viaje' : 'La más barata'}</p><p class="principal">${esc(marca(a.rotulo))}</p>
      <p class="ch-total">${litro(a.p)} <small>por litro</small></p><p>${esc(titulo(a.dir))}, ${esc(a.mun)}${lugar ? `, a unos ${km(a.d)}` : ''}. ${estado(a)}</p>
      ${L ? `<ul class="filas"><li><span>Llenar ${n(L, 0)} litros</span><span>${eur(a.p * L)}</span></li>${lugar ? `<li><span>Ir y volver</span><span>${eur(a.viaje)}</span></li>` : ''}</ul>
      <p class="diferencia">${ahorro >= 0.5 ? `Ahorras <strong>${eur(ahorro)}</strong> frente al precio medio de las ${l.length} gasolineras de la zona (${litro(media)})${lugar ? ', con el viaje ya descontado' : ''}.` : `En esta zona casi no hay diferencia: el precio medio es ${litro(media)}. No compensa desviarse.`}</p>` : ''}
      <p><a class="boton" href="${ruta(a)}" target="_blank" rel="noopener">Cómo llegar</a></p>
      <ol class="gs-lista">${l.slice(0, cuantas).map((x, i) => `<li><div><strong>${esc(marca(x.rotulo))}</strong><small>${esc(titulo(x.dir))}, ${esc(x.mun)}${lugar ? ` · ${km(x.d)}` : ''}</small><small>${esc(x.horario)}${estado(x) ? ` · <b class="${x.abre ? 'si' : 'no'}">${estado(x)}</b>` : ''}</small></div><div class="gs-precio"><b${i ? '' : ' class="uno"'}>${litro(x.p)}</b><a href="${ruta(x)}" target="_blank" rel="noopener" aria-label="Cómo llegar a ${esc(marca(x.rotulo))}, ${esc(titulo(x.dir))}">Ir</a></div></li>`).join('')}</ol>
      ${l.length > cuantas ? `<button type="button" class="sec" id="gs-mas">Ver más (${l.length - cuantas})</button>` : ''}`;
  }

  function provincias() {
    const k = indice(), l = res.provincias.filter(p => p[3][k]).sort((a, b) => a[3][k] - b[3][k]), min = l[0][3][k], max = l[l.length - 1][3][k];
    $('gs-provincias').innerHTML = `<p>Precio medio de <strong>${esc(res.productos[k][1])}</strong> en cada provincia. La media de España es ${litro(res.media[k])}. Toca una para ver sus gasolineras.</p>
      <ol class="gs-provincias">${l.map(p => `<li><button type="button" class="sec" data-zona="${p[0]}"><span>${esc(p[1])}</span><b>${litro(p[3][k])}</b><i style="width:${(20 + (p[3][k] - min) / (max - min || 1) * 80).toFixed(0)}%"></i></button></li>`).join('')}</ol>`;
  }
  function evolucion() {
    const h = res.historia; if (h.length < 7) return;
    const v = h.flatMap(x => [x[1], x[2]]), max = Math.max(...v), min = Math.min(...v), alto = Math.max(max - min, 0.1), t0 = Date.parse(h[0][0]), W = Date.parse(h[h.length - 1][0]) - t0 || 1;
    const linea = (i, c) => `<polyline points="${h.map(x => `${(10 + (Date.parse(x[0]) - t0) / W * 580).toFixed(1)},${(75 - (x[i] - (max + min) / 2) / alto * 120).toFixed(1)}`).join(' ')}" fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>`;
    const dia = f => new Date(f + 'T12:00:00Z').toLocaleDateString('es-ES', { day: 'numeric', month: 'long' }), u = h[h.length - 1];
    const mov = i => { const d = (u[i] / h[0][i] - 1) * 100; return Math.abs(d) < 0.1 ? 'está igual' : `ha ${d > 0 ? 'subido' : 'bajado'} un ${n(Math.abs(d), 1)}\u00a0%`; };
    $('gs-evolucion').hidden = false;
    $('gs-evolucion-caja').innerHTML = `<p>Desde el ${dia(h[0][0])}, la gasolina 95 ${mov(1)} y el diésel ${mov(2)}.</p><div class="lienzo"><svg viewBox="0 0 600 150" role="img" aria-label="Precio medio en España">${linea(1, '#f7e463')}${linea(2, '#4fc1c6')}</svg></div><p class="leyenda gs-leyenda"><span class="g">Gasolina 95: ${litro(u[1])}</span><span class="d">Diésel: ${litro(u[2])}</span></p>`;
  }

  function ubicar() {
    const m = $('gs-lugar'), b = $('gs-cerca');
    if (!navigator.geolocation) { m.textContent = 'Tu navegador no permite usar la ubicación. Elige tu provincia.'; return; }
    m.textContent = 'Buscando tu ubicación…'; b.disabled = true;
    navigator.geolocation.getCurrentPosition(p => {
      b.disabled = false; lugar = [p.coords.latitude, p.coords.longitude]; modo();
      m.textContent = 'Usamos tu ubicación solo en tu navegador: no se guarda ni se envía.'; cuantas = 10; cargar();
    }, () => { b.disabled = false; m.textContent = 'No hemos podido saber dónde estás. Elige tu provincia.'; }, { timeout: 15000, maximumAge: 300000 });
  }
  function modo() {
    $('gs-donde').hidden = !!lugar; $('gs-alrededor').hidden = !lugar; $('gs-cerca').hidden = !!lugar;
  }

  C.paginaGasolineras = () => {
    C.fijarPais('es'); C.paginaTexto('../');
    try { Object.assign(est, JSON.parse(localStorage.getItem(CLAVE)) || {}); } catch (e) {}
    pedir('resumen.json').then(r => {
      res = r;
      if (indice() < 0) est.prod = 'g95';
      if (!r.provincias.some(p => p[0] === est.zona)) est.zona = '28';
      const f = new Date(r.fecha), vieja = Date.now() - f > 2 * 864e5;
      $('gs-fecha').textContent = `${n(r.total, 0)} gasolineras. Precios del ${f.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}, a las ${f.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}${vieja ? '. El Ministerio todavía no ha publicado otros más nuevos' : ''}`;
      $('gs-prod').innerHTML = r.productos.map(([k, t]) => `<option value="${k}"${k === est.prod ? ' selected' : ''}>${esc(t)}</option>`).join('');
      $('gs-zona').innerHTML = r.provincias.map(p => `<option value="${p[0]}"${p[0] === est.zona ? ' selected' : ''}>${esc(p[1])}</option>`).join('');
      $('gs-litros').value = est.litros; $('gs-consumo').value = String(est.consumo).replace('.', ',');
      $('gs-panel').hidden = false; $('gs-mapa').hidden = false; modo(); provincias(); evolucion();
      return cargar();
    }).catch(() => { $('gs-fecha').textContent = 'No hemos podido traer los precios. Prueba de nuevo dentro de unos minutos.'; });
    const cambio = () => { guardar(); cuantas = 10; pintar(); };
    $('gs-prod').addEventListener('change', e => { est.prod = e.target.value; provincias(); cambio(); });
    $('gs-zona').addEventListener('change', e => { est.zona = e.target.value; est.municipio = ''; guardar(); cuantas = 10; cargar(); });
    $('gs-municipio').addEventListener('change', e => { est.municipio = e.target.value; cambio(); });
    $('gs-abiertas').addEventListener('change', cambio);
    $('gs-radio').addEventListener('change', () => { cuantas = 10; cargar(); });
    [['gs-litros', 'litros', 200], ['gs-consumo', 'consumo', 60]].forEach(([i, k, tope]) => $(i).addEventListener('input', e => { est[k] = Math.min(tope, Math.max(0, parseFloat(e.target.value.replace(',', '.')) || 0)); cambio(); }));
    $('gs-cerca').addEventListener('click', ubicar);
    $('gs-otra').addEventListener('click', () => { lugar = null; $('gs-lugar').textContent = ''; modo(); cuantas = 10; cargar(); });
    $('gs-resultado').addEventListener('click', e => { if (e.target.id === 'gs-mas') { cuantas += 20; pintar(); } });
    $('gs-provincias').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; lugar = null; $('gs-lugar').textContent = ''; est.zona = b.dataset.zona; est.municipio = ''; $('gs-zona').value = est.zona; modo(); guardar(); cuantas = 10; cargar(); $('gs-panel').scrollIntoView(); });
  };
})();
