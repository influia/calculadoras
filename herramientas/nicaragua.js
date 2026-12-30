/* Páginas de Nicaragua (ni/). Tiene portada propia, como México, y suma las calculadoras generales. */
'use strict';
const BASE_NI = 'paises/ni.js', DEPS = 'paises/ni-departamentos.js';
const ARCHIVOS = [BASE_NI, 'paises/ni-trabajo.js', 'paises/ni-inss.js', 'paises/ni-impuestos.js', 'paises/ni-negocios.js', 'paises/ni-finanzas.js', 'paises/ni-vida.js', DEPS];
const MAPA = ['paises/ni-mapa.js', 'mapa.js', 'paises/ni-departamentos-ui.js'];

function generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc }) {
  const GUIA = require('./guias-nicaragua.js')(C), defs = C.orden.map(k => C.defs[k]).filter(d => d.pais === 'ni');
  const salir = o => { escribir(o.ruta, pagina({ pais: 'ni', ...o, titulo: o.titulo + ' | Todacuenta' })); urls.push(BASE + o.ruta.replace(/(^|\/)index\.html$/, '$1')); };
  const enNi = t => /nicaragua|managua|\binss\b|\binvur\b|\bdgi\b/i.test(t) ? t : t + ' en Nicaragua';
  for (const d of defs) {
    const g = GUIA.guia(d), ruta = d.clave + '.html', desc = sinHtml(d.desc), tema = defs.filter(o => o.cat === d.cat), i = tema.indexOf(d), otras = tema.slice(i + 1).concat(tema.slice(0, i)).slice(0, 4);
    salir({ ruta, raiz: '../', desc, titulo: enNi(d.titulo), scripts: d._archivo === BASE_NI ? [BASE_NI] : [BASE_NI, d._archivo], llamada: 'Calc.montar()', cat: d.cat, extraHead: migasLD([['Inicio', 'ni/'], [d.titulo, ruta]]) + faqLD(g), atributos: ` data-calc="${d.clave}" data-raiz="../"`,
      cuerpo: `<main class="envoltura"><h1>${esc(d.titulo)}</h1><p>${esc(desc)}</p>${guiaHTML(g)}<section class="relacionadas" id="relacionadas"><h2>También te puede servir</h2><div class="tarjetas">${otras.map(o => tarjetaCalc(o, '../')).join('')}</div></section></main>` });
  }
  GUIA.conferir();
  salir({ ruta: 'ni/departamentos.html', raiz: '../', scripts: [...ARCHIVOS, ...MAPA], llamada: 'Calc.paginaDepartamentosNi()', cat: 'hogar', titulo: 'Nicaragua por departamento: mapa, población y distancias',
    desc: 'Tocá tu departamento en el mapa de Nicaragua y mirá su población, su tamaño, sus municipios y cuánto cuesta llegar desde Managua.',
    extraHead: migasLD([['Inicio', 'ni/'], ['Departamentos', 'ni/departamentos.html']]), cuerpo: `<main class="envoltura"><h1>Nicaragua por departamento</h1>${GUIA.mapa()}</main>` });
  /* Secciones especiales: la canasta usa los datos de la rama "datos-ni"; la luz, la tarifa de ni.js */
  const tarjetas = ids => ids.map(id => tarjetaCalc(C.defs['ni/' + id], '../')).join('');
  const CANASTA = require('./canasta-ni-pagina.js')({ esc, tarjetas: tarjetas(['canasta-basica', 'presupuesto', 'inflacion', 'salario-minimo']) });
  salir({ ruta: 'ni/canasta.html', raiz: '../', atributos: ' data-raiz="../"', scripts: [BASE_NI, 'paises/ni-canasta-ui.js'], llamada: 'Calc.paginaCanastaNi()', cat: 'hogar', titulo: 'Canasta básica de Nicaragua: precios y cuánto subió tu compra',
    desc: 'El precio del arroz, los frijoles, el queso y los demás productos de la canasta básica de Nicaragua, mes a mes desde 2007. Armá tu compra y comparala.',
    extraHead: migasLD([['Inicio', 'ni/'], ['Canasta básica', 'ni/canasta.html']]) + faqLD(CANASTA), cuerpo: CANASTA.html });
  const LUZ = require('./luz-ni-pagina.js')({ esc, tarjetas: tarjetas(['electrodomestico', 'precio-de-tu-luz', 'gas-butano', 'presupuesto']) });
  salir({ ruta: 'ni/luz.html', raiz: '../', atributos: ' data-raiz="../"', scripts: [BASE_NI, 'paises/ni-luz-ui.js'], llamada: 'Calc.paginaLuzNi()', cat: 'hogar', titulo: 'Recibo de luz en Nicaragua: calculá cuánto vas a pagar',
    desc: 'Calculá tu recibo de luz de Disnorte y Dissur con la tarifa del INE, el subsidio hasta 150 kWh, el alumbrado público y el IVA.',
    extraHead: migasLD([['Inicio', 'ni/'], ['Recibo de luz', 'ni/luz.html']]) + faqLD(LUZ), cuerpo: LUZ.html });
  C._paisPagina = 'ni'; C.elegirPais('ni');
  const grupos = Object.keys(C.CATEGORIAS).map(k => { const ds = defs.filter(d => d.cat === k); return ds.length ? `<details class="grupo">${C.tituloGrupo(k, ds.length)}<ul>${ds.map(d => `<li><a href="${d.id}.html">${esc(d.titulo)}</a></li>`).join('')}</ul></details>` : ''; }).join('');
  const bienvenida = C.bienvenida();
  salir({ ruta: 'ni/index.html', raiz: '../', scripts: [...ARCHIVOS, ...MAPA, ...GENERALES], llamada: "Calc.fijarPais('ni'); Calc.portada()", atributos: ' data-raiz="../"', titulo: `${defs.length} calculadoras de Nicaragua`,
    desc: `${defs.length} calculadoras gratis para Nicaragua: salario neto, aguinaldo, liquidación, IR, INSS, IVA, cuota fija, dólar y préstamos. Con fuente y fecha.`,
    extraHead: ld({ '@type': 'WebPage', name: 'Todacuenta Nicaragua', url: BASE + 'ni/', inLanguage: 'es-NI' }),
    cuerpo: `<main><section class="portada"><div class="envoltura"><div>${bienvenida}</div></div></section><section class="seccion"><div class="envoltura"><p><a href="canasta.html">¿Cuánto subió tu compra? La canasta básica, producto por producto</a></p><p><a href="luz.html">Recibo de luz: cuánto vas a pagar</a></p><p><a href="departamentos.html">Nicaragua por departamento: población y distancias</a></p><div class="grupos">${grupos}</div></div></section></main>` });
  salir({ ruta: 'ni/perfil.html', raiz: '../', scripts: [...ARCHIVOS, ...GENERALES], llamada: "Calc.fijarPais('ni'); Calc.paginaPerfil()", atributos: ' data-raiz="../"', titulo: 'Mi perfil', desc: 'Armá tu panel con las calculadoras de Nicaragua que te sirven y tus próximos vencimientos.', cuerpo: '<main class="envoltura"><h1>Mi perfil</h1></main>' });
  return defs.length;
}
module.exports = { ARCHIVOS, generar };
