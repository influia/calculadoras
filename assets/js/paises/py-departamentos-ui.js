/* Paraguay: página del mapa (py/departamentos.html) y sección del mapa en la portada.
   No hay una página por departamento: los impuestos son nacionales y serían 18 páginas iguales. Cada departamento es un ancla del mapa. */
(function () {
  'use strict';
  const C = window.Calc, MP = window.MapaProvincias, Z = C.zonas.py;
  const n = (v, d = 1) => v.toLocaleString('es-PY', { maximumFractionDigits: d }), pesos = v => C.fmt(v, 'dinero', 'py');
  const alfabetica = Z.lista.slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

  /* Capas para pintar el mapa. valor(p) devuelve null si el dato no está confirmado */
  const CAPAS = [
    { id: 'ingreso-h', nombre: 'Ingreso de hombres', valor: p => p.h, texto: p => pesos(p.h * 1000), cortes: [2600, 3000, 3600, 4000], leyenda: ['Hasta 2,6 millones', 'Hasta 3 millones', 'Hasta 3,6 millones', 'Hasta 4 millones', 'Más de 4 millones'], explica: 'Ingreso medio por mes de los hombres en su trabajo principal. En gris, los departamentos que el INE no releva.' },
    { id: 'ingreso-m', nombre: 'Ingreso de mujeres', valor: p => p.m, texto: p => pesos(p.m * 1000), cortes: [2150, 2350, 2550, 2900], leyenda: ['Hasta 2,15 millones', 'Hasta 2,35 millones', 'Hasta 2,55 millones', 'Hasta 2,9 millones', 'Más de 2,9 millones'], explica: 'Ingreso medio por mes de las mujeres en su trabajo principal. En gris, los departamentos que el INE no releva.' },
    { id: 'pobreza', nombre: 'Pobreza', valor: p => p.pobreza, texto: p => n(p.pobreza) + ' %', cortes: [10, 16, 21, 24], leyenda: ['Hasta 10 %', 'Hasta 16 %', 'Hasta 21 %', 'Hasta 24 %', 'Más de 24 %'], explica: 'Personas en situación de pobreza en 2025, INE. En gris, los departamentos que la encuesta no incluye.' },
    { id: 'poblacion', nombre: 'Población', valor: p => p.pob, texto: p => n(p.pob, 0), cortes: [100000, 190000, 300000, 500000], leyenda: ['Hasta 100.000', 'Hasta 190.000', 'Hasta 300.000', 'Hasta 500.000', 'Más de 500.000'], explica: 'Personas que viven en cada departamento, censo de 2022.' }
  ].map(c => Object.assign({ sinDato: 'Sin dato oficial' }, c));

  function datos(p) {
    const d = [['Capital', p.capital], ['Población', n(p.pob, 0)], ['Ingreso medio, hombres', p.h ? pesos(p.h * 1000) : 'sin dato'], ['Ingreso medio, mujeres', p.m ? pesos(p.m * 1000) : 'sin dato'], ['Pobreza', p.pobreza ? `${n(p.pobreza)} %` : 'sin dato']];
    return `<dl class="datos">${d.filter(Boolean).map(([l, v]) => `<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  }
  /* El departamento elegido viaja a la calculadora con sessionStorage, igual que las respuestas de la portada */
  const tarjetas = (p, raiz) => p.calcs.map(k => {
    const d = C.defs[k], c = C.CATEGORIAS[d.cat];
    return `<a class="tarjeta" data-calcular="${k}" href="${C.url(k, raiz)}"><span class="chip" style="background:${c.color}">${C.nombreCat(d.cat)}</span><h3>${d.tituloCorto || d.titulo}</h3><p>${d.corto}</p></a>`;
  }).join('');

  C.paginaDepartamentosPy = function () {
    const raiz = '../', fija = document.getElementById('guia'), guia = fija ? fija.outerHTML : '', regiones = Object.entries(Z.REGIONES);
    C.fijarPais('py');
    document.body.innerHTML = C.cabecera(raiz) + `
    <main class="envoltura">
      <section class="calc-cab"><div class="migas"><a href="index.html">Inicio</a> › Departamentos</div>
        <h1>Paraguay por departamento</h1>
        <p>El salario mínimo, el IPS y los impuestos son iguales en todo el país. Lo que cambia es cuánto se gana y cuántas familias viven en la pobreza. Tocá tu departamento y mirá.</p></section>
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
    const mapa = MP.crear($('mapa'), { pais: 'py', alElegir: id => elegir(id, true) });
    function panel() {
      const p = Z.por[actual];
      $('panel').innerHTML = `<label class="elegir-prov" for="sel-prov">Departamento<select id="sel-prov"><option value="">Elegí un departamento</option>${alfabetica.map(p => `<option value="${p.id}" ${p.id === actual ? 'selected' : ''}>${p.nombre}</option>`).join('')}</select></label>` + (p ? `<div class="ficha-prov">
          <header>${MP.silueta(p.id, 'py')}<div><h2>${p.nombre}</h2><p>${Z.REGIONES[p.region].nombre}</p></div></header>
          ${datos(p)}
          <div class="tarjetas">${tarjetas(p, raiz)}</div>
          <p class="aviso">Salario mínimo, IPS, IVA, patente y ANDE son iguales en todo el país: están en las <a href="index.html#todas">calculadoras de Paraguay</a>.</p></div>`
        : `<div class="regiones">${regiones.map(([k, r]) => `<section><h2><i style="background:${r.color}"></i>${r.nombre}</h2><div class="chips">${alfabetica.filter(x => x.region === k).map(x => `<button type="button" data-ir="${x.id}">${x.nombre}</button>`).join('')}</div></section>`).join('')}</div>`);
      $('sel-prov').addEventListener('change', e => elegir(e.target.value || null));
      $('volver').hidden = !p;
    }
    function elegir(id, desdeMapa) {
      actual = id && Z.por[id] ? id : null;
      if (actual) C.guardar('departamento-py', actual);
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

  const enlace = raiz => id => raiz + 'py/departamentos.html#' + id;
  C.seccionMapa = C.seccionMapa || {};
  C.seccionMapa.py = {
    html: raiz => {
      const suyo = Z.por[C.leer('departamento-py', '')];
      return `<section class="seccion mapa-portada" id="departamentos"><div class="envoltura dos">
        <div><h2>Tu departamento en el mapa</h2>
          <p>Mirá cuánto ganan hombres y mujeres, cuánta pobreza hay y cuánta gente vive en cada uno.</p>
          ${suyo ? `<p>El último que viste: <a href="${enlace(raiz)(suyo.id)}">${suyo.nombre}</a></p>` : ''}
          <p style="margin-top:18px"><a class="boton" href="${raiz}py/departamentos.html">Abrir el mapa completo</a></p></div>
        <div id="mapa-inicio"></div></div></section>`;
    },
    montar: raiz => { const el = document.getElementById('mapa-inicio'); if (el) MP.crear(el, { pais: 'py', enlace: enlace(raiz) }); }
  };
})();
