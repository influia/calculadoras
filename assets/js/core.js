/* Calculadoras — núcleo compartido.
   Cada país vive en assets/js/paises/<codigo>.js y registra sus datos y calculadoras.
   Las calculadoras que sirven en cualquier país están en assets/js/general.js. */
(function () {
  'use strict';

  /* ---------- Países ---------- */
  const PAISES = [
    { id: 'ar', nombre: 'Argentina', moneda: 'ARS', locale: 'es-AR', activo: true, zonas: { url: 'ar/provincias.html', nombre: 'Provincias', adjetivo: 'provinciales' } },
    { id: 'mx', nombre: 'México', moneda: 'MXN', locale: 'es-MX', activo: false },
    { id: 'es', nombre: 'España', moneda: 'EUR', locale: 'es-ES', activo: false },
    { id: 'co', nombre: 'Colombia', moneda: 'COP', locale: 'es-CO', activo: false },
    { id: 'cl', nombre: 'Chile', moneda: 'CLP', locale: 'es-CL', activo: false },
    { id: 'pe', nombre: 'Perú', moneda: 'PEN', locale: 'es-PE', activo: false },
    { id: 'uy', nombre: 'Uruguay', moneda: 'UYU', locale: 'es-UY', activo: false },
    { id: 'py', nombre: 'Paraguay', moneda: 'PYG', locale: 'es-PY', activo: false },
    { id: 'ec', nombre: 'Ecuador', moneda: 'USD', locale: 'es-EC', activo: false },
    { id: 'bo', nombre: 'Bolivia', moneda: 'BOB', locale: 'es-BO', activo: true, zonas: { url: 'bo/departamentos.html', nombre: 'Departamentos', adjetivo: 'departamentales' } }
  ];

  const CATEGORIAS = {
    impuestos: { nombre: 'Impuestos', color: '#e8452c' },
    trabajo: { nombre: 'Trabajo y sueldo', color: '#4fc1c6' },
    jubilacion: { nombre: 'Jubilación', color: '#f7e463' },
    finanzas: { nombre: 'Finanzas personales', color: '#8c9bff' },
    negocios: { nombre: 'Negocios y ventas', color: '#ff9f6b' },
    mercadopago: { nombre: 'Mercado Pago', color: '#7ee0c0' },
    matematica: { nombre: 'Matemática', color: '#b8f28c' },
    salud: { nombre: 'Salud y deporte', color: '#ff8fb8' },
    fechas: { nombre: 'Fechas y tiempo', color: '#9fd8ff' },
    conversiones: { nombre: 'Conversores de unidades', color: '#e2c6ff' },
    hogar: { nombre: 'Hogar y vida diaria', color: '#ffd59a' },
    utiles: { nombre: 'Útiles', color: '#c9d1f5' }
  };

  const guardar = (k, v) => { try { localStorage.setItem('calc:' + k, JSON.stringify(v)); } catch (e) {} };
  const leer = (k, def) => { try { const v = localStorage.getItem('calc:' + k); return v == null ? def : JSON.parse(v); } catch (e) { return def; } };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const Calc = {
    /* Título y bajada de la portada: van también en el HTML fijo para que se vean antes de cargar el resto */
    BIENVENIDA: `<h1>Calculadoras de impuestos, sueldo, jubilación y finanzas</h1>
          <p class="lead">Cifras oficiales con fecha y fuente, el resultado explicado en palabras simples y escenarios para comparar antes de decidir.</p>`,
    PAISES, CATEGORIAS, defs: {}, orden: [], paises: {}, esc, guardar, leer,

    pais(id) { return PAISES.find(p => p.id === (id || Calc.paisActual())) || PAISES[0]; },
    paisActual() { const id = leer('pais', 'ar'); return PAISES.some(p => p.id === id && p.activo) ? id : 'ar'; },
    elegirPais(id) { guardar('pais', id); },
    /* Una página propia de un país (ar/…, bo/…) deja elegido ese país */
    fijarPais(id) { Calc._paisPagina = id; Calc.elegirPais(id); },

    /* Datos propios de un país (cifras, vencimientos, perfiles) */
    datosPais(id, datos) { Calc.paises[id] = datos; },

    registrar(def) {
      const clave = def.pais + '/' + def.id;
      def.clave = clave;
      Calc.defs[clave] = def;
      Calc.orden.push(clave);
    },

    /* ---------- Formato de números ---------- */
    fmt(n, f, paisId) {
      if (n == null || (typeof n === 'number' && !isFinite(n))) return '—';
      const p = Calc.pais(paisId);
      if (f === 'texto') return esc(n);
      if (f === 'pct') return n.toLocaleString(p.locale, { maximumFractionDigits: 2 }) + ' %';
      if (f === 'num') return n.toLocaleString(p.locale, { maximumFractionDigits: Math.abs(n) < 1 && n !== 0 ? 6 : 2 });
      if (f === 'entero') return Math.round(n).toLocaleString(p.locale);
      if (f === 'usd') return 'US$ ' + n.toLocaleString(p.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      const dec = Math.abs(n) >= 100000 ? 0 : 2;
      return n.toLocaleString(p.locale, { style: 'currency', currency: p.moneda, minimumFractionDigits: dec, maximumFractionDigits: dec });
    },

    /* Acepta "1.500.000", "1500000", "1.500.000,50", "1,5" */
    leerNumero(s) {
      if (typeof s === 'number') return s;
      s = String(s || '').replace(/[\s$%]/g, '').replace(/^(US|Bs\.?)/i, '');
      if (!s) return NaN;
      if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
      else if ((s.match(/\./g) || []).length > 1 || /\.\d{3}$/.test(s)) s = s.replace(/\./g, '');
      return parseFloat(s);
    },

    /* ---------- Piezas de página ---------- */
    /* Página de texto fijo (privacidad): conserva el contenido y agrega encabezado y pie */
    paginaTexto(raiz = './') {
      const main = document.querySelector('main');
      document.body.innerHTML = Calc.cabecera(raiz) + (main ? main.outerHTML : '') + Calc.pie();
      Calc.conectarPais();
    },
    cabecera(raiz) {
      Calc._raiz = raiz;
      const zonas = Calc.pais().zonas;
      const enMenu = [...PAISES].sort((a, b) => b.activo - a.activo); // primero los países activos
      const opciones = enMenu.map(p => `<option value="${p.id}" ${p.id === Calc.paisActual() ? 'selected' : ''} ${p.activo ? '' : 'disabled'}>${p.nombre}${p.activo ? '' : ' (muy pronto)'}</option>`).join('');
      return `<header class="cabecera"><div class="envoltura">
        <a class="marca" href="${raiz}index.html"><i><b></b><b></b><b></b><b></b></i>Todacuenta</a>
        <nav class="nav" aria-label="Principal">
          <a href="${raiz}calculadoras.html">Calculadoras</a>
          ${zonas ? `<a href="${raiz}${zonas.url}">${zonas.nombre}</a>` : ''}
          <a href="${raiz}articulos/index.html">Artículos</a>
          <a href="${raiz}perfil.html">Mi perfil</a>
        </nav>
        <label class="pais-btn"><span class="aviso">País</span>
          <select id="pais-cab" aria-label="País" style="min-height:40px;width:auto">${opciones}</select></label>
      </div></header>`;
    },
    pie(cat) {
      const consejo = {
        impuestos: 'para decisiones importantes consultá con un contador o con el organismo oficial',
        jubilacion: Calc.paisActual() === 'bo' ? 'para iniciar un trámite consultá con la Gestora Pública o con un especialista en pensiones' : 'para iniciar un trámite consultá con ANSES o con un especialista previsional',
        trabajo: 'ante un despido o un reclamo consultá con un abogado laboralista o con tu sindicato',
        finanzas: 'antes de invertir o endeudarte, revisá las condiciones finales con tu banco o un asesor',
        mercadopago: 'las comisiones y tasas cambian seguido, así que confirmalas en la app de Mercado Pago',
        negocios: 'para decisiones importantes de tu negocio, apoyate en un contador o asesor',
        salud: 'no reemplazan la consulta con un médico, nutricionista o profesional de la salud',
        hogar: 'para obras o instalaciones, confirmá las cantidades con un profesional o tu proveedor'
      }[cat] || 'verificá los datos antes de tomar decisiones importantes';
      return `<footer class="pie"><div class="envoltura">
        <p>Todacuenta: calculadoras gratuitas para países de habla hispana. Los resultados son estimaciones orientativas: ${consejo}.</p>
        <p class="aviso">Cada calculadora indica de dónde salen sus cifras y la fecha en que se actualizaron.</p>
        <nav class="pie-nav" aria-label="Pie de página">${[['calculadoras.html', 'Calculadoras por tema'], ['articulos/index.html', 'Artículos y novedades'], ['glosario.html', 'Glosario'], ['como-calculamos.html', 'Cómo calculamos'], ['acerca.html', 'Quiénes somos'], ['contacto.html', 'Contacto'], ['privacidad.html', 'Privacidad y cookies']].map(([u, t]) => `<a href="${Calc._raiz || './'}${u}">${t}</a>`).join('')}</nav>
      </div></footer>`;
    },
    conectarPais() {
      const s = document.getElementById('pais-cab');
      if (s) s.addEventListener('change', () => { 
        Calc.elegirPais(s.value);
        if (Calc._paisPagina && Calc._paisPagina !== s.value) location.href = (Calc._raiz || './') + 'index.html';
        else location.reload();
      });
    },
    url(clave, raiz) { return raiz + clave + '.html'; },

    /* ---------- Cotización del dólar ----------
       Cada país la define en sus datos: dolar = { url, local, tipos: [[casa, nombre]], ejemplo } */
    _dolar: null,
    claveDolar(paisId) { return paisId === 'ar' ? 'dolar' : 'dolar:' + paisId; },
    cargarDolar(paisId) {
      if (Calc._dolar) return Calc._dolar;
      const cache = leer(Calc.claveDolar(paisId), null);
      if (cache && Date.now() - cache.t < 3600e3) return (Calc._dolar = Promise.resolve(cache.v));
      Calc._dolar = fetch(Calc.paises[paisId].dolar.url)
        .then(r => r.ok ? r.json() : Promise.reject())
        .then(lista => {
          const v = {};
          lista.forEach(d => { if (d && d.casa && d.venta) v[d.casa] = { venta: +d.venta, fecha: d.fechaActualizacion }; });
          guardar(Calc.claveDolar(paisId), { t: Date.now(), v });
          return v;
        })
        .catch(() => null);
      return Calc._dolar;
    },

    /* Portada: carga solo los archivos del país elegido (y los generales), en orden, y después la arma */
    abrirPortada(porPais, generales) {
      const archivos = (porPais[Calc.paisActual()] || porPais.ar).concat(generales);
      archivos.forEach((f, i) => {
        const s = document.createElement('script');
        s.src = './assets/js/' + f;
        s.async = false;
        if (i === archivos.length - 1) s.onload = () => Calc.portada();
        document.head.appendChild(s);
      });
    },

    /* ---------- Página de una calculadora ---------- */
    montar() {
      const body = document.body;
      const clave = body.dataset.calc, raiz = body.dataset.raiz || './';
      const def = Calc.defs[clave];
      if (!def) { body.innerHTML = '<p>No encontramos esta calculadora.</p>'; return; }
      if (def.pais !== 'general') Calc.fijarPais(def.pais);
      const paisId = def.pais === 'general' ? Calc.paisActual() : def.pais;
      const pais = Calc.pais(paisId);
      const cat = CATEGORIAS[def.cat] || CATEGORIAS.utiles;
      const datosPais = Calc.paises[paisId] || {};
      const dolar = datosPais.dolar;
      const conDolar = !!dolar && def.campos.some(c => c.tipo === 'dinero');
      const claveValores = 'valores:' + (def.pais === 'general' && paisId !== 'ar' ? paisId + ':' : '') + clave;

      /* Las calculadoras generales abren con montos en pesos argentinos: cada país los lleva a su escala */
      const propios = (def.pais === 'general' && (datosPais.valoresGenerales || {})[clave]) || {};
      const escala = (def.pais === 'general' && datosPais.escalaMontos) || 1;
      const porDefecto = () => Object.fromEntries(def.campos.map(c => [c.id, propios[c.id] != null ? propios[c.id] : c.tipo === 'dinero' && typeof c.valor === 'number' ? Math.round(c.valor * escala * 100) / 100 : c.valor]));
      let escenarios = [Object.assign(porDefecto(), leer(claveValores, {}))];
      try {
        const pre = JSON.parse(sessionStorage.getItem('calc:prellenar') || 'null');
        if (pre && pre.clave === clave) { Object.assign(escenarios[0], pre.valores); sessionStorage.removeItem('calc:prellenar'); }
      } catch (e) {}
      let vista = 'local', cotizaciones = null, dolarManual = null;

      const fuente = def.fuentes || [];
      const fecha = def.actualizado ? new Date(def.actualizado + 'T12:00:00').toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' }) : '';

      const guiaFija = document.getElementById('guia');
      const relacionadas = (document.getElementById('relacionadas') || { outerHTML: '' }).outerHTML;
      /* Las guías de las calculadoras generales tienen sus ejemplos en pesos argentinos */
      const enPesos = def.pais === 'general' && paisId !== 'ar' && guiaFija && /(^|[^S])\$ ?\d/.test(guiaFija.textContent);
      const video = (document.getElementById('video') || { outerHTML: '' }).outerHTML;
      const guia = guiaFija ? (enPesos ? '<p class="aviso">Los ejemplos de abajo están en pesos argentinos. Las cuentas son las mismas en cualquier moneda.</p>' : '') + guiaFija.outerHTML : '';
      body.innerHTML = Calc.cabecera(raiz) + `
      <main class="envoltura">
        <section class="calc-cab">
          <div class="migas"><a href="${raiz}index.html">Inicio</a> › ${def.provincia ? `<a href="${raiz}${pais.zonas.url}">${pais.zonas.nombre}</a> › <a href="${raiz}${def.pais}/${def.provincia.id}/index.html">${def.provincia.nombre}</a>` : `<a href="${raiz}index.html#cat-${def.cat}">${cat.nombre}</a>` + (def.pais === 'general' ? '' : ' › ' + pais.nombre)}</div>
          <h1>${def.titulo}</h1>
          <p>${def.desc}</p>
          ${fecha ? `<div class="sello">Valores actualizados al ${fecha}</div>` : ''}
        </section>
        ${conDolar ? `<div class="moneda-ver" id="ver-moneda" role="group" aria-label="Ver montos en"></div>` : ''}
        <div class="escenarios" id="escenarios" style="margin-top:12px"></div>
        <div id="diferencia"></div>
        <div class="acciones">
          <button type="button" id="comparar">¿Y si…? Comparar con otro escenario</button>
          <button type="button" class="sec" id="copiar">Copiar resultado</button>
          <button type="button" class="sec" id="reiniciar">Volver a los valores iniciales</button>
        </div>
        ${def.ayuda ? `<section class="fuente"><strong>Cómo se calcula.</strong> ${def.ayuda}</section>` : ''}
        ${fuente.length ? `<section class="fuente"><strong>${def.fuentesTitulo || (def.provincia ? 'Fuentes' : 'Fuentes oficiales')}:</strong> ${fuente.map(f => `<a href="${f.url}" rel="noopener" target="_blank">${f.t}</a>`).join(' · ')}${fecha ? `. Última revisión: ${fecha}.` : ''}</section>` : ''}
        ${video}
        ${guia}
        ${relacionadas}
      </main>` + Calc.pie(def.cat);
      Calc.conectarPais();

      const cont = document.getElementById('escenarios');
      const $ = id => document.getElementById(id);

      const convertir = (n) => {
        if (vista === 'local') return { n, f: 'dinero' };
        const tasa = vista === 'manual' ? dolarManual : (cotizaciones && cotizaciones[vista] && cotizaciones[vista].venta);
        if (!tasa) return { n, f: 'dinero' };
        return { n: n / tasa, f: 'usd' };
      };
      const mostrar = (v, f) => {
        if (f === 'dinero') { const c = convertir(v); return Calc.fmt(c.n, c.f, paisId); }
        return Calc.fmt(v, f, paisId);
      };

      function campoHTML(c, i, valores) {
        const id = `e${i}-${c.id}`, v = valores[c.id];
        let control;
        if (c.tipo === 'opciones' && c.opciones.length <= 4) {
          control = `<div class="segmentos" role="group" aria-label="${c.label}">${c.opciones.map(([val, txt]) =>
            `<button type="button" data-campo="${c.id}" data-valor="${esc(val)}" aria-pressed="${String(val) === String(v)}">${txt}</button>`).join('')}</div>`;
        } else if (c.tipo === 'opciones') {
          control = `<select id="${id}" data-campo="${c.id}">${c.opciones.map(([val, txt]) => `<option value="${esc(val)}" ${String(val) === String(v) ? 'selected' : ''}>${txt}</option>`).join('')}</select>`;
        } else if (c.tipo === 'fecha' || c.tipo === 'hora') {
          control = `<input id="${id}" type="${c.tipo === 'fecha' ? 'date' : 'time'}" data-campo="${c.id}" value="${esc(v || '')}">`;
        } else if (c.tipo === 'texto') {
          control = `<input id="${id}" type="text" autocomplete="off" data-campo="${c.id}" value="${esc(v ?? '')}" placeholder="${c.ph || ''}">`;
        } else {
          const mostrarV = c.tipo === 'dinero' && typeof v === 'number' ? v.toLocaleString(pais.locale, { maximumFractionDigits: 2 }) : (v ?? '');
          control = `<input id="${id}" type="text" inputmode="decimal" autocomplete="off" data-campo="${c.id}" value="${esc(mostrarV)}" placeholder="${c.ph || ''}">`;
        }
        const etiqueta = c.tipo === 'opciones' && c.opciones.length <= 4 ? `<label>${c.label}</label>` : `<label for="${id}">${c.label}${c.tipo === 'dinero' ? ` (${pais.moneda})` : c.tipo === 'pct' ? ' (%)' : c.u ? ` (${c.u})` : ''}</label>`;
        return `<div class="campo">${etiqueta}${control}${c.nota ? `<small>${c.nota}</small>` : ''}</div>`;
      }

      function valoresNum(valores) {
        const out = {};
        def.campos.forEach(c => {
          const v = valores[c.id];
          if (c.tipo === 'opciones') { const o = c.opciones.find(([val]) => String(val) === String(v)); out[c.id] = o ? o[0] : c.opciones[0][0]; }
          else if (/^(fecha|hora|texto)$/.test(c.tipo)) out[c.id] = v == null ? '' : String(v);
          else out[c.id] = Calc.leerNumero(v);
        });
        return out;
      }

      /* Comparación con las demás provincias: barras ordenadas, la actual resaltada */
      let rankingAbierto = false;
      function rankingHTML(k) {
        const filas = k.filas.slice().sort((a, b) => b.v - a.v), max = filas[0] ? filas[0].v : 0;
        return `<details class="comparar" ${rankingAbierto ? 'open' : ''}><summary>${k.titulo}</summary><ol class="ranking">${filas.map(x =>
          `<li class="${x.id === k.actual ? 'yo' : ''}">${x.url ? `<a href="${raiz}${x.url}">${x.l}</a>` : `<em>${x.l}</em>`}<i><b style="width:${max ? (x.v / max * 100).toFixed(1) : 0}%"></b></i><span>${mostrar(x.v, k.f || 'dinero')}</span></li>`).join('')}</ol>${k.nota ? `<p class="aviso">${k.nota}</p>` : ''}</details>`;
      }

      function resultadoHTML(res) {
        if (!res || res.error) return `<div class="resultado"><p style="margin:0">${res ? res.error : 'Completá los datos para ver el resultado.'}</p></div>`;
        const p = res.principal;
        const u = r => r.u ? ' ' + r.u : '';
        let h = `<div class="resultado" aria-live="polite"><div class="principal-l">${p.l}</div><div class="principal">${mostrar(p.v, p.f || 'dinero')}${u(p)}</div>`;
        if (res.filas) h += `<ul class="filas">${res.filas.map(r => `<li><span>${r.l}</span><span${r.f === 'texto' ? '' : ' class="num"'}>${mostrar(r.v, r.f || 'dinero')}${u(r)}</span></li>`).join('')}</ul>`;
        if (res.barra) {
          const tot = res.barra.reduce((a, b) => a + Math.max(0, b.v), 0) || 1;
          h += `<div class="barra">${res.barra.map(b => `<i style="width:${(Math.max(0, b.v) / tot * 100).toFixed(2)}%;background:${b.c}"></i>`).join('')}</div>
                <div class="leyenda">${res.barra.map(b => `<span><b style="background:${b.c}"></b>${b.l} ${(Math.max(0, b.v) / tot * 100).toFixed(0)}%</span>`).join('')}</div>`;
        }
        h += `</div>`;
        if (res.ranking) h += rankingHTML(res.ranking);
        if (res.html) h += res.html;
        if (res.explicacion && res.explicacion.length) h += `<div class="explicacion">${res.explicacion.map(t => `<p>${t}</p>`).join('')}</div>`;
        return h;
      }

      const calcular = (i) => {
        try { return def.calcular(valoresNum(escenarios[i]), { pais: paisId, fmt: mostrar, datos: Calc.paises[paisId] }); }
        catch (e) { console.error(e); return { error: 'Revisá los datos ingresados.' }; }
      };

      function pintarResultado(i) {
        const r = calcular(i);
        const caja = $('res-' + i);
        if (caja) caja.innerHTML = resultadoHTML(r);
        return r;
      }

      function pintarDiferencia() {
        const caja = $('diferencia');
        if (escenarios.length < 2) { caja.innerHTML = ''; return; }
        const a = calcular(0), b = calcular(1);
        if (!a || !b || a.error || b.error || typeof a.principal.v !== 'number' || typeof b.principal.v !== 'number') { caja.innerHTML = ''; return; }
        const d = b.principal.v - a.principal.v;
        const f = a.principal.f || 'dinero';
        const pct = a.principal.v ? (d / Math.abs(a.principal.v)) * 100 : null;
        caja.innerHTML = `<div class="diferencia">${d === 0 ? `Los dos escenarios dan <strong>el mismo resultado</strong>.` :
          `En el escenario B, el resultado (${a.principal.l.replace(/ ·.*/, '')}) da <strong>${mostrar(Math.abs(d), f)}${a.principal.u ? ' ' + a.principal.u : ''} ${d > 0 ? 'más' : 'menos'}</strong> que en el A${pct != null && f !== 'pct' ? ` (${d > 0 ? '+' : '−'}${Math.abs(pct).toLocaleString('es-AR', { maximumFractionDigits: 1 })} %)` : ''}.`}</div>`;
      }

      function pintar() {
        cont.innerHTML = escenarios.map((vals, i) => `
          <section class="escenario" data-i="${i}" aria-label="Escenario ${'AB'[i]}">
            ${escenarios.length > 1 ? `<header><h2>Escenario ${'AB'[i]}</h2>${i ? `<button type="button" class="sec" data-quitar="${i}">Quitar</button>` : ''}</header>` : ''}
            <form class="campos" onsubmit="return false">${def.campos.map(c => campoHTML(c, i, vals)).join('')}</form>
            <div id="res-${i}"></div>
          </section>`).join('');
        escenarios.forEach((_, i) => pintarResultado(i));
        pintarDiferencia();
        $('comparar').textContent = escenarios.length > 1 ? 'Quitar la comparación' : '¿Y si…? Comparar con otro escenario';
      }

      function actualizar(i) {
        if (i === 0) guardar(claveValores, escenarios[0]);
        pintarResultado(i);
        pintarDiferencia();
      }

      cont.addEventListener('input', e => {
        const t = e.target, i = +t.closest('.escenario').dataset.i;
        if (!t.dataset.campo) return;
        escenarios[i][t.dataset.campo] = t.value;
        actualizar(i);
      });
      cont.addEventListener('change', e => {
        const t = e.target;
        if (t.tagName === 'SELECT' && t.dataset.campo) {
          const i = +t.closest('.escenario').dataset.i;
          escenarios[i][t.dataset.campo] = t.value; actualizar(i);
        }
      });
      cont.addEventListener('toggle', e => { if (e.target.classList.contains('comparar')) rankingAbierto = e.target.open; }, true);
      cont.addEventListener('focusout', e => {
        const t = e.target, c = def.campos.find(x => x.id === t.dataset.campo);
        if (c && c.tipo === 'dinero') { const n = Calc.leerNumero(t.value); if (isFinite(n)) t.value = n.toLocaleString(pais.locale, { maximumFractionDigits: 2 }); }
      });
      cont.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.quitar) { escenarios.splice(+b.dataset.quitar, 1); pintar(); return; }
        if (b.dataset.campo) {
          const i = +b.closest('.escenario').dataset.i;
          escenarios[i][b.dataset.campo] = b.dataset.valor;
          b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
          actualizar(i);
        }
      });
      $('comparar').addEventListener('click', () => {
        if (escenarios.length > 1) escenarios = [escenarios[0]];
        else escenarios.push(Object.assign({}, escenarios[0]));
        pintar();
        if (escenarios.length > 1) cont.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
      $('reiniciar').addEventListener('click', () => { escenarios = [porDefecto()]; guardar(claveValores, {}); pintar(); });
      $('copiar').addEventListener('click', async () => {
        const r = calcular(0); if (!r || r.error) return;
        const txt = [def.titulo, r.principal.l + ': ' + mostrar(r.principal.v, r.principal.f || 'dinero')]
          .concat((r.filas || []).map(f => f.l + ': ' + mostrar(f.v, f.f || 'dinero') + (f.u ? ' ' + f.u : ''))).join('\n')
          .replace(/&nbsp;/g, ' ');
        try { await navigator.clipboard.writeText(txt); $('copiar').textContent = '¡Copiado!'; }
        catch (e) { $('copiar').textContent = 'No se pudo copiar'; }
        setTimeout(() => { $('copiar').textContent = 'Copiar resultado'; }, 2000);
      });

      /* Ver en dólares */
      if (conDolar) {
        const caja = $('ver-moneda');
        const pintarMoneda = () => {
          const ops = [['local', dolar.local]];
          if (cotizaciones) dolar.tipos.forEach(([k, t]) => { if (cotizaciones[k]) ops.push([k, t]); });
          else ops.push(['manual', 'Dólar']);
          caja.innerHTML = `<span>Ver montos en:</span>${ops.map(([k, t]) => `<button type="button" data-vista="${k}" aria-pressed="${vista === k}">${t}</button>`).join('')}
            ${vista !== 'local' && cotizaciones && cotizaciones[vista] ? `<span>a ${Calc.fmt(cotizaciones[vista].venta, 'dinero', paisId)} por dólar (venta)</span>` : ''}
            ${vista === 'manual' ? `<label style="display:flex;gap:6px;align-items:center">Cotización <input id="dolar-manual" type="text" inputmode="decimal" style="width:130px;min-height:36px" value="${dolarManual ? dolarManual.toLocaleString(pais.locale) : ''}" placeholder="ej. ${dolar.ejemplo}"></label>` : ''}`;
        };
        caja.addEventListener('click', e => {
          const b = e.target.closest('button[data-vista]'); if (!b) return;
          vista = b.dataset.vista; pintarMoneda(); escenarios.forEach((_, i) => pintarResultado(i)); pintarDiferencia();
        });
        caja.addEventListener('input', e => {
          if (e.target.id !== 'dolar-manual') return;
          dolarManual = Calc.leerNumero(e.target.value) || null;
          escenarios.forEach((_, i) => pintarResultado(i)); pintarDiferencia();
        });
        pintarMoneda();
        Calc.cargarDolar(paisId).then(c => { if (c && Object.keys(c).length) { cotizaciones = c; pintarMoneda(); escenarios.forEach((_, i) => pintarResultado(i)); pintarDiferencia(); } });
      }

      pintar();
      /* Datos en vivo: la calculadora los trae y después se vuelve a pintar el resultado */
      if (def.cargar) def.cargar().then(() => { escenarios.forEach((_, i) => pintarResultado(i)); pintarDiferencia(); });
    },

    /* ---------- "Preguntale a la calculadora" ---------- */
    analizarTexto(texto) {
      const t = ' ' + texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') + ' ';
      const palabras = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6 };
      const h = { texto: t, montos: [], pct: null, meses: null, anios: null, dias: null, hijos: 0, conyuge: /casad|conyuge|espos[ao]|pareja/.test(t) };
      const re = /(\d[\d.,]*)\s*(millones|millon|palos?|mill|m(?![a-z])|mil|lucas?|k(?![a-z]))?\s*(%|por ?ciento|cuotas?|meses|mes(?![a-z])|anos?|dias?|hij[oa]s?)?/g;
      let m;
      while ((m = re.exec(t))) {
        let n = Calc.leerNumero(m[1]);
        if (!isFinite(n)) continue;
        const suf = m[2] || '', unidad = m[3] || '';
        if (/^(millones|millon|palos?|mill|m)$/.test(suf)) n *= 1e6;
        else if (/^(mil|lucas?|k)$/.test(suf)) n *= 1e3;
        if (/%|ciento/.test(unidad)) h.pct = n;
        else if (/cuota|mes/.test(unidad)) h.meses = n;
        else if (/ano/.test(unidad)) h.anios = n;
        else if (/dia/.test(unidad)) h.dias = n;
        else if (/hij/.test(unidad)) h.hijos = n;
        else h.montos.push(n);
        if (m[0].length === 0) re.lastIndex++;
      }
      const hp = t.match(/\b(un|una|dos|tres|cuatro|cinco|seis)\s+hij/);
      if (hp) h.hijos = palabras[hp[1]];
      if (/por mes|mensual|al mes|x mes/.test(t)) h.mensual = true;
      return h;
    },
    interpretar(texto) {
      const h = Calc.analizarTexto(texto);
      const pais = Calc.paisActual();
      const candidatas = Calc.orden.map(k => Calc.defs[k])
        .filter(d => (d.pais === pais || d.pais === 'general') && d.claves && d.claves.some(r => r.test(h.texto)));
      if (!candidatas.length) return null;
      const d = candidatas.sort((a, b) => (b.prioridad || 0) - (a.prioridad || 0))[0];
      const valores = d.desdeTexto ? d.desdeTexto(h) : {};
      Object.keys(valores).forEach(k => valores[k] === undefined && delete valores[k]);
      return { def: d, valores };
    },

    /* ---------- Portada ---------- */
    portada() {
      const raiz = './';
      const paisId = Calc.paisActual(), pais = Calc.pais(paisId);
      const perfil = leer('perfil', []);
      const datos = Calc.paises[paisId] || {};
      const visibles = Calc.orden.map(k => Calc.defs[k]).filter(d => (d.pais === paisId || d.pais === 'general') && !d.provincia);
      const provinciales = Calc.orden.filter(k => Calc.defs[k].provincia && Calc.defs[k].pais === paisId).length;
      const tarjeta = d => {
        const c = CATEGORIAS[d.cat] || CATEGORIAS.utiles;
        return `<a class="tarjeta" href="${Calc.url(d.clave, raiz)}"><span class="chip" style="background:${c.color}">${c.nombre}</span><h3>${d.titulo}</h3><p>${d.corto || d.desc}</p></a>`;
      };
      const grupos = Object.keys(CATEGORIAS).map(cat => {
        const ds = visibles.filter(d => d.cat === cat);
        return ds.length ? `<div class="grupo" id="cat-${cat}"><h2>${CATEGORIAS[cat].nombre}<small>${ds.length} calculadora${ds.length > 1 ? 's' : ''}</small></h2><div class="tarjetas">${ds.map(tarjeta).join('')}</div></div>` : '';
      }).join('');

      let tablero = '';
      if (perfil.length && datos.perfiles) {
        const claves = [...new Set(perfil.flatMap(p => (datos.perfiles[p] || {}).calcs || []))].filter(k => Calc.defs[k]);
        const venc = Calc.proximosVencimientos(paisId, perfil).slice(0, 3);
        tablero = `<section class="seccion" style="padding-bottom:0"><div class="envoltura">
          <h2>Tu tablero</h2>
          <p class="aviso">Armado según tu perfil: ${perfil.map(p => (datos.perfiles[p] || {}).nombre || p).join(', ')}. <a href="perfil.html">Cambiar perfil</a></p>
          ${venc.length ? `<ul class="vencimientos" style="margin-bottom:16px">${venc.map(Calc.vencimientoHTML).join('')}</ul>` : ''}
          <div class="tarjetas">${claves.map(k => tarjeta(Calc.defs[k])).join('')}</div>
        </div></section>`;
      }

      const chips = Object.keys(CATEGORIAS).filter(cat => visibles.some(d => d.cat === cat))
        .map(cat => `<a href="#cat-${cat}">${CATEGORIAS[cat].nombre}</a>`).join('');
      const articulos = (document.getElementById('articulos') || { outerHTML: '' }).outerHTML;

      const mapa = (Calc.seccionMapa || {})[paisId], zonas = (Calc.zonas || {})[paisId];
      const ejemplos = datos.ejemplos || ['préstamo de 1 millón en 12 cuotas al 60%', 'ahorro 100 mil por mes durante 5 años al 30%'];
      document.body.innerHTML = Calc.cabecera(raiz) + `<main>
      <section class="portada"><div class="envoltura">
        <div>
          ${Calc.BIENVENIDA}
          ${perfil.length ? '' : `<p><a href="perfil.html">Armá tu perfil</a> y te mostramos solo lo que te sirve, con tus próximos vencimientos.</p>`}
        </div>
        <div class="preguntar">
          <label for="pregunta">Preguntale a la calculadora</label>
          <form id="form-pregunta"><input id="pregunta" type="search" placeholder="Ej.: ${esc(ejemplos[0])}" autocomplete="off"><button type="submit">Calcular</button></form>
          <div class="respuesta" id="respuesta" role="status"></div>
          <div class="ej">${ejemplos.map(e => `<button type="button" data-ej="${esc(e)}">${esc(e)}</button>`).join('')}</div>
        </div>
      </div></section>
      ${tablero}
      ${mapa ? mapa.html(raiz) : ''}
      <section class="seccion" id="todas"><div class="envoltura">
        <div class="filtro"><label for="filtro">Buscar entre las ${visibles.length} calculadoras generales${provinciales ? ` (y ${provinciales} ${pais.zonas.adjetivo})` : ''}</label><input id="filtro" type="search" placeholder="Ej.: IMC, indemnización, regla de tres, pintura…" autocomplete="off"></div>
        <nav class="chips" id="categorias" aria-label="Categorías">${chips}</nav>
        <p class="aviso" id="res-prov" hidden></p>
        <div id="grupos">${grupos}</div><p id="sin-res" class="aviso" hidden>No hay calculadoras con ese nombre. Probá con otra palabra.</p>
        <p class="aviso">Mostrando calculadoras para ${pais.nombre}. Las de finanzas personales sirven en cualquier país.</p>
      </div></section>
      ${articulos}</main>` + Calc.pie();
      Calc.conectarPais();
      /* El listado se arma recién acá: si la dirección trae #todas o #cat-…, hay que ir a mano */
      const destino = location.hash && document.getElementById(location.hash.slice(1));
      if (destino) destino.scrollIntoView();
      if (mapa) mapa.montar(raiz);

      const responder = (texto) => {
        const r = Calc.interpretar(texto), out = document.getElementById('respuesta');
        if (!r) { out.textContent = `No entendí bien. Probá nombrando el tema: ${datos.temas || 'IVA, sueldo, préstamo, plazo fijo'}…`; return; }
        out.textContent = 'Te llevo a: ' + r.def.titulo + '…';
        try { sessionStorage.setItem('calc:prellenar', JSON.stringify({ clave: r.def.clave, valores: r.valores })); } catch (e) {}
        location.href = Calc.url(r.def.clave, raiz);
      };
      const normal = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      document.getElementById('filtro').addEventListener('input', e => {
        const q = normal(e.target.value.trim());
        let total = 0;
        document.querySelectorAll('#grupos .grupo').forEach(g => {
          let n = 0;
          g.querySelectorAll('.tarjeta').forEach(t => { const ok = !q || normal(t.textContent).includes(q); t.hidden = !ok; if (ok) n++; });
          g.hidden = !n; total += n;
        });
        document.getElementById('categorias').hidden = !!q;
        const prov = q.length > 2 && zonas ? zonas.lista.filter(p => normal(p.nombre).includes(q)) : [];
        const caja = document.getElementById('res-prov');
        caja.hidden = !prov.length;
        caja.innerHTML = prov.map(p => `<a href="${raiz}${paisId}/${p.id}/index.html">Ver las calculadoras de ${p.nombre}</a>`).join(' · ');
        document.getElementById('sin-res').hidden = total > 0 || prov.length > 0;
      });
      document.getElementById('form-pregunta').addEventListener('submit', e => { e.preventDefault(); const v = document.getElementById('pregunta').value.trim(); if (v) responder(v); });
      document.querySelector('.ej').addEventListener('click', e => { const b = e.target.closest('button[data-ej]'); if (b) { document.getElementById('pregunta').value = b.dataset.ej; responder(b.dataset.ej); } });
    },

    /* ---------- Perfil y vencimientos ---------- */
    proximosVencimientos(paisId, perfil) {
      const datos = Calc.paises[paisId];
      if (!datos || !datos.vencimientos) return [];
      const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
      return datos.vencimientos.filter(v => v.perfiles.some(p => perfil.includes(p)))
        .map(v => ({ ...v, fecha: v.proxima(hoy) }))
        .sort((a, b) => (a.fecha ? a.fecha.getTime() : Infinity) - (b.fecha ? b.fecha.getTime() : Infinity));
    },
    vencimientoHTML(v) {
      const f = v.fecha ? v.fecha.toLocaleDateString('es-AR', { day: 'numeric', month: 'short' }) : (v.cuando || 'Cada mes');
      return `<li><time>${f}</time><div><strong>${v.titulo}</strong><small>${v.detalle}</small></div></li>`;
    },
    paginaPerfil() {
      const raiz = './';
      const paisId = Calc.paisActual(), datos = Calc.paises[paisId] || {};
      let perfil = leer('perfil', []);
      const perfiles = datos.perfiles || {};
      document.body.innerHTML = Calc.cabecera(raiz) + `
      <main class="envoltura">
        <section class="calc-cab"><h1>Mi perfil</h1>
          <p>Marcá lo que sos y armamos tu tablero: las calculadoras que te sirven y tus próximos vencimientos. Se guarda solo en este navegador, no se envía a ningún lado.</p></section>
        <form class="perfiles" id="perfiles">${Object.entries(perfiles).map(([k, p]) =>
          `<label><input type="checkbox" id="perfil-${k}" value="${k}" ${perfil.includes(k) ? 'checked' : ''}>${p.nombre}</label>`).join('')}</form>
        <section class="seccion"><h2>Tus próximos vencimientos</h2><div id="venc"></div>
          <p class="aviso" style="margin-top:10px">${datos.notaVencimientos || 'Fechas generales: confirmalas en el organismo oficial.'}</p></section>
        <section><h2>Tus calculadoras</h2><div class="tarjetas" id="mis-calcs"></div></section>
      </main>` + Calc.pie();
      Calc.conectarPais();
      const pintar = () => {
        const venc = Calc.proximosVencimientos(paisId, perfil);
        document.getElementById('venc').innerHTML = perfil.length
          ? (venc.length ? `<ul class="vencimientos">${venc.map(Calc.vencimientoHTML).join('')}</ul>` : '<p>No hay vencimientos para este perfil.</p>')
          : '<p>Elegí al menos un perfil arriba.</p>';
        const claves = [...new Set(perfil.flatMap(p => (perfiles[p] || {}).calcs || []))].filter(k => Calc.defs[k]);
        document.getElementById('mis-calcs').innerHTML = claves.map(k => {
          const d = Calc.defs[k], c = CATEGORIAS[d.cat];
          return `<a class="tarjeta" href="${Calc.url(k, raiz)}"><span class="chip" style="background:${c.color}">${c.nombre}</span><h3>${d.titulo}</h3><p>${d.corto || d.desc}</p></a>`;
        }).join('') || '<p class="aviso">Todavía no elegiste un perfil.</p>';
      };
      document.getElementById('perfiles').addEventListener('change', () => {
        perfil = [...document.querySelectorAll('#perfiles input:checked')].map(i => i.value);
        guardar('perfil', perfil); pintar();
      });
      pintar();
    }
  };

  window.Calc = Calc;
})();
