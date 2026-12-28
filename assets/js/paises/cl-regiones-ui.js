/* Chile: página del mapa (cl/regiones.html) y sección del mapa en la portada.
   No hay una página por región: casi todo es nacional y serían 16 páginas iguales. Cada región es un ancla del mapa. */
(function () {
  'use strict';
  const C = window.Calc, MP = window.MapaProvincias, Z = C.zonas.cl;
  const pct = n => C.fmt(n, 'pct', 'cl'), pesos = v => C.fmt(v, 'dinero', 'cl');
  const vacaciones = p => p.vac === 'todo' ? '20 días hábiles' : p.vac ? '15 días hábiles (20 en la provincia de Palena)' : '15 días hábiles';
  /* Capas para pintar el mapa */
  const CAPAS = [
    { id: 'ingreso', nombre: 'Ingreso medio', valor: p => p.ing, texto: p => pesos(p.ing), cortes: [770000, 840000, 900000, 1090000], leyenda: ['Hasta $770.000', 'Hasta $840.000', 'Hasta $900.000', 'Hasta $1.090.000', 'Más de $1.090.000'], explica: 'Ingreso medio mensual de las personas ocupadas en 2025, según el INE.' },
    { id: 'desempleo', nombre: 'Desempleo', valor: p => p.des, texto: p => pct(p.des), cortes: [5, 7, 9, 10.4], leyenda: ['Hasta 5%', 'Hasta 7%', 'Hasta 9%', 'Hasta 10,4%', 'Más de 10,4%'], explica: 'Tasa de desocupación entre agosto y octubre de 2026, según el INE. En el país fue de 10%.' },
    { id: 'vacaciones', nombre: 'Vacaciones', valor: p => p.vac === 'todo' ? 3 : p.vac ? 1 : 0, texto: vacaciones, cortes: [0, 1, 2], leyenda: ['15 días hábiles', '20 días solo en la provincia de Palena', '', '20 días hábiles'], explica: 'El Código del Trabajo da más días en el extremo sur.', sinTabla: true }
  ];
  const FILAS = p => [['Capital', p.capital], ['Ingreso medio', pesos(p.ing)], ['Desempleo', pct(p.des)], ['Vacaciones al año', vacaciones(p)], p.fer && ['Feriado propio', p.fer], p.hora && ['Horario', 'Una hora más que Santiago en invierno: no cambia la hora']].filter(Boolean);
  const tarjetas = (p, raiz) => p.calcs.map(k => { const d = C.defs[k], c = C.CATEGORIAS[d.cat]; return `<a class="tarjeta" data-calcular="${k}" href="${C.url(k, raiz)}"><span class="chip" style="background:${c.color}">${C.nombreCat(d.cat)}</span><h3>${d.titulo}</h3><p>${d.corto}</p></a>`; }).join('');

  C.paginaRegiones = function () {
    const raiz = '../', fija = document.getElementById('guia'), guia = fija ? fija.outerHTML : '', zonas = Object.entries(Z.REGIONES);
    C.fijarPais('cl');
    document.body.innerHTML = C.cabecera(raiz) + `
    <main class="envoltura">
      <section class="calc-cab"><div class="migas"><a href="index.html">Inicio</a> › Regiones</div>
        <h1>Chile por región</h1>
        <p>Compara ingresos, desempleo y vacaciones en las 16 regiones. El mapa va en tres tramos, de norte a sur: toca la tuya.</p></section>
      <div class="pintar" role="group" aria-label="Pintar el mapa por"><span>Pintar el mapa por:</span>
        <button type="button" data-capa="" aria-pressed="true">Zonas</button>
        ${CAPAS.map(c => `<button type="button" data-capa="${c.id}" aria-pressed="false">${c.nombre}</button>`).join('')}</div>
      <div class="dos">
        <div class="mapa-caja"><button type="button" class="sec volver" id="volver" hidden>Ver todo el país</button><div id="mapa"></div><div class="leyenda-mapa" id="leyenda"></div></div>
        <div class="panel" id="panel" aria-live="polite"></div>
      </div>
      <div id="tabla-capa"></div>
      ${guia}
    </main>` + C.pie('trabajo');
    C.conectarPais();
    const $ = id => document.getElementById(id);
    let actual = null;
    const mapa = MP.crear($('mapa'), { pais: 'cl', alElegir: id => elegir(id, true) });
    function panel() {
      const p = Z.por[actual];
      $('panel').innerHTML = `<label class="elegir-prov" for="sel-prov">Región<select id="sel-prov"><option value="">Elige una región</option>${Z.lista.map(q => `<option value="${q.id}" ${q.id === actual ? 'selected' : ''}>${q.nombre}</option>`).join('')}</select></label>` + (p
        ? `<div class="ficha-prov"><header>${MP.silueta(p.id, 'cl')}<div><h2>${p.nombre}</h2><p>${Z.REGIONES[p.region].nombre}</p></div></header>
          <dl class="datos">${FILAS(p).map(([l, v]) => `<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl>
          <div class="tarjetas">${tarjetas(p, raiz)}</div>
          <p class="aviso">Sueldo líquido, impuestos y pensión son iguales en todo el país: están en las <a href="index.html#todas">calculadoras de Chile</a>.</p></div>`
        : `<div class="regiones">${zonas.map(([k, r]) => `<section><h2><i style="background:${r.color}"></i>${r.nombre}</h2><div class="chips">${Z.lista.filter(x => x.region === k).map(x => `<button type="button" data-ir="${x.id}">${x.nombre}</button>`).join('')}</div></section>`).join('')}</div>`);
      $('sel-prov').addEventListener('change', e => elegir(e.target.value || null));
      $('volver').hidden = !p;
    }
    function elegir(id, desdeMapa) {
      actual = id && Z.por[id] ? id : null;
      if (actual) C.guardar('region-cl', actual);
      mapa.elegir(actual); panel();
      try { history.replaceState(null, '', actual ? '#' + actual : location.pathname); } catch (e) {}
      if (desdeMapa && actual && matchMedia('(max-width:900px)').matches) $('panel').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }
    function pintar(id) {
      const capa = CAPAS.find(x => x.id === id) || null;
      mapa.capa(capa);
      document.querySelectorAll('[data-capa]').forEach(b => b.setAttribute('aria-pressed', b.dataset.capa === (id || '')));
      $('tabla-capa').innerHTML = '';
      if (!capa) { $('leyenda').innerHTML = zonas.map(([, r]) => `<span><i style="background:${r.color}"></i>${r.nombre}</span>`).join(''); return; }
      $('leyenda').innerHTML = capa.leyenda.map((r, i) => r ? `<span><i style="background:${mapa.RAMPA[i]}"></i>${r}</span>` : '').join('') + `<p>${capa.explica}</p>`;
      if (capa.sinTabla) return;
      const filas = Z.lista.slice().sort((a, b) => capa.valor(b) - capa.valor(a)), max = capa.valor(filas[0]);
      $('tabla-capa').innerHTML = `<section class="tabla-prov"><h2>${capa.nombre}, región por región</h2><ol class="ranking">${filas.map(p => `<li><a href="#${p.id}">${p.nombre}</a><i><b style="width:${capa.valor(p) / max * 100}%"></b></i><span>${capa.texto(p)}</span></li>`).join('')}</ol></section>`;
    }
    document.querySelector('.pintar').addEventListener('click', e => { const b = e.target.closest('[data-capa]'); if (b) pintar(b.dataset.capa); });
    $('panel').addEventListener('click', e => {
      const b = e.target.closest('[data-ir]'); if (b) return elegir(b.dataset.ir);
      const a = e.target.closest('[data-calcular]'); if (!a) return;
      const p = Z.por[actual], valores = { 'cl/ingreso-en-tu-region': { region: actual }, 'cl/vacaciones': { zona: p.vac === 'todo' ? '20' : '15' }, 'cl/dias-habiles': { reg: p.fer ? actual : '' } }[a.dataset.calcular];
      if (valores) try { sessionStorage.setItem('calc:prellenar', JSON.stringify({ clave: a.dataset.calcular, valores })); } catch (x) {}
    });
    $('volver').addEventListener('click', () => elegir(null));
    const deHash = () => decodeURIComponent(location.hash.slice(1));
    window.addEventListener('hashchange', () => { if (Z.por[deHash()]) { elegir(deHash()); $('mapa').scrollIntoView({ block: 'center' }); } });
    pintar(''); elegir(deHash());
  };

  const enlace = raiz => id => raiz + 'cl/regiones.html#' + id;
  C.seccionMapa = C.seccionMapa || {};
  C.seccionMapa.cl = {
    html: raiz => {
      const suya = Z.por[C.leer('region-cl', '')];
      return `<section class="seccion mapa-portada" id="regiones"><div class="envoltura dos">
        <div><h2>Tu región en el mapa</h2>
          <p>Mira cuánto se gana, cómo está el desempleo y dónde hay más días de vacaciones.</p>
          ${suya ? `<p>La última que viste: <a href="${enlace(raiz)(suya.id)}">${suya.nombre}</a></p>` : ''}
          <p style="margin-top:18px"><a class="boton" href="${raiz}cl/regiones.html">Abrir el mapa completo</a></p></div>
        <div id="mapa-inicio"></div></div></section>`;
    },
    montar: raiz => { const el = document.getElementById('mapa-inicio'); if (el) MP.crear(el, { pais: 'cl', enlace: enlace(raiz) }); }
  };
})();
