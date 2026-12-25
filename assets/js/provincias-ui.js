/* Páginas de provincias: el mapa general (ar/provincias.html), la portada de cada
   provincia (ar/<provincia>/index.html) y la sección del mapa en la portada del sitio. */
(function () {
  'use strict';
  const C = window.Calc, MP = window.MapaProvincias;
  const P = C.provincias, f = C.fmt;
  const pct = n => n.toLocaleString('es-AR', { maximumFractionDigits: 2 }) + ' %';
  const urlProv = (id, raiz) => raiz + 'ar/' + id + '/index.html';

  /* Capas para pintar el mapa. valor(p) devuelve null si no hay dato o no corresponde. */
  const CAPAS = [
    { id: 'casa', nombre: 'Sellos al comprar casa', valor: p => P.sellosCasa(p, 100e6).pct, cortes: [0.5, 1.25, 2.1, 2.75],
      explica: 'Impuesto de sellos total al escriturar una propiedad de $ 100 millones, sin beneficio por vivienda única.' },
    { id: 'auto', nombre: 'Sellos al transferir un auto', valor: p => p.auto ? p.auto.u : null, cortes: [0.6, 1.2, 1.75, 2.6],
      explica: 'Impuesto de sellos al transferir un auto usado entre particulares.' },
    { id: 'patente', nombre: 'Patente', valor: p => { const r = P.patente(p, 25e6); return r ? r.pct : null; }, cortes: [1.6, 2.1, 2.5, 3], sinDato: 'La fija cada municipio',
      explica: 'Patente anual de un auto valuado en $ 25 millones, como porcentaje de su valor. En Chubut, Neuquén y Tierra del Fuego tomamos una ciudad de referencia.' },
    { id: 'iibb', nombre: 'Ingresos Brutos', valor: p => P.tasaIIBB(p, 'com', 60e6), cortes: [2.6, 3.1, 4, 4.8],
      explica: 'Alícuota general de Ingresos Brutos para un comercio que factura $ 60 millones al año.' }
  ];
  const textoCapa = c => Object.assign({ texto: p => pct(c.valor(p)) }, c);

  function tarjetas(p, raiz) {
    return p.calcs.map(k => {
      const d = C.defs[k], c = C.CATEGORIAS[d.cat];
      return `<a class="tarjeta" href="${C.url(k, raiz)}"><span class="chip" style="background:${c.color}">${c.nombre}</span><h3>${d.tituloCorto}</h3><p>${d.corto}</p></a>`;
    }).join('');
  }
  function datos(p) {
    const casa = P.sellosCasa(p, 100e6).pct, pat = P.patente(p, 25e6), ib = P.tasaIIBB(p, 'com', 60e6);
    const d = [];
    if (ib != null) d.push(['Ingresos Brutos, comercio', pct(ib)]);
    d.push(['Sellos al escriturar', pct(casa)]);
    if (p.auto) d.push(['Sellos, auto usado', pct(p.auto.u)]);
    if (pat) d.push([p.patente.ciudad ? 'Patente en ' + p.patente.ciudad : 'Patente, auto de $ 25 M', pct(pat.pct)]);
    return `<dl class="datos">${d.map(([l, v]) => `<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  }

  /* ---------- Mapa general ---------- */
  C.paginaProvincias = function () {
    const raiz = '../', fija = document.getElementById('guia');
    const guia = fija ? fija.outerHTML : '';
    const regiones = Object.entries(P.REGIONES);
    C.fijarPais('ar');
    document.body.innerHTML = C.cabecera(raiz) + `
    <main class="envoltura">
      <section class="calc-cab"><div class="migas"><a href="${raiz}index.html">Inicio</a> › Provincias</div>
        <h1>Calculadoras por provincia</h1>
        <p>Los impuestos provinciales cambian según dónde vivís. Tocá tu provincia en el mapa y calculá con sus reglas: Ingresos Brutos, sellos, patente, tasa de justicia y más.</p></section>
      <div class="pintar" role="group" aria-label="Pintar el mapa según">
        <span>Pintar el mapa según:</span>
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
    </main>` + C.pie('impuestos');
    C.conectarPais();
    const $ = id => document.getElementById(id);
    let actual = null, capa = null;
    const mapa = MP.crear($('mapa'), { alElegir: id => elegir(id, true) });

    function panel() {
      const sel = `<label class="elegir-prov" for="sel-prov">Provincia<select id="sel-prov"><option value="">Elegí una provincia</option>${P.lista.slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')).map(p => `<option value="${p.id}" ${p.id === actual ? 'selected' : ''}>${p.nombre}</option>`).join('')}</select></label>`;
      if (!actual) {
        $('panel').innerHTML = sel + `<div class="regiones">${regiones.map(([k, r]) => `<section><h2><i style="background:${r.color}"></i>${r.nombre}</h2><div class="chips">${P.lista.filter(p => p.region === k).map(p => `<button type="button" data-ir="${p.id}">${p.nombre}</button>`).join('')}</div></section>`).join('')}</div>`;
      } else {
        const p = P.por[actual];
        $('panel').innerHTML = sel + `<div class="ficha-prov">
          <header>${MP.silueta(p.id)}<div><h2>${p.nombre}</h2><p>${p.org}</p></div></header>
          ${datos(p)}
          <div class="tarjetas">${tarjetas(p, raiz)}</div>
          <p class="aviso"><a href="${urlProv(p.id, raiz)}">Ver la página de ${p.de}</a></p></div>`;
      }
      $('sel-prov').addEventListener('change', e => elegir(e.target.value || null));
      $('volver').hidden = !actual;
    }
    function elegir(id, desdeMapa) {
      actual = id && P.por[id] ? id : null;
      if (actual) C.guardar('provincia', actual);
      mapa.elegir(actual); panel();
      try { history.replaceState(null, '', actual ? '#' + actual : location.pathname); } catch (e) {}
      if (desdeMapa && actual && matchMedia('(max-width:900px)').matches) $('panel').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }
    function pintar(id) {
      const c = CAPAS.find(x => x.id === id);
      capa = c ? textoCapa(c) : null;
      mapa.capa(capa);
      document.querySelectorAll('[data-capa]').forEach(b => b.setAttribute('aria-pressed', b.dataset.capa === (id || '')));
      if (!capa) {
        $('leyenda').innerHTML = regiones.map(([, r]) => `<span><i style="background:${r.color}"></i>${r.nombre}</span>`).join('');
        $('tabla-capa').innerHTML = '';
        return;
      }
      const t = capa.cortes.map(pct);
      const rangos = [`Hasta ${t[0]}`, ...t.slice(1).map((x, i) => `${t[i]} a ${x}`), `Más de ${t[t.length - 1]}`];
      $('leyenda').innerHTML = rangos.map((r, i) => `<span><i style="background:${mapa.RAMPA[i]}"></i>${r}</span>`).join('') + `<p>${capa.explica}</p>`;
      const filas = P.lista.map(p => ({ p, v: capa.valor(p) })).sort((a, b) => (b.v ?? -1) - (a.v ?? -1));
      const max = Math.max(...filas.map(x => x.v || 0));
      $('tabla-capa').innerHTML = `<section class="tabla-prov"><h2>${capa.nombre}, provincia por provincia</h2><ol class="ranking">${filas.map(({ p, v }) => `<li><a href="${urlProv(p.id, raiz)}">${p.nombre}</a><i><b style="width:${v ? v / max * 100 : 0}%"></b></i><span>${v == null ? 'Municipal' : pct(v)}</span></li>`).join('')}</ol></section>`;
    }
    document.querySelector('.pintar').addEventListener('click', e => { const b = e.target.closest('[data-capa]'); if (b) pintar(b.dataset.capa); });
    $('panel').addEventListener('click', e => { const b = e.target.closest('[data-ir]'); if (b) elegir(b.dataset.ir); });
    $('volver').addEventListener('click', () => elegir(null));
    const deHash = () => decodeURIComponent(location.hash.slice(1));
    window.addEventListener('hashchange', () => { if (P.por[deHash()]) elegir(deHash()); });
    pintar(''); elegir(P.por[deHash()] ? deHash() : null);
  };

  /* ---------- Portada de una provincia ---------- */
  C.paginaProvincia = function () {
    const raiz = '../../', p = P.por[document.body.dataset.provincia], fija = document.getElementById('guia');
    const guia = fija ? fija.outerHTML : '';
    C.guardar('provincia', p.id);
    C.fijarPais('ar');
    document.body.innerHTML = C.cabecera(raiz) + `
    <main class="envoltura">
      <section class="calc-cab prov-cab"><div>
        <div class="migas"><a href="${raiz}index.html">Inicio</a> › <a href="${raiz}ar/provincias.html">Provincias</a> › ${p.nombre}</div>
        <h1>Calculadoras de ${p.de}</h1>
        <p>Impuestos y trámites con las reglas propias de ${p.de}. Cada una explica el resultado y muestra de dónde salen los valores.</p>
        ${datos(p)}</div>
        <div id="mapa-prov"></div></section>
      <div class="tarjetas">${tarjetas(p, raiz)}</div>
      ${guia}
    </main>` + C.pie('impuestos');
    C.conectarPais();
    MP.crear(document.getElementById('mapa-prov'), { enlace: id => urlProv(id, raiz) }).elegir(p.id, true);
  };

  /* ---------- Sección del mapa en la portada del sitio ---------- */
  C.seccionMapa = C.seccionMapa || {};
  C.seccionMapa.ar = {
    html: raiz => {
      const suya = P.por[C.leer('provincia', '')];
      return `<section class="seccion mapa-portada" id="provincias"><div class="envoltura dos">
        <div><h2>Impuestos según tu provincia</h2>
          <p>Ingresos Brutos, sellos, patente y tasa de justicia cambian de una provincia a otra. Elegí la tuya en el mapa y calculá con sus reglas.</p>
          ${suya ? `<p>La última que miraste: <a href="${urlProv(suya.id, raiz)}">${suya.nombre}</a></p>` : ''}
          <div class="chips">${P.lista.slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')).map(p => `<a href="${urlProv(p.id, raiz)}">${p.nombre}</a>`).join('')}</div>
          <p style="margin-top:18px"><a class="boton" href="${raiz}ar/provincias.html">Abrir el mapa completo</a></p></div>
        <div id="mapa-inicio"></div></div></section>`;
    },
    montar: raiz => { const el = document.getElementById('mapa-inicio'); if (el) MP.crear(el, { enlace: id => urlProv(id, raiz) }); }
  };
})();
