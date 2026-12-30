/* Puerto Rico: página del mapa (pr/municipios.html) y sección del mapa en la portada.
   No hay una página por municipio: cambian la tasa del CRIM y pocos datos. Cada municipio es un ancla del mapa. */
(function () {
  'use strict';
  const C = window.Calc, MP = window.MapaProvincias, Z = C.zonas.pr;
  const n = (v, d = 1) => v.toLocaleString('es-PR', { maximumFractionDigits: d });
  const alfabetica = Z.lista.slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

  /* Capas para pintar el mapa. valor(p) devuelve null si no hay dato */
  const hasta = (l, f) => [...l.map(x => 'Hasta ' + f(x)), 'Más de ' + f(l[l.length - 1])];
  const ent = v => n(v, 0), dol = v => '$' + n(v, 0);
  const CAPAS = [
    { id: 'crim', nombre: 'CRIM', valor: p => p.inmueble, texto: p => n(p.inmueble, 2) + '%', cortes: [9, 10, 10.5, 11.5], f: v => n(v) + '%', explica: 'Tasa sobre la valoración fiscal de una casa, año fiscal 2026-27.' },
    { id: 'ingreso', nombre: 'Ingreso del hogar', valor: p => p.ingreso, texto: p => dol(p.ingreso), cortes: [20000, 23000, 26000, 31000], f: dol, explica: 'Ingreso mediano del hogar por año. Censo, 2020 a 2024.' },
    { id: 'renta', nombre: 'Renta', valor: p => p.renta, texto: p => dol(p.renta), cortes: [480, 525, 580, 660], f: dol, explica: 'Renta mediana por mes de quienes ya rentan, con luz y agua. Censo, 2020 a 2024.' },
    { id: 'peso', nombre: 'Renta sobre ingreso', valor: p => p.peso, texto: p => n(p.peso) + '%', cortes: [24, 26, 28, 31], f: v => n(v) + '%', explica: 'Qué parte del ingreso típico se lleva la renta típica. Cuenta nuestra con los datos del Censo.' },
    { id: 'poblacion', nombre: 'Población', valor: p => p.pob, texto: p => ent(p.pob), cortes: [18000, 25000, 36000, 60000], f: ent, explica: 'Personas que viven en cada municipio, Censo de 2020.' }
  ].map(c => Object.assign({ sinDato: 'Sin dato', leyenda: hasta(c.cortes, c.f) }, c));

  function datos(p) {
    const d = [['Población', ent(p.pob)], ['Tamaño', n(p.km2) + ' km²'], ['CRIM de una casa', n(p.inmueble, 2) + '%'], ['CRIM de un negocio', n(p.mueble, 2) + '%'], ['Ingreso del hogar por año', dol(p.ingreso)], ['Renta por mes', dol(p.renta)], ['Renta sobre ingreso', n(p.peso) + '%']];
    return `<dl class="datos">${d.map(([l, v]) => `<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  }
  /* El municipio elegido viaja a la calculadora con sessionStorage, igual que las respuestas de la portada */
  const tarjetas = (p, raiz) => p.calcs.map(k => {
    const d = C.defs[k], c = C.CATEGORIAS[d.cat];
    return `<a class="tarjeta" data-calcular="${k}" href="${C.url(k, raiz)}"><span class="chip" style="background:${c.color}">${C.nombreCat(d.cat)}</span><h3>${d.tituloCorto || d.titulo}</h3><p>${d.corto}</p></a>`;
  }).join('');

  C.paginaMunicipiosPr = function () {
    const raiz = '../', fija = document.getElementById('guia'), guia = fija ? fija.outerHTML : '', regiones = Object.entries(Z.REGIONES);
    C.fijarPais('pr');
    document.body.innerHTML = C.cabecera(raiz) + `
    <main class="envoltura">
      <section class="calc-cab"><div class="migas"><a href="index.html">Inicio</a> › Municipios</div>
        <h1>Puerto Rico por municipio</h1>
        <p>La planilla, el IVU y el salario mínimo son iguales en toda la isla. Lo que cambia es el CRIM, lo que gana la gente y lo que cuesta una renta. Toca tu municipio y mira.</p></section>
      <div class="pintar" role="group" aria-label="Pintar el mapa por">
        <span>Pintar el mapa por:</span>
        <button type="button" data-capa="" aria-pressed="true">Zonas</button>
        ${CAPAS.map(c => `<button type="button" data-capa="${c.id}" aria-pressed="false">${c.nombre}</button>`).join('')}
      </div>
      <div class="dos mapa-ancho">
        <div class="mapa-caja">
          <button type="button" class="sec volver" id="volver" hidden>Ver todo Puerto Rico</button>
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
    const mapa = MP.crear($('mapa'), { pais: 'pr', alElegir: id => elegir(id, true) });
    function panel() {
      const p = Z.por[actual];
      $('panel').innerHTML = `<label class="elegir-prov" for="sel-prov">Municipio<select id="sel-prov"><option value="">Elige un municipio</option>${alfabetica.map(p => `<option value="${p.id}" ${p.id === actual ? 'selected' : ''}>${p.nombre}</option>`).join('')}</select></label>` + (p ? `<div class="ficha-prov">
          <header>${MP.silueta(p.id, 'pr')}<div><h2>${p.nombre}</h2><p>${Z.REGIONES[p.region].nombre}</p></div></header>
          ${datos(p)}
          <div class="tarjetas">${tarjetas(p, raiz)}</div>
          <p class="aviso">Ingreso y renta son medianas del Censo, 2020 a 2024. El CRIM se cobra sobre la valoración fiscal, no sobre el precio de la casa. Lo demás está en las <a href="index.html#todas">calculadoras de Puerto Rico</a>.</p></div>`
        : `<div class="regiones">${regiones.map(([k, r]) => `<section><h2><i style="background:${r.color}"></i>${r.nombre}</h2><div class="chips">${alfabetica.filter(x => x.region === k).map(x => `<button type="button" data-ir="${x.id}">${x.nombre}</button>`).join('')}</div></section>`).join('')}</div>`);
      $('sel-prov').addEventListener('change', e => elegir(e.target.value || null));
      $('volver').hidden = !p;
    }
    function elegir(id, desdeMapa) {
      actual = id && Z.por[id] ? id : null;
      if (actual) C.guardar('municipio-pr', actual);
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
      $('tabla-capa').innerHTML = `<section class="tabla-prov"><h2>${capa.nombre}, por municipio</h2><ol class="ranking">${filas.map(({ p, v }) => `<li><a href="#${p.id}">${p.nombre}</a><i><b style="width:${v ? v / max * 100 : 0}%"></b></i><span>${v == null ? 'Sin dato' : capa.texto(p)}</span></li>`).join('')}</ol></section>`;
    }
    document.querySelector('.pintar').addEventListener('click', e => { const b = e.target.closest('[data-capa]'); if (b) pintar(b.dataset.capa); });
    $('panel').addEventListener('click', e => {
      const b = e.target.closest('[data-ir]'); if (b) return elegir(b.dataset.ir);
      const a = e.target.closest('[data-calcular]');
      if (a && C.defs[a.dataset.calcular].campos.some(c => c.id === 'mun')) try { sessionStorage.setItem('calc:prellenar', JSON.stringify({ clave: a.dataset.calcular, valores: { mun: actual } })); } catch (x) {}
    });
    $('volver').addEventListener('click', () => elegir(null));
    const deHash = () => decodeURIComponent(location.hash.slice(1));
    window.addEventListener('hashchange', () => { if (Z.por[deHash()]) { elegir(deHash()); $('mapa').scrollIntoView({ block: 'center' }); } });
    pintar(''); elegir(deHash());
  };

  const enlace = raiz => id => raiz + 'pr/municipios.html#' + id;
  C.seccionMapa = C.seccionMapa || {};
  C.seccionMapa.pr = {
    html: raiz => {
      const suyo = Z.por[C.leer('municipio-pr', '')];
      return `<section class="seccion mapa-portada" id="municipios"><div class="envoltura dos">
        <div><h2>Tu municipio en el mapa</h2>
          <p>Mira cuánto se paga de CRIM en cada uno, cuánto ganan los hogares y cuánto cuesta una renta.</p>
          ${suyo ? `<p>El último que viste: <a href="${enlace(raiz)(suyo.id)}">${suyo.nombre}</a></p>` : ''}
          <p style="margin-top:18px"><a class="boton" href="${raiz}pr/municipios.html">Abrir el mapa completo</a></p></div>
        <div id="mapa-inicio"></div></div></section>`;
    },
    montar: raiz => { const el = document.getElementById('mapa-inicio'); if (el) MP.crear(el, { pais: 'pr', enlace: enlace(raiz) }); }
  };
})();
