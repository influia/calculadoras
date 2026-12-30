/* Páginas de Uruguay (uy/). Tiene portada propia, como México, y suma las calculadoras generales. */
'use strict';
const BASE_UY = 'paises/uy.js', DEPTOS = 'paises/uy-departamentos.js';
const ARCHIVOS = [BASE_UY, 'paises/uy-trabajo.js', 'paises/uy-bps.js', 'paises/uy-impuestos.js', 'paises/uy-negocios.js', 'paises/uy-finanzas.js', 'paises/uy-casa.js', DEPTOS];
const MAPA = ['paises/uy-mapa.js', 'mapa.js', 'paises/uy-departamentos-ui.js'];

function generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc }) {
  const GUIA = require('./guias-uruguay.js')(C), defs = C.orden.map(k => C.defs[k]).filter(d => d.pais === 'uy');
  const salir = o => { escribir(o.ruta, pagina({ pais: 'uy', ...o, titulo: o.titulo + ' | Todacuenta' })); urls.push(BASE + o.ruta.replace(/(^|\/)index\.html$/, '$1')); };
  const enUruguay = t => /uruguay|montevideo|\bbps\b|\bute\b|\bose\b|\bui\b|\birpf\b|\biass\b|fonasa|irae|literal e|monotributo|patente|banco central/i.test(t) ? t : t + ' en Uruguay';
  for (const d of defs) {
    const g = GUIA.guia(d), ruta = d.clave + '.html', desc = sinHtml(d.desc), tema = defs.filter(o => o.cat === d.cat), i = tema.indexOf(d), otras = tema.slice(i + 1).concat(tema.slice(0, i)).slice(0, 4);
    salir({ ruta, raiz: '../', desc, titulo: enUruguay(d.titulo), scripts: d._archivo === BASE_UY ? [BASE_UY] : [BASE_UY, d._archivo], llamada: 'Calc.montar()', cat: d.cat, extraHead: migasLD([['Inicio', 'uy/'], [d.titulo, ruta]]) + faqLD(g), atributos: ` data-calc="${d.clave}" data-raiz="../"`,
      cuerpo: `<main class="envoltura"><h1>${esc(d.titulo)}</h1><p>${esc(desc)}</p>${guiaHTML(g)}<section class="relacionadas" id="relacionadas"><h2>También te puede servir</h2><div class="tarjetas">${otras.map(o => tarjetaCalc(o, '../')).join('')}</div></section></main>` });
  }
  GUIA.conferir();
  salir({ ruta: 'uy/departamentos.html', raiz: '../', scripts: [...ARCHIVOS, ...MAPA], llamada: 'Calc.paginaDepartamentosUy()', cat: 'hogar', titulo: 'Uruguay por departamento: mapa de alquileres, ingresos y distancias',
    desc: 'Tocá tu departamento en el mapa de Uruguay y mirá el alquiler promedio, los ingresos, la distancia a Montevideo y el descuento de nafta en la frontera.',
    extraHead: migasLD([['Inicio', 'uy/'], ['Departamentos', 'uy/departamentos.html']]), cuerpo: `<main class="envoltura"><h1>Uruguay por departamento</h1>${GUIA.mapa()}</main>` });
  /* Secciones especiales: los datos llegan en vivo de datosuruguay.com */
  const tarjetas = l => l.map(k => tarjetaCalc(C.defs['uy/' + k], '../')).join('');
  const DOLAR = require('./dolar-uy-pagina.js')({ esc, tarjetas: tarjetas(['conversor-dolar', 'pesos-ui-o-dolares', 'dolar-que-pierde', 'sueldo-en-dolares']) });
  salir({ ruta: 'uy/dolar.html', raiz: '../', scripts: [BASE_UY, 'dolar-pais-ui.js'], llamada: "Calc.paginaDolarPais('uy')", cat: 'dolar', titulo: 'Dólar hoy en Uruguay: precio del BROU, peso argentino e historia',
    desc: 'A cuánto compra y vende dólares, euros, reales y pesos argentinos el BROU, cuánto subió o bajó el dólar, un conversor y su precio en cualquier fecha desde 2000.',
    extraHead: migasLD([['Inicio', 'uy/'], ['Dólar', 'uy/dolar.html']]) + faqLD(DOLAR), cuerpo: DOLAR.html });
  const ALQ = require('./alquileres-uy-pagina.js')({ esc, tarjetas: tarjetas(['reajuste-alquiler', 'entrada-alquiler', 'garantia-alquiler', 'alquilar-o-comprar']) });
  salir({ ruta: 'uy/alquileres.html', raiz: '../', scripts: [BASE_UY, 'paises/uy-casa.js', 'paises/uy-alquileres-ui.js'], llamada: 'Calc.paginaAlquileresUY()', cat: 'hogar', titulo: 'Reajuste de alquileres e inflación en Uruguay',
    desc: 'Calculá cuánto sube tu alquiler con el coeficiente oficial, la UI, la UR o el dólar, mirá la inflación de cada mes y cuánto vale hoy un monto de antes.',
    extraHead: migasLD([['Inicio', 'uy/'], ['Alquileres e inflación', 'uy/alquileres.html']]) + faqLD(ALQ), cuerpo: ALQ.html });
  C._paisPagina = 'uy'; C.elegirPais('uy');
  const grupos = Object.keys(C.CATEGORIAS).map(k => { const ds = defs.filter(d => d.cat === k); return ds.length ? `<details class="grupo">${C.tituloGrupo(k, ds.length)}<ul>${ds.map(d => `<li><a href="${d.id}.html">${esc(d.titulo)}</a></li>`).join('')}</ul></details>` : ''; }).join('');
  const bienvenida = C.bienvenida();
  salir({ ruta: 'uy/index.html', raiz: '../', scripts: [...ARCHIVOS, ...MAPA, ...GENERALES], llamada: "Calc.fijarPais('uy'); Calc.portada()", atributos: ' data-raiz="../"', titulo: `${defs.length} calculadoras de Uruguay: sueldo líquido, BPS, IRPF y más`,
    desc: `${defs.length} calculadoras gratis para Uruguay: sueldo líquido, aguinaldo, despido, IRPF, IVA, monotributo, jubilación, alquiler, UTE, OSE y patente. Con fuente y fecha.`,
    extraHead: ld({ '@type': 'WebPage', name: 'Todacuenta Uruguay', url: BASE + 'uy/', inLanguage: 'es-UY' }),
    cuerpo: `<main><section class="portada"><div class="envoltura"><div>${bienvenida}</div></div></section><section class="seccion"><div class="envoltura"><p><a href="dolar.html">Dólar hoy en Uruguay</a></p><p><a href="alquileres.html">Alquileres e inflación</a></p><p><a href="departamentos.html">Uruguay por departamento: alquileres, ingresos y distancias</a></p><div class="grupos">${grupos}</div></div></section></main>` });
  salir({ ruta: 'uy/perfil.html', raiz: '../', scripts: [...ARCHIVOS, ...GENERALES], llamada: "Calc.fijarPais('uy'); Calc.paginaPerfil()", atributos: ' data-raiz="../"', titulo: 'Mi perfil', desc: 'Armá tu panel con las calculadoras de Uruguay que te sirven y tus próximos vencimientos.', cuerpo: '<main class="envoltura"><h1>Mi perfil</h1></main>' });
  return defs.length;
}
module.exports = { ARCHIVOS, generar };
