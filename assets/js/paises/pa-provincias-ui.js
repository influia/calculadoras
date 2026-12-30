/* Panamá: página del mapa (pa/provincias.html) y sección del mapa en la portada.
   No hay una página por provincia: los impuestos son nacionales y serían 13 páginas casi iguales. Cada provincia es un ancla del mapa. */
(function () {
  'use strict';
  const C = window.Calc, MP = window.MapaProvincias, Z = C.zonas.pa, D = C.paises.pa.util.D;
  const n = (v, d = 1) => v.toLocaleString('es-PA', { maximumFractionDigits: d });
  const alfabetica = Z.lista.slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

  /* Capas para pintar el mapa. valor(p) devuelve null si el dato no está confirmado */
  const litro = v => 'B/. ' + v.toFixed(3), nafta = p => p.gas ? D.gasolina[p.gas][2] : null;
  const CAPAS = [
    { id: 'pobreza', nombre: 'Pobreza', valor: p => p.pobreza, texto: p => n(p.pobreza) + '%', cortes: [14, 20, 35, 65], leyenda: ['Hasta 14%', 'Hasta 20%', 'Hasta 35%', 'Hasta 65%', 'Más de 65%'], explica: 'Personas que viven con menos de B/. 151.08 por mes en la ciudad o B/. 113.39 en el campo. Año 2025, MEF.' },
    { id: 'extrema', nombre: 'Pobreza extrema', valor: p => p.extrema, texto: p => n(p.extrema) + '%', cortes: [4, 7, 14, 32], leyenda: ['Hasta 4%', 'Hasta 7%', 'Hasta 14%', 'Hasta 32%', 'Más de 32%'], explica: 'Personas cuyo ingreso no alcanza ni para la comida básica. Año 2025, MEF.' },
    { id: 'desempleo', nombre: 'Desempleo', valor: p => p.paro, texto: p => n(p.paro) + '%', cortes: [3, 5, 8.5, 10], leyenda: ['Hasta 3%', 'Hasta 5%', 'Hasta 8.5%', 'Hasta 10%', 'Más de 10%'], explica: 'Personas que buscan trabajo y no tienen, agosto de 2026, INEC. En las comarcas es bajo porque casi todos trabajan en el campo o por su cuenta.' },
    { id: 'gasolina', nombre: 'Gasolina', valor: nafta, texto: p => litro(nafta(p)), cortes: [1.01, 1.018, 1.025, 1.035], leyenda: ['Hasta B/. 1.010 por litro', 'Hasta 1.018', 'Hasta 1.025', 'Hasta 1.035', 'Más de 1.035'], explica: `Precio máximo de la gasolina de 91 en la ciudad de referencia de cada provincia, hasta el ${D.gasolinaHasta}. En gris, las zonas sin precio propio en la lista oficial.` },
    { id: 'poblacion', nombre: 'Población', valor: p => p.pob, texto: p => n(p.pob, 0), cortes: [60000, 160000, 270000, 500000], leyenda: ['Hasta 60,000', 'Hasta 160,000', 'Hasta 270,000', 'Hasta 500,000', 'Más de 500,000'], explica: 'Personas que viven en cada provincia o comarca, censo de 2023.' }
  ].map(c => Object.assign({ sinDato: 'Sin dato oficial' }, c));

  function datos(p) {
    const d = [['Capital', p.capital], ['Población', n(p.pob, 0)], ['Pobreza', n(p.pobreza) + '%'], ['Pobreza extrema', n(p.extrema) + '%'], ['Desempleo', n(p.paro) + '%'], ['Gasolina de 91', p.gas ? `hasta ${litro(nafta(p))} por litro (${D.gasolina[p.gas][0]})` : 'sin precio propio'], ['Interés preferencial', p.pref === 1 ? 'hasta 5 puntos' : 'hasta 5.5 puntos']];
    return `<dl class="datos">${d.map(([l, v]) => `<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  }
  /* La provincia elegida viaja a la calculadora con sessionStorage, igual que las respuestas de la portada */
  const tarjetas = (p, raiz) => p.calcs.map(k => {
    const d = C.defs[k], c = C.CATEGORIAS[d.cat];
    return `<a class="tarjeta" data-calcular="${k}" href="${C.url(k, raiz)}"><span class="chip" style="background:${c.color}">${C.nombreCat(d.cat)}</span><h3>${d.tituloCorto || d.titulo}</h3><p>${d.corto}</p></a>`;
  }).join('');

  C.paginaProvinciasPa = function () {
    const raiz = '../', fija = document.getElementById('guia'), guia = fija ? fija.outerHTML : '', regiones = Object.entries(Z.REGIONES);
    C.fijarPais('pa');
    document.body.innerHTML = C.cabecera(raiz) + `
    <main class="envoltura">
      <section class="calc-cab"><div class="migas"><a href="index.html">Inicio</a> › Provincias</div>
        <h1>Panamá por provincia</h1>
        <p>El Seguro Social y los impuestos nacionales son iguales en todo el país. Lo que cambia es el empleo, la pobreza y el precio de la gasolina. Toca tu provincia o comarca y mira.</p></section>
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
    const mapa = MP.crear($('mapa'), { pais: 'pa', alElegir: id => elegir(id, true) });
    function panel() {
      const p = Z.por[actual];
      $('panel').innerHTML = `<label class="elegir-prov" for="sel-prov">Provincia o comarca<select id="sel-prov"><option value="">Elige una</option>${alfabetica.map(p => `<option value="${p.id}" ${p.id === actual ? 'selected' : ''}>${p.nombre}</option>`).join('')}</select></label>` + (p ? `<div class="ficha-prov">
          <header>${MP.silueta(p.id, 'pa')}<div><h2>${p.nombre}</h2><p>${Z.REGIONES[p.region].nombre}</p></div></header>
          ${datos(p)}
          <div class="tarjetas">${tarjetas(p, raiz)}</div>
          <p class="aviso">Seguro Social, ITBMS y renta son iguales en todo el país: están en las <a href="index.html#todas">calculadoras de Panamá</a>.</p></div>`
        : `<div class="regiones">${regiones.map(([k, r]) => `<section><h2><i style="background:${r.color}"></i>${r.nombre}</h2><div class="chips">${alfabetica.filter(x => x.region === k).map(x => `<button type="button" data-ir="${x.id}">${x.nombre}</button>`).join('')}</div></section>`).join('')}</div>`);
      $('sel-prov').addEventListener('change', e => elegir(e.target.value || null));
      $('volver').hidden = !p;
    }
    function elegir(id, desdeMapa) {
      actual = id && Z.por[id] ? id : null;
      if (actual) C.guardar('provincia-pa', actual);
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
      $('tabla-capa').innerHTML = `<section class="tabla-prov"><h2>${capa.nombre}, por provincia</h2><ol class="ranking">${filas.map(({ p, v }) => `<li><a href="#${p.id}">${p.nombre}</a><i><b style="width:${v ? v / max * 100 : 0}%"></b></i><span>${v == null ? 'Sin dato' : capa.texto(p)}</span></li>`).join('')}</ol></section>`;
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

  const enlace = raiz => id => raiz + 'pa/provincias.html#' + id;
  C.seccionMapa = C.seccionMapa || {};
  C.seccionMapa.pa = {
    html: raiz => {
      const suyo = Z.por[C.leer('provincia-pa', '')];
      return `<section class="seccion mapa-portada" id="provincias"><div class="envoltura dos">
        <div><h2>Tu provincia en el mapa</h2>
          <p>Mira cómo están el empleo, la pobreza y el precio de la gasolina en cada provincia y comarca.</p>
          ${suyo ? `<p>La última que viste: <a href="${enlace(raiz)(suyo.id)}">${suyo.nombre}</a></p>` : ''}
          <p style="margin-top:18px"><a class="boton" href="${raiz}pa/provincias.html">Abrir el mapa completo</a></p></div>
        <div id="mapa-inicio"></div></div></section>`;
    },
    montar: raiz => { const el = document.getElementById('mapa-inicio'); if (el) MP.crear(el, { pais: 'pa', enlace: enlace(raiz) }); }
  };
})();
