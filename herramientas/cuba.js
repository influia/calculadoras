/* Páginas de Cuba (cu/). Tiene portada propia, como México, y suma las calculadoras generales. */
'use strict';
const BASE_CU = 'paises/cu.js', PROVS = 'paises/cu-provincias.js', ADUANA = 'paises/cu-aduana.js', IMPUESTOS = 'paises/cu-impuestos.js';
const ARCHIVOS = [BASE_CU, 'paises/cu-trabajo.js', 'paises/cu-pension.js', ADUANA, IMPUESTOS, 'paises/cu-negocios.js', 'paises/cu-dinero.js', 'paises/cu-vida.js', PROVS];
const MAPA = ['paises/cu-mapa.js', 'mapa.js', 'paises/cu-provincias-ui.js'];

function generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc }) {
  const GUIA = require('./guias-cuba.js')(C), defs = C.orden.map(k => C.defs[k]).filter(d => d.pais === 'cu');
  const salir = o => { escribir(o.ruta, pagina({ pais: 'cu', ...o, titulo: o.titulo + ' | Todacuenta' })); urls.push(BASE + o.ruta.replace(/(^|\/)index\.html$/, '$1')); };
  const enCU = t => /cuba/i.test(t) || t.length > 48 ? t : t + ' en Cuba';
  for (const d of defs) {
    const g = GUIA.guia(d), ruta = d.clave + '.html', desc = sinHtml(d.desc), tema = defs.filter(o => o.cat === d.cat), i = tema.indexOf(d), otras = tema.slice(i + 1).concat(tema.slice(0, i)).slice(0, 4);
    salir({ ruta, raiz: '../', desc, titulo: enCU(d.titulo), scripts: d._archivo === IMPUESTOS ? [BASE_CU, ADUANA, IMPUESTOS] : [BASE_CU, d._archivo], llamada: 'Calc.montar()', cat: d.cat, extraHead: migasLD([['Inicio', 'cu/'], [d.titulo, ruta]]) + faqLD(g), atributos: ` data-calc="${d.clave}" data-raiz="../"`,
      cuerpo: `<main class="envoltura"><h1>${esc(d.titulo)}</h1><p>${esc(desc)}</p>${guiaHTML(g)}<section class="relacionadas" id="relacionadas"><h2>También te puede servir</h2><div class="tarjetas">${otras.map(o => tarjetaCalc(o, '../')).join('')}</div></section></main>` });
  }
  GUIA.conferir();
  salir({ ruta: 'cu/provincias.html', raiz: '../', scripts: [...ARCHIVOS, ...MAPA], llamada: 'Calc.paginaProvinciasCu()', cat: 'hogar', titulo: 'Cuba por provincia: salario medio y población',
    desc: 'Toca tu provincia en el mapa de Cuba y mira el salario medio, la población, la superficie y la distancia a La Habana.',
    extraHead: migasLD([['Inicio', 'cu/'], ['Provincias', 'cu/provincias.html']]), cuerpo: `<main class="envoltura"><h1>Cuba por provincia</h1>${GUIA.mapa()}</main>` });
  /* Secciones especiales */
  const SEC = require('./secciones-cu-paginas.js')({ esc, F: C.paises.cu.util.F, tarjetas: l => l.map(k => tarjetaCalc(C.defs['cu/' + k], '../')).join('') });
  salir({ ruta: 'cu/dolar.html', raiz: '../', atributos: ' data-raiz="../"', scripts: [BASE_CU, 'paises/cu-dolar-ui.js'], llamada: 'Calc.paginaDolarCu()', cat: 'dolar', titulo: 'Dólar en Cuba: calle, CADECA y bancos',
    desc: 'A cuánto está el dólar y el euro en Cuba en la calle, en CADECA y en los bancos, dónde conviene cambiar y cómo viene la tasa oficial.',
    extraHead: migasLD([['Inicio', 'cu/'], ['Dólar', 'cu/dolar.html']]) + faqLD(SEC.dolar), cuerpo: SEC.dolar.html });
  salir({ ruta: 'cu/aduana.html', raiz: '../', atributos: ' data-raiz="../"', scripts: [BASE_CU, ADUANA, 'paises/cu-aduana-ui.js'], llamada: 'Calc.paginaAduanaCu()', cat: 'impuestos', titulo: 'Aduana de Cuba: cuánto pago por lo que llevo o mando',
    desc: 'Arma la lista de tu maleta o paquete y calcula cuánto se paga en la Aduana de Cuba, en pesos y en dólares reales, con las reglas de 2026.',
    extraHead: migasLD([['Inicio', 'cu/'], ['Aduana', 'cu/aduana.html']]) + faqLD(SEC.aduana), cuerpo: SEC.aduana.html });
  C._paisPagina = 'cu'; C.elegirPais('cu');
  const grupos = Object.keys(C.CATEGORIAS).map(k => { const ds = defs.filter(d => d.cat === k); return ds.length ? `<details class="grupo">${C.tituloGrupo(k, ds.length)}<ul>${ds.map(d => `<li><a href="${d.id}.html">${esc(d.titulo)}</a></li>`).join('')}</ul></details>` : ''; }).join('');
  const bienvenida = C.bienvenida();
  salir({ ruta: 'cu/index.html', raiz: '../', scripts: [...ARCHIVOS, ...MAPA, ...GENERALES], llamada: "Calc.fijarPais('cu'); Calc.portada()", atributos: ' data-raiz="../"', titulo: `${defs.length} calculadoras de Cuba`,
    desc: `${defs.length} calculadoras gratis para Cuba: salario, impuestos, jubilación, vacaciones, dólar, remesas, aduana, cuenta propia y luz. Con fuente y fecha.`,
    extraHead: ld({ '@type': 'WebPage', name: 'Todacuenta Cuba', url: BASE + 'cu/', inLanguage: 'es-CU' }),
    cuerpo: `<main><section class="portada"><div class="envoltura"><div>${bienvenida}</div></div></section><section class="seccion"><div class="envoltura"><p><a href="dolar.html">Dólar en Cuba: calle, CADECA y bancos</a></p><p><a href="aduana.html">Aduana: cuánto pago por lo que llevo o mando</a></p><p><a href="provincias.html">Cuba por provincia: salario medio y población</a></p><div class="grupos">${grupos}</div></div></section></main>` });
  salir({ ruta: 'cu/perfil.html', raiz: '../', scripts: [...ARCHIVOS, ...GENERALES], llamada: "Calc.fijarPais('cu'); Calc.paginaPerfil()", atributos: ' data-raiz="../"', titulo: 'Mi perfil', desc: 'Arma tu panel con las calculadoras de Cuba que te sirven y tus próximos vencimientos.', cuerpo: '<main class="envoltura"><h1>Mi perfil</h1></main>' });
  return defs.length;
}
module.exports = { ARCHIVOS, generar };
