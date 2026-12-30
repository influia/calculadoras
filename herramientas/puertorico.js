/* Páginas de Puerto Rico (pr/). Tiene portada propia, como México, y suma las calculadoras generales. */
'use strict';
const BASE_PR = 'paises/pr.js', MUNICIPIOS = 'paises/pr-municipios.js';
const ARCHIVOS = [BASE_PR, 'paises/pr-trabajo.js', 'paises/pr-retiro.js', 'paises/pr-contribuciones.js', 'paises/pr-negocios.js', 'paises/pr-finanzas.js', 'paises/pr-vida.js', MUNICIPIOS];
const MAPA = ['paises/pr-mapa.js', 'mapa.js', 'paises/pr-municipios-ui.js'];

function generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc }) {
  const GUIA = require('./guias-puertorico.js')(C), defs = C.orden.map(k => C.defs[k]).filter(d => d.pais === 'pr');
  const salir = o => { escribir(o.ruta, pagina({ pais: 'pr', ...o, titulo: o.titulo + ' | Todacuenta' })); urls.push(BASE + o.ruta.replace(/(^|\/)index\.html$/, '$1')); };
  const enPR = t => /puerto rico/i.test(t) || t.length > 48 ? t : t + ' en Puerto Rico';
  for (const d of defs) {
    const g = GUIA.guia(d), ruta = d.clave + '.html', desc = sinHtml(d.desc), tema = defs.filter(o => o.cat === d.cat), i = tema.indexOf(d), otras = tema.slice(i + 1).concat(tema.slice(0, i)).slice(0, 4);
    salir({ ruta, raiz: '../', desc, titulo: enPR(d.titulo), scripts: d._archivo === BASE_PR ? [BASE_PR] : [BASE_PR, d._archivo], llamada: 'Calc.montar()', cat: d.cat, extraHead: migasLD([['Inicio', 'pr/'], [d.titulo, ruta]]) + faqLD(g), atributos: ` data-calc="${d.clave}" data-raiz="../"`,
      cuerpo: `<main class="envoltura"><h1>${esc(d.titulo)}</h1><p>${esc(desc)}</p>${guiaHTML(g)}<section class="relacionadas" id="relacionadas"><h2>También te puede servir</h2><div class="tarjetas">${otras.map(o => tarjetaCalc(o, '../')).join('')}</div></section></main>` });
  }
  GUIA.conferir();
  salir({ ruta: 'pr/municipios.html', raiz: '../', scripts: [...ARCHIVOS, ...MAPA], llamada: 'Calc.paginaMunicipiosPr()', cat: 'hogar', titulo: 'Puerto Rico por municipio: CRIM, ingresos y renta',
    desc: 'Toca tu municipio en el mapa de Puerto Rico y mira la tasa del CRIM, cuánto gana un hogar típico y cuánto se paga de renta.',
    extraHead: migasLD([['Inicio', 'pr/'], ['Municipios', 'pr/municipios.html']]), cuerpo: `<main class="envoltura"><h1>Puerto Rico por municipio</h1>${GUIA.mapa()}</main>` });
  /* Secciones especiales: gasolina (rama datos-pr, precios de DACO) y luz (D.luz en pr.js) */
  const SEC = require('./puertorico-paginas.js')({ tarjetas: l => l.map(k => tarjetaCalc(C.defs['pr/' + k], '../')).join('') });
  salir({ ruta: 'pr/gasolina.html', raiz: '../', atributos: ' data-raiz="../"', scripts: [BASE_PR, 'paises/pr-gasolina-ui.js'], llamada: 'Calc.paginaGasolinaPr()', cat: 'hogar', titulo: 'Precio de la gasolina en Puerto Rico, marca por marca',
    desc: 'Cuánto cuesta la gasolina regular, la premium y el diésel en cada marca de Puerto Rico, con los precios de DACO, y cuánto te ahorras por tanque.',
    extraHead: migasLD([['Inicio', 'pr/'], ['Gasolina', 'pr/gasolina.html']]) + faqLD(SEC.gasolina), cuerpo: SEC.gasolina.html });
  salir({ ruta: 'pr/luz.html', raiz: '../', atributos: ' data-raiz="../"', scripts: [BASE_PR, 'paises/pr-luz-ui.js'], llamada: 'Calc.paginaLuzPr()', cat: 'hogar', titulo: 'Factura de luz de LUMA y placas solares en Puerto Rico',
    desc: 'Calcula tu factura de LUMA con los factores de enero a marzo de 2027, mira qué gasta cada aparato y si te convienen las placas solares.',
    extraHead: migasLD([['Inicio', 'pr/'], ['Factura de luz', 'pr/luz.html']]) + faqLD(SEC.luz), cuerpo: SEC.luz.html });
  C._paisPagina = 'pr'; C.elegirPais('pr');
  const grupos = Object.keys(C.CATEGORIAS).map(k => { const ds = defs.filter(d => d.cat === k); return ds.length ? `<details class="grupo">${C.tituloGrupo(k, ds.length)}<ul>${ds.map(d => `<li><a href="${d.id}.html">${esc(d.titulo)}</a></li>`).join('')}</ul></details>` : ''; }).join('');
  const bienvenida = C.bienvenida();
  salir({ ruta: 'pr/index.html', raiz: '../', scripts: [...ARCHIVOS, ...MAPA, ...GENERALES], llamada: "Calc.fijarPais('pr'); Calc.portada()", atributos: ' data-raiz="../"', titulo: `${defs.length} calculadoras de Puerto Rico`,
    desc: `${defs.length} calculadoras gratis para Puerto Rico: sueldo neto, planilla, crédito por trabajo, bono, mesada, Seguro Social, IVU, CRIM, hipoteca y luz.`,
    extraHead: ld({ '@type': 'WebPage', name: 'Todacuenta Puerto Rico', url: BASE + 'pr/', inLanguage: 'es-PR' }),
    cuerpo: `<main><section class="portada"><div class="envoltura"><div>${bienvenida}</div></div></section><section class="seccion"><div class="envoltura"><p><a href="gasolina.html">La gasolina, marca por marca</a></p><p><a href="luz.html">Tu factura de la luz y las placas solares</a></p><p><a href="municipios.html">Puerto Rico por municipio: CRIM, ingresos y renta</a></p><div class="grupos">${grupos}</div></div></section></main>` });
  salir({ ruta: 'pr/perfil.html', raiz: '../', scripts: [...ARCHIVOS, ...GENERALES], llamada: "Calc.fijarPais('pr'); Calc.paginaPerfil()", atributos: ' data-raiz="../"', titulo: 'Mi perfil', desc: 'Arma tu panel con las calculadoras de Puerto Rico que te sirven y tus próximos vencimientos.', cuerpo: '<main class="envoltura"><h1>Mi perfil</h1></main>' });
  return defs.length;
}
module.exports = { ARCHIVOS, generar };
