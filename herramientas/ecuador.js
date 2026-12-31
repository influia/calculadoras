/* Páginas de Ecuador (ec/). Tiene portada propia, como México, y suma las calculadoras generales. */
'use strict';
const BASE_EC = 'paises/ec.js', PROVS = 'paises/ec-provincias.js';
const ARCHIVOS = [BASE_EC, 'paises/ec-trabajo.js', 'paises/ec-iess.js', 'paises/ec-impuestos.js', 'paises/ec-negocios.js', 'paises/ec-finanzas.js', 'paises/ec-casa.js', PROVS];
const MAPA = ['paises/ec-mapa.js', 'mapa.js', 'paises/ec-provincias-ui.js'];

function generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc }) {
  const GUIA = require('./guias-ecuador.js')(C), defs = C.orden.map(k => C.defs[k]).filter(d => d.pais === 'ec');
  const salir = o => { escribir(o.ruta, pagina({ pais: 'ec', ...o, titulo: o.titulo + ' | Todacuenta' })); urls.push(BASE + o.ruta.replace(/(^|\/)index\.html$/, '$1')); };
  const enEcuador = t => /ecuador|quito|\biess\b|\bsri\b|\bisd\b|rimpe|biess|\bant\b|décimo|sbu/i.test(t) ? t : t + ' en Ecuador';
  for (const d of defs) {
    const g = GUIA.guia(d), ruta = d.clave + '.html', desc = sinHtml(d.desc), tema = defs.filter(o => o.cat === d.cat), i = tema.indexOf(d), otras = tema.slice(i + 1).concat(tema.slice(0, i)).slice(0, 4);
    salir({ ruta, raiz: '../', desc, titulo: enEcuador(d.titulo), scripts: d._archivo === BASE_EC ? [BASE_EC] : [BASE_EC, d._archivo], llamada: 'Calc.montar()', cat: d.cat, extraHead: migasLD([['Inicio', 'ec/'], [d.titulo, ruta]]) + faqLD(g), atributos: ` data-calc="${d.clave}" data-raiz="../"`,
      cuerpo: `<main class="envoltura"><h1>${esc(d.titulo)}</h1><p>${esc(desc)}</p>${guiaHTML(g)}<section class="relacionadas" id="relacionadas"><h2>También te puede servir</h2><div class="tarjetas">${otras.map(o => tarjetaCalc(o, '../')).join('')}</div></section></main>` });
  }
  GUIA.conferir();
  salir({ ruta: 'ec/provincias.html', raiz: '../', scripts: [...ARCHIVOS, ...MAPA], llamada: 'Calc.paginaProvinciasEc()', cat: 'hogar', titulo: 'Ecuador por provincia: mapa del décimo cuarto, canasta y empleo',
    desc: 'Toca tu provincia en el mapa de Ecuador y mira cuándo se paga el décimo cuarto, cuánto cuesta la canasta básica y cómo está el empleo.',
    extraHead: migasLD([['Inicio', 'ec/'], ['Provincias', 'ec/provincias.html']]), cuerpo: `<main class="envoltura"><h1>Ecuador por provincia</h1>${GUIA.mapa()}</main>` });
  /* Secciones especiales */
  const tarjetas = l => l.map(k => tarjetaCalc(C.defs['ec/' + k], '../')).join('');
  const TANQUE = require('./combustibles-pagina.js')('ec', { esc, tarjetas: tarjetas(['costo-viaje', 'costo-auto', 'matricula-vehicular', 'pico-y-placa']) });
  salir({ ruta: 'ec/combustibles.html', raiz: '../', scripts: [BASE_EC, 'tanque-ui.js'], llamada: "Calc.paginaTanque('ec')", cat: 'hogar', titulo: 'Precio de la gasolina en Ecuador hoy: cuánto cuesta llenar el tanque',
    desc: 'Precios de Extra, Ecopaís, Súper y diésel de este mes en Ecuador, cuánto cuesta llenar tu tanque, tu gasto por mes y cómo cambiaron en el año.',
    extraHead: migasLD([['Inicio', 'ec/'], ['Combustibles', 'ec/combustibles.html']]) + faqLD(TANQUE), cuerpo: TANQUE.html });
  const RINDE = require('./rinde-ec-pagina.js')({ esc, tarjetas: tarjetas(['plazo-fijo', 'seguro-de-depositos', 'inflacion', 'ahorro-retiro']) });
  salir({ ruta: 'ec/donde-rinde-mas.html', raiz: '../', scripts: [BASE_EC, 'paises/ec-rinde-ui.js'], llamada: "Calc.paginaRindeEC()", cat: 'finanzas', titulo: 'Pólizas en Ecuador: qué banco o cooperativa paga más',
    desc: 'Compara las tasas de pólizas a plazo fijo de bancos y cooperativas de Ecuador para tu monto y tu plazo, con el descuento de impuestos ya hecho.',
    extraHead: migasLD([['Inicio', 'ec/'], ['Dónde rinde más', 'ec/donde-rinde-mas.html']]) + faqLD(RINDE), cuerpo: RINDE.html });
  C._paisPagina = 'ec'; C.elegirPais('ec');
  const grupos = Object.keys(C.CATEGORIAS).map(k => { const ds = defs.filter(d => d.cat === k); return ds.length ? `<details class="grupo">${C.tituloGrupo(k, ds.length)}<ul>${ds.map(d => `<li><a href="${d.id}.html">${esc(d.titulo)}</a></li>`).join('')}</ul></details>` : ''; }).join('');
  const bienvenida = C.bienvenida();
  salir({ ruta: 'ec/index.html', raiz: '../', scripts: [...ARCHIVOS, ...MAPA, ...GENERALES], llamada: "Calc.fijarPais('ec'); Calc.portada()", atributos: ' data-raiz="../"', titulo: `${defs.length} calculadoras de Ecuador: IESS, décimos, renta y más`,
    desc: `${defs.length} calculadoras gratis para Ecuador: sueldo, IESS, décimos, despido, impuesto a la renta, RIMPE, jubilación, luz y matrícula. Con fuente y fecha.`,
    extraHead: ld({ '@type': 'WebPage', name: 'Todacuenta Ecuador', url: BASE + 'ec/', inLanguage: 'es-EC' }),
    cuerpo: `<main><section class="portada"><div class="envoltura"><div>${bienvenida}</div></div></section><section class="seccion"><div class="envoltura"><p><a href="combustibles.html">Gasolina: cuánto cuesta llenar el tanque</a></p><p><a href="donde-rinde-mas.html">Dónde rinde más tu plata</a></p><p><a href="provincias.html">Ecuador por provincia: décimo cuarto, canasta básica y empleo</a></p><div class="grupos">${grupos}</div></div></section></main>` });
  salir({ ruta: 'ec/perfil.html', raiz: '../', scripts: [...ARCHIVOS, ...GENERALES], llamada: "Calc.fijarPais('ec'); Calc.paginaPerfil()", atributos: ' data-raiz="../"', titulo: 'Mi perfil', desc: 'Arma tu panel con las calculadoras de Ecuador que te sirven y tus próximos vencimientos.', cuerpo: '<main class="envoltura"><h1>Mi perfil</h1></main>' });
  return defs.length;
}
module.exports = { ARCHIVOS, generar };
