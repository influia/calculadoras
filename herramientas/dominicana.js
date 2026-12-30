/* Páginas de República Dominicana (do/). Tiene portada propia, como México, y suma las calculadoras generales. */
'use strict';
const BASE_DO = 'paises/do.js', PROVS = 'paises/do-provincias.js';
const ARCHIVOS = [BASE_DO, 'paises/do-trabajo.js', 'paises/do-pension.js', 'paises/do-impuestos.js', 'paises/do-negocios.js', 'paises/do-finanzas.js', 'paises/do-vida.js', PROVS];
const MAPA = ['paises/do-mapa.js', 'mapa.js', 'paises/do-provincias-ui.js'];

function generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc }) {
  const GUIA = require('./guias-dominicana.js')(C), defs = C.orden.map(k => C.defs[k]).filter(d => d.pais === 'do');
  const salir = o => { escribir(o.ruta, pagina({ pais: 'do', ...o, titulo: o.titulo + ' | Todacuenta' })); urls.push(BASE + o.ruta.replace(/(^|\/)index\.html$/, '$1')); };
  const enRD = t => /dominican|\bdgii\b|\bitbis\b|\bipi\b|\btss\b|\brst\b|marbete|supérate|\bsan\b/i.test(t) ? t : t + ' en RD';
  for (const d of defs) {
    const g = GUIA.guia(d), ruta = d.clave + '.html', desc = sinHtml(d.desc), tema = defs.filter(o => o.cat === d.cat), i = tema.indexOf(d), otras = tema.slice(i + 1).concat(tema.slice(0, i)).slice(0, 4);
    salir({ ruta, raiz: '../', desc, titulo: enRD(d.titulo), scripts: d._archivo === BASE_DO ? [BASE_DO] : [BASE_DO, d._archivo], llamada: 'Calc.montar()', cat: d.cat, extraHead: migasLD([['Inicio', 'do/'], [d.titulo, ruta]]) + faqLD(g), atributos: ` data-calc="${d.clave}" data-raiz="../"`,
      cuerpo: `<main class="envoltura"><h1>${esc(d.titulo)}</h1><p>${esc(desc)}</p>${guiaHTML(g)}<section class="relacionadas" id="relacionadas"><h2>También te puede servir</h2><div class="tarjetas">${otras.map(o => tarjetaCalc(o, '../')).join('')}</div></section></main>` });
  }
  GUIA.conferir();
  salir({ ruta: 'do/provincias.html', raiz: '../', scripts: [...ARCHIVOS, ...MAPA], llamada: 'Calc.paginaProvinciasDo()', cat: 'hogar', titulo: 'República Dominicana por provincia: mapa y costo de vida',
    desc: 'Toca tu provincia en el mapa de República Dominicana y mira su población, cuánto cuesta la canasta familiar y cómo está la pobreza en su región.',
    extraHead: migasLD([['Inicio', 'do/'], ['Provincias', 'do/provincias.html']]), cuerpo: `<main class="envoltura"><h1>República Dominicana por provincia</h1>${GUIA.mapa()}</main>` });
  /* Secciones especiales con datos que se actualizan solos (rama datos-do) */
  const tarjetas = l => l.map(k => tarjetaCalc(C.defs['do/' + k], '../')).join('');
  const COMB = require('./combustibles-do-pagina.js')({ esc, tarjetas: tarjetas(['llenar-el-tanque', 'gas-o-gasolina', 'costo-viaje', 'marbete']) });
  salir({ ruta: 'do/combustibles.html', raiz: '../', atributos: ' data-raiz="../"', scripts: [BASE_DO, 'paises/do-combustibles-ui.js'], llamada: 'Calc.paginaCombustibles()', cat: 'hogar', titulo: 'Precio de los combustibles de esta semana en RD',
    desc: 'Cuánto cuesta esta semana el galón de gasolina premium y regular, gasoil y GLP en República Dominicana, lo que gastas al mes y la historia desde 2010.',
    extraHead: migasLD([['Inicio', 'do/'], ['Combustibles', 'do/combustibles.html']]) + faqLD(COMB), cuerpo: COMB.html });
  const COLMADO = require('./colmado-do-pagina.js')({ esc, tarjetas: tarjetas(['canasta-familiar', 'presupuesto', 'inflacion', 'ganancia-colmado']) });
  salir({ ruta: 'do/colmado-o-super.html', raiz: '../', atributos: ' data-raiz="../"', scripts: [BASE_DO, 'paises/do-colmado-ui.js'], llamada: 'Calc.paginaColmado()', cat: 'hogar', titulo: '¿Colmado, mercado o súper? Dónde cuesta menos tu compra en RD',
    desc: 'Compara el precio del arroz, el pollo, los víveres, los huevos y más en el colmado, el mercado y el supermercado, y arma tu compra. Con datos del MICM.',
    extraHead: migasLD([['Inicio', 'do/'], ['Colmado, mercado o súper', 'do/colmado-o-super.html']]) + faqLD(COLMADO), cuerpo: COLMADO.html });
  C._paisPagina = 'do'; C.elegirPais('do');
  const grupos = Object.keys(C.CATEGORIAS).map(k => { const ds = defs.filter(d => d.cat === k); return ds.length ? `<details class="grupo">${C.tituloGrupo(k, ds.length)}<ul>${ds.map(d => `<li><a href="${d.id}.html">${esc(d.titulo)}</a></li>`).join('')}</ul></details>` : ''; }).join('');
  const bienvenida = C.bienvenida();
  salir({ ruta: 'do/index.html', raiz: '../', scripts: [...ARCHIVOS, ...MAPA, ...GENERALES], llamada: "Calc.fijarPais('do'); Calc.portada()", atributos: ' data-raiz="../"', titulo: `${defs.length} calculadoras de República Dominicana`,
    desc: `${defs.length} calculadoras gratis para República Dominicana: sueldo neto, prestaciones, regalía, ISR, ITBIS, AFP, préstamos, luz y marbete. Con fuente y fecha.`,
    extraHead: ld({ '@type': 'WebPage', name: 'Todacuenta República Dominicana', url: BASE + 'do/', inLanguage: 'es-DO' }),
    cuerpo: `<main><section class="portada"><div class="envoltura"><div>${bienvenida}</div></div></section><section class="seccion"><div class="envoltura"><p><a href="combustibles.html">Combustibles de la semana</a></p><p><a href="colmado-o-super.html">¿Colmado, mercado o súper?</a></p><p><a href="provincias.html">República Dominicana por provincia: población y costo de vida</a></p><div class="grupos">${grupos}</div></div></section></main>` });
  salir({ ruta: 'do/perfil.html', raiz: '../', scripts: [...ARCHIVOS, ...GENERALES], llamada: "Calc.fijarPais('do'); Calc.paginaPerfil()", atributos: ' data-raiz="../"', titulo: 'Mi perfil', desc: 'Arma tu panel con las calculadoras de República Dominicana que te sirven y tus próximos vencimientos.', cuerpo: '<main class="envoltura"><h1>Mi perfil</h1></main>' });
  return defs.length;
}
module.exports = { ARCHIVOS, generar };
