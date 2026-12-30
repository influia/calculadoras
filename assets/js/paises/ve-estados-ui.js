/* Venezuela: página del mapa (ve/estados.html) y sección del mapa en la portada.
   No hay una página por estado: salarios e impuestos son nacionales. Cada estado es un ancla del mapa. */
(function () {
  'use strict';
  const C = window.Calc, MP = window.MapaProvincias, Z = C.zonas.ve;
  const n = (v, d = 1) => v.toLocaleString('es-VE', { maximumFractionDigits: d });
  const alfabetica = Z.lista.slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

  /* Capas para pintar el mapa. valor(p) devuelve null si el dato no está confirmado */
  const CAPAS = [
    { id: 'poblacion', nombre: 'Población', valor: p => p.pob, texto: p => n(p.pob, 0), cortes: [600000, 1070000, 1370000, 2300000], leyenda: ['Hasta 600.000', 'Hasta 1.070.000', 'Hasta 1.370.000', 'Hasta 2.300.000', 'Más de 2.300.000'], explica: 'Proyección del INE para 2026. No descuenta bien a quienes emigraron: la población real es menor.' },
    { id: 'densidad', nombre: 'Habitantes por km²', valor: p => p.pob ? p.dens : null, texto: p => n(p.dens, 0), cortes: [15, 45, 100, 320], leyenda: ['Hasta 15', 'Hasta 45', 'Hasta 100', 'Hasta 320', 'Más de 320'], explica: 'Personas por kilómetro cuadrado, con la proyección de 2026.' },
    { id: 'superficie', nombre: 'Superficie', valor: p => p.area, texto: p => n(p.area, 0) + ' km²', cortes: [7100, 12000, 30000, 65000], leyenda: ['Hasta 7.100 km²', 'Hasta 12.000 km²', 'Hasta 30.000 km²', 'Hasta 65.000 km²', 'Más de 65.000 km²'], explica: 'Tamaño de cada estado. Bolívar y Amazonas juntos ocupan casi la mitad del país.' },
    { id: 'distancia', nombre: 'Distancia', valor: p => p.km, texto: p => `${p.km} km`, cortes: [30, 180, 410, 600], leyenda: ['Hasta 30 km', 'Hasta 180 km', 'Hasta 410 km', 'Hasta 600 km', 'Más de 600 km'], explica: 'Kilómetros aproximados por carretera entre Caracas y la capital de cada estado.' }
  ].map(c => Object.assign({ sinDato: 'Sin dato' }, c));

  function datos(p) {
    const d = [['Capital', p.capital], p.pob && ['Población, proyección 2026', n(p.pob, 0)], ['Población, censo de 2011', n(p.pob11, 0)], ['Superficie', `${n(p.area, 0)} km²`], ['Habitantes por km²', n(p.dens, 1)], p.km && ['Desde Caracas', `${p.km} km`]];
    return `<dl class="datos">${d.filter(Boolean).map(([l, v]) => `<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  }
  /* El estado elegido viaja a la calculadora con sessionStorage, igual que las respuestas de la portada */
  const tarjetas = (p, raiz) => p.calcs.map(k => {
    const d = C.defs[k], c = C.CATEGORIAS[d.cat];
    return `<a class="tarjeta" data-calcular="${k}" href="${C.url(k, raiz)}"><span class="chip" style="background:${c.color}">${C.nombreCat(d.cat)}</span><h3>${d.tituloCorto || d.titulo}</h3><p>${d.corto}</p></a>`;
  }).join('');

  C.paginaEstadosVe = function () {
    const raiz = '../', fija = document.getElementById('guia'), guia = fija ? fija.outerHTML : '', regiones = Object.entries(Z.REGIONES);
    C.fijarPais('ve');
    document.body.innerHTML = C.cabecera(raiz) + `
    <main class="envoltura">
      <section class="calc-cab"><div class="migas"><a href="index.html">Inicio</a> › Estados</div>
        <h1>Venezuela por estado</h1>
        <p>El salario, las prestaciones y los impuestos nacionales son iguales en todo el país. Toca tu estado y mira su población, su tamaño y la distancia a Caracas.</p></section>
      <div class="pintar" role="group" aria-label="Pintar el mapa por">
        <span>Pintar el mapa por:</span>
        <button type="button" data-capa="" aria-pressed="true">Regiones</button>
        ${CAPAS.map(c => `<button type="button" data-capa="${c.id}" aria-pressed="false">${c.nombre}</button>`).join('')}
      </div>
      <div class="dos">
        <div class="mapa-caja">
          <button type="button" class="sec volver" id="volver" hidden>Ver todo el país</button>
          <div id="mapa"></div>
          <div class="leyenda-mapa" id="leyenda"></div>
        </div>
        <div class="panel" id="panel" aria-live="polite"></div>
      </div>
      <div id="tabla-capa"></div>
      ${guia}
    </main>` + C.pie('hogar');
    C.conectarPais();
    const $ = id => document.getElementById(id);
    let actual = null, capa = null;
    const mapa = MP.crear($('mapa'), { pais: 've', alElegir: id => elegir(id, true) });
    function panel() {
      const p = Z.por[actual];
      $('panel').innerHTML = `<label class="elegir-prov" for="sel-prov">Estado<select id="sel-prov"><option value="">Elige un estado</option>${alfabetica.map(p => `<option value="${p.id}" ${p.id === actual ? 'selected' : ''}>${p.nombre}</option>`).join('')}</select></label>` + (p ? `<div class="ficha-prov">
          <header>${MP.silueta(p.id, 've')}<div><h2>${p.nombre}</h2><p>${Z.REGIONES[p.region].nombre}</p></div></header>
          ${datos(p)}
          <div class="tarjetas">${tarjetas(p, raiz)}</div>
          <p class="aviso">Dólar, salario, prestaciones e ISLR son iguales en todo el país: están en las <a href="index.html#todas">calculadoras de Venezuela</a>.</p></div>`
        : `<div class="regiones">${regiones.map(([k, r]) => `<section><h2><i style="background:${r.color}"></i>${r.nombre}</h2><div class="chips">${alfabetica.filter(x => x.region === k).map(x => `<button type="button" data-ir="${x.id}">${x.nombre}</button>`).join('')}</div></section>`).join('')}</div>`);
      $('sel-prov').addEventListener('change', e => elegir(e.target.value || null));
      $('volver').hidden = !p;
    }
    function elegir(id, desdeMapa) {
      actual = id && Z.por[id] ? id : null;
      if (actual) C.guardar('estado-ve', actual);
      mapa.elegir(actual); panel();
      try { history.replaceState(null, '', actual ? '#' + actual : location.pathname); } catch (e) {}
      if (desdeMapa && actual && matchMedia('(max-width:900px)').matches) $('panel').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }
    function pintar(id) {
      capa = CAPAS.find(x => x.id === id) || null;
      mapa.capa(capa);
      document.querySelectorAll('[data-capa]').forEach(b => b.setAttribute('aria-pressed', b.dataset.capa === (id || '')));
      $('tabla-capa').innerHTML = '';
      if (!capa) { $('leyenda').innerHTML = regiones.map(([, r]) => `<span><i style="background:${r.color}"></i>${r.nombre}</span>`).join(''); return; }
      $('leyenda').innerHTML = capa.leyenda.map((r, i) => r ? `<span><i style="background:${mapa.RAMPA[i]}"></i>${r}</span>` : '').join('') + `<p>${capa.explica}</p>`;
      if (capa.sinTabla) return;
      const filas = alfabetica.map(p => ({ p, v: capa.valor(p) })).sort((a, b) => (b.v ?? -1) - (a.v ?? -1)), max = Math.max(...filas.map(x => x.v || 0));
      $('tabla-capa').innerHTML = `<section class="tabla-prov"><h2>${capa.nombre}, por estado</h2><ol class="ranking">${filas.map(({ p, v }) => `<li><a href="#${p.id}">${p.nombre}</a><i><b style="width:${v ? v / max * 100 : 0}%"></b></i><span>${v == null ? 'Sin dato' : capa.texto(p)}</span></li>`).join('')}</ol></section>`;
    }
    document.querySelector('.pintar').addEventListener('click', e => { const b = e.target.closest('[data-capa]'); if (b) pintar(b.dataset.capa); });
    $('panel').addEventListener('click', e => {
      const b = e.target.closest('[data-ir]'); if (b) return elegir(b.dataset.ir);
      const a = e.target.closest('[data-calcular]');
      if (a && C.defs[a.dataset.calcular].campos.some(c => c.id === 'dep')) try { sessionStorage.setItem('calc:prellenar', JSON.stringify({ clave: a.dataset.calcular, valores: { dep: actual } })); } catch (x) {}
    });
    $('volver').addEventListener('click', () => elegir(null));
    const deHash = () => decodeURIComponent(location.hash.slice(1));
    window.addEventListener('hashchange', () => { if (Z.por[deHash()]) { elegir(deHash()); $('mapa').scrollIntoView({ block: 'center' }); } });
    pintar(''); elegir(deHash());
  };

  const enlace = raiz => id => raiz + 've/estados.html#' + id;
  C.seccionMapa = C.seccionMapa || {};
  C.seccionMapa.ve = {
    html: raiz => {
      const suyo = Z.por[C.leer('estado-ve', '')];
      return `<section class="seccion mapa-portada" id="estados"><div class="envoltura dos">
        <div><h2>Tu estado en el mapa</h2>
          <p>Mira cuánta gente vive, el tamaño y la distancia a Caracas.</p>
          ${suyo ? `<p>El último que viste: <a href="${enlace(raiz)(suyo.id)}">${suyo.nombre}</a></p>` : ''}
          <p style="margin-top:18px"><a class="boton" href="${raiz}ve/estados.html">Abrir el mapa completo</a></p></div>
        <div id="mapa-inicio"></div></div></section>`;
    },
    montar: raiz => { const el = document.getElementById('mapa-inicio'); if (el) MP.crear(el, { pais: 've', enlace: enlace(raiz) }); }
  };
})();
