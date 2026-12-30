/* Mapa interactivo de provincias o departamentos. Necesita Calc.zonas[pais] y window.MapaAR, MapaBO, MapaES, MapaMX o MapaBR.
   MapaProvincias.crear(elemento, opciones) -> { elegir(id), capa(id) }
   opciones: pais ('ar' si no se indica), alElegir(id), alPasar(id), enlace(id) (si está, cada provincia es un link), sinCapas */
(function () {
  'use strict';
  const C = window.Calc;
  const NS = 'http://www.w3.org/2000/svg';
  const quieto = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Rampa de un solo tono, de menos a más */
  const RAMPA = ['#17406a', '#1f6188', '#2b86a3', '#4fb0bd', '#97dcdc'];
  /* Lo propio de cada país: contornos, nombre y rótulos */
  const PAISES = {
    ar: { mapa: () => window.MapaAR, titulo: 'Mapa de la República Argentina. Elegí una provincia.' },
    bo: { mapa: () => window.MapaBO, titulo: 'Mapa del Estado Plurinacional de Bolivia. Elegí un departamento.' },
    es: { mapa: () => window.MapaES, titulo: 'Mapa de España. Elige una comunidad.', rotulo: p => p.corto || p.nombre, ajuste: { galicia: [0, 6], asturias: [0, 4], cantabria: [2, -4], 'pais-vasco': [10, 0], navarra: [10, 16], 'la-rioja': [0, 6], aragon: [0, 10], cataluna: [6, 4], 'castilla-y-leon': [-14, 10], madrid: [0, 8], 'castilla-la-mancha': [16, 10], extremadura: [0, 6], 'comunidad-valenciana': [8, 0], murcia: [6, 8], baleares: [4, 34], canarias: [40, -44], ceuta: [0, 26], melilla: [0, 26] } },
    mx: { mapa: () => window.MapaMX, titulo: 'Mapa de México. Elige un estado.', rotulo: p => p.ab, chicos: ['ciudad-de-mexico', 'morelos', 'tlaxcala', 'aguascalientes', 'colima', 'queretaro', 'hidalgo', 'tabasco'], ajuste: { aguascalientes: [0, 3], tlaxcala: [5, 3], morelos: [0, 5], 'ciudad-de-mexico': [0, 3], colima: [-8, 8], queretaro: [0, 6], 'baja-california': [6, 0], 'baja-california-sur': [10, 0], veracruz: [0, 6] } },
    cl: { mapa: () => window.MapaCL, titulo: 'Mapa de Chile en tres tramos, de norte a sur. Elige una región.', rotulo: p => p.ab },
    co: { mapa: () => window.MapaCO, titulo: 'Mapa de Colombia. Elige un departamento.', rotulo: p => ({ 'norte-de-santander': 'N. Santander', 'san-andres': 'San Andrés', 'valle-del-cauca': 'Valle' })[p.id] || p.nombre, chicos: ['quindio', 'risaralda', 'caldas', 'atlantico', 'bogota', 'cundinamarca', 'sucre', 'norte-de-santander'], ajuste: {} },
    uy: { mapa: () => window.MapaUY, titulo: 'Mapa de la República Oriental del Uruguay. Elegí un departamento.', ajuste: {} },
    ni: { mapa: () => window.MapaNI, titulo: 'Mapa de la República de Nicaragua. Elegí un departamento.', rotulo: p => ({ 'nueva-segovia': 'N. Segovia', 'caribe-norte': 'Caribe Norte', 'caribe-sur': 'Caribe Sur' })[p.id] || p.nombre, chicos: ['masaya', 'carazo', 'granada'], ajuste: {} },
    cr: { mapa: () => window.MapaCR, titulo: 'Mapa de la República de Costa Rica. Elegí una provincia.', ajuste: {} },
    ve: { mapa: () => window.MapaVE, titulo: 'Mapa de Venezuela. Elige un estado.', rotulo: p => ({ 'distrito-capital': '', 'nueva-esparta': 'N. Esparta', 'dependencias-federales': '', 'delta-amacuro': 'Delta A.' })[p.id] ?? p.nombre, chicos: ['distrito-capital', 'la-guaira', 'miranda', 'aragua', 'carabobo', 'yaracuy', 'cojedes', 'trujillo', 'merida', 'tachira', 'nueva-esparta', 'portuguesa', 'sucre'], ajuste: { 'la-guaira': [8, -12], carabobo: [6, -4], yaracuy: [-6, -4], aragua: [0, 6], miranda: [6, 2] } },
    py: { mapa: () => window.MapaPY, titulo: 'Mapa de la República del Paraguay. Elegí un departamento.', rotulo: p => ({ 'presidente-hayes': 'Pdte. Hayes', asuncion: 'Asunción' })[p.id] || p.nombre, chicos: ['asuncion', 'central', 'cordillera', 'guaira', 'paraguari'], ajuste: { concepcion: [-10, 2], amambay: [2, -14], neembucu: [-4, -10], misiones: [6, 12], 'alto-parana': [-6, 14], caaguazu: [0, -6] } },
    pe: { mapa: () => window.MapaPE, titulo: 'Mapa del Perú. Elige un departamento.', rotulo: p => ({ 'lima-provincias': 'Lima prov.', lima: 'Lima' })[p.id] || p.nombre, chicos: ['callao', 'lima', 'tumbes', 'lambayeque', 'huancavelica', 'apurimac', 'moquegua', 'tacna', 'pasco'], ajuste: { lima: [-6, 0], 'lima-provincias': [4, -22], callao: [-26, -8], ayacucho: [-12, 14], apurimac: [6, -6], tacna: [-4, 4] } },
    cu: { mapa: () => window.MapaCU, titulo: 'Mapa de Cuba, con la Isla de la Juventud. Elige una provincia.', rotulo: p => ({ 'isla-de-la-juventud': 'Isla Juv.', 'la-habana': 'Habana', 'santiago-de-cuba': 'Santiago', 'sancti-spiritus': 'S. Spíritus', 'ciego-de-avila': 'Ciego Áv.' })[p.id] || p.nombre, chicos: ['la-habana', 'mayabeque', 'artemisa'], ajuste: { 'villa-clara': [0, -8], cienfuegos: [-8, 4], 'sancti-spiritus': [-2, 14], 'ciego-de-avila': [4, -6], granma: [-6, -2], 'santiago-de-cuba': [-4, 10], guantanamo: [10, -4], 'las-tunas': [-4, 0] } },
    sv: { mapa: () => window.MapaSV, titulo: 'Mapa de El Salvador. Elige un departamento.', chicos: ['cuscatlan', 'san-salvador', 'cabanas'], ajuste: {} },
    do: { mapa: () => window.MapaDO, titulo: 'Mapa de la República Dominicana. Elige una provincia.', rotulo: p => ({ 'maria-trinidad-sanchez': 'M. T. Sánchez', 'san-pedro-de-macoris': 'San Pedro', 'san-jose-de-ocoa': 'Ocoa', 'distrito-nacional': 'D. N.', 'monsenor-nouel': 'M. Nouel', 'santiago-rodriguez': 'S. Rodríguez', 'hermanas-mirabal': 'H. Mirabal', 'sanchez-ramirez': 'S. Ramírez' })[p.id] || p.nombre, chicos: ['distrito-nacional', 'hermanas-mirabal', 'dajabon', 'valverde', 'la-romana', 'peravia', 'san-jose-de-ocoa', 'espaillat', 'monsenor-nouel', 'san-cristobal', 'sanchez-ramirez', 'santiago-rodriguez'], ajuste: {} },
    gt: { mapa: () => window.MapaGT, titulo: 'Mapa de la República de Guatemala. Elige un departamento.', rotulo: p => ({ quetzaltenango: 'Xela', 'alta-verapaz': 'Alta Verapaz' })[p.id] || p.nombre, chicos: ['sacatepequez', 'solola', 'totonicapan', 'quetzaltenango', 'chimaltenango', 'retalhuleu', 'suchitepequez', 'el-progreso', 'baja-verapaz', 'jalapa', 'guatemala', 'zacapa'], ajuste: {} },
    hn: { mapa: () => window.MapaHN, titulo: 'Mapa de la República de Honduras. Elegí un departamento.', rotulo: p => ({ 'francisco-morazan': 'Fco. Morazán', 'islas-de-la-bahia': 'Islas de la Bahía', 'santa-barbara': 'Sta. Bárbara' })[p.id] || p.nombre, chicos: ['ocotepeque', 'intibuca', 'cortes', 'valle', 'la-paz'], ajuste: { lempira: [0, 0], 'santa-barbara': [0, 0], atlantida: [0, 2] } },
    ec: { mapa: () => window.MapaEC, titulo: 'Mapa de la República del Ecuador, con Galápagos en un recuadro. Elige una provincia.', rotulo: p => ({ 'santo-domingo': 'Sto. Domingo', 'morona-santiago': 'Morona S.', 'zamora-chinchipe': 'Zamora Ch.' })[p.id] || p.nombre, chicos: ['bolivar', 'tungurahua', 'canar', 'santa-elena', 'santo-domingo', 'los-rios', 'imbabura', 'carchi', 'cotopaxi', 'chimborazo', 'el-oro', 'napo'], ajuste: {} },
    pa: { mapa: () => window.MapaPA, titulo: 'Mapa de Panamá. Elige una provincia o comarca.', chicos: ['herrera', 'embera'], ajuste: {} },
    pr: { mapa: () => window.MapaPR, titulo: 'Mapa de los 78 municipios de Puerto Rico. Elige uno.', cerca: 130, chicos: ['santa-isabel', 'catano', 'morovis', 'florida', 'jayuya', 'aibonito', 'san-lorenzo', 'vega-alta', 'maricao', 'rincon', 'guaynabo', 'canovanas', 'corozal', 'arroyo', 'barranquitas', 'juncos', 'sabana-grande', 'comerio', 'maunabo', 'juana-diaz', 'loiza', 'naranjito', 'hormigueros', 'vega-baja', 'villalba', 'toa-baja', 'san-german', 'rio-grande', 'lajas', 'san-sebastian', 'aguada', 'adjuntas', 'aguas-buenas', 'ceiba', 'ciales', 'guanica', 'naguabo', 'guayanilla', 'anasco', 'trujillo-alto', 'isabela', 'las-marias', 'quebradillas', 'lares', 'luquillo', 'penuelas', 'las-piedras', 'patillas', 'barceloneta', 'gurabo', 'carolina', 'hatillo', 'yabucoa', 'cidra', 'moca', 'toa-alta', 'camuy', 'dorado', 'salinas'], ajuste: { bayamon: [-2, 12], 'san-juan': [2, -8] } },
    br: { mapa: () => window.MapaBR, titulo: 'Mapa do Brasil. Escolha um estado.', rotulo: p => p.uf, ajuste: { acre: [6, 4], amapa: [0, 4], 'espirito-santo': [16, 4], 'rio-de-janeiro': [14, 12], alagoas: [18, 4], sergipe: [18, 10], pernambuco: [30, 4], paraiba: [24, 4], 'rio-grande-do-norte': [14, 0], goias: [-4, 14], 'distrito-federal': [0, 0], 'santa-catarina': [8, 4], maranhao: [0, 0] } }
  };
  const CORTO = { 'buenos-aires': 'Buenos Aires', 'santiago-del-estero': 'Sgo. del Estero', 'tierra-del-fuego': 'T. del Fuego' };
  const AJUSTE = { chaco: [2, 4], formosa: [-2, 2], misiones: [0, 6], 'santa-fe': [-2, 30], tucuman: [0, 2], jujuy: [0, 6], salta: [30, 16], 'tierra-del-fuego': [30, -34], neuquen: [2, 6], 'entre-rios': [0, 4], corrientes: [0, 4], 'la-paz': [0, 40], oruro: [0, 6], potosi: [0, 30], chuquisaca: [-22, 0], tarija: [6, 8], cochabamba: [-4, 6] };

  function crear(caja, op) {
    op = op || {};
    const pais = op.pais || 'ar', M = PAISES[pais].mapa(), Z = C.zonas[pais], esAR = pais === 'ar';
    const TODO = [-14, -8, M.w + 28, M.h + 20];
    const lista = Z.lista, por = Z.por;
    let elegida = null, capa = null, vista = TODO.slice(), cuadro = 0;

    const forma = p => {
      const g = M.p[p.id];
      const cuerpo = `<path class="prov" id="mp-${p.id}" data-p="${p.id}" d="${g.d}" vector-effect="non-scaling-stroke"/>`;
      return op.enlace
        ? `<a href="${op.enlace(p.id)}" aria-label="${p.nombre}">${cuerpo}</a>`
        : `<g role="button" tabindex="0" aria-label="${p.nombre}" aria-pressed="false" data-b="${p.id}">${cuerpo}</g>`;
    };
    const orden = lista.slice().sort((a, b) => (a.id === 'caba') - (b.id === 'caba'));
    const etiqueta = p => {
      if (p.id === 'caba') return '';
      const g = M.p[p.id], a = (PAISES[pais].ajuste || AJUSTE)[p.id] || [0, 0];
      return `<text class="rot${(PAISES[pais].chicos || []).includes(p.id) ? ' chico' : ''}" data-p="${p.id}" x="${g.c[0] + a[0]}" y="${g.c[1] + a[1]}">${PAISES[pais].rotulo ? PAISES[pais].rotulo(p) : CORTO[p.id] || p.nombre}</text>`;
    };
    caja.classList.add('mapa', 'mapa-' + pais);
    caja.innerHTML = `<svg viewBox="${TODO.join(' ')}" role="group" aria-label="${PAISES[pais].titulo}">
      <defs><filter id="mp-luz" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="7" stdDeviation="6" flood-color="#020617" flood-opacity=".75"/></filter></defs>
      <g class="base" aria-hidden="true" transform="translate(4 7)">${lista.map(p => `<path d="${M.p[p.id].d}"/>`).join('')}</g>
      <g class="provs">${orden.map(forma).join('')}</g>
      ${esAR ? `<g class="caba-ref">
        <path class="guia-l" d="M324 387L388 372"/>
        ${op.enlace ? `<a href="${op.enlace('caba')}" aria-label="Ciudad de Buenos Aires">` : '<g data-b="caba">'}
        <rect class="prov ficha" data-p="caba" x="386" y="359" width="58" height="26" rx="13"/><text class="rot" data-p="caba" x="415" y="376">CABA</text>
        ${op.enlace ? '</a>' : '</g>'}
      </g>
      <text class="mar" x="272" y="940">Islas Malvinas</text>
      <g class="ant" transform="translate(390 748)">
        <rect x="-68" y="-160" width="136" height="196" rx="12"/>
        <g ${op.enlace ? '' : 'data-b="tierra-del-fuego"'}>
          <path class="sector" d="${M.ant.sector}"/><path class="prov hielo" data-p="tierra-del-fuego" d="${M.ant.d}"/></g>
        <text class="mar" x="0" y="22">Antártida Argentina</text>
      </g>` : ''}
      <g class="alza" aria-hidden="true"><path id="mp-alza"/></g>
      <g class="rotulos" aria-hidden="true">${lista.map(etiqueta).join('')}</g>
    </svg>
    <div class="globo" hidden></div>`;
    const svg = caja.querySelector('svg'), alza = caja.querySelector('#mp-alza'), globo = caja.querySelector('.globo');

    /* ---- Color ---- */
    const valorDe = p => capa && capa.valor(p);
    function escalon(v) { let i = 0; while (i < capa.cortes.length && v > capa.cortes[i]) i++; return i; }
    function pintar() {
      caja.querySelectorAll('.prov').forEach(el => {
        const p = por[el.dataset.p];
        const v = valorDe(p);
        el.style.fill = capa ? (v == null ? '#26345f' : RAMPA[escalon(v)]) : (Z.REGIONES[p.region] || {}).color;
        el.classList.toggle('on', p.id === elegida);
      });
      caja.querySelectorAll('.rot').forEach(t => {
        const v = valorDe(por[t.dataset.p]);
        t.classList.toggle('osc', !!capa && v != null && escalon(v) >= 3);
      });
      caja.classList.toggle('con-capa', !!capa);
    }

    /* ---- Provincia levantada ---- */
    function levantar(id) {
      caja.querySelectorAll('.rot').forEach(t => t.classList.toggle('sube', t.dataset.p === id));
      if (!id) { alza.removeAttribute('d'); alza.parentNode.classList.remove('ver'); return; }
      alza.setAttribute('d', M.p[id].d);
      alza.setAttribute('vector-effect', 'non-scaling-stroke');
      alza.style.fill = caja.querySelector('#mp-' + id).style.fill;
      alza.parentNode.classList.remove('ver'); void alza.getBoundingClientRect(); alza.parentNode.classList.add('ver');
    }
    function mostrarGlobo(id, e) {
      if (!id) { globo.hidden = true; return; }
      const p = por[id], v = valorDe(p);
      globo.innerHTML = `<strong>${p.nombre}</strong>` + (capa ? `<span>${v == null ? (capa.sinDato || 'Sin dato') : capa.texto(p)}</span>` : `<span>${p.calcs.length} calculadora${p.calcs.length > 1 ? "s" : ""}</span>`);
      globo.hidden = false;
      const r = caja.getBoundingClientRect();
      let x, y;
      if (e && e.clientX != null && e.pointerType !== undefined) { x = e.clientX - r.left; y = e.clientY - r.top; }
      else { const b = caja.querySelector('#mp-' + id).getBoundingClientRect(); x = b.left + b.width / 2 - r.left; y = b.top - r.top + 8; }
      const w = globo.offsetWidth;
      globo.style.left = Math.max(4, Math.min(r.width - w - 4, x - w / 2)) + 'px';
      globo.style.top = Math.max(4, y - globo.offsetHeight - 16) + 'px';
    }

    /* ---- Acercar ---- */
    function irA(d) {
      cancelAnimationFrame(cuadro);
      if (quieto()) { vista = d; svg.setAttribute('viewBox', d.join(' ')); return; }
      const o = vista.slice(), t0 = performance.now(), T = 620;
      (function paso(t) {
        const k = Math.min(1, Math.max(0, (t - t0) / T)), e = 1 - Math.pow(1 - k, 3);
        vista = o.map((v, i) => v + (d[i] - v) * e);
        svg.setAttribute('viewBox', vista.map(n => n.toFixed(1)).join(' '));
        svg.style.setProperty('--esc', (vista[3] / TODO[3]).toFixed(3));
        if (k < 1) cuadro = requestAnimationFrame(paso);
      })(t0);
    }
    function encuadre(id) {
      const b = M.p[id].b, prop = TODO[2] / TODO[3];
      let alto = Math.max(b[3] * 1.5, b[2] * 1.4 / prop, PAISES[pais].cerca || 250);
      alto = Math.min(alto, TODO[3]);
      const ancho = alto * prop, cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2;
      const lim = (v, min, max) => Math.max(min, Math.min(max, v));
      return [lim(cx - ancho / 2, TODO[0] - 30, TODO[0] + TODO[2] - ancho + 30), lim(cy - alto / 2, TODO[1], TODO[1] + TODO[3] - alto), ancho, alto];
    }

    function elegir(id, sinZoom) {
      elegida = id && por[id] ? id : null;
      caja.querySelectorAll('[role=button]').forEach(g => g.setAttribute('aria-pressed', g.dataset.b === elegida));
      caja.classList.toggle('cerca', !!elegida && !sinZoom);
      pintar(); levantar(elegida); globo.hidden = true;
      if (!sinZoom) irA(elegida ? encuadre(elegida) : TODO.slice());
    }

    const idDe = e => { const t = e.target.closest('[data-p]') || e.target.closest('[data-b]'); return t ? (t.dataset.p || t.dataset.b) : null; };
    svg.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch') return;
      const id = idDe(e);
      if (id !== svg._sobre) { svg._sobre = id; levantar(id || elegida); if (op.alPasar) op.alPasar(id); }
      mostrarGlobo(id, e);
    });
    svg.addEventListener('pointerleave', () => { svg._sobre = null; levantar(elegida); globo.hidden = true; if (op.alPasar) op.alPasar(null); });
    svg.addEventListener('focusin', e => { const id = idDe(e) || (e.target.querySelector('[data-p]') || { dataset: {} }).dataset.p; if (id && e.target.matches(':focus-visible')) { levantar(id); mostrarGlobo(id); } });
    svg.addEventListener('focusout', () => { levantar(elegida); globo.hidden = true; });
    if (!op.enlace) {
      const tocar = id => { if (op.alElegir) op.alElegir(id === elegida ? null : id); };
      svg.addEventListener('click', e => { const id = idDe(e); if (id) tocar(id); else if (elegida && op.alElegir) op.alElegir(null); });
      svg.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset.b) { e.preventDefault(); tocar(e.target.dataset.b); } });
    }
    pintar();
    return { elegir, capa(c) { capa = c; pintar(); levantar(elegida); }, RAMPA };
  }

  /* Silueta de una sola provincia */
  function silueta(id, pais) {
    const g = PAISES[pais || 'ar'].mapa().p[id], b = g.b, m = Math.max(b[2], b[3]) * 0.06;
    return `<svg class="silueta" viewBox="${b[0] - m} ${b[1] - m} ${b[2] + 2 * m} ${b[3] + 2 * m}" aria-hidden="true"><path d="${g.d}"/></svg>`;
  }
  window.MapaProvincias = { crear, silueta, RAMPA };
})();
