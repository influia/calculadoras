/* Ecuador: página del mapa (ec/provincias.html) y sección del mapa en la portada.
   No hay una página por provincia: los impuestos son nacionales y serían 24 páginas iguales. Cada provincia es un ancla del mapa. */
(function () {
  'use strict';
  const C = window.Calc, MP = window.MapaProvincias, Z = C.zonas.ec;
  const n = (v, d = 1) => v.toLocaleString('es-EC', { maximumFractionDigits: d }), pesos = v => C.fmt(v, 'dinero', 'ec');
  const alfabetica = Z.lista.slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

  /* Capas para pintar el mapa. valor(p) devuelve null si el dato no está confirmado */
  const CAPAS = [
    { id: 'decimo', nombre: 'Décimo cuarto', valor: p => p.decimo === 'marzo' ? 1 : 3, texto: p => '15 de ' + p.decimo, cortes: [1, 2, 3, 4], leyenda: ['Hasta el 15 de marzo', '', 'Hasta el 15 de agosto', '', ''], explica: 'Fecha límite para pagar el décimo cuarto. Depende de la provincia donde trabajas.' },
    { id: 'canasta', nombre: 'Canasta básica', valor: p => p.canasta && p.canasta[1], texto: p => `${p.canasta[0]}: ${pesos(p.canasta[1])}`, cortes: [805, 840, 860, 880], leyenda: ['Hasta 805 dólares', 'Hasta 840', 'Hasta 860', 'Hasta 880', 'Más de 880'], explica: 'Costo de la canasta básica familiar en noviembre de 2026 en la ciudad que mide el INEC. En gris, las provincias sin medición.' },
    { id: 'pobreza', nombre: 'Pobreza', valor: p => p.pobreza, texto: p => n(p.pobreza) + '%', cortes: [15, 24, 31, 45], leyenda: ['Hasta 15%', 'Hasta 24%', 'Hasta 31%', 'Hasta 45%', 'Más de 45%'], explica: 'Personas en pobreza por ingresos, promedio de 2025, INEC. Galápagos no tiene dato.' },
    { id: 'empleo', nombre: 'Empleo adecuado', valor: p => p.pleno, texto: p => n(p.pleno) + '%', cortes: [22, 27, 32, 42], leyenda: ['Hasta 22%', 'Hasta 27%', 'Hasta 32%', 'Hasta 42%', 'Más de 42%'], explica: 'Parte de quienes trabajan o buscan trabajo que gana por lo menos el salario básico y cumple la jornada completa, o no quiere trabajar más. Promedio de 2025, INEC.' },
    { id: 'desempleo', nombre: 'Desempleo', valor: p => p.paro, texto: p => n(p.paro) + '%', cortes: [1.5, 2.5, 4, 6], leyenda: ['Hasta 1,5%', 'Hasta 2,5%', 'Hasta 4%', 'Hasta 6%', 'Más de 6%'], explica: 'Personas que buscan trabajo y no tienen, promedio de 2025, INEC. Un desempleo bajo no siempre es buena señal: en muchas provincias hay trabajo informal.' },
    { id: 'poblacion', nombre: 'Población', valor: p => p.pob, texto: p => n(p.pob, 0), cortes: [180000, 400000, 600000, 1000000], leyenda: ['Hasta 180.000', 'Hasta 400.000', 'Hasta 600.000', 'Hasta 1 millón', 'Más de 1 millón'], explica: 'Personas que viven en cada provincia, censo de 2022.' }
  ].map(c => Object.assign({ sinDato: 'Sin dato oficial' }, c));

  function datos(p) {
    const d = [['Capital', p.capital], ['Población', n(p.pob, 0)], ['Décimo cuarto', `Hasta el 15 de ${p.decimo}`], ['Canasta básica', p.canasta ? `${pesos(p.canasta[1])} en ${p.canasta[0]}` : 'sin medición'], ['Empleo adecuado', n(p.pleno) + '%'], ['Desempleo', n(p.paro) + '%'], ['Pobreza', p.pobreza == null ? 'sin dato' : n(p.pobreza) + '%']];
    return `<dl class="datos">${d.filter(Boolean).map(([l, v]) => `<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  }
  /* La provincia elegida viaja a la calculadora con sessionStorage, igual que las respuestas de la portada */
  const tarjetas = (p, raiz) => p.calcs.map(k => {
    const d = C.defs[k], c = C.CATEGORIAS[d.cat];
    return `<a class="tarjeta" data-calcular="${k}" href="${C.url(k, raiz)}"><span class="chip" style="background:${c.color}">${C.nombreCat(d.cat)}</span><h3>${d.tituloCorto || d.titulo}</h3><p>${d.corto}</p></a>`;
  }).join('');

  C.paginaProvinciasEc = function () {
    const raiz = '../', fija = document.getElementById('guia'), guia = fija ? fija.outerHTML : '', regiones = Object.entries(Z.REGIONES);
    C.fijarPais('ec');
    document.body.innerHTML = C.cabecera(raiz) + `
    <main class="envoltura">
      <section class="calc-cab"><div class="migas"><a href="index.html">Inicio</a> › Provincias</div>
        <h1>Ecuador por provincia</h1>
        <p>El salario básico, el IESS y los impuestos nacionales son iguales en todo el país. Lo que cambia es la fecha del décimo cuarto, el costo de vida y el empleo. Toca tu provincia y mira.</p></section>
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
    const mapa = MP.crear($('mapa'), { pais: 'ec', alElegir: id => elegir(id, true) });
    function panel() {
      const p = Z.por[actual];
      $('panel').innerHTML = `<label class="elegir-prov" for="sel-prov">Provincia<select id="sel-prov"><option value="">Elige una provincia</option>${alfabetica.map(p => `<option value="${p.id}" ${p.id === actual ? 'selected' : ''}>${p.nombre}</option>`).join('')}</select></label>` + (p ? `<div class="ficha-prov">
          <header>${MP.silueta(p.id, 'ec')}<div><h2>${p.nombre}</h2><p>${Z.REGIONES[p.region].nombre}</p></div></header>
          ${datos(p)}
          <div class="tarjetas">${tarjetas(p, raiz)}</div>
          <p class="aviso">Salario básico, IESS, IVA y renta son iguales en todo el país: están en las <a href="index.html#todas">calculadoras de Ecuador</a>.</p></div>`
        : `<div class="regiones">${regiones.map(([k, r]) => `<section><h2><i style="background:${r.color}"></i>${r.nombre}</h2><div class="chips">${alfabetica.filter(x => x.region === k).map(x => `<button type="button" data-ir="${x.id}">${x.nombre}</button>`).join('')}</div></section>`).join('')}</div>`);
      $('sel-prov').addEventListener('change', e => elegir(e.target.value || null));
      $('volver').hidden = !p;
    }
    function elegir(id, desdeMapa) {
      actual = id && Z.por[id] ? id : null;
      if (actual) C.guardar('provincia-ec', actual);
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

  const enlace = raiz => id => raiz + 'ec/provincias.html#' + id;
  C.seccionMapa = C.seccionMapa || {};
  C.seccionMapa.ec = {
    html: raiz => {
      const suyo = Z.por[C.leer('provincia-ec', '')];
      return `<section class="seccion mapa-portada" id="provincias"><div class="envoltura dos">
        <div><h2>Tu provincia en el mapa</h2>
          <p>Mira cuándo se paga el décimo cuarto, cuánto cuesta la canasta básica y cómo está el empleo en cada una.</p>
          ${suyo ? `<p>La última que viste: <a href="${enlace(raiz)(suyo.id)}">${suyo.nombre}</a></p>` : ''}
          <p style="margin-top:18px"><a class="boton" href="${raiz}ec/provincias.html">Abrir el mapa completo</a></p></div>
        <div id="mapa-inicio"></div></div></section>`;
    },
    montar: raiz => { const el = document.getElementById('mapa-inicio'); if (el) MP.crear(el, { pais: 'ec', enlace: enlace(raiz) }); }
  };
})();
