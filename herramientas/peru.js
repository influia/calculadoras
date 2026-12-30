/* Páginas de Perú (pe/). Tiene portada propia, como México, y suma las calculadoras generales. */
'use strict';
const BASE_PE = 'paises/pe.js', DEPTOS = 'paises/pe-departamentos.js';
const ARCHIVOS = [BASE_PE, 'paises/pe-trabajo.js', 'paises/pe-pensiones.js', 'paises/pe-impuestos.js', 'paises/pe-negocios.js', 'paises/pe-finanzas.js', 'paises/pe-vida.js', DEPTOS];
const MAPA = ['paises/pe-mapa.js', 'mapa.js', 'paises/pe-departamentos-ui.js'];

function generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc }) {
  const GUIA = require('./guias-peru.js')(C), defs = C.orden.map(k => C.defs[k]).filter(d => d.pais === 'pe');
  const salir = o => { escribir(o.ruta, pagina({ pais: 'pe', ...o, titulo: o.titulo + ' | Todacuenta' })); urls.push(BASE + o.ruta.replace(/(^|\/)index\.html$/, '$1')); };
  const enPeru = t => /per[uú]|lima|sunat|\bafp\b|\bonp\b|\brus\b|\bcts\b|mivivienda|techo propio|pensión 65|amazonía|\bigv\b|\buit\b|\bsoat\b/i.test(t) ? t : t + ' en Perú';
  for (const d of defs) {
    const g = GUIA.guia(d), ruta = d.clave + '.html', desc = sinHtml(d.desc), tema = defs.filter(o => o.cat === d.cat), i = tema.indexOf(d), otras = tema.slice(i + 1).concat(tema.slice(0, i)).slice(0, 4);
    salir({ ruta, raiz: '../', desc, titulo: enPeru(d.titulo), scripts: d._archivo === BASE_PE ? [BASE_PE] : [BASE_PE, d._archivo], llamada: 'Calc.montar()', cat: d.cat, extraHead: migasLD([['Inicio', 'pe/'], [d.titulo, ruta]]) + faqLD(g), atributos: ` data-calc="${d.clave}" data-raiz="../"`,
      cuerpo: `<main class="envoltura"><h1>${esc(d.titulo)}</h1><p>${esc(desc)}</p>${guiaHTML(g)}<section class="relacionadas" id="relacionadas"><h2>También te puede servir</h2><div class="tarjetas">${otras.map(o => tarjetaCalc(o, '../')).join('')}</div></section></main>` });
  }
  GUIA.conferir();
  salir({ ruta: 'pe/departamentos.html', raiz: '../', scripts: [...ARCHIVOS, ...MAPA], llamada: 'Calc.paginaDepartamentosPe()', cat: 'hogar', titulo: 'Perú por departamento: mapa de ingresos y pobreza',
    desc: 'Toca tu departamento en el mapa del Perú y mira el ingreso por persona, la pobreza, la población y el beneficio del IGV en la Amazonía.',
    extraHead: migasLD([['Inicio', 'pe/'], ['Departamentos', 'pe/departamentos.html']]), cuerpo: `<main class="envoltura"><h1>Perú por departamento</h1>${GUIA.mapa()}</main>` });
  C._paisPagina = 'pe'; C.elegirPais('pe');
  const grupos = Object.keys(C.CATEGORIAS).map(k => { const ds = defs.filter(d => d.cat === k); return ds.length ? `<details class="grupo">${C.tituloGrupo(k, ds.length)}<ul>${ds.map(d => `<li><a href="${d.id}.html">${esc(d.titulo)}</a></li>`).join('')}</ul></details>` : ''; }).join('');
  const bienvenida = C.bienvenida();
  salir({ ruta: 'pe/index.html', raiz: '../', scripts: [...ARCHIVOS, ...MAPA, ...GENERALES], llamada: "Calc.fijarPais('pe'); Calc.portada()", atributos: ' data-raiz="../"', titulo: `${defs.length} calculadoras de Perú: sueldo neto, CTS, AFP, SUNAT y más`,
    desc: `${defs.length} calculadoras gratis para Perú: sueldo neto, gratificación, CTS, liquidación, AFP, ONP, IGV, recibo por honorarios, RUS, créditos y luz. Con fuente y fecha.`,
    extraHead: ld({ '@type': 'WebPage', name: 'Todacuenta Perú', url: BASE + 'pe/', inLanguage: 'es-PE' }),
    cuerpo: `<main><section class="portada"><div class="envoltura"><div>${bienvenida}</div></div></section><section class="seccion"><div class="envoltura"><p><a href="departamentos.html">Perú por departamento: ingresos, pobreza y población</a></p><div class="grupos">${grupos}</div></div></section></main>` });
  salir({ ruta: 'pe/perfil.html', raiz: '../', scripts: [...ARCHIVOS, ...GENERALES], llamada: "Calc.fijarPais('pe'); Calc.paginaPerfil()", atributos: ' data-raiz="../"', titulo: 'Mi perfil', desc: 'Arma tu panel con las calculadoras de Perú que te sirven y tus próximos vencimientos.', cuerpo: '<main class="envoltura"><h1>Mi perfil</h1></main>' });
  return defs.length;
}
module.exports = { ARCHIVOS, generar };
