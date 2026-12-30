/* Perú: página del mapa (pe/departamentos.html) y sección del mapa en la portada.
   No hay una página por departamento: los impuestos son nacionales y serían 26 páginas iguales. Cada departamento es un ancla del mapa. */
(function () {
  'use strict';
  const C = window.Calc, MP = window.MapaProvincias, Z = C.zonas.pe;
  const n = (v, d = 1) => v.toLocaleString('es-PE', { maximumFractionDigits: d }), soles = v => 'S/ ' + n(v, 0);
  const alfabetica = Z.lista.slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

  /* Capas para pintar el mapa. valor(p) devuelve null si el dato no está confirmado */
  const CAPAS = [
    { id: 'pobreza', nombre: 'Pobreza', valor: p => p.pobreza, texto: p => `${n(p.pobreza)}%`, cortes: [10, 20, 26, 34], leyenda: ['Hasta 10%', 'Hasta 20%', 'Hasta 26%', 'Hasta 34%', 'Más de 34%'], explica: `Personas en pobreza en 2025, INEI. En todo el país: ${n(Z.PAIS.pobreza)}%.` },
    { id: 'ingreso', nombre: 'Ingresos', valor: p => p.ing, texto: p => soles(p.ing), cortes: [950, 1100, 1250, 1400], leyenda: ['Hasta S/ 950', 'Hasta S/ 1,100', 'Hasta S/ 1,250', 'Hasta S/ 1,400', 'Más de S/ 1,400'], explica: `Ingreso promedio por persona al mes en 2025, INEI. En todo el país: ${soles(Z.PAIS.ing)}.` },
    { id: 'poblacion', nombre: 'Población', valor: p => p.pob, texto: p => n(p.pob, 0), cortes: [300000, 700000, 1200000, 1500000], leyenda: ['Hasta 300,000', 'Hasta 700,000', 'Hasta 1,200,000', 'Hasta 1,500,000', 'Más de 1,500,000'], explica: 'Personas censadas en 2025. El departamento de Lima suma 10,570,593; el dato no está separado entre Lima Metropolitana y las demás provincias, por eso van en gris.' },
    { id: 'amazonia', nombre: 'Sin IGV', valor: p => p.amz === 'todo' ? 2 : p.amz ? 1 : 0, texto: () => '', cortes: [0, 1, 2, 3], leyenda: ['IGV normal', 'Algunas zonas sin IGV', 'Sin IGV para lo que se consume ahí'], sinTabla: true, explica: 'Beneficio de la Ley 27037 de la Amazonía. En los departamentos con algunas zonas, vale solo para las provincias y distritos que nombra la ley.' }
  ].map(c => Object.assign({ sinDato: 'Dato sin separar' }, c));

  function datos(p) {
    const d = [['Capital', p.capital], ['Población', p.pob ? n(p.pob, 0) : 'Departamento de Lima: 10,570,593'], ['Ingreso por persona', `${soles(p.ing)} al mes`], ['Pobreza', `${n(p.pobreza)}% (país: ${n(Z.PAIS.pobreza)}%)`], p.amz && ['IGV', p.amz === 'todo' ? 'Exonerado para lo que se consume ahí' : 'Exonerado en algunas zonas']];
    return `<dl class="datos">${d.filter(Boolean).map(([l, v]) => `<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  }
  /* El departamento elegido viaja a la calculadora con sessionStorage, igual que las respuestas de la portada */
  const tarjetas = (p, raiz) => p.calcs.map(k => {
    const d = C.defs[k], c = C.CATEGORIAS[d.cat];
    return `<a class="tarjeta" data-calcular="${k}" href="${C.url(k, raiz)}"><span class="chip" style="background:${c.color}">${C.nombreCat(d.cat)}</span><h3>${d.tituloCorto || d.titulo}</h3><p>${d.corto}</p></a>`;
  }).join('');

  C.paginaDepartamentosPe = function () {
    const raiz = '../', fija = document.getElementById('guia'), guia = fija ? fija.outerHTML : '', regiones = Object.entries(Z.REGIONES);
    C.fijarPais('pe');
    document.body.innerHTML = C.cabecera(raiz) + `
    <main class="envoltura">
      <section class="calc-cab"><div class="migas"><a href="index.html">Inicio</a> › Departamentos</div>
        <h1>Perú por departamento</h1>
        <p>Sueldo, AFP e impuestos nacionales son iguales en todo el país. Cambian los ingresos, la pobreza y el IGV en la Amazonía. Toca tu departamento y mira.</p></section>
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
    const mapa = MP.crear($('mapa'), { pais: 'pe', alElegir: id => elegir(id, true) });
    function panel() {
      const p = Z.por[actual];
      $('panel').innerHTML = `<label class="elegir-prov" for="sel-prov">Departamento<select id="sel-prov"><option value="">Elige un departamento</option>${alfabetica.map(p => `<option value="${p.id}" ${p.id === actual ? 'selected' : ''}>${p.nombre}</option>`).join('')}</select></label>` + (p ? `<div class="ficha-prov">
          <header>${MP.silueta(p.id, 'pe')}<div><h2>${p.nombre}</h2><p>${Z.REGIONES[p.region].nombre}</p></div></header>
          ${datos(p)}
          <div class="tarjetas">${tarjetas(p, raiz)}</div>
          <p class="aviso">El sueldo mínimo, la AFP y los impuestos de SUNAT son iguales en todo el país: están en las <a href="index.html#todas">calculadoras de Perú</a>.</p></div>`
        : `<div class="regiones">${regiones.map(([k, r]) => `<section><h2><i style="background:${r.color}"></i>${r.nombre}</h2><div class="chips">${alfabetica.filter(x => x.region === k).map(x => `<button type="button" data-ir="${x.id}">${x.nombre}</button>`).join('')}</div></section>`).join('')}</div>`);
      $('sel-prov').addEventListener('change', e => elegir(e.target.value || null));
      $('volver').hidden = !p;
    }
    function elegir(id, desdeMapa) {
      actual = id && Z.por[id] ? id : null;
      if (actual) C.guardar('departamento-pe', actual);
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
      $('tabla-capa').innerHTML = `<section class="tabla-prov"><h2>${capa.nombre}, por departamento</h2><ol class="ranking">${filas.map(({ p, v }) => `<li><a href="#${p.id}">${p.nombre}</a><i><b style="width:${v ? v / max * 100 : 0}%"></b></i><span>${v == null ? 'Sin separar' : capa.texto(p)}</span></li>`).join('')}</ol></section>`;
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

  const enlace = raiz => id => raiz + 'pe/departamentos.html#' + id;
  C.seccionMapa = C.seccionMapa || {};
  C.seccionMapa.pe = {
    html: raiz => {
      const suyo = Z.por[C.leer('departamento-pe', '')];
      return `<section class="seccion mapa-portada" id="departamentos"><div class="envoltura dos">
        <div><h2>Tu departamento en el mapa</h2>
          <p>Mira los ingresos por persona, la pobreza y si tiene el beneficio del IGV de la Amazonía.</p>
          ${suyo ? `<p>El último que viste: <a href="${enlace(raiz)(suyo.id)}">${suyo.nombre}</a></p>` : ''}
          <p style="margin-top:18px"><a class="boton" href="${raiz}pe/departamentos.html">Abrir el mapa completo</a></p></div>
        <div id="mapa-inicio"></div></div></section>`;
    },
    montar: raiz => { const el = document.getElementById('mapa-inicio'); if (el) MP.crear(el, { pais: 'pe', enlace: enlace(raiz) }); }
  };
})();
