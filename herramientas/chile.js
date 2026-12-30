/* Páginas de Chile (cl/). Tiene portada propia que suma las calculadoras generales, como México. */
'use strict';
const BASE_CL = 'paises/cl.js', REGIONES = ['paises/cl-regiones-datos.js', 'paises/cl-regiones.js'];
const ARCHIVOS = [BASE_CL, 'paises/cl-trabajo.js', 'paises/cl-pension.js', 'paises/cl-impuestos.js', 'paises/cl-negocios.js', 'paises/cl-finanzas.js', 'paises/cl-vida.js', ...REGIONES];
const MAPA = ['paises/cl-mapa.js', 'mapa.js', 'paises/cl-regiones-ui.js'];

function generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc }) {
  const GUIA = require('./guias-chile.js')(C), defs = C.orden.map(k => C.defs[k]).filter(d => d.pais === 'cl');
  const salir = o => { escribir(o.ruta, pagina({ pais: 'cl', raiz: '../', atributos: ' data-raiz="../"', ...o, titulo: o.titulo + ' | Todacuenta' })); urls.push(BASE + o.ruta.replace(/(^|\/)index\.html$/, '$1')); };
  const enChile = t => /chile|\bafp\b|\buf\b|\butm\b|\bpgu\b|\bapv\b|fonasa|isapre|\brut\b|\bds1\b|\bf29\b|\bppm\b|\bpaes\b|pro pyme|iva 19|subsidio único|seguro de cesantía/i.test(t) ? t : t + ' en Chile';
  for (const d of defs) {
    const g = GUIA.guia(d), ruta = d.clave + '.html', desc = sinHtml(d.desc), tema = defs.filter(o => o.cat === d.cat), i = tema.indexOf(d), otras = tema.slice(i + 1).concat(tema.slice(0, i)).slice(0, 4);
    salir({ ruta, desc, titulo: enChile(d.titulo), cat: d.cat, scripts: REGIONES.includes(d._archivo) ? [BASE_CL, ...REGIONES] : [BASE_CL, d._archivo], llamada: 'Calc.montar()', atributos: ` data-calc="${d.clave}" data-raiz="../"`,
      extraHead: migasLD([['Inicio', 'cl/'], [d.titulo, ruta]]) + faqLD(g),
      cuerpo: `<main class="envoltura"><h1>${esc(d.titulo)}</h1><p>${esc(desc)}</p>${guiaHTML(g)}<section class="relacionadas" id="relacionadas"><h2>También te puede servir</h2><div class="tarjetas">${otras.map(o => tarjetaCalc(o, '../')).join('')}</div></section></main>` });
  }
  GUIA.conferir();
  salir({ ruta: 'cl/regiones.html', scripts: [...ARCHIVOS, ...MAPA], llamada: 'Calc.paginaRegiones()', cat: 'trabajo', titulo: 'Chile por región: mapa de ingresos, desempleo y vacaciones',
    desc: 'Toca tu región en el mapa de Chile y mira el ingreso medio, el desempleo, los días de vacaciones y los feriados propios. Compara las 16 regiones.',
    extraHead: migasLD([['Inicio', 'cl/'], ['Regiones', 'cl/regiones.html']]), cuerpo: `<main class="envoltura"><h1>Chile por región</h1>${GUIA.mapa()}</main>` });
  /* Secciones especiales con datos que se actualizan solos (rama datos-cl) */
  const tarjetas = l => l.map(k => tarjetaCalc(C.defs['cl/' + k], '../')).join('');
  const BENCINA = require('./bencina-cl-pagina.js')({ esc, tarjetas: tarjetas(['gasto-bencina', 'costo-auto', 'permiso-circulacion', 'credito-automotriz']) });
  salir({ ruta: 'cl/bencina.html', scripts: [BASE_CL, 'gasolina-ui.js'], llamada: "Calc.paginaGasolina('cl')", cat: 'hogar', titulo: 'Precio de la bencina hoy en Chile: la más barata cerca de ti',
    desc: 'Mira qué estaciones de tu comuna venden más barata la bencina 93, 95 y 97, el diésel y la parafina, y el promedio de cada región. Precios informados a la CNE.',
    extraHead: migasLD([['Inicio', 'cl/'], ['Bencina', 'cl/bencina.html']]) + faqLD(BENCINA), cuerpo: BENCINA.html });
  const FERIA = require('./feria-cl-pagina.js')({ esc, tarjetas: tarjetas(['cuenta-luz', 'aumento-sueldo']) });
  salir({ ruta: 'cl/feria-o-super.html', scripts: [BASE_CL, 'paises/cl-feria-ui.js'], llamada: 'Calc.paginaFeria()', cat: 'hogar', titulo: '¿Feria o supermercado? Dónde cuesta menos tu compra en Chile',
    desc: 'Compara los precios de frutas, verduras, carne, huevos y pan en la feria, el súper, la carnicería y la panadería de tu región. Con datos semanales de ODEPA.',
    extraHead: migasLD([['Inicio', 'cl/'], ['Feria o súper', 'cl/feria-o-super.html']]) + faqLD(FERIA), cuerpo: FERIA.html });
  C._paisPagina = 'cl'; C.elegirPais('cl');
  const grupos = Object.keys(C.CATEGORIAS).map(c => { const ds = defs.filter(d => d.cat === c); return ds.length ? `<details class="grupo">${C.tituloGrupo(c, ds.length)}<ul>${ds.map(d => `<li><a href="${d.id}.html">${esc(d.titulo)}</a></li>`).join('')}</ul></details>` : ''; }).join('');
  salir({ ruta: 'cl/index.html', scripts: [...ARCHIVOS, ...MAPA, ...GENERALES], llamada: "Calc.fijarPais('cl'); Calc.portada()", titulo: `${defs.length} calculadoras de Chile: sueldo líquido, finiquito, impuestos y UF`,
    desc: `${defs.length} calculadoras gratis para Chile: sueldo líquido, finiquito, boleta de honorarios, AFP, PGU, contribuciones, hipotecario en UF, permiso de circulación y más. Con cifras vigentes y su fuente.`,
    extraHead: ld({ '@type': 'WebPage', name: 'Todacuenta Chile', url: BASE + 'cl/', inLanguage: 'es-CL' }),
    cuerpo: `<main><section class="portada"><div class="envoltura"><div>${C.bienvenida()}</div></div></section><section class="seccion"><div class="envoltura"><p><a href="bencina.html">Bencina más barata cerca de ti</a></p><p><a href="feria-o-super.html">¿Feria o supermercado?</a></p><p><a href="regiones.html">Chile por región: ingresos, desempleo y vacaciones</a></p><div class="grupos">${grupos}</div></div></section></main>` });
  salir({ ruta: 'cl/perfil.html', scripts: [...ARCHIVOS, ...GENERALES], llamada: "Calc.fijarPais('cl'); Calc.paginaPerfil()", titulo: 'Mi perfil', desc: 'Arma tu tablero con las calculadoras que te sirven en Chile y tus próximos vencimientos.', cuerpo: '<main class="envoltura"><h1>Mi perfil</h1></main>' });
  return defs.length;
}
module.exports = { ARCHIVOS, generar };
