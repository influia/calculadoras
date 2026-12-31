/* Páginas de Guatemala (gt/). Tiene portada propia, como México, y suma las calculadoras generales. */
'use strict';
const BASE_GT = 'paises/gt.js', DEPTOS = 'paises/gt-departamentos.js';
const ARCHIVOS = [BASE_GT, 'paises/gt-trabajo.js', 'paises/gt-igss.js', 'paises/gt-impuestos.js', 'paises/gt-negocios.js', 'paises/gt-finanzas.js', 'paises/gt-casa.js', DEPTOS];
const MAPA = ['paises/gt-mapa.js', 'mapa.js', 'paises/gt-departamentos-ui.js'];

function generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc }) {
  const GUIA = require('./guias-guatemala.js')(C), defs = C.orden.map(k => C.defs[k]).filter(d => d.pais === 'gt');
  const salir = o => { escribir(o.ruta, pagina({ pais: 'gt', ...o, titulo: o.titulo + ' | Todacuenta' })); urls.push(BASE + o.ruta.replace(/(^|\/)index\.html$/, '$1')); };
  const enGT = t => /guatemal|\bigss\b|\biusi\b|\bsat\b|\bdpi\b|bono 14|quetzal|cuchubal|transmetro/i.test(t) ? t : t + ' en Guatemala';
  for (const d of defs) {
    const g = GUIA.guia(d), ruta = d.clave + '.html', desc = sinHtml(d.desc), tema = defs.filter(o => o.cat === d.cat), i = tema.indexOf(d), otras = tema.slice(i + 1).concat(tema.slice(0, i)).slice(0, 4);
    salir({ ruta, raiz: '../', desc, titulo: enGT(d.titulo), scripts: d._archivo === BASE_GT ? [BASE_GT] : [BASE_GT, d._archivo], llamada: 'Calc.montar()', cat: d.cat, extraHead: migasLD([['Inicio', 'gt/'], [d.titulo, ruta]]) + faqLD(g), atributos: ` data-calc="${d.clave}" data-raiz="../"`,
      cuerpo: `<main class="envoltura"><h1>${esc(d.titulo)}</h1><p>${esc(desc)}</p>${guiaHTML(g)}<section class="relacionadas" id="relacionadas"><h2>También te puede servir</h2><div class="tarjetas">${otras.map(o => tarjetaCalc(o, '../')).join('')}</div></section></main>` });
  }
  GUIA.conferir();
  salir({ ruta: 'gt/departamentos.html', raiz: '../', scripts: [...ARCHIVOS, ...MAPA], llamada: 'Calc.paginaDepartamentosGt()', cat: 'hogar', titulo: 'Guatemala por departamento: mapa, pobreza y salario mínimo',
    desc: 'Toca tu departamento en el mapa de Guatemala y mira su población, cómo está la pobreza, el salario mínimo que le toca y quién lleva la luz.',
    extraHead: migasLD([['Inicio', 'gt/'], ['Departamentos', 'gt/departamentos.html']]), cuerpo: `<main class="envoltura"><h1>Guatemala por departamento</h1>${GUIA.mapa()}</main>` });
  /* Secciones especiales con datos que se actualizan solos (rama datos-gt) */
  const tarjetas = l => l.map(k => tarjetaCalc(C.defs['gt/' + k], '../')).join('');
  const GASOLINA = require('./gasolina-gt-pagina.js')({ esc, tarjetas: tarjetas(['gasto-gasolina', 'costo-viaje', 'tambo-de-gas', 'calcomania']) });
  salir({ ruta: 'gt/gasolina.html', raiz: '../', atributos: ' data-raiz="../"', scripts: [BASE_GT, 'paises/gt-gasolina-ui.js'], llamada: 'Calc.paginaGasolinaGt()', cat: 'hogar', titulo: 'Gasolina más barata en Guatemala esta semana',
    desc: 'Las gasolineras más baratas de la capital esta semana, el precio de la súper, la regular y el diésel en cada municipio, y el gas propano por empresa.',
    extraHead: migasLD([['Inicio', 'gt/'], ['Gasolina', 'gt/gasolina.html']]) + faqLD(GASOLINA), cuerpo: GASOLINA.html });
  const MERCADO = require('./mercado-gt-pagina.js')({ esc, tarjetas: tarjetas(['canasta-basica', 'presupuesto-del-mes', 'inflacion', 'quintales-y-libras']) });
  salir({ ruta: 'gt/mercado.html', raiz: '../', atributos: ' data-raiz="../"', scripts: [BASE_GT, 'paises/gt-mercado-ui.js'], llamada: 'Calc.paginaMercadoGt()', cat: 'hogar', titulo: 'Precios del mercado por departamento en Guatemala',
    desc: 'Cuánto cuestan el maíz, el frijol, el pollo, el tomate y 26 productos más en el mercado de cada departamento. Arma tu compra y compara. Datos del MAGA.',
    extraHead: migasLD([['Inicio', 'gt/'], ['Mercado', 'gt/mercado.html']]) + faqLD(MERCADO), cuerpo: MERCADO.html });
  C._paisPagina = 'gt'; C.elegirPais('gt');
  const grupos = Object.keys(C.CATEGORIAS).map(k => { const ds = defs.filter(d => d.cat === k); return ds.length ? `<details class="grupo">${C.tituloGrupo(k, ds.length)}<ul>${ds.map(d => `<li><a href="${d.id}.html">${esc(d.titulo)}</a></li>`).join('')}</ul></details>` : ''; }).join('');
  const bienvenida = C.bienvenida();
  salir({ ruta: 'gt/index.html', raiz: '../', scripts: [...ARCHIVOS, ...MAPA, ...GENERALES], llamada: "Calc.fijarPais('gt'); Calc.portada()", atributos: ' data-raiz="../"', titulo: `${defs.length} calculadoras de Guatemala`,
    desc: `${defs.length} calculadoras gratis para Guatemala: salario neto, indemnización, aguinaldo, Bono 14, IGSS, ISR, IVA, préstamos, luz y calcomanía. Con fuente y fecha.`,
    extraHead: ld({ '@type': 'WebPage', name: 'Todacuenta Guatemala', url: BASE + 'gt/', inLanguage: 'es-GT' }),
    cuerpo: `<main><section class="portada"><div class="envoltura"><div>${bienvenida}</div></div></section><section class="seccion"><div class="envoltura"><p><a href="gasolina.html">Gasolina más barata esta semana</a></p><p><a href="mercado.html">¿Cuánto cuesta el mercado en tu departamento?</a></p><p><a href="departamentos.html">Guatemala por departamento: población, pobreza y salario mínimo</a></p><div class="grupos">${grupos}</div></div></section></main>` });
  salir({ ruta: 'gt/perfil.html', raiz: '../', scripts: [...ARCHIVOS, ...GENERALES], llamada: "Calc.fijarPais('gt'); Calc.paginaPerfil()", atributos: ' data-raiz="../"', titulo: 'Mi perfil', desc: 'Arma tu panel con las calculadoras de Guatemala que te sirven y tus próximos vencimientos.', cuerpo: '<main class="envoltura"><h1>Mi perfil</h1></main>' });
  return defs.length;
}
module.exports = { ARCHIVOS, generar };
