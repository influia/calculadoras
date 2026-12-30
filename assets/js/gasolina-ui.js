/* Página mx/gasolina.html: las gasolineras más baratas cerca de una ciudad o de donde estás.
   Los datos los arma cada día herramientas/gasolina-mx.py y quedan en la rama "datos-mx". */
(function () {
  'use strict';
  const C = window.Calc, CLAVE = 'calc:gasolina';
  const BASE = window.MEXICO_DATOS || 'https://raw.githubusercontent.com/influia/calculadoras/datos-mx/';
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pesos = (n, d = 2) => '$' + n.toLocaleString('es-MX', { minimumFractionDigits: d, maximumFractionDigits: d });
  const kms = n => n < 1 ? `${Math.max(1, Math.round(n * 10)) * 100} m` : `${n.toLocaleString('es-MX', { maximumFractionDigits: 1 })} km`;
  const normal = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const pedir = n => fetch(BASE + n).then(r => { if (!r.ok) throw new Error(n + ' ' + r.status); return r.json(); });
  const TIPOS = ['Magna (regular, verde)', 'Premium (roja)', 'Diésel'], CORTO = ['Magna', 'Premium', 'diésel'];

  let dat, cerca = [], pedido = 0, todas = false;
  const cuadros = {};
  let est = { lugar: null, tipo: 0, litros: 40, rinde: 12, radio: 5 }; // lugar: [nombre, latitud, longitud]; vacío en «mi ubicación»

  function guardar() {
    // La ubicación exacta no se guarda: solo la ciudad elegida
    try { localStorage.setItem(CLAVE, JSON.stringify({ ...est, lugar: est.lugar && est.lugar[0] ? est.lugar : null })); } catch (e) {}
  }
  function km(a, b, c, d) {
    const p = Math.PI / 180, h = Math.sin((c - a) * p / 2) ** 2 + Math.cos(a * p) * Math.cos(c * p) * Math.sin((d - b) * p / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(h));
  }

  function cargar() {
    if (!est.lugar) return;
    const n = ++pedido, [, lat, lon] = est.lugar, r = 20, dl = r / 111, dn = r / (111 * Math.cos(lat * Math.PI / 180)), hacen = [];
    for (let i = Math.floor(lat - dl); i <= Math.floor(lat + dl); i++) for (let j = Math.floor(lon - dn); j <= Math.floor(lon + dn); j++) if (dat.cuadros.includes(`${i}_${j}`)) hacen.push(`${i}_${j}`);
    $('ga-resultado').innerHTML = '<p class="aviso">Buscando gasolineras…</p>';
    Promise.all(hacen.map(k => cuadros[k] || (cuadros[k] = pedir(`g/${k}.json`).catch(e => { delete cuadros[k]; throw e; })))).then(l => {
      if (n !== pedido) return; // ya eligieron otro lugar
      cerca = l.flat().map(e => ({ n: e[0], lat: e[1], lon: e[2], p: e.slice(3), km: km(lat, lon, e[1], e[2]) })).filter(e => e.km <= r);
      pintar();
    }).catch(() => { if (n === pedido) $('ga-resultado').innerHTML = '<p>No pudimos traer los precios. Intenta de nuevo en unos minutos.</p>'; });
  }

  function pintar() {
    const caja = $('ga-resultado'), t = est.tipo;
    if (!est.lugar) { caja.innerHTML = '<p>Escribe tu ciudad o usa tu ubicación, y aquí verás dónde cuesta menos.</p>'; return; }
    const l = cerca.filter(e => e.p[t] && e.km <= est.radio).sort((a, b) => a.p[t] - b.p[t] || a.km - b.km);
    const aqui = est.lugar[0] ? `del centro de ${esc(est.lugar[0])}` : 'de donde estás';
    if (!l.length) {
      const mas = [5, 10, 20].find(r => r > est.radio && cerca.some(e => e.p[t] && e.km <= r));
      caja.innerHTML = `<p>No hay gasolineras con precio de ${CORTO[t]} a menos de ${est.radio} km ${aqui}.</p>${mas ? `<button type="button" class="sec" data-radio="${mas}">Buscar hasta ${mas} km</button>` : ''}`; return;
    }
    const a = l[0], caro = l[l.length - 1], medio = l.reduce((s, e) => s + e.p[t], 0) / l.length, lts = est.litros;
    /* Con el viaje: ida y vuelta en línea recta, más 30 % por las vueltas de las calles */
    const viaje = e => 2 * e.km * 1.3 / est.rinde * e.p[t], total = e => lts * e.p[t] + viaje(e);
    const conviene = l.reduce((m, e) => total(e) < total(m) ? e : m), igual = l.filter(e => e.p[t] === a.p[t]).length;
    const mapa = e => `https://www.google.com/maps/search/?api=1&query=${e.lat},${e.lon}`;
    const ver = todas ? l.slice(0, 100) : l.slice(0, 10);
    caja.innerHTML = `<p class="principal-l">La más barata a menos de ${est.radio} km ${aqui}</p><p class="principal">${pesos(a.p[t])}<small> por litro</small></p>
      <p><strong>${esc(a.n)}</strong>, a ${kms(a.km)}. <a href="${mapa(a)}" target="_blank" rel="noopener">Ver en el mapa</a>${igual > 1 ? `<br><span class="aviso">Otras ${igual - 1} tienen el mismo precio.</span>`.replace('Otras 1 tienen', 'Otra tiene') : ''}</p>
      ${l.length > 1 && caro.p[t] > a.p[t] ? `<p>Cargar ${lts} litros cuesta <strong>${pesos(lts * a.p[t])}</strong>: ${pesos(lts * (medio - a.p[t]))} menos que en el promedio de la zona y ${pesos(lts * (caro.p[t] - a.p[t]))} menos que en la más cara.</p>` : `<p>Cargar ${lts} litros cuesta <strong>${pesos(lts * a.p[t])}</strong>.</p>`}
      ${conviene !== a ? `<p class="diferencia">Contando la gasolina del viaje te conviene <strong>${esc(conviene.n)}</strong>, a ${kms(conviene.km)}: ${pesos(conviene.p[t])} por litro. Terminas gastando ${pesos(total(a) - total(conviene))} menos. <a href="${mapa(conviene)}" target="_blank" rel="noopener">Ver en el mapa</a></p>` : ''}
      <ol class="ga-lista">${ver.map(e => `<li${e === a ? ' class="primero"' : ''}><span class="ga-n">${esc(e.n)}</span><strong>${pesos(e.p[t])}</strong><small>A ${kms(e.km)} · ${e.p.map((x, i) => i !== t && x ? `${CORTO[i][0].toUpperCase() + CORTO[i].slice(1)} ${pesos(x)}` : '').filter(Boolean).join(' · ') || 'sin otros precios'}</small><a href="${mapa(e)}" target="_blank" rel="noopener" aria-label="Ver ${esc(e.n)} en el mapa">Mapa</a></li>`).join('')}</ol>
      ${l.length > 10 && !todas ? `<button type="button" class="sec" data-todas>Ver ${l.length > 100 ? 'las 100 más baratas' : `las ${l.length}`}</button>` : ''}
      <p class="aviso">Encontramos ${l.length === 1 ? 'una gasolinera' : `${l.length} gasolineras`} en esa zona. La distancia es en línea recta, y el nombre es el del dueño del permiso: el letrero puede decir otra marca.</p>`;
  }

  function buscar() {
    const q = normal($('ga-lugar').value.trim()), caja = $('ga-hallados');
    if (q.length < 2) { caja.innerHTML = ''; return; }
    const nombre = Object.fromEntries(dat.estados.map(e => [e[0], e[1]])), l = [];
    dat.ciudades.forEach((c, i) => { const n = normal(c[0]), d = n.startsWith(q) ? 0 : n.includes(' ' + q) ? 1 : 2; if (d < 2) l.push([d, i]); });
    l.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    caja.innerHTML = l.slice(0, 8).map(([, i]) => `<li><button type="button" class="sec ga-op" data-ciudad="${i}"><span>${esc(dat.ciudades[i][0])}</span><small>${esc(nombre[dat.ciudades[i][1]])}</small></button></li>`).join('') || '<li class="aviso">No la encontramos. Prueba con la ciudad más cercana.</li>';
  }

  function estados() {
    const t = est.tipo, l = dat.estados.filter(e => e[2 + t]).map(e => [e[1], ...e[2 + t]]).sort((a, b) => a[1] - b[1]), n = dat.nacional[t];
    $('ga-estados').innerHTML = `<p>El litro de ${CORTO[t]} cuesta en promedio <strong>${pesos(n[0])}</strong> en el país. El estado más barato es <strong>${esc(l[0][0])}</strong> (${pesos(l[0][1])}) y el más caro, <strong>${esc(l[l.length - 1][0])}</strong> (${pesos(l[l.length - 1][1])}).</p>
      <div class="tabla-ancha"><table><thead><tr><th scope="col">Estado</th><th scope="col">Promedio</th><th scope="col">Más barata</th><th scope="col">Más cara</th></tr></thead><tbody>${l.map(e => `<tr><th scope="row">${esc(e[0])}</th><td>${pesos(e[1])}</td><td>${pesos(e[2])}</td><td>${pesos(e[3])}</td></tr>`).join('')}</tbody></table></div>`;
    const h = dat.historia.filter(x => x[1 + t]); // evolución: recién con una semana de datos dice algo
    $('ga-evolucion').hidden = h.length < 7;
    if (h.length < 7) return;
    const v = h.map(x => x[1 + t]), max = Math.max(...v), min = Math.min(...v), alto = Math.max(max - min, max * 0.04), t0 = Date.parse(h[0][0]), ancho = Date.parse(h[h.length - 1][0]) - t0;
    const pts = h.map(x => `${(10 + (Date.parse(x[0]) - t0) / ancho * 580).toFixed(1)},${(60 - (x[1 + t] - (max + min) / 2) / alto * 90).toFixed(1)}`), u = v[v.length - 1];
    $('ga-evolucion-caja').innerHTML = `<svg viewBox="0 0 600 120" role="img" aria-label="De ${pesos(v[0])} el ${dia(h[0][0])} a ${pesos(u)} el ${dia(h[h.length - 1][0])}"><polyline points="${pts.join(' ')}" fill="none" stroke="#4fc1c6" stroke-width="3" stroke-linejoin="round"/></svg><p class="leyenda"><span>${dia(h[0][0])}: ${pesos(v[0])}</span><span>${dia(h[h.length - 1][0])}: ${pesos(u)}</span></p>`;
  }
  const dia = (f, o = { day: 'numeric', month: 'long' }) => new Date(f + 'T12:00:00').toLocaleDateString('es-MX', o);

  C.paginaGasolina = () => {
    C.fijarPais('mx');
    C.paginaTexto('../');
    pedir('gasolina.json').then(d => {
      dat = d;
      try { Object.assign(est, JSON.parse(localStorage.getItem(CLAVE)) || {}); } catch (e) {}
      $('ga-tipo').innerHTML = TIPOS.map((t, i) => `<option value="${i}"${i === est.tipo ? ' selected' : ''}>${t}</option>`).join('');
      $('ga-litros').value = est.litros; $('ga-rinde').value = est.rinde; $('ga-radio').value = est.radio;
      if (est.lugar) $('ga-lugar').value = est.lugar[0];
      const vieja = Date.now() - new Date(d.fecha + 'T12:00:00') > 4 * 864e5;
      $('ga-fecha').textContent = `${d.total.toLocaleString('es-MX')} gasolineras, con precios del ${dia(d.fecha, { weekday: 'long', day: 'numeric', month: 'long' })}${vieja ? '. La CNE todavía no publica otros más nuevos' : ''}`;
      $('ga-panel').hidden = $('ga-pais').hidden = false;
      pintar(); estados(); cargar();
    }).catch(() => { $('ga-fecha').textContent = 'No pudimos traer los precios. Intenta de nuevo en unos minutos.'; });

    const cambio = () => { todas = false; guardar(); pintar(); };
    $('ga-lugar').addEventListener('input', buscar);
    $('ga-lugar').addEventListener('focus', e => e.target.select());
    $('ga-tipo').addEventListener('change', e => { est.tipo = +e.target.value; cambio(); estados(); });
    $('ga-radio').addEventListener('change', e => { est.radio = +e.target.value; cambio(); });
    [['ga-litros', 'litros', 1, 1000], ['ga-rinde', 'rinde', 1, 100]].forEach(([id, k, min, max]) => $(id).addEventListener('input', e => { const v = parseFloat(e.target.value); if (v >= min && v <= max) { est[k] = v; cambio(); } }));
    $('ga-aqui').addEventListener('click', () => {
      const aviso = t => { $('ga-aviso').textContent = t; };
      if (!navigator.geolocation) { aviso('Tu navegador no permite usar la ubicación. Escribe tu ciudad.'); return; }
      aviso('Buscando dónde estás…');
      navigator.geolocation.getCurrentPosition(p => { aviso('Usamos tu ubicación solo para medir distancias. No la guardamos.'); $('ga-lugar').value = ''; $('ga-hallados').innerHTML = ''; est.lugar = ['', p.coords.latitude, p.coords.longitude]; cambio(); cargar(); },
        () => aviso('No pudimos ver tu ubicación. Escribe tu ciudad.'), { timeout: 10000, maximumAge: 300000 });
    });
    document.querySelector('main').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.ciudad) { const c = dat.ciudades[b.dataset.ciudad]; est.lugar = [c[0], c[2], c[3]]; $('ga-lugar').value = c[0]; $('ga-hallados').innerHTML = ''; $('ga-aviso').textContent = ''; cambio(); cargar(); }
      else if (b.dataset.radio) { est.radio = +b.dataset.radio; $('ga-radio').value = est.radio; cambio(); }
      else if ('todas' in b.dataset) { todas = true; pintar(); }
    });
  };
})();
