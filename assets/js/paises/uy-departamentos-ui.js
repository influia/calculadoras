/* Uruguay: página del mapa (uy/departamentos.html) y sección del mapa en la portada.
   No hay una página por departamento: los impuestos son nacionales y serían 19 páginas iguales. Cada departamento es un ancla del mapa. */
(function () {
  'use strict';
  const C = window.Calc, MP = window.MapaProvincias, Z = C.zonas.uy;
  const n = (v, d = 1) => v.toLocaleString('es-UY', { maximumFractionDigits: d }), pesos = v => C.fmt(v, 'dinero', 'uy');
  const alfabetica = Z.lista.slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));

  /* Capas para pintar el mapa. valor(p) devuelve null si el dato no está confirmado */
  const CAPAS = [
    { id: 'alquiler', nombre: 'Alquiler', valor: p => p.alq, texto: p => pesos(p.alq), cortes: [14700, 15000, 17000, 22500], leyenda: ['Hasta $ 14.700', 'Hasta $ 15.000', 'Hasta $ 17.000', 'Hasta $ 22.500', 'Más de $ 22.500'], explica: 'Alquiler promedio de los contratos vigentes, INE, julio de 2026 (Salto, setiembre). En gris, los departamentos sin un promedio confirmado.' },
    { id: 'ingreso', nombre: 'Ingresos', valor: p => p.ing, texto: p => n(p.ing, 0), cortes: [65, 80, 90, 100], leyenda: ['Hasta 65', 'Hasta 80', 'Hasta 90', 'Hasta 100', 'Más de 100'], explica: 'Ingreso por persona de los hogares en 2023. El promedio del país es 100.' },
    { id: 'poblacion', nombre: 'Población', valor: p => p.pob, texto: p => n(p.pob, 0), cortes: [60000, 90000, 140000, 700000], leyenda: ['Hasta 60.000', 'Hasta 90.000', 'Hasta 140.000', 'Hasta 700.000', 'Más de 1 millón'], explica: 'Personas que viven en cada departamento, censo de 2023.' },
    { id: 'nafta', nombre: 'Nafta en la frontera', valor: p => p.fr || 0, texto: p => p.fr ? `${p.fr} % menos en ${p.paso}` : 'Sin descuento', cortes: [0, 10, 24, 30], leyenda: ['Sin descuento', null, '24 % en pasos con Argentina', null, '35 % en pasos con Brasil'], sinTabla: true, explica: 'Descuento por pago electrónico en estaciones hasta 20 km de los pasos de frontera. No vale en todo el departamento.' },
    { id: 'distancia', nombre: 'Distancia', valor: p => p.km, texto: p => `${p.km} km`, cortes: [100, 200, 300, 450], leyenda: ['Hasta 100 km', 'Hasta 200 km', 'Hasta 300 km', 'Hasta 450 km', 'Más de 450 km'], explica: 'Kilómetros aproximados por ruta entre Montevideo y la capital de cada departamento (en Maldonado, Punta del Este).' }
  ].map(c => Object.assign({ sinDato: 'Dato a confirmar' }, c));

  function datos(p) {
    const d = [['Capital', p.capital], ['Población', n(p.pob, 0)], ['Ingreso por persona', `${n(p.ing, 0)} (país: 100)`], ['Alquiler promedio', p.alq ? pesos(p.alq) : 'a confirmar'], p.km && ['Desde Montevideo', `${p.km} km`], p.fr && ['Nafta en la frontera', `${p.fr} % menos en ${p.paso}`]];
    return `<dl class="datos">${d.filter(Boolean).map(([l, v]) => `<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  }
  /* El departamento elegido viaja a la calculadora con sessionStorage, igual que las respuestas de la portada */
  const tarjetas = (p, raiz) => p.calcs.map(k => {
    const d = C.defs[k], c = C.CATEGORIAS[d.cat];
    return `<a class="tarjeta" data-calcular="${k}" href="${C.url(k, raiz)}"><span class="chip" style="background:${c.color}">${C.nombreCat(d.cat)}</span><h3>${d.tituloCorto || d.titulo}</h3><p>${d.corto}</p></a>`;
  }).join('');

  C.paginaDepartamentosUy = function () {
    const raiz = '../', fija = document.getElementById('guia'), guia = fija ? fija.outerHTML : '', regiones = Object.entries(Z.REGIONES);
    C.fijarPais('uy');
    document.body.innerHTML = C.cabecera(raiz) + `
    <main class="envoltura">
      <section class="calc-cab"><div class="migas"><a href="index.html">Inicio</a> › Departamentos</div>
        <h1>Uruguay por departamento</h1>
        <p>Sueldos, BPS e impuestos son iguales en todo el país. Cambian el alquiler, los ingresos y el descuento de nafta en la frontera. Tocá tu departamento y mirá.</p></section>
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
    const mapa = MP.crear($('mapa'), { pais: 'uy', alElegir: id => elegir(id, true) });
    function panel() {
      const p = Z.por[actual];
      $('panel').innerHTML = `<label class="elegir-prov" for="sel-prov">Departamento<select id="sel-prov"><option value="">Elegí un departamento</option>${alfabetica.map(p => `<option value="${p.id}" ${p.id === actual ? 'selected' : ''}>${p.nombre}</option>`).join('')}</select></label>` + (p ? `<div class="ficha-prov">
          <header>${MP.silueta(p.id, 'uy')}<div><h2>${p.nombre}</h2><p>${Z.REGIONES[p.region].nombre}</p></div></header>
          ${datos(p)}
          <div class="tarjetas">${tarjetas(p, raiz)}</div>
          <p class="aviso">Sueldo, IRPF, BPS, patente y UTE son iguales en todo el país: están en las <a href="index.html#todas">calculadoras de Uruguay</a>.</p></div>`
        : `<div class="regiones">${regiones.map(([k, r]) => `<section><h2><i style="background:${r.color}"></i>${r.nombre}</h2><div class="chips">${alfabetica.filter(x => x.region === k).map(x => `<button type="button" data-ir="${x.id}">${x.nombre}</button>`).join('')}</div></section>`).join('')}</div>`);
      $('sel-prov').addEventListener('change', e => elegir(e.target.value || null));
      $('volver').hidden = !p;
    }
    function elegir(id, desdeMapa) {
      actual = id && Z.por[id] ? id : null;
      if (actual) C.guardar('departamento-uy', actual);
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
      $('tabla-capa').innerHTML = `<section class="tabla-prov"><h2>${capa.nombre}, por departamento</h2><ol class="ranking">${filas.map(({ p, v }) => `<li><a href="#${p.id}">${p.nombre}</a><i><b style="width:${v ? v / max * 100 : 0}%"></b></i><span>${v == null ? 'A confirmar' : capa.texto(p)}</span></li>`).join('')}</ol></section>`;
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

  const enlace = raiz => id => raiz + 'uy/departamentos.html#' + id;
  C.seccionMapa = C.seccionMapa || {};
  C.seccionMapa.uy = {
    html: raiz => {
      const suyo = Z.por[C.leer('departamento-uy', '')];
      return `<section class="seccion mapa-portada" id="departamentos"><div class="envoltura dos">
        <div><h2>Tu departamento en el mapa</h2>
          <p>Mirá el alquiler promedio, los ingresos, la distancia a Montevideo y si tiene descuento de nafta en la frontera.</p>
          ${suyo ? `<p>El último que viste: <a href="${enlace(raiz)(suyo.id)}">${suyo.nombre}</a></p>` : ''}
          <p style="margin-top:18px"><a class="boton" href="${raiz}uy/departamentos.html">Abrir el mapa completo</a></p></div>
        <div id="mapa-inicio"></div></div></section>`;
    },
    montar: raiz => { const el = document.getElementById('mapa-inicio'); if (el) MP.crear(el, { pais: 'uy', enlace: enlace(raiz) }); }
  };
})();
