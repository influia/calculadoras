/* Páginas de Costa Rica (cr/). Tiene portada propia, como México, y suma las calculadoras generales. */
'use strict';
const BASE_CR = 'paises/cr.js', PROVS = 'paises/cr-provincias.js';
const ARCHIVOS = [BASE_CR, 'paises/cr-trabajo.js', 'paises/cr-caja.js', 'paises/cr-impuestos.js', 'paises/cr-negocios.js', 'paises/cr-finanzas.js', 'paises/cr-vida.js', PROVS];
const MAPA = ['paises/cr-mapa.js', 'mapa.js', 'paises/cr-provincias-ui.js'];

function generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc }) {
  const GUIA = require('./guias-costarica.js')(C), defs = C.orden.map(k => C.defs[k]).filter(d => d.pais === 'cr');
  const salir = o => { escribir(o.ruta, pagina({ pais: 'cr', ...o, titulo: o.titulo + ' | Todacuenta' })); urls.push(BASE + o.ruta.replace(/(^|\/)index\.html$/, '$1')); };
  const enCostaRica = t => /costa rica|san jos[eé]|\bcaja\b|marchamo|\bROP\b|\bFCL\b|\bIVM\b|ruta 27|colones|no contributivo|avancemos/i.test(t) ? t : t + ' en Costa Rica';
  for (const d of defs) {
    const g = GUIA.guia(d), ruta = d.clave + '.html', desc = sinHtml(d.desc), tema = defs.filter(o => o.cat === d.cat), i = tema.indexOf(d), otras = tema.slice(i + 1).concat(tema.slice(0, i)).slice(0, 4);
    salir({ ruta, raiz: '../', desc, titulo: enCostaRica(d.titulo), scripts: d._archivo === BASE_CR ? [BASE_CR] : [BASE_CR, d._archivo], llamada: 'Calc.montar()', cat: d.cat, extraHead: migasLD([['Inicio', 'cr/'], [d.titulo, ruta]]) + faqLD(g), atributos: ` data-calc="${d.clave}" data-raiz="../"`,
      cuerpo: `<main class="envoltura"><h1>${esc(d.titulo)}</h1><p>${esc(desc)}</p>${guiaHTML(g)}<section class="relacionadas" id="relacionadas"><h2>También te puede servir</h2><div class="tarjetas">${otras.map(o => tarjetaCalc(o, '../')).join('')}</div></section></main>` });
  }
  GUIA.conferir();
  salir({ ruta: 'cr/provincias.html', raiz: '../', scripts: [...ARCHIVOS, ...MAPA], llamada: 'Calc.paginaProvinciasCr()', cat: 'hogar', titulo: 'Costa Rica por provincia: mapa de población, ingresos y distancias',
    desc: 'Tocá tu provincia en el mapa de Costa Rica y mirá la población, los cantones, los ingresos de la región y la distancia a San José.',
    extraHead: migasLD([['Inicio', 'cr/'], ['Provincias', 'cr/provincias.html']]), cuerpo: `<main class="envoltura"><h1>Costa Rica por provincia</h1>${GUIA.mapa()}</main>` });
  /* Secciones especiales con tarifas de la Aresep (rama datos-cr) */
  const tarjetas = l => l.map(k => tarjetaCalc(C.defs['cr/' + k], '../')).join('');
  const BUSES = require('./buses-cr-pagina.js')({ esc, tarjetas: tarjetas(['viaje-a-provincia', 'costo-carro', 'gasolina', 'presupuesto']) });
  salir({ ruta: 'cr/buses.html', raiz: '../', scripts: [BASE_CR, 'paises/cr-tarifas-ui.js'], llamada: 'Calc.paginaBusesCr()', cat: 'hogar', titulo: 'Tarifas de bus en Costa Rica: buscá tu ruta y el pasaje',
    desc: 'Buscá tu bus por origen y destino y mirá la tarifa vigente, lo que paga un adulto mayor y tu gasto por mes. Más de 350 rutas con datos de la Aresep.',
    extraHead: migasLD([['Inicio', 'cr/'], ['Tarifas de bus', 'cr/buses.html']]) + faqLD(BUSES), cuerpo: BUSES.html });
  const LUZ = require('./luz-cr-pagina.js')({ esc, tarjetas: tarjetas(['recibo-de-luz', 'electrodomestico', 'carro-electrico', 'presupuesto']) });
  salir({ ruta: 'cr/luz.html', raiz: '../', scripts: [BASE_CR, 'paises/cr-tarifas-ui.js'], llamada: 'Calc.paginaLuzCr()', cat: 'hogar', titulo: 'Recibo de luz en Costa Rica: ICE, CNFL y las demás empresas',
    desc: 'Calculá tu recibo de luz con la tarifa de tu empresa y compará las ocho distribuidoras de Costa Rica: ICE, CNFL, ESPH, Jasec y las cooperativas. Tarifas de 2027.',
    extraHead: migasLD([['Inicio', 'cr/'], ['Recibo de luz', 'cr/luz.html']]) + faqLD(LUZ), cuerpo: LUZ.html });
  C._paisPagina = 'cr'; C.elegirPais('cr');
  const grupos = Object.keys(C.CATEGORIAS).map(k => { const ds = defs.filter(d => d.cat === k); return ds.length ? `<details class="grupo">${C.tituloGrupo(k, ds.length)}<ul>${ds.map(d => `<li><a href="${d.id}.html">${esc(d.titulo)}</a></li>`).join('')}</ul></details>` : ''; }).join('');
  const bienvenida = C.bienvenida();
  salir({ ruta: 'cr/index.html', raiz: '../', scripts: [...ARCHIVOS, ...MAPA, ...GENERALES], llamada: "Calc.fijarPais('cr'); Calc.portada()", atributos: ' data-raiz="../"', titulo: `${defs.length} calculadoras de Costa Rica: salario, Caja, renta y marchamo`,
    desc: `${defs.length} calculadoras gratis para Costa Rica: salario neto, aguinaldo, liquidación, renta, IVA, Caja, pensión, marchamo, luz y alquiler. Cifras de 2027 con fuente.`,
    extraHead: ld({ '@type': 'WebPage', name: 'Todacuenta Costa Rica', url: BASE + 'cr/', inLanguage: 'es-CR' }),
    cuerpo: `<main><section class="portada"><div class="envoltura"><div>${bienvenida}</div></div></section><section class="seccion"><div class="envoltura"><p><a href="buses.html">Tarifas de bus</a></p><p><a href="luz.html">Recibo de luz por empresa</a></p><p><a href="provincias.html">Costa Rica por provincia: población, ingresos y distancias</a></p><div class="grupos">${grupos}</div></div></section></main>` });
  salir({ ruta: 'cr/perfil.html', raiz: '../', scripts: [...ARCHIVOS, ...GENERALES], llamada: "Calc.fijarPais('cr'); Calc.paginaPerfil()", atributos: ' data-raiz="../"', titulo: 'Mi perfil', desc: 'Armá tu panel con las calculadoras de Costa Rica que te sirven y tus próximos vencimientos.', cuerpo: '<main class="envoltura"><h1>Mi perfil</h1></main>' });
  return defs.length;
}
module.exports = { ARCHIVOS, generar };
