/* Costa Rica: página del mapa (cr/provincias.html) y sección del mapa en la portada.
   No hay una página por provincia: salarios e impuestos son nacionales. Cada provincia es un ancla del mapa. */
(function () {
  'use strict';
  const C = window.Calc, MP = window.MapaProvincias, Z = C.zonas.cr;
  const n = (v, d = 1) => v.toLocaleString('es-CO', { maximumFractionDigits: d }), pesos = v => C.fmt(v, 'dinero', 'cr');
  const alfabetica = Z.lista.slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

  /* Capas para pintar el mapa. valor(p) devuelve null si el dato no está confirmado */
  const CAPAS = [
    { id: 'poblacion', nombre: 'Población', valor: p => p.pob, texto: p => n(p.pob, 0), cortes: [420000, 480000, 510000, 1100000], leyenda: ['Hasta 420.000', 'Hasta 480.000', 'Hasta 510.000', 'Hasta 1.100.000', 'Más de 1.100.000'], explica: 'Personas que viven en cada provincia, estimación del INEC de 2022.' },
    { id: 'densidad', nombre: 'Habitantes por km²', valor: p => p.dens, texto: p => n(p.dens, 0), cortes: [45, 60, 120, 200], leyenda: ['Hasta 45', 'Hasta 60', 'Hasta 120', 'Hasta 200', 'Más de 200'], explica: 'Personas por kilómetro cuadrado en 2022.' },
    { id: 'crecimiento', nombre: 'Crecimiento', valor: p => p.crec, texto: p => n(p.crec) + '%', cortes: [5, 10, 14, 16], leyenda: ['Hasta 5%', 'Hasta 10%', 'Hasta 14%', 'Hasta 16%', 'Más de 16%'], explica: 'Cuánto creció la población entre 2011 y 2022.' },
    { id: 'distancia', nombre: 'Distancia', valor: p => p.km, texto: p => `${p.km} km`, cortes: [0, 25, 100, 160], leyenda: ['San José', 'Hasta 25 km', 'Hasta 100 km', 'Hasta 160 km', 'Más de 160 km'], explica: 'Kilómetros aproximados por carretera entre San José y la cabecera de cada provincia.' }
  ].map(c => Object.assign({ sinDato: 'Dato a confirmar' }, c));

  function datos(p) {
    const g = p.reg && Z.REG[p.reg], d = [['Cabecera', p.capital], ['Población', n(p.pob, 0)], ['Creció desde 2011', n(p.crec) + '%'], ['Cantones', p.cantones], ['Superficie', `${n(p.area, 0)} km²`], p.km && ['Desde San José', `${p.km} km`], ['Ingreso promedio del hogar', g ? pesos(g[2]) : 'Ver por región'], g && ['Hogares en pobreza', n(g[4]) + '%']];
    return `<dl class="datos">${d.filter(Boolean).map(([l, v]) => `<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  }
  /* El departamento elegido viaja a la calculadora con sessionStorage, igual que las respuestas de la portada */
  const tarjetas = (p, raiz) => p.calcs.map(k => {
    const d = C.defs[k], c = C.CATEGORIAS[d.cat];
    return `<a class="tarjeta" data-calcular="${k}" href="${C.url(k, raiz)}"><span class="chip" style="background:${c.color}">${C.nombreCat(d.cat)}</span><h3>${d.tituloCorto || d.titulo}</h3><p>${d.corto}</p></a>`;
  }).join('');

  C.paginaProvinciasCr = function () {
    const raiz = '../', fija = document.getElementById('guia'), guia = fija ? fija.outerHTML : '', regiones = Object.entries(Z.REGIONES);
    C.fijarPais('cr');
    document.body.innerHTML = C.cabecera(raiz) + `
    <main class="envoltura">
      <section class="calc-cab"><div class="migas"><a href="index.html">Inicio</a> › Provincias</div>
        <h1>Costa Rica por provincia</h1>
        <p>Salarios, Caja e impuestos son iguales en todo el país. Tocá tu provincia y mirá su población, sus cantones, los ingresos y la distancia a San José.</p></section>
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
    const mapa = MP.crear($('mapa'), { pais: 'cr', alElegir: id => elegir(id, true) });
    function panel() {
      const p = Z.por[actual];
      $('panel').innerHTML = `<label class="elegir-prov" for="sel-prov">Provincia<select id="sel-prov"><option value="">Elegí una provincia</option>${alfabetica.map(p => `<option value="${p.id}" ${p.id === actual ? 'selected' : ''}>${p.nombre}</option>`).join('')}</select></label>` + (p ? `<div class="ficha-prov">
          <header>${MP.silueta(p.id, 'cr')}<div><h2>${p.nombre}</h2><p>${Z.REGIONES[p.region].nombre}</p></div></header>
          ${datos(p)}
          <div class="tarjetas">${tarjetas(p, raiz)}</div>
          <p class="aviso">Salario mínimo, Caja, renta y marchamo son iguales en todo el país: están en las <a href="index.html#todas">calculadoras de Costa Rica</a>.</p></div>`
        : `<div class="regiones">${regiones.map(([k, r]) => `<section><h2><i style="background:${r.color}"></i>${r.nombre}</h2><div class="chips">${alfabetica.filter(x => x.region === k).map(x => `<button type="button" data-ir="${x.id}">${x.nombre}</button>`).join('')}</div></section>`).join('')}</div>`);
      $('sel-prov').addEventListener('change', e => elegir(e.target.value || null));
      $('volver').hidden = !p;
    }
    function elegir(id, desdeMapa) {
      actual = id && Z.por[id] ? id : null;
      if (actual) C.guardar('provincia-cr', actual);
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
      $('tabla-capa').innerHTML = `<section class="tabla-prov"><h2>${capa.nombre}, por provincia</h2><ol class="ranking">${filas.map(({ p, v }) => `<li><a href="#${p.id}">${p.nombre}</a><i><b style="width:${v ? v / max * 100 : 0}%"></b></i><span>${v == null ? 'A confirmar' : capa.texto(p)}</span></li>`).join('')}</ol></section>`;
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

  const enlace = raiz => id => raiz + 'cr/provincias.html#' + id;
  C.seccionMapa = C.seccionMapa || {};
  C.seccionMapa.cr = {
    html: raiz => {
      const suyo = Z.por[C.leer('provincia-cr', '')];
      return `<section class="seccion mapa-portada" id="provincias"><div class="envoltura dos">
        <div><h2>Tu provincia en el mapa</h2>
          <p>Mirá cuánta gente vive, cuánto creció, los ingresos de la región y la distancia a San José.</p>
          ${suyo ? `<p>La última que viste: <a href="${enlace(raiz)(suyo.id)}">${suyo.nombre}</a></p>` : ''}
          <p style="margin-top:18px"><a class="boton" href="${raiz}cr/provincias.html">Abrir el mapa completo</a></p></div>
        <div id="mapa-inicio"></div></div></section>`;
    },
    montar: raiz => { const el = document.getElementById('mapa-inicio'); if (el) MP.crear(el, { pais: 'cr', enlace: enlace(raiz) }); }
  };
})();
