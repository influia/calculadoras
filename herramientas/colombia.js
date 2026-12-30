/* Páginas de Colombia (co/). Tiene portada propia, como México y Uruguay, y suma las calculadoras generales. */
'use strict';
const BASE_CO = 'paises/co.js', DEPTOS = 'paises/co-departamentos.js';
const ARCHIVOS = [BASE_CO, 'paises/co-trabajo.js', 'paises/co-pension.js', 'paises/co-impuestos.js', 'paises/co-negocios.js', 'paises/co-finanzas.js', 'paises/co-vida.js', DEPTOS];
const MAPA = ['paises/co-mapa.js', 'mapa.js', 'paises/co-departamentos-ui.js'];

function generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc }) {
  const GUIA = require('./guias-colombia.js')(C), defs = C.orden.map(k => C.defs[k]).filter(d => d.pais === 'co');
  const salir = o => { escribir(o.ruta, pagina({ pais: 'co', ...o, titulo: o.titulo + ' | Todacuenta' })); urls.push(BASE + o.ruta.replace(/(^|\/)index\.html$/, '$1')); };
  const enColombia = t => /colombia|bogot|dian|colpensiones|sena\b|\bsimple\b|\buvt\b|\bnit\b|temu|vis y vip|natillera/i.test(t) ? t : t + ' en Colombia';
  for (const d of defs) {
    const g = GUIA.guia(d), ruta = d.clave + '.html', desc = sinHtml(d.desc), tema = defs.filter(o => o.cat === d.cat), i = tema.indexOf(d), otras = tema.slice(i + 1).concat(tema.slice(0, i)).slice(0, 4);
    salir({ ruta, raiz: '../', desc, titulo: enColombia(d.titulo), scripts: d._archivo === BASE_CO ? [BASE_CO] : [BASE_CO, d._archivo], llamada: 'Calc.montar()', cat: d.cat, extraHead: migasLD([['Inicio', 'co/'], [d.titulo, ruta]]) + faqLD(g), atributos: ` data-calc="${d.clave}" data-raiz="../"`,
      cuerpo: `<main class="envoltura"><h1>${esc(d.titulo)}</h1><p>${esc(desc)}</p>${guiaHTML(g)}<section class="relacionadas" id="relacionadas"><h2>También te puede servir</h2><div class="tarjetas">${otras.map(o => tarjetaCalc(o, '../')).join('')}</div></section></main>` });
  }
  GUIA.conferir();
  salir({ ruta: 'co/departamentos.html', raiz: '../', scripts: [...ARCHIVOS, ...MAPA], llamada: 'Calc.paginaDepartamentosCo()', cat: 'hogar', titulo: 'Colombia por departamento: subsidio familiar, gasolina e IVA',
    desc: 'Toca tu departamento en el mapa de Colombia y mira cuánto paga el subsidio familiar, el precio de la gasolina y dónde no se cobra IVA.',
    extraHead: migasLD([['Inicio', 'co/'], ['Departamentos', 'co/departamentos.html']]), cuerpo: `<main class="envoltura"><h1>Colombia por departamento</h1>${GUIA.mapa()}</main>` });
  /* Secciones especiales: los datos llegan en vivo de datos.gov.co */
  const tarjetas = l => l.map(k => tarjetaCalc(C.defs['co/' + k], '../')).join('');
  const RINDE = require('./rinde-co-pagina.js')({ esc, tarjetas: tarjetas(['cdt', 'convertir-tasas', 'ahorro-para-la-universidad', 'capacidad-de-endeudamiento']) });
  salir({ ruta: 'co/donde-rinde-mas.html', raiz: '../', scripts: [BASE_CO, 'rinde-ui.js'], llamada: "Calc.paginaRinde('co')", cat: 'finanzas', titulo: 'Qué banco paga más en CDT hoy en Colombia',
    desc: 'Compara cuánto pagan más de 30 bancos por tu dinero en CDT de 30 a 360 días y en cuentas de ahorros, con las tasas que informan a la Superfinanciera.',
    extraHead: migasLD([['Inicio', 'co/'], ['Dónde rinde más', 'co/donde-rinde-mas.html']]) + faqLD(RINDE), cuerpo: RINDE.html });
  const DOLAR = require('./dolar-co-pagina.js')({ esc, tarjetas: tarjetas(['conversor-dolar', 'remesas']) });
  salir({ ruta: 'co/dolar.html', raiz: '../', scripts: [BASE_CO, 'dolar-pais-ui.js'], llamada: "Calc.paginaDolarPais('co')", cat: 'dolar', titulo: 'Dólar hoy en Colombia: TRM de hoy, de mañana e historia',
    desc: 'La TRM de hoy y la de mañana, cuánto subió o bajó, un gráfico de cinco años, un conversor y el precio del dólar en cualquier fecha desde 1991.',
    extraHead: migasLD([['Inicio', 'co/'], ['Dólar', 'co/dolar.html']]) + faqLD(DOLAR), cuerpo: DOLAR.html });
  C._paisPagina = 'co'; C.elegirPais('co');
  const grupos = Object.keys(C.CATEGORIAS).map(k => { const ds = defs.filter(d => d.cat === k); return ds.length ? `<details class="grupo">${C.tituloGrupo(k, ds.length)}<ul>${ds.map(d => `<li><a href="${d.id}.html">${esc(d.titulo)}</a></li>`).join('')}</ul></details>` : ''; }).join('');
  const bienvenida = C.bienvenida();
  salir({ ruta: 'co/index.html', raiz: '../', scripts: [...ARCHIVOS, ...MAPA, ...GENERALES], llamada: "Calc.fijarPais('co'); Calc.portada()", atributos: ' data-raiz="../"', titulo: `${defs.length} calculadoras de Colombia: sueldo, liquidación, renta y más`,
    desc: `${defs.length} calculadoras gratis para Colombia: sueldo neto, liquidación, prima, cesantías, renta, IVA, pensión, CDT, crédito, arriendo y más. Con fuente y fecha.`,
    extraHead: ld({ '@type': 'WebPage', name: 'Todacuenta Colombia', url: BASE + 'co/', inLanguage: 'es-CO' }),
    cuerpo: `<main><section class="portada"><div class="envoltura"><div>${bienvenida}</div></div></section><section class="seccion"><div class="envoltura"><p><a href="donde-rinde-mas.html">Qué banco paga más por tu plata</a></p><p><a href="dolar.html">Dólar hoy en Colombia</a></p><p><a href="departamentos.html">Colombia por departamento: subsidio familiar, gasolina e IVA</a></p><div class="grupos">${grupos}</div></div></section></main>` });
  salir({ ruta: 'co/perfil.html', raiz: '../', scripts: [...ARCHIVOS, ...GENERALES], llamada: "Calc.fijarPais('co'); Calc.paginaPerfil()", atributos: ' data-raiz="../"', titulo: 'Mi perfil', desc: 'Arma tu panel con las calculadoras de Colombia que te sirven y tus próximos vencimientos.', cuerpo: '<main class="envoltura"><h1>Mi perfil</h1></main>' });
  return defs.length;
}
module.exports = { ARCHIVOS, generar };
