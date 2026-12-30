/* Colombia: página del mapa (co/departamentos.html) y sección del mapa en la portada.
   No hay una página por departamento: los impuestos son nacionales y serían 33 páginas casi iguales. Cada departamento es un ancla del mapa. */
(function () {
  'use strict';
  const C = window.Calc, MP = window.MapaProvincias, Z = C.zonas.co;
  const pesos = v => C.fmt(v, 'dinero', 'co');
  const alfabetica = Z.lista.slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

  /* Capas para pintar el mapa. valor(p) devuelve null si no hay dato */
  const CAPAS = [
    { id: 'cuota', nombre: 'Subsidio familiar', valor: p => p.cuota, texto: p => pesos(p.cuota), cortes: [58000, 65000, 71000, 75000], leyenda: ['Hasta $58.000', 'Hasta $65.000', 'Hasta $71.000', 'Hasta $75.000', 'Más de $75.000'], explica: 'Cuota monetaria de 2026 por cada hijo o persona a cargo, por mes. La de 2027 sale a finales de enero.' },
    { id: 'gasolina', nombre: 'Gasolina', valor: p => p.gas ? p.gas.c : null, texto: p => pesos(p.gas.c), cortes: [14500, 16000, 16200, 16320], leyenda: ['Hasta $14.500', 'Hasta $16.000', 'Hasta $16.200', 'Hasta $16.320', 'Más de $16.320'], sinDato: 'Sin precio de referencia', explica: 'Galón de gasolina corriente en la capital, diciembre de 2026. En gris, los departamentos sin precio de referencia publicado.' },
    { id: 'iva', nombre: 'IVA', valor: p => ({ '': 0, parte: 1, basicos: 2, total: 3 })[p.iva], texto: p => Z.IVA[p.iva] || 'IVA normal', cortes: [0, 1, 2, 3], leyenda: ['IVA normal', 'Sin IVA por convenios de frontera', 'Sin IVA en productos básicos', 'Sin IVA', null], sinTabla: true, explica: 'Departamentos donde la ley excluye de IVA algunas ventas para el consumo dentro del territorio.' }
  ].map(c => Object.assign({ sinDato: 'Sin dato' }, c));

  function datos(p) {
    const d = [['Capital', p.capital], ['Subsidio familiar por hijo', `${pesos(p.cuota)} al mes (2026)`], p.gas && ['Gasolina en ' + p.gas.ciudad, `${pesos(p.gas.c)} el galón`], p.gas && ['ACPM', `${pesos(p.gas.a)} el galón`], ['IVA', Z.IVA[p.iva] || 'Igual que en el resto del país']];
    return `<dl class="datos">${d.filter(Boolean).map(([l, v]) => `<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  }
  /* El departamento elegido viaja a la calculadora con sessionStorage, igual que las respuestas de la portada */
  const tarjetas = (p, raiz) => p.calcs.map(k => {
    const d = C.defs[k], c = C.CATEGORIAS[d.cat];
    return `<a class="tarjeta" data-calcular="${k}" href="${C.url(k, raiz)}"><span class="chip" style="background:${c.color}">${C.nombreCat(d.cat)}</span><h3>${d.tituloCorto || d.titulo}</h3><p>${d.corto}</p></a>`;
  }).join('');

  C.paginaDepartamentosCo = function () {
    const raiz = '../', fija = document.getElementById('guia'), guia = fija ? fija.outerHTML : '', regiones = Object.entries(Z.REGIONES);
    C.fijarPais('co');
    document.body.innerHTML = C.cabecera(raiz) + `
    <main class="envoltura">
      <section class="calc-cab"><div class="migas"><a href="index.html">Inicio</a> › Departamentos</div>
        <h1>Colombia por departamento</h1>
        <p>Sueldos, pensión e impuestos nacionales son iguales en todo el país. Cambian el subsidio familiar, la gasolina y, en algunos lugares, el IVA. Toca tu departamento y mira.</p></section>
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
    const mapa = MP.crear($('mapa'), { pais: 'co', alElegir: id => elegir(id, true) });
    function panel() {
      const p = Z.por[actual];
      $('panel').innerHTML = `<label class="elegir-prov" for="sel-prov">Departamento<select id="sel-prov"><option value="">Elige un departamento</option>${alfabetica.map(p => `<option value="${p.id}" ${p.id === actual ? 'selected' : ''}>${p.nombre}</option>`).join('')}</select></label>` + (p ? `<div class="ficha-prov">
          <header>${MP.silueta(p.id, 'co')}<div><h2>${p.nombre}</h2><p>${Z.REGIONES[p.region].nombre}</p></div></header>
          ${datos(p)}
          <div class="tarjetas">${tarjetas(p, raiz)}</div>
          <p class="aviso">Sueldo, liquidación, pensión, renta e IVA son iguales en todo el país: están en las <a href="index.html#todas">calculadoras de Colombia</a>.</p></div>`
        : `<div class="regiones">${regiones.map(([k, r]) => `<section><h2><i style="background:${r.color}"></i>${r.nombre}</h2><div class="chips">${alfabetica.filter(x => x.region === k).map(x => `<button type="button" data-ir="${x.id}">${x.nombre}</button>`).join('')}</div></section>`).join('')}</div>`);
      $('sel-prov').addEventListener('change', e => elegir(e.target.value || null));
      $('volver').hidden = !p;
    }
    function elegir(id, desdeMapa) {
      actual = id && Z.por[id] ? id : null;
      if (actual) C.guardar('departamento-co', actual);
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

  const enlace = raiz => id => raiz + 'co/departamentos.html#' + id;
  C.seccionMapa = C.seccionMapa || {};
  C.seccionMapa.co = {
    html: raiz => {
      const suyo = Z.por[C.leer('departamento-co', '')];
      return `<section class="seccion mapa-portada" id="departamentos"><div class="envoltura dos">
        <div><h2>Tu departamento en el mapa</h2>
          <p>Mira cuánto paga el subsidio familiar, el precio de la gasolina y dónde no se cobra IVA.</p>
          ${suyo ? `<p>El último que viste: <a href="${enlace(raiz)(suyo.id)}">${suyo.nombre}</a></p>` : ''}
          <p style="margin-top:18px"><a class="boton" href="${raiz}co/departamentos.html">Abrir el mapa completo</a></p></div>
        <div id="mapa-inicio"></div></div></section>`;
    },
    montar: raiz => { const el = document.getElementById('mapa-inicio'); if (el) MP.crear(el, { pais: 'co', enlace: enlace(raiz) }); }
  };
})();
