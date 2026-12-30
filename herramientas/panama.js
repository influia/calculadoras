/* Páginas de Panamá (pa/). Tiene portada propia, como México, y suma las calculadoras generales. */
'use strict';
const BASE_PA = 'paises/pa.js', PROVS = 'paises/pa-provincias.js';
const ARCHIVOS = [BASE_PA, 'paises/pa-trabajo.js', 'paises/pa-css.js', 'paises/pa-impuestos.js', 'paises/pa-negocios.js', 'paises/pa-finanzas.js', 'paises/pa-casa.js', PROVS];
const MAPA = ['paises/pa-mapa.js', 'mapa.js', 'paises/pa-provincias-ui.js'];

function generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc }) {
  const GUIA = require('./guias-panama.js')(C), defs = C.orden.map(k => C.defs[k]).filter(d => d.pais === 'pa');
  const salir = o => { escribir(o.ruta, pagina({ pais: 'pa', ...o, titulo: o.titulo + ' | Todacuenta' })); urls.push(BASE + o.ruta.replace(/(^|\/)index\.html$/, '$1')); };
  const enPanama = t => /panam[áa]|\bcss\b|itbms|idaan|pase-u|mides|ángel guardián/i.test(t) ? t : t + ' en Panamá';
  for (const d of defs) {
    const g = GUIA.guia(d), ruta = d.clave + '.html', desc = sinHtml(d.desc), tema = defs.filter(o => o.cat === d.cat), i = tema.indexOf(d), otras = tema.slice(i + 1).concat(tema.slice(0, i)).slice(0, 4);
    salir({ ruta, raiz: '../', desc, titulo: enPanama(d.titulo), scripts: d._archivo === BASE_PA ? [BASE_PA] : [BASE_PA, d._archivo], llamada: 'Calc.montar()', cat: d.cat, extraHead: migasLD([['Inicio', 'pa/'], [d.titulo, ruta]]) + faqLD(g), atributos: ` data-calc="${d.clave}" data-raiz="../"`,
      cuerpo: `<main class="envoltura"><h1>${esc(d.titulo)}</h1><p>${esc(desc)}</p>${guiaHTML(g)}<section class="relacionadas" id="relacionadas"><h2>También te puede servir</h2><div class="tarjetas">${otras.map(o => tarjetaCalc(o, '../')).join('')}</div></section></main>` });
  }
  GUIA.conferir();
  salir({ ruta: 'pa/provincias.html', raiz: '../', scripts: [...ARCHIVOS, ...MAPA], llamada: 'Calc.paginaProvinciasPa()', cat: 'hogar', titulo: 'Panamá por provincia: mapa de empleo, pobreza y gasolina',
    desc: 'Toca tu provincia o comarca en el mapa de Panamá y mira el desempleo, la pobreza, la población y el precio máximo de la gasolina.',
    extraHead: migasLD([['Inicio', 'pa/'], ['Provincias', 'pa/provincias.html']]), cuerpo: `<main class="envoltura"><h1>Panamá por provincia</h1>${GUIA.mapa()}</main>` });
  /* Secciones especiales, con precios de Acodeco que se actualizan solos (rama datos-pa) */
  const tarjetas = l => l.map(k => tarjetaCalc(C.defs['pa/' + k], '../')).join('');
  const GASOLINA = require('./gasolina-pa-pagina.js')({ esc, tarjetas: tarjetas(['gasto-gasolina', 'costo-viaje', 'carro-o-metro']) });
  salir({ ruta: 'pa/gasolina.html', raiz: '../', scripts: [BASE_PA, 'paises/pa-gasolina-ui.js'], llamada: 'Calc.paginaGasolinaPa()', cat: 'hogar', titulo: 'Precio de la gasolina hoy en Panamá: máximo por zona y estaciones',
    desc: 'Mira el precio máximo de la gasolina de 91, de 95 y del diésel en tu zona de Panamá, y qué estaciones suelen cobrar menos según Acodeco.',
    extraHead: migasLD([['Inicio', 'pa/'], ['Gasolina', 'pa/gasolina.html']]) + faqLD(GASOLINA), cuerpo: GASOLINA.html });
  const SUPER = require('./super-pa-pagina.js')({ esc, tarjetas: tarjetas(['canasta-basica', 'presupuesto-del-mes', 'tanque-de-gas']) });
  salir({ ruta: 'pa/super.html', raiz: '../', scripts: [BASE_PA, 'paises/pa-super-ui.js'], llamada: 'Calc.paginaSuperPa()', cat: 'hogar', titulo: '¿Qué súper es más barato en Panamá? Compara tu lista',
    desc: 'Arma tu lista y compara cuánto cuesta en el Rey, Super 99, Xtra, Riba Smith, El Machetazo y El Fuerte, con precios de Acodeco por sector de la ciudad.',
    extraHead: migasLD([['Inicio', 'pa/'], ['Súper', 'pa/super.html']]) + faqLD(SUPER), cuerpo: SUPER.html });
  C._paisPagina = 'pa'; C.elegirPais('pa');
  const grupos = Object.keys(C.CATEGORIAS).map(k => { const ds = defs.filter(d => d.cat === k); return ds.length ? `<details class="grupo">${C.tituloGrupo(k, ds.length)}<ul>${ds.map(d => `<li><a href="${d.id}.html">${esc(d.titulo)}</a></li>`).join('')}</ul></details>` : ''; }).join('');
  const bienvenida = C.bienvenida();
  salir({ ruta: 'pa/index.html', raiz: '../', scripts: [...ARCHIVOS, ...MAPA, ...GENERALES], llamada: "Calc.fijarPais('pa'); Calc.portada()", atributos: ' data-raiz="../"', titulo: `${defs.length} calculadoras de Panamá: salario, décimo, CSS y más`,
    desc: `${defs.length} calculadoras gratis para Panamá: salario neto, décimo, liquidación, renta, ITBMS, jubilación de la CSS, hipoteca, luz y placa. Con fuente y fecha.`,
    extraHead: ld({ '@type': 'WebPage', name: 'Todacuenta Panamá', url: BASE + 'pa/', inLanguage: 'es-PA' }),
    cuerpo: `<main><section class="portada"><div class="envoltura"><div>${bienvenida}</div></div></section><section class="seccion"><div class="envoltura"><p><a href="gasolina.html">Precio de la gasolina hoy en Panamá</a></p><p><a href="super.html">¿Qué súper es más barato?</a></p><p><a href="provincias.html">Panamá por provincia: empleo, pobreza y gasolina</a></p><div class="grupos">${grupos}</div></div></section></main>` });
  salir({ ruta: 'pa/perfil.html', raiz: '../', scripts: [...ARCHIVOS, ...GENERALES], llamada: "Calc.fijarPais('pa'); Calc.paginaPerfil()", atributos: ' data-raiz="../"', titulo: 'Mi perfil', desc: 'Arma tu panel con las calculadoras de Panamá que te sirven y tus próximos vencimientos.', cuerpo: '<main class="envoltura"><h1>Mi perfil</h1></main>' });
  return defs.length;
}
module.exports = { ARCHIVOS, generar };
