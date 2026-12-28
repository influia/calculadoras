/* Páginas de las comunidades de España: el mapa general (es/comunidades.html), la página de cada comunidad
   (es/<comunidad>/index.html) y la sección del mapa en la portada de España. */
(function () {
  'use strict';
  const C = window.Calc, MP = window.MapaProvincias, Z = C.zonas.es, U = C.paises.es.util;
  const pct = n => n.toLocaleString('es-ES', { maximumFractionDigits: 2 }) + '\u00a0%', eur = n => Math.round(n).toLocaleString('es-ES') + '\u00a0€';
  const url = (id, raiz) => raiz + 'es/' + id + '/index.html';
  const alfabetica = Z.lista.slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  const NACIONALES = ['es/impuesto-sucesiones', 'es/irpf-por-comunidad', 'es/coche-segunda-mano', 'es/dias-laborables'];
  const itp = c => Z.compra(c, 200000, false).tipo;
  const renta = c => c.irpf ? U.renta({ bruto: 30000 }, c).cuota : null;
  const herencia = c => Z.herencia(c, { valor: 300000, quien: 'hijo', edad: 45, patrimonio: 0 }).pagar;

  /* Capas para pintar el mapa. valor(c) devuelve null cuando no hay dato comparable */
  const CAPAS = [
    { id: 'vivienda', nombre: 'Comprar vivienda', valor: itp, f: pct, cortes: [4, 6.5, 7.8, 8.9], explica: 'Impuesto de transmisiones de una vivienda de segunda mano de 200.000 €, sin tipos reducidos.' },
    { id: 'herencia', nombre: 'Herencias', valor: herencia, f: eur, cortes: [1, 400, 1000, 6000], explica: 'Lo que paga un hijo adulto que hereda 300.000 €, sin la reducción por vivienda habitual.' },
    { id: 'irpf', nombre: 'IRPF', valor: renta, f: eur, cortes: [4540, 4640, 4720, 4800], explica: 'IRPF de 2026 de una persona sin hijos que gana 30.000 € brutos. Navarra y el País Vasco tienen un impuesto propio que no se puede comparar así.' },
    { id: 'coche', nombre: 'Coche usado', valor: c => c.coche.t, f: pct, cortes: [2, 3, 4, 5], explica: 'Impuesto de transmisiones al comprar un coche de segunda mano a un particular.' }
  ].map(c => Object.assign({ texto: p => c.f(c.valor(p)), sinDato: 'Impuesto propio' }, c));

  function tarjetas(p, raiz) {
    return p.calcs.concat(p.foral ? NACIONALES.map(k => k === 'es/irpf-por-comunidad' ? 'es/irpf-navarra-pais-vasco' : k) : NACIONALES).map(k => {
      const d = C.defs[k], c = C.CATEGORIAS[d.cat];
      return `<a class="tarjeta" href="${C.url(k, raiz)}"><span class="chip" style="background:${c.color}">${C.nombreCat(d.cat)}</span><h3>${d.tituloCorto || d.titulo}</h3><p>${d.corto}</p></a>`;
    }).join('');
  }
  function datos(p) {
    const d = [['Capital', p.capital], ['ITP de vivienda', p.itp.length > 1 ? `del ${pct(p.itp[0][1])} al ${pct(p.itp[p.itp.length - 1][1])}` : pct(p.itp[0][1])], ['Un hijo hereda 300.000&nbsp;€', herencia(p) < 1 ? 'paga menos de 1 €' : 'paga ' + eur(herencia(p))], ['IRPF con 30.000&nbsp;€ de sueldo', p.irpf ? eur(renta(p)) : 'impuesto foral'], ['ITP de coche usado', pct(p.coche.t)]];
    return `<dl class="datos">${d.map(([l, v]) => `<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
  }

  C.paginaComunidades = function () {
    const raiz = '../', fija = document.getElementById('guia'), guia = fija ? fija.outerHTML : '', regiones = Object.entries(Z.REGIONES);
    C.fijarPais('es');
    document.body.innerHTML = C.cabecera(raiz) + `
    <main class="envoltura">
      <section class="calc-cab"><div class="migas"><a href="${raiz}es/index.html">Inicio</a> › Comunidades</div>
        <h1>Impuestos por comunidad autónoma</h1>
        <p>La vivienda, las herencias, el IRPF y los festivos cambian según dónde vivas. Toca tu comunidad en el mapa y calcula con sus reglas.</p></section>
      <div class="pintar" role="group" aria-label="Pintar el mapa por">
        <span>Pintar el mapa por:</span>
        <button type="button" data-capa="" aria-pressed="true">Zonas</button>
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
    const mapa = MP.crear($('mapa'), { pais: 'es', alElegir: id => elegir(id, true) });
    function panel() {
      const sel = `<label class="elegir-prov" for="sel-prov">Comunidad<select id="sel-prov"><option value="">Elige una comunidad</option>${alfabetica.map(p => `<option value="${p.id}" ${p.id === actual ? 'selected' : ''}>${p.nombre}</option>`).join('')}</select></label>`;
      const p = Z.por[actual];
      $('panel').innerHTML = sel + (p ? `<div class="ficha-prov">
          <header>${MP.silueta(p.id, 'es')}<div><h2>${p.nombre}</h2><p>${p.foral ? 'Hacienda propia' : p.ciudad ? 'Ciudad autónoma' : 'Régimen común'}</p></div></header>
          ${datos(p)}
          <div class="tarjetas">${tarjetas(p, raiz)}</div>
          <p class="aviso"><a href="${url(p.id, raiz)}">Ver la página ${p.de}</a></p></div>`
        : `<div class="regiones">${regiones.map(([k, r]) => `<section><h2><i style="background:${r.color}"></i>${r.nombre}</h2><div class="chips">${alfabetica.filter(x => x.region === k).map(x => `<button type="button" data-ir="${x.id}">${x.nombre}</button>`).join('')}</div></section>`).join('')}</div>`);
      $('sel-prov').addEventListener('change', e => elegir(e.target.value || null));
      $('volver').hidden = !p;
    }
    function elegir(id, desdeMapa) {
      actual = id && Z.por[id] ? id : null;
      if (actual) C.guardar('comunidad', actual);
      mapa.elegir(actual); panel();
      try { history.replaceState(null, '', actual ? '#' + actual : location.pathname); } catch (e) {}
      if (desdeMapa && actual && matchMedia('(max-width:900px)').matches) $('panel').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }
    function pintar(id) {
      capa = CAPAS.find(x => x.id === id) || null;
      mapa.capa(capa);
      document.querySelectorAll('[data-capa]').forEach(b => b.setAttribute('aria-pressed', b.dataset.capa === (id || '')));
      if (!capa) {
        $('leyenda').innerHTML = regiones.map(([, r]) => `<span><i style="background:${r.color}"></i>${r.nombre}</span>`).join('');
        $('tabla-capa').innerHTML = '';
        return;
      }
      const t = capa.cortes.map(capa.f), tramos = [`Hasta ${t[0]}`, ...t.slice(1).map((x, i) => `Más de ${t[i]} y hasta ${x}`), `Más de ${t[t.length - 1]}`];
      $('leyenda').innerHTML = tramos.map((r, i) => `<span><i style="background:${mapa.RAMPA[i]}"></i>${r}</span>`).join('') + `<p>${capa.explica}</p>`;
      const filas = alfabetica.map(p => ({ p, v: capa.valor(p) })).sort((a, b) => (b.v ?? -1) - (a.v ?? -1)), max = Math.max(...filas.map(x => x.v || 0));
      $('tabla-capa').innerHTML = `<section class="tabla-prov"><h2>${capa.nombre}, comunidad por comunidad</h2><ol class="ranking">${filas.map(({ p, v }) => `<li><a href="${url(p.id, raiz)}">${p.nombre}</a><i><b style="width:${v ? v / max * 100 : 0}%"></b></i><span>${v == null ? 'Impuesto propio' : capa.f(v)}</span></li>`).join('')}</ol></section>`;
    }
    document.querySelector('.pintar').addEventListener('click', e => { const b = e.target.closest('[data-capa]'); if (b) pintar(b.dataset.capa); });
    $('panel').addEventListener('click', e => { const b = e.target.closest('[data-ir]'); if (b) elegir(b.dataset.ir); });
    $('volver').addEventListener('click', () => elegir(null));
    const deHash = () => decodeURIComponent(location.hash.slice(1));
    window.addEventListener('hashchange', () => { if (Z.por[deHash()]) elegir(deHash()); });
    pintar(''); elegir(deHash());
  };

  C.paginaComunidad = function () {
    const raiz = '../../', p = Z.por[document.body.dataset.comunidad], fija = document.getElementById('guia'), guia = fija ? fija.outerHTML : '';
    C.guardar('comunidad', p.id);
    C.fijarPais('es');
    document.body.innerHTML = C.cabecera(raiz) + `
    <main class="envoltura">
      <section class="calc-cab prov-cab"><div>
        <div class="migas"><a href="${raiz}es/index.html">Inicio</a> › <a href="${raiz}es/comunidades.html">Comunidades</a> › ${p.nombre}</div>
        <h1>Impuestos y festivos ${p.de}</h1>
        <p>Lo que cambia ${p.en} respecto del resto de España: vivienda, herencias, ${p.irpf ? 'IRPF' : 'renta foral'}, coche usado y festivos de 2027.</p>
        ${datos(p)}</div>
        <div id="mapa-prov"></div></section>
      <div class="tarjetas">${tarjetas(p, raiz)}</div>
      ${guia}
    </main>` + C.pie('impuestos');
    C.conectarPais();
    MP.crear(document.getElementById('mapa-prov'), { pais: 'es', enlace: id => url(id, raiz) }).elegir(p.id, true);
  };

  C.seccionMapa = C.seccionMapa || {};
  C.seccionMapa.es = {
    html: raiz => {
      const tuya = Z.por[C.leer('comunidad', '')];
      return `<section class="seccion mapa-portada" id="comunidades"><div class="envoltura dos">
        <div><h2>España, comunidad por comunidad</h2>
          <p>Elige la tuya en el mapa para calcular lo que pagas al comprar una vivienda, al heredar o en la Renta, y ver sus festivos.</p>
          ${tuya ? `<p>La última que has visto: <a href="${url(tuya.id, raiz)}">${tuya.nombre}</a></p>` : ''}
          <p style="margin-top:18px"><a class="boton" href="${raiz}es/comunidades.html">Abrir el mapa completo</a></p></div>
        <div id="mapa-inicio"></div></div></section>`;
    },
    montar: raiz => { const el = document.getElementById('mapa-inicio'); if (el) MP.crear(el, { pais: 'es', enlace: id => url(id, raiz) }); }
  };
})();
