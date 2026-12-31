/* Páginas de Paraguay (py/). Tiene portada propia, como México, y suma las calculadoras generales. */
'use strict';
const BASE_PY = 'paises/py.js', DEPTOS = 'paises/py-departamentos.js';
const ARCHIVOS = [BASE_PY, 'paises/py-trabajo.js', 'paises/py-ips.js', 'paises/py-impuestos.js', 'paises/py-negocios.js', 'paises/py-finanzas.js', 'paises/py-casa.js', DEPTOS];
const MAPA = ['paises/py-mapa.js', 'mapa.js', 'paises/py-departamentos-ui.js'];

function generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc }) {
  const GUIA = require('./guias-paraguay.js')(C), defs = C.orden.map(k => C.defs[k]).filter(d => d.pais === 'py');
  const salir = o => { escribir(o.ruta, pagina({ pais: 'py', ...o, titulo: o.titulo + ' | Todacuenta' })); urls.push(BASE + o.ruta.replace(/(^|\/)index\.html$/, '$1')); };
  const enParaguay = t => /paraguay|asunción|\bips\b|\bande\b|essap|dnit|\birp\b|\bidu\b|\bire\b|resimple|che róga|tekopor|\bruc\b|guaran[ií]|caminera/i.test(t) ? t : t + ' en Paraguay';
  for (const d of defs) {
    const g = GUIA.guia(d), ruta = d.clave + '.html', desc = sinHtml(d.desc), tema = defs.filter(o => o.cat === d.cat), i = tema.indexOf(d), otras = tema.slice(i + 1).concat(tema.slice(0, i)).slice(0, 4);
    salir({ ruta, raiz: '../', desc, titulo: enParaguay(d.titulo), scripts: d._archivo === BASE_PY ? [BASE_PY] : [BASE_PY, d._archivo], llamada: 'Calc.montar()', cat: d.cat, extraHead: migasLD([['Inicio', 'py/'], [d.titulo, ruta]]) + faqLD(g), atributos: ` data-calc="${d.clave}" data-raiz="../"`,
      cuerpo: `<main class="envoltura"><h1>${esc(d.titulo)}</h1><p>${esc(desc)}</p>${guiaHTML(g)}<section class="relacionadas" id="relacionadas"><h2>También te puede servir</h2><div class="tarjetas">${otras.map(o => tarjetaCalc(o, '../')).join('')}</div></section></main>` });
  }
  GUIA.conferir();
  salir({ ruta: 'py/departamentos.html', raiz: '../', scripts: [...ARCHIVOS, ...MAPA], llamada: 'Calc.paginaDepartamentosPy()', cat: 'hogar', titulo: 'Paraguay por departamento: mapa de ingresos, pobreza y población',
    desc: 'Tocá tu departamento en el mapa de Paraguay y mirá cuánto ganan hombres y mujeres, qué parte vive en la pobreza y cuánta gente hay.',
    extraHead: migasLD([['Inicio', 'py/'], ['Departamentos', 'py/departamentos.html']]), cuerpo: `<main class="envoltura"><h1>Paraguay por departamento</h1>${GUIA.mapa()}</main>` });
  /* Secciones especiales */
  const tarjetas = l => l.map(k => tarjetaCalc(C.defs['py/' + k], '../')).join('');
  const DOLAR = require('./dolar-py-pagina.js')({ esc, tarjetas: tarjetas(['conversor-dolar', 'dolar-que-pierde', 'guaranies-o-dolares', 'sueldo-en-dolares']) });
  salir({ ruta: 'py/dolar.html', raiz: '../', scripts: [BASE_PY, 'paises/py-dolar-ui.js'], llamada: "Calc.paginaDolarPY()", cat: 'dolar', titulo: 'Dólar hoy en Paraguay: qué casa de cambio conviene',
    desc: 'Compará a cuánto compran y venden dólares, reales, pesos argentinos y euros las casas de cambio y los bancos de Paraguay, con precios en vivo.',
    extraHead: migasLD([['Inicio', 'py/'], ['Dólar', 'py/dolar.html']]) + faqLD(DOLAR), cuerpo: DOLAR.html });
  const TANQUE = require('./combustibles-pagina.js')('py', { esc, tarjetas: tarjetas(['costo-viaje', 'que-nafta-conviene', 'costo-auto', 'ganancia-bolt-uber']) });
  salir({ ruta: 'py/combustibles.html', raiz: '../', scripts: [BASE_PY, 'tanque-ui.js'], llamada: "Calc.paginaTanque('py')", cat: 'hogar', titulo: 'Precio de la nafta en Paraguay hoy: qué marca cobra menos',
    desc: 'Precios de nafta y diésel de Petropar, Copetrol, Shell, Petrobras, Puma y más, cuánto sale llenar tu tanque en cada una y tu gasto por mes.',
    extraHead: migasLD([['Inicio', 'py/'], ['Combustibles', 'py/combustibles.html']]) + faqLD(TANQUE), cuerpo: TANQUE.html });
  C._paisPagina = 'py'; C.elegirPais('py');
  const grupos = Object.keys(C.CATEGORIAS).map(k => { const ds = defs.filter(d => d.cat === k); return ds.length ? `<details class="grupo">${C.tituloGrupo(k, ds.length)}<ul>${ds.map(d => `<li><a href="${d.id}.html">${esc(d.titulo)}</a></li>`).join('')}</ul></details>` : ''; }).join('');
  const bienvenida = C.bienvenida();
  salir({ ruta: 'py/index.html', raiz: '../', scripts: [...ARCHIVOS, ...MAPA, ...GENERALES], llamada: "Calc.fijarPais('py'); Calc.portada()", atributos: ' data-raiz="../"', titulo: `${defs.length} calculadoras de Paraguay: IPS, aguinaldo, despido y más`,
    desc: `${defs.length} calculadoras gratis para Paraguay: salario mínimo, IPS, aguinaldo, despido, IVA, IRP, RESIMPLE, jubilación, ANDE y patente. Con fuente y fecha.`,
    extraHead: ld({ '@type': 'WebPage', name: 'Todacuenta Paraguay', url: BASE + 'py/', inLanguage: 'es-PY' }),
    cuerpo: `<main><section class="portada"><div class="envoltura"><div>${bienvenida}</div></div></section><section class="seccion"><div class="envoltura"><p><a href="dolar.html">Dólar hoy en Paraguay, por casa de cambio</a></p><p><a href="combustibles.html">Nafta y diésel, por marca</a></p><p><a href="departamentos.html">Paraguay por departamento: ingresos, pobreza y población</a></p><div class="grupos">${grupos}</div></div></section></main>` });
  salir({ ruta: 'py/perfil.html', raiz: '../', scripts: [...ARCHIVOS, ...GENERALES], llamada: "Calc.fijarPais('py'); Calc.paginaPerfil()", atributos: ' data-raiz="../"', titulo: 'Mi perfil', desc: 'Armá tu panel con las calculadoras de Paraguay que te sirven y tus próximos vencimientos.', cuerpo: '<main class="envoltura"><h1>Mi perfil</h1></main>' });
  return defs.length;
}
module.exports = { ARCHIVOS, generar };
