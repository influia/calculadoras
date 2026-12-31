/* Páginas de El Salvador (sv/). Tiene portada propia, como México, y suma las calculadoras generales. */
'use strict';
const BASE_SV = 'paises/sv.js', DEPTOS = 'paises/sv-departamentos.js';
const ARCHIVOS = [BASE_SV, 'paises/sv-trabajo.js', 'paises/sv-pension.js', 'paises/sv-impuestos.js', 'paises/sv-negocios.js', 'paises/sv-finanzas.js', 'paises/sv-vida.js', DEPTOS];
const MAPA = ['paises/sv-mapa.js', 'mapa.js', 'paises/sv-departamentos-ui.js'];

function generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc }) {
  const GUIA = require('./guias-elsalvador.js')(C), defs = C.orden.map(k => C.defs[k]).filter(d => d.pais === 'sv');
  const salir = o => { escribir(o.ruta, pagina({ pais: 'sv', ...o, titulo: o.titulo + ' | Todacuenta' })); urls.push(BASE + o.ruta.replace(/(^|\/)index\.html$/, '$1')); };
  const enSV = t => /salvador/i.test(t) || t.length > 48 ? t : t + ' en El Salvador';
  for (const d of defs) {
    const g = GUIA.guia(d), ruta = d.clave + '.html', desc = sinHtml(d.desc), tema = defs.filter(o => o.cat === d.cat), i = tema.indexOf(d), otras = tema.slice(i + 1).concat(tema.slice(0, i)).slice(0, 4);
    salir({ ruta, raiz: '../', desc, titulo: enSV(d.titulo), scripts: d._archivo === BASE_SV ? [BASE_SV] : [BASE_SV, d._archivo], llamada: 'Calc.montar()', cat: d.cat, extraHead: migasLD([['Inicio', 'sv/'], [d.titulo, ruta]]) + faqLD(g), atributos: ` data-calc="${d.clave}" data-raiz="../"`,
      cuerpo: `<main class="envoltura"><h1>${esc(d.titulo)}</h1><p>${esc(desc)}</p>${guiaHTML(g)}<section class="relacionadas" id="relacionadas"><h2>También te puede servir</h2><div class="tarjetas">${otras.map(o => tarjetaCalc(o, '../')).join('')}</div></section></main>` });
  }
  GUIA.conferir();
  salir({ ruta: 'sv/departamentos.html', raiz: '../', scripts: [...ARCHIVOS, ...MAPA], llamada: 'Calc.paginaDepartamentosSv()', cat: 'hogar', titulo: 'El Salvador por departamento: ingresos, empleo y remesas',
    desc: 'Toca tu departamento en el mapa de El Salvador y mira cuánto ganan los hogares, la pobreza, el desempleo y cuántos reciben remesas.',
    extraHead: migasLD([['Inicio', 'sv/'], ['Departamentos', 'sv/departamentos.html']]), cuerpo: `<main class="envoltura"><h1>El Salvador por departamento</h1>${GUIA.mapa()}</main>` });
  /* Secciones especiales con el informe de cada mes de la Superintendencia (assets/datos/sv-tasas.json) */
  const BANCOS = require('./bancos-sv-paginas.js')({ esc, tarjetas: l => l.map(k => tarjetaCalc(C.defs['sv/' + k], '../')).join('') });
  salir({ ruta: 'sv/donde-rinde-mas.html', raiz: '../', atributos: ' data-raiz="../"', scripts: [BASE_SV, 'rinde-ui.js'], llamada: "Calc.paginaRinde('sv')", cat: 'finanzas', titulo: 'Qué banco paga más en El Salvador: plazo fijo y ahorro',
    desc: 'Compara lo que pagan los bancos de El Salvador en depósitos a plazo y cuentas de ahorro para tu monto, con las tasas de cada mes de la Superintendencia.',
    extraHead: migasLD([['Inicio', 'sv/'], ['Dónde rinde más', 'sv/donde-rinde-mas.html']]) + faqLD(BANCOS.rinde), cuerpo: BANCOS.rinde.html });
  salir({ ruta: 'sv/que-banco-cobra-menos.html', raiz: '../', atributos: ' data-raiz="../"', scripts: [BASE_SV, 'paises/sv-prestamos-ui.js'], llamada: 'Calc.paginaCobraSV()', cat: 'finanzas', titulo: 'Qué banco cobra menos en El Salvador: préstamos y tarjetas',
    desc: 'Hasta cuánto te puede cobrar cada banco de El Salvador en un préstamo personal, para casa o en la tarjeta de crédito, con las tasas oficiales de cada mes.',
    extraHead: migasLD([['Inicio', 'sv/'], ['Qué banco cobra menos', 'sv/que-banco-cobra-menos.html']]) + faqLD(BANCOS.cobra), cuerpo: BANCOS.cobra.html });
  C._paisPagina = 'sv'; C.elegirPais('sv');
  const grupos = Object.keys(C.CATEGORIAS).map(k => { const ds = defs.filter(d => d.cat === k); return ds.length ? `<details class="grupo">${C.tituloGrupo(k, ds.length)}<ul>${ds.map(d => `<li><a href="${d.id}.html">${esc(d.titulo)}</a></li>`).join('')}</ul></details>` : ''; }).join('');
  const bienvenida = C.bienvenida();
  salir({ ruta: 'sv/index.html', raiz: '../', scripts: [...ARCHIVOS, ...MAPA, ...GENERALES], llamada: "Calc.fijarPais('sv'); Calc.portada()", atributos: ' data-raiz="../"', titulo: `${defs.length} calculadoras de El Salvador`,
    desc: `${defs.length} calculadoras gratis para El Salvador: salario neto, renta, aguinaldo, Quincena 25, indemnización, AFP, IVA, FSV, luz y gas. Con fuente y fecha.`,
    extraHead: ld({ '@type': 'WebPage', name: 'Todacuenta El Salvador', url: BASE + 'sv/', inLanguage: 'es-SV' }),
    cuerpo: `<main><section class="portada"><div class="envoltura"><div>${bienvenida}</div></div></section><section class="seccion"><div class="envoltura"><p><a href="donde-rinde-mas.html">Qué banco paga más por tu dinero</a></p><p><a href="que-banco-cobra-menos.html">Qué banco cobra menos</a></p><p><a href="departamentos.html">El Salvador por departamento: ingresos, empleo y remesas</a></p><div class="grupos">${grupos}</div></div></section></main>` });
  salir({ ruta: 'sv/perfil.html', raiz: '../', scripts: [...ARCHIVOS, ...GENERALES], llamada: "Calc.fijarPais('sv'); Calc.paginaPerfil()", atributos: ' data-raiz="../"', titulo: 'Mi perfil', desc: 'Arma tu panel con las calculadoras de El Salvador que te sirven y tus próximos vencimientos.', cuerpo: '<main class="envoltura"><h1>Mi perfil</h1></main>' });
  return defs.length;
}
module.exports = { ARCHIVOS, generar };
