/* Páginas de departamentos de Bolivia: el mapa general (bo/departamentos.html), la portada de
   cada departamento (bo/<departamento>/index.html) y la sección del mapa en la portada del sitio. */
(function () {
  'use strict';
  const C = window.Calc, MP = window.MapaProvincias, Z = C.zonas.bo;
  const url = (id, raiz) => raiz + 'bo/' + id + '/index.html';
  const alfabetica = Z.lista.slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  /* Calculadoras nacionales que más se usan junto con las del departamento */
  const NACIONALES = ['bo/compra-casa', 'bo/impuesto-vehiculo', 'bo/subsidio-frontera'];

  function tarjetas(p, raiz) {
    return p.calcs.concat(NACIONALES.filter(k => k !== 'bo/subsidio-frontera' || p.frontera)).map(k => {
      const d = C.defs[k], c = C.CATEGORIAS[d.cat];
      return `<a class="tarjeta" href="${C.url(k, raiz)}${d.campos.some(c => c.id === 'depto') ? '#depto=' + p.id : ''}"><span class="chip" style="background:${c.color}">${c.nombre}</span><h3>${d.tituloCorto || d.titulo}</h3><p>${d.corto}</p></a>`;
    }).join('');
  }
  function datos(p) {
    const hoy = new Date(new Date().setHours(0, 0, 0, 0)), prox = y => Z.feriados(p, y).find(f => f.propio && f.fecha >= hoy);
    const f = prox(hoy.getFullYear()) || prox(hoy.getFullYear() + 1);
    const d = [['Capital', p.capital], ['Feriado propio', p.fecha], [`En ${f.fecha.getFullYear()} cae`, f.fecha.getDate() === p.feriado[1] ? Z.larga(f.fecha).split(' ')[0] : 'pasa al lunes'], ['Límite internacional', p.limites || 'No tiene']];
    return `<dl class="datos">${d.map(([l, v]) => `<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  }

  C.paginaDepartamentos = function () {
    const raiz = '../', fija = document.getElementById('guia'), guia = fija ? fija.outerHTML : '';
    C.fijarPais('bo');
    document.body.innerHTML = C.cabecera(raiz) + `
    <main class="envoltura">
      <section class="calc-cab"><div class="migas"><a href="${raiz}index.html">Inicio</a> › Departamentos</div>
        <h1>Calculadoras por departamento</h1>
        <p>Tocá tu departamento en el mapa para ver su impuesto a las herencias, sus feriados y las calculadoras que más se usan ahí.</p></section>
      <div class="dos">
        <div class="mapa-caja">
          <button type="button" class="sec volver" id="volver" hidden>Ver todo el país</button>
          <div id="mapa"></div>
          <div class="leyenda-mapa">${Object.values(Z.REGIONES).map(r => `<span><i style="background:${r.color}"></i>${r.nombre}</span>`).join('')}</div>
        </div>
        <div class="panel" id="panel" aria-live="polite"></div>
      </div>
      ${guia}
    </main>` + C.pie('impuestos');
    C.conectarPais();
    const $ = id => document.getElementById(id);
    let actual = null;
    const mapa = MP.crear($('mapa'), { pais: 'bo', alElegir: id => elegir(id, true) });
    function panel() {
      const sel = `<label class="elegir-prov" for="sel-prov">Departamento<select id="sel-prov"><option value="">Elegí un departamento</option>${alfabetica.map(p => `<option value="${p.id}" ${p.id === actual ? 'selected' : ''}>${p.nombre}</option>`).join('')}</select></label>`;
      const p = Z.por[actual];
      $('panel').innerHTML = sel + (p ? `<div class="ficha-prov">
          <header>${MP.silueta(p.id, 'bo')}<div><h2>${p.nombre}</h2><p>${Z.REGIONES[p.region].nombre}</p></div></header>
          ${datos(p)}
          <div class="tarjetas">${tarjetas(p, raiz)}</div>
          <p class="aviso"><a href="${url(p.id, raiz)}">Ver la página de ${p.nombre}</a></p></div>`
        : `<div class="regiones">${Object.entries(Z.REGIONES).map(([k, r]) => `<section><h2><i style="background:${r.color}"></i>${r.nombre}</h2><div class="chips">${Z.lista.filter(x => x.region === k).map(x => `<button type="button" data-ir="${x.id}">${x.nombre}</button>`).join('')}</div></section>`).join('')}</div>`);
      $('sel-prov').addEventListener('change', e => elegir(e.target.value || null));
      $('volver').hidden = !p;
    }
    function elegir(id, desdeMapa) {
      actual = id && Z.por[id] ? id : null;
      if (actual) C.guardar('departamento', actual);
      mapa.elegir(actual); panel();
      try { history.replaceState(null, '', actual ? '#' + actual : location.pathname); } catch (e) {}
      if (desdeMapa && actual && matchMedia('(max-width:900px)').matches) $('panel').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }
    $('panel').addEventListener('click', e => { const b = e.target.closest('[data-ir]'); if (b) elegir(b.dataset.ir); });
    $('volver').addEventListener('click', () => elegir(null));
    const deHash = () => decodeURIComponent(location.hash.slice(1));
    window.addEventListener('hashchange', () => { if (Z.por[deHash()]) elegir(deHash()); });
    elegir(deHash());
  };

  C.paginaDepartamento = function () {
    const raiz = '../../', p = Z.por[document.body.dataset.departamento], fija = document.getElementById('guia'), guia = fija ? fija.outerHTML : '';
    C.guardar('departamento', p.id);
    C.fijarPais('bo');
    document.body.innerHTML = C.cabecera(raiz) + `
    <main class="envoltura">
      <section class="calc-cab prov-cab"><div>
        <div class="migas"><a href="${raiz}index.html">Inicio</a> › <a href="${raiz}bo/departamentos.html">Departamentos</a> › ${p.nombre}</div>
        <h1>Calculadoras de ${p.nombre}</h1>
        <p>Lo que cambia en ${p.nombre} y las calculadoras nacionales que más se usan. Cada una explica el resultado y muestra de dónde salen los valores.</p>
        ${datos(p)}</div>
        <div id="mapa-prov"></div></section>
      <div class="tarjetas">${tarjetas(p, raiz)}</div>
      ${guia}
    </main>` + C.pie('impuestos');
    C.conectarPais();
    MP.crear(document.getElementById('mapa-prov'), { pais: 'bo', enlace: id => url(id, raiz) }).elegir(p.id, true);
  };

  C.seccionMapa = C.seccionMapa || {};
  C.seccionMapa.bo = {
    html: raiz => {
      const suyo = Z.por[C.leer('departamento', '')];
      return `<section class="seccion mapa-portada" id="departamentos"><div class="envoltura dos">
        <div><h2>Bolivia, departamento por departamento</h2>
          <p>Elegí el tuyo en el mapa para calcular el impuesto a las herencias y contar días hábiles con sus feriados.</p>
          ${suyo ? `<p>El último que miraste: <a href="${url(suyo.id, raiz)}">${suyo.nombre}</a></p>` : ''}
          <div class="chips">${alfabetica.map(p => `<a href="${url(p.id, raiz)}">${p.nombre}</a>`).join('')}</div>
          <p style="margin-top:18px"><a class="boton" href="${raiz}bo/departamentos.html">Abrir el mapa completo</a></p></div>
        <div id="mapa-inicio"></div></div></section>`;
    },
    montar: raiz => { const el = document.getElementById('mapa-inicio'); if (el) MP.crear(el, { pais: 'bo', enlace: id => url(id, raiz) }); }
  };
})();
