/* Páginas de Honduras (hn/). Tiene portada propia, como México, y suma las calculadoras generales. */
'use strict';
const BASE_HN = 'paises/hn.js', DEPTOS = 'paises/hn-departamentos.js';
const ARCHIVOS = [BASE_HN, 'paises/hn-trabajo.js', 'paises/hn-ihss.js', 'paises/hn-impuestos.js', 'paises/hn-negocios.js', 'paises/hn-finanzas.js', 'paises/hn-vida.js', DEPTOS];
const MAPA = ['paises/hn-mapa.js', 'mapa.js', 'paises/hn-departamentos-ui.js'];

function generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc }) {
  const GUIA = require('./guias-honduras.js')(C), defs = C.orden.map(k => C.defs[k]).filter(d => d.pais === 'hn');
  const salir = o => { escribir(o.ruta, pagina({ pais: 'hn', ...o, titulo: o.titulo + ' | Todacuenta' })); urls.push(BASE + o.ruta.replace(/(^|\/)index\.html$/, '$1')); };
  const enHN = t => /hondur|\bihss\b|\brap\b|\bsar\b|\bisv\b|\brtn\b|lempira|cuchubal|baleada|banhprovi/i.test(t) ? t : t + ' en Honduras';
  for (const d of defs) {
    const g = GUIA.guia(d), ruta = d.clave + '.html', desc = sinHtml(d.desc), tema = defs.filter(o => o.cat === d.cat), i = tema.indexOf(d), otras = tema.slice(i + 1).concat(tema.slice(0, i)).slice(0, 4);
    salir({ ruta, raiz: '../', desc, titulo: enHN(d.titulo), scripts: d._archivo === BASE_HN ? [BASE_HN] : [BASE_HN, d._archivo], llamada: 'Calc.montar()', cat: d.cat, extraHead: migasLD([['Inicio', 'hn/'], [d.titulo, ruta]]) + faqLD(g), atributos: ` data-calc="${d.clave}" data-raiz="../"`,
      cuerpo: `<main class="envoltura"><h1>${esc(d.titulo)}</h1><p>${esc(desc)}</p>${guiaHTML(g)}<section class="relacionadas" id="relacionadas"><h2>También te puede servir</h2><div class="tarjetas">${otras.map(o => tarjetaCalc(o, '../')).join('')}</div></section></main>` });
  }
  GUIA.conferir();
  salir({ ruta: 'hn/departamentos.html', raiz: '../', scripts: [...ARCHIVOS, ...MAPA], llamada: 'Calc.paginaDepartamentosHn()', cat: 'hogar', titulo: 'Honduras por departamento: mapa, población y municipios',
    desc: 'Tocá tu departamento en el mapa de Honduras y mirá su población, cuántos municipios tiene, su superficie y las calculadoras que dependen de dónde vivís.',
    extraHead: migasLD([['Inicio', 'hn/'], ['Departamentos', 'hn/departamentos.html']]), cuerpo: `<main class="envoltura"><h1>Honduras por departamento</h1>${GUIA.mapa()}</main>` });
  /* Secciones especiales con datos que se actualizan solos (rama datos-hn) */
  const tarjetas = l => l.map(k => tarjetaCalc(C.defs['hn/' + k], '../')).join('');
  const COMBUSTIBLES = require('./combustibles-hn-pagina.js')({ esc, tarjetas: tarjetas(['llenar-el-tanque', 'costo-viaje', 'chimbo-de-gas', 'gas-o-gasolina']) });
  salir({ ruta: 'hn/combustibles.html', raiz: '../', atributos: ' data-raiz="../"', scripts: [BASE_HN, 'paises/hn-combustibles-ui.js'], llamada: 'Calc.paginaCombustiblesHn()', cat: 'hogar', titulo: 'Precio de la gasolina en Honduras esta semana',
    desc: 'Cuánto cuesta esta semana la súper, la regular y el diésel en tu municipio, dónde es más barato y cómo cambió en un año. Precios de la Secretaría de Energía.',
    extraHead: migasLD([['Inicio', 'hn/'], ['Combustibles', 'hn/combustibles.html']]) + faqLD(COMBUSTIBLES), cuerpo: COMBUSTIBLES.html });
  const FERIA = require('./feria-hn-pagina.js')({ esc, tarjetas: tarjetas(['canasta-basica', 'presupuesto', 'inflacion', 'cuchubal']) });
  salir({ ruta: 'hn/feria-o-super.html', raiz: '../', atributos: ' data-raiz="../"', scripts: [BASE_HN, 'paises/hn-feria-ui.js'], llamada: 'Calc.paginaFeriaHn()', cat: 'hogar', titulo: '¿Feria, mercado o súper? Precios en Honduras',
    desc: 'Compará cuánto cuestan el pollo, los huevos, el frijol, la mantequilla y 26 productos más en la feria, el mercado y el supermercado. Datos de la UNAH.',
    extraHead: migasLD([['Inicio', 'hn/'], ['Feria, mercado o súper', 'hn/feria-o-super.html']]) + faqLD(FERIA), cuerpo: FERIA.html });
  C._paisPagina = 'hn'; C.elegirPais('hn');
  const grupos = Object.keys(C.CATEGORIAS).map(k => { const ds = defs.filter(d => d.cat === k); return ds.length ? `<details class="grupo">${C.tituloGrupo(k, ds.length)}<ul>${ds.map(d => `<li><a href="${d.id}.html">${esc(d.titulo)}</a></li>`).join('')}</ul></details>` : ''; }).join('');
  const bienvenida = C.bienvenida();
  salir({ ruta: 'hn/index.html', raiz: '../', scripts: [...ARCHIVOS, ...MAPA, ...GENERALES], llamada: "Calc.fijarPais('hn'); Calc.portada()", atributos: ' data-raiz="../"', titulo: `${defs.length} calculadoras de Honduras`,
    desc: `${defs.length} calculadoras gratis para Honduras: sueldo neto, prestaciones, aguinaldo, catorceavo, IHSS, RAP, ISR, ISV, préstamos y luz. Con fuente y fecha.`,
    extraHead: ld({ '@type': 'WebPage', name: 'Todacuenta Honduras', url: BASE + 'hn/', inLanguage: 'es-HN' }),
    cuerpo: `<main><section class="portada"><div class="envoltura"><div>${bienvenida}</div></div></section><section class="seccion"><div class="envoltura"><p><a href="combustibles.html">Combustibles en tu municipio</a></p><p><a href="feria-o-super.html">¿Feria, mercado o súper?</a></p><p><a href="departamentos.html">Honduras por departamento: población y municipios</a></p><div class="grupos">${grupos}</div></div></section></main>` });
  salir({ ruta: 'hn/perfil.html', raiz: '../', scripts: [...ARCHIVOS, ...GENERALES], llamada: "Calc.fijarPais('hn'); Calc.paginaPerfil()", atributos: ' data-raiz="../"', titulo: 'Mi perfil', desc: 'Armá tu panel con las calculadoras de Honduras que te sirven y tus próximos vencimientos.', cuerpo: '<main class="envoltura"><h1>Mi perfil</h1></main>' });
  return defs.length;
}
module.exports = { ARCHIVOS, generar };
