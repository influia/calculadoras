/* Nicaragua: página del mapa (ni/departamentos.html) y sección del mapa en la portada.
   No hay una página por departamento: los impuestos y salarios son nacionales y serían 17 páginas iguales. Cada uno es un ancla del mapa. */
(function () {
  'use strict';
  const C = window.Calc, MP = window.MapaProvincias, Z = C.zonas.ni;
  const n = (v, d = 1) => v.toLocaleString('en-US', { maximumFractionDigits: d });
  const alfabetica = Z.lista.slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

  /* Capas para pintar el mapa. valor(p) devuelve null si no hay dato */
  const CAPAS = [
    { id: 'poblacion', nombre: 'Población', valor: p => p.pob, texto: p => n(p.pob, 0), cortes: [190000, 240000, 430000, 620000], leyenda: ['Hasta 190,000', 'Hasta 240,000', 'Hasta 430,000', 'Hasta 620,000', 'Más de 1 millón'], explica: 'Personas que viven en cada departamento, estimación del INIDE para 2023.' },
    { id: 'densidad', nombre: 'Personas por km²', valor: p => p.densidad, texto: p => n(p.densidad, 0), cortes: [30, 60, 110, 220], leyenda: ['Hasta 30', 'Hasta 60', 'Hasta 110', 'Hasta 220', 'Más de 220'], explica: 'Cuántas personas viven por kilómetro cuadrado.' },
    { id: 'superficie', nombre: 'Superficie', valor: p => p.km, texto: p => n(p.km, 0) + ' km²', cortes: [2000, 4200, 7000, 10000], leyenda: ['Hasta 2,000 km²', 'Hasta 4,200', 'Hasta 7,000', 'Hasta 10,000', 'Más de 10,000'], explica: 'El tamaño de cada departamento, en kilómetros cuadrados.' },
    { id: 'distancia', nombre: 'Distancia a Managua', valor: p => p.dist, texto: p => n(p.dist, 0) + ' km', cortes: [50, 120, 170, 300], leyenda: ['Hasta 50 km', 'Hasta 120', 'Hasta 170', 'Hasta 300', 'Más de 300'], explica: 'Kilómetros aproximados por carretera desde Managua hasta la cabecera.' }
  ].map(c => Object.assign({ sinDato: 'Sin dato oficial' }, c));

  function datos(p) {
    const d = [['Cabecera', p.capital], ['Población', n(p.pob, 0)], ['Parte del país', n(p.pob / Z.TOTAL * 100) + '%'], ['Superficie', n(p.km, 0) + ' km²'], ['Personas por km²', n(p.densidad, 0)], ['Municipios', p.mun], p.dist && ['Desde Managua', `cerca de ${n(p.dist, 0)} km`]];
    return `<dl class="datos">${d.filter(Boolean).map(([l, v]) => `<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  }
  /* El departamento elegido viaja a la calculadora con sessionStorage, igual que las respuestas de la portada */
  const tarjetas = (p, raiz) => p.calcs.map(k => {
    const d = C.defs[k], c = C.CATEGORIAS[d.cat];
    return `<a class="tarjeta" data-calcular="${k}" href="${C.url(k, raiz)}"><span class="chip" style="background:${c.color}">${C.nombreCat(d.cat)}</span><h3>${d.tituloCorto || d.titulo}</h3><p>${d.corto}</p></a>`;
  }).join('');

  C.paginaDepartamentosNi = function () {
    const raiz = '../', fija = document.getElementById('guia'), guia = fija ? fija.outerHTML : '', regiones = Object.entries(Z.REGIONES);
    C.fijarPais('ni');
    document.body.innerHTML = C.cabecera(raiz) + `
    <main class="envoltura">
      <section class="calc-cab"><div class="migas"><a href="index.html">Inicio</a> › Departamentos</div>
        <h1>Nicaragua por departamento</h1>
        <p>Los salarios mínimos, el INSS y los impuestos son iguales en todo el país. Lo que cambia es la gente, el territorio y la distancia. Tocá tu departamento y mirá.</p></section>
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
    const mapa = MP.crear($('mapa'), { pais: 'ni', alElegir: id => elegir(id, true) });
    function panel() {
      const p = Z.por[actual];
      $('panel').innerHTML = `<label class="elegir-prov" for="sel-prov">Departamento<select id="sel-prov"><option value="">Elegí un departamento</option>${alfabetica.map(p => `<option value="${p.id}" ${p.id === actual ? 'selected' : ''}>${p.nombre}</option>`).join('')}</select></label>` + (p ? `<div class="ficha-prov">
          <header>${MP.silueta(p.id, 'ni')}<div><h2>${p.nombre}</h2><p>${Z.REGIONES[p.region].nombre}</p></div></header>
          ${datos(p)}
          <div class="tarjetas">${tarjetas(p, raiz)}</div>
          <p class="aviso">Población estimada por el INIDE en 2023. Las distancias son aproximadas, por carretera. Impuestos y salarios están en las <a href="index.html#todas">calculadoras de Nicaragua</a>.</p></div>`
        : `<div class="regiones">${regiones.map(([k, r]) => `<section><h2><i style="background:${r.color}"></i>${r.nombre}</h2><div class="chips">${alfabetica.filter(x => x.region === k).map(x => `<button type="button" data-ir="${x.id}">${x.nombre}</button>`).join('')}</div></section>`).join('')}</div>`);
      $('sel-prov').addEventListener('change', e => elegir(e.target.value || null));
      $('volver').hidden = !p;
    }
    function elegir(id, desdeMapa) {
      actual = id && Z.por[id] ? id : null;
      if (actual) C.guardar('departamento-ni', actual);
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
      const filas = alfabetica.map(p => ({ p, v: capa.valor(p) })).sort((a, b) => (b.v ?? -1) - (a.v ?? -1)), max = Math.max(...filas.map(x => x.v || 0));
      $('tabla-capa').innerHTML = `<section class="tabla-prov"><h2>${capa.nombre}, por departamento</h2><ol class="ranking">${filas.map(({ p, v }) => `<li><a href="#${p.id}">${p.nombre}</a><i><b style="width:${v ? v / max * 100 : 0}%"></b></i><span>${v == null ? 'Sin dato' : capa.texto(p)}</span></li>`).join('')}</ol></section>`;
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

  const enlace = raiz => id => raiz + 'ni/departamentos.html#' + id;
  C.seccionMapa = C.seccionMapa || {};
  C.seccionMapa.ni = {
    html: raiz => {
      const suyo = Z.por[C.leer('departamento-ni', '')];
      return `<section class="seccion mapa-portada" id="departamentos"><div class="envoltura dos">
        <div><h2>Tu departamento en el mapa</h2>
          <p>Mirá cuánta gente vive en cada uno, qué tan grande es y cuánto cuesta llegar desde Managua.</p>
          ${suyo ? `<p>El último que viste: <a href="${enlace(raiz)(suyo.id)}">${suyo.nombre}</a></p>` : ''}
          <p style="margin-top:18px"><a class="boton" href="${raiz}ni/departamentos.html">Abrir el mapa completo</a></p></div>
        <div id="mapa-inicio"></div></div></section>`;
    },
    montar: raiz => { const el = document.getElementById('mapa-inicio'); if (el) MP.crear(el, { pais: 'ni', enlace: enlace(raiz) }); }
  };
})();
