/* Páginas de Venezuela (ve/). Tiene portada propia, como México, y suma las calculadoras generales. */
'use strict';
const BASE_VE = 'paises/ve.js';
const ARCHIVOS = [BASE_VE, 'paises/ve-trabajo.js', 'paises/ve-ivss.js', 'paises/ve-impuestos.js', 'paises/ve-negocios.js', 'paises/ve-finanzas.js', 'paises/ve-vida.js', 'paises/ve-estados.js'];
const MAPA = ['paises/ve-mapa.js', 'mapa.js', 'paises/ve-estados-ui.js'];

function generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc }) {
  const GUIA = require('./guias-venezuela.js')(C), defs = C.orden.map(k => C.defs[k]).filter(d => d.pais === 've');
  const salir = o => { escribir(o.ruta, pagina({ pais: 've', ...o, titulo: o.titulo + ' | Todacuenta' })); urls.push(BASE + o.ruta.replace(/(^|\/)index\.html$/, '$1')); };
  const enVenezuela = t => /venezuela|caracas|\bBCV\b|\bIVSS\b|\bISLR\b|\bRIF\b|\bIGTF\b|bol[ií]vares|\bUVC\b|cestaticket|pago m[oó]vil/i.test(t) ? t : t + ' en Venezuela';
  for (const d of defs) {
    const g = GUIA.guia(d), ruta = d.clave + '.html', desc = sinHtml(d.desc), tema = defs.filter(o => o.cat === d.cat), i = tema.indexOf(d), otras = tema.slice(i + 1).concat(tema.slice(0, i)).slice(0, 4);
    salir({ ruta, raiz: '../', desc, titulo: enVenezuela(d.titulo), scripts: d._archivo === BASE_VE ? [BASE_VE] : [BASE_VE, d._archivo], llamada: 'Calc.montar()', cat: d.cat, extraHead: migasLD([['Inicio', 've/'], [d.titulo, ruta]]) + faqLD(g), atributos: ` data-calc="${d.clave}" data-raiz="../"`,
      cuerpo: `<main class="envoltura"><h1>${esc(d.titulo)}</h1><p>${esc(desc)}</p>${guiaHTML(g)}<section class="relacionadas" id="relacionadas"><h2>También te puede servir</h2><div class="tarjetas">${otras.map(o => tarjetaCalc(o, '../')).join('')}</div></section></main>` });
  }
  GUIA.conferir();
  salir({ ruta: 've/estados.html', raiz: '../', scripts: [...ARCHIVOS, ...MAPA], llamada: 'Calc.paginaEstadosVe()', cat: 'hogar', titulo: 'Venezuela por estado: mapa de población, superficie y distancias',
    desc: 'Toca tu estado en el mapa de Venezuela y mira la población, la superficie, la capital y la distancia por carretera a Caracas.',
    extraHead: migasLD([['Inicio', 've/'], ['Estados', 've/estados.html']]), cuerpo: `<main class="envoltura"><h1>Venezuela por estado</h1>${GUIA.mapa()}</main>` });
  /* Secciones especiales */
  const tarjetas = l => l.map(k => tarjetaCalc(C.defs['ve/' + k], '../')).join('');
  const DOLAR = require('./dolar-ve-pagina.js')({ esc, tarjetas: tarjetas(['pagar-en-dolares-o-bolivares', 'vender-dolares', 'vuelto', 'salario-en-dolares']) });
  salir({ ruta: 've/dolar.html', raiz: '../', scripts: [BASE_VE, 'dolar-pais-ui.js'], llamada: "Calc.paginaDolarPais('ve')", cat: 'finanzas', titulo: 'Dólar hoy en Venezuela: BCV y paralelo',
    desc: 'El dólar del BCV y el paralelo de hoy, la distancia entre los dos, con qué tasa te están cobrando y cuánto valía cualquier día desde 2023.',
    extraHead: migasLD([['Inicio', 've/'], ['Dólar', 've/dolar.html']]) + faqLD(DOLAR), cuerpo: DOLAR.html });
  const INFLACION = require('./inflacion-ve-pagina.js')({ esc, tarjetas: tarjetas(['aumento-de-sueldo', 'canasta-alimentaria', 'salario-contra-dolar', 'inflacion-entre-meses']) });
  salir({ ruta: 've/inflacion.html', raiz: '../', scripts: [BASE_VE, 'paises/ve-inflacion-ui.js'], llamada: 'Calc.paginaInflacionVe()', cat: 'finanzas', titulo: 'Inflación en Venezuela: ¿cuánto perdió tu sueldo?',
    desc: 'Compara tu sueldo con los precios y con el dólar, mira cuánta comida paga tu ingreso y la inflación de Venezuela mes a mes desde 2021.',
    extraHead: migasLD([['Inicio', 've/'], ['Inflación y sueldo', 've/inflacion.html']]) + faqLD(INFLACION), cuerpo: INFLACION.html });
  C._paisPagina = 've'; C.elegirPais('ve');
  const grupos = Object.keys(C.CATEGORIAS).map(k => { const ds = defs.filter(d => d.cat === k); return ds.length ? `<details class="grupo">${C.tituloGrupo(k, ds.length)}<ul>${ds.map(d => `<li><a href="${d.id}.html">${esc(d.titulo)}</a></li>`).join('')}</ul></details>` : ''; }).join('');
  const bienvenida = C.bienvenida();
  salir({ ruta: 've/index.html', raiz: '../', scripts: [...ARCHIVOS, ...MAPA, ...GENERALES], llamada: "Calc.fijarPais('ve'); Calc.portada()", atributos: ' data-raiz="../"', titulo: `${defs.length} calculadoras de Venezuela: sueldo, prestaciones y dólar`,
    desc: `${defs.length} calculadoras gratis para Venezuela: salario neto, prestaciones, utilidades, ISLR, IVSS, dólar BCV y paralelo, pago móvil y gasolina. Cifras con fuente.`,
    extraHead: ld({ '@type': 'WebPage', name: 'Todacuenta Venezuela', url: BASE + 've/', inLanguage: 'es-VE' }),
    cuerpo: `<main><section class="portada"><div class="envoltura"><div>${bienvenida}</div></div></section><section class="seccion"><div class="envoltura"><p><a href="dolar.html">Dólar hoy en Venezuela</a></p><p><a href="inflacion.html">Inflación y sueldo</a></p><p><a href="estados.html">Venezuela por estado: población, superficie y distancias</a></p><div class="grupos">${grupos}</div></div></section></main>` });
  salir({ ruta: 've/perfil.html', raiz: '../', scripts: [...ARCHIVOS, ...GENERALES], llamada: "Calc.fijarPais('ve'); Calc.paginaPerfil()", atributos: ' data-raiz="../"', titulo: 'Mi perfil', desc: 'Arma tu panel con las calculadoras de Venezuela que te sirven y tus próximos vencimientos.', cuerpo: '<main class="envoltura"><h1>Mi perfil</h1></main>' });
  return defs.length;
}
module.exports = { ARCHIVOS, generar };
