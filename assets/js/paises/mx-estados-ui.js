/* México: página del mapa (mx/estados.html) y sección del mapa en la portada.
   No hay una página por estado: casi todo es federal y serían 32 páginas iguales. Cada estado es un ancla del mapa. */
(function () {
  'use strict';
  const C = window.Calc, MP = window.MapaProvincias, Z = C.zonas.mx;
  const pct = n => n.toLocaleString('es-MX', { maximumFractionDigits: 2 }) + '%';
  const alfabetica = Z.lista.slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  const D = C.paises.mx.datos, pesos = v => C.fmt(v, 'dinero', 'mx');

  /* Capas para pintar el mapa. valor(p) devuelve null si el dato no está confirmado */
  const CAPAS = [
    { id: 'nomina', nombre: 'Impuesto sobre nómina', valor: p => p.isn, texto: p => pct(p.isn), cortes: [2.95, 3, 3.5, 3.75], leyenda: ['2.95%', '3%', '3.5%', '3.75%', '4% o más'], explica: 'Tasa general que paga el patrón al estado sobre los sueldos.' },
    { id: 'hospedaje', nombre: 'Hospedaje', valor: p => p.hos, texto: p => pct(p.hos), cortes: [2, 2.5, 3, 4], leyenda: ['2%', '2.5%', '3%', 'Más de 3% a 4%', 'Más de 4%'], explica: 'Impuesto estatal por noche de hotel, además del IVA. En gris, los estados donde no pudimos confirmar la tasa en dos fuentes.' },
    { id: 'salario', nombre: 'Salario mínimo', valor: p => p.fr === 'todo' ? 3 : p.fr ? 2 : 0, texto: p => p.fr === 'todo' ? `${pesos(D.smFrontera)} al día` : p.fr ? `${pesos(D.smFrontera)} en su franja fronteriza` : `${pesos(D.sm)} al día`, cortes: [0, 1, 2], leyenda: [`${pesos(D.sm)}`, null, `${pesos(D.smFrontera)} en los municipios de la frontera`, `${pesos(D.smFrontera)} en todo el estado`], sinTabla: true, explica: 'Salario mínimo general diario de 2027. En los municipios de la frontera norte también existe el estímulo de IVA de 8%.' }
  ].map(c => Object.assign({ sinDato: 'Tasa a confirmar' }, c));

  const TEN = { si: 'Se cobra, con subsidio para la mayoría', no: 'No se cobra' };
  function datos(p) {
    const d = [['Capital', p.capital], ['Impuesto sobre nómina', pct(p.isn)], ['Hospedaje', p.hos == null ? 'a confirmar' : pct(p.hos) + (p.plat ? ` (plataformas, ${pct(p.plat)})` : '')], ['Salario mínimo', p.fr === 'todo' ? pesos(D.smFrontera) : pesos(D.sm)], p.fr === 'parte' && ['En su franja fronteriza', pesos(D.smFrontera)], p.ten && ['Tenencia', TEN[p.ten]]];
    return `<dl class="datos">${d.filter(Boolean).map(([l, v]) => `<div><dt>${l}</dt><dd>${v}</dd></div>`).join('')}</dl>${p.isnNota ? `<p class="aviso">Nómina: ${p.isnNota}</p>` : ''}`;
  }
  /* El estado elegido viaja a la calculadora con sessionStorage, igual que las respuestas de la portada */
  const tarjetas = (p, raiz) => p.calcs.map(k => {
    const d = C.defs[k], c = C.CATEGORIAS[d.cat];
    return `<a class="tarjeta" data-calcular="${k}" href="${C.url(k, raiz)}"><span class="chip" style="background:${c.color}">${C.nombreCat(d.cat)}</span><h3>${d.tituloCorto || d.titulo}</h3><p>${d.corto}</p></a>`;
  }).join('');

  C.paginaEstadosMx = function () {
    const raiz = '../', fija = document.getElementById('guia'), guia = fija ? fija.outerHTML : '', regiones = Object.entries(Z.REGIONES);
    C.fijarPais('mx');
    document.body.innerHTML = C.cabecera(raiz) + `
    <main class="envoltura">
      <section class="calc-cab"><div class="migas"><a href="index.html">Inicio</a> › Estados</div>
        <h1>Impuestos por estado</h1>
        <p>En México casi todo es federal, pero la nómina, el hospedaje y el salario mínimo de la frontera cambian. Toca tu estado y calcula.</p></section>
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
    </main>` + C.pie('impuestos');
    C.conectarPais();
    const $ = id => document.getElementById(id);
    let actual = null, capa = null;
    const mapa = MP.crear($('mapa'), { pais: 'mx', alElegir: id => elegir(id, true) });
    function panel() {
      const p = Z.por[actual];
      $('panel').innerHTML = `<label class="elegir-prov" for="sel-prov">Estado<select id="sel-prov"><option value="">Elige un estado</option>${alfabetica.map(p => `<option value="${p.id}" ${p.id === actual ? 'selected' : ''}>${p.nombre}</option>`).join('')}</select></label>` + (p ? `<div class="ficha-prov">
          <header>${MP.silueta(p.id, 'mx')}<div><h2>${p.nombre}</h2><p>Región ${Z.REGIONES[p.region].nombre}</p></div></header>
          ${datos(p)}
          <div class="tarjetas">${tarjetas(p, raiz)}</div>
          <p class="aviso">Sueldo, ISR, IMSS y pensión son iguales en todo el país: están en las <a href="index.html#todas">calculadoras de México</a>.</p></div>`
        : `<div class="regiones">${regiones.map(([k, r]) => `<section><h2><i style="background:${r.color}"></i>${r.nombre}</h2><div class="chips">${alfabetica.filter(x => x.region === k).map(x => `<button type="button" data-ir="${x.id}">${x.nombre}</button>`).join('')}</div></section>`).join('')}</div>`);
      $('sel-prov').addEventListener('change', e => elegir(e.target.value || null));
      $('volver').hidden = !p;
    }
    function elegir(id, desdeMapa) {
      actual = id && Z.por[id] ? id : null;
      if (actual) C.guardar('estado-mx', actual);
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
      $('tabla-capa').innerHTML = `<section class="tabla-prov"><h2>${capa.nombre}, estado por estado</h2><ol class="ranking">${filas.map(({ p, v }) => `<li><a href="#${p.id}">${p.nombre}</a><i><b style="width:${v ? v / max * 100 : 0}%"></b></i><span>${v == null ? 'A confirmar' : pct(v)}</span></li>`).join('')}</ol></section>`;
    }
    document.querySelector('.pintar').addEventListener('click', e => { const b = e.target.closest('[data-capa]'); if (b) pintar(b.dataset.capa); });
    $('panel').addEventListener('click', e => {
      const b = e.target.closest('[data-ir]'); if (b) return elegir(b.dataset.ir);
      const a = e.target.closest('[data-calcular]');
      if (a && C.defs[a.dataset.calcular].campos.some(c => c.id === 'estado')) try { sessionStorage.setItem('calc:prellenar', JSON.stringify({ clave: a.dataset.calcular, valores: { estado: actual } })); } catch (x) {}
    });
    $('volver').addEventListener('click', () => elegir(null));
    const deHash = () => decodeURIComponent(location.hash.slice(1));
    window.addEventListener('hashchange', () => { if (Z.por[deHash()]) { elegir(deHash()); $('mapa').scrollIntoView({ block: 'center' }); } });
    pintar(''); elegir(deHash());
  };

  const enlace = raiz => id => raiz + 'mx/estados.html#' + id;
  C.seccionMapa = C.seccionMapa || {};
  C.seccionMapa.mx = {
    html: raiz => {
      const suyo = Z.por[C.leer('estado-mx', '')];
      return `<section class="seccion mapa-portada" id="estados"><div class="envoltura dos">
        <div><h2>Tu estado en el mapa</h2>
          <p>Mira cuánto cobra de impuesto sobre nómina y hospedaje, y si le toca el salario mínimo de la frontera.</p>
          ${suyo ? `<p>El último que viste: <a href="${enlace(raiz)(suyo.id)}">${suyo.nombre}</a></p>` : ''}
          <p style="margin-top:18px"><a class="boton" href="${raiz}mx/estados.html">Abrir el mapa completo</a></p></div>
        <div id="mapa-inicio"></div></div></section>`;
    },
    montar: raiz => { const el = document.getElementById('mapa-inicio'); if (el) MP.crear(el, { pais: 'mx', enlace: enlace(raiz) }); }
  };
})();
