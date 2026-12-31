/* Páginas de España (es/). Tiene portada propia, como Brasil: no se mezcla con los listados generales. */
'use strict';
const fs = require('fs'), path = require('path');
const DATOS = 'paises/es-comunidades-datos.js', IMPUESTOS = 'paises/es-impuestos.js';
const ARCHIVOS = ['paises/es.js', DATOS, 'paises/es-pensiones.js', IMPUESTOS, 'paises/es-negocios.js', 'paises/es-finanzas.js', 'paises/es-casa.js', 'paises/es-comunidades.js'];
const MAPA = ['paises/es-mapa.js', 'mapa.js', 'paises/es-comunidades-ui.js'];
const TEXTOS = '2026-12-28'; // última vez que cambiaron quiénes somos, contacto o privacidad

/* Archivos que necesita cada calculadora */
function scriptsDe(d) {
  const a = d._archivo, base = 'paises/es.js';
  if (a === base) return [base];
  if (a === 'paises/es-pensiones.js' || a === 'paises/es-finanzas.js') return [base, a];
  return [base, DATOS, IMPUESTOS, ...(a === IMPUESTOS ? [] : [a])];
}

/* El dibujo grande de una sección, el mismo de su tarjeta en la portada (`dibujo` en PAISES) */
let dibujo;
function generar(C, { pagina, escribir, urls, BASE, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc }) {
  const GUIA = require('./guias-espana.js')(C), COM = require('./guias-comunidades-es.js')(C), Z = C.zonas.es, secciones = C.pais('es').secciones;
  dibujo = ruta => { const s = secciones.find(x => x.url === ruta); return s && s.dibujo ? `<img src="../${s.dibujo}" alt="${esc(s.alt)}" width="900" height="637">` : ''; };
  const defs = C.orden.map(k => C.defs[k]).filter(d => d.pais === 'es'), nacionales = defs.filter(d => !d.provincia);
  const salir = o => { escribir(o.ruta, pagina({ pais: 'es', ...o, titulo: o.titulo + ' | Todacuenta' })); urls.push(BASE + o.ruta.replace(/(^|\/)index\.html$/, '$1')); };
  for (const d of defs) {
    const ruta = d.clave + '.html', raiz = '../'.repeat(d.clave.split('/').length - 1), c = d.provincia, g = c ? COM.calculadora(d) : GUIA.guia(d), desc = sinHtml(d.desc);
    const tema = nacionales.filter(o => o.cat === d.cat), i = tema.indexOf(d), otras = c ? ['es/gastos-compra-vivienda', 'es/hipoteca', 'es/cuanta-hipoteca'].map(k => C.defs[k]) : tema.slice(i + 1).concat(tema.slice(0, i)).slice(0, 4);
    const migas = [['Inicio', 'es/'], ...(c ? [['Comunidades', 'es/comunidades.html'], [c.nombre, `es/${c.id}/`]] : []), [d.titulo, ruta]];
    salir({ ruta, raiz, desc, titulo: d.titulo, scripts: scriptsDe(d), llamada: 'Calc.montar()', cat: d.cat, extraHead: migasLD(migas) + faqLD(g), atributos: ` data-calc="${d.clave}" data-raiz="${raiz}"`,
      cuerpo: `<main class="envoltura"><h1>${esc(d.titulo)}</h1><p>${esc(desc)}</p>${g.html || guiaHTML(g)}<section class="relacionadas" id="relacionadas"><h2>También te puede servir</h2><div class="tarjetas">${otras.map(o => tarjetaCalc(o, raiz)).join('')}</div></section></main>` });
  }
  GUIA.conferir();
  const deMapa = ['paises/es.js', DATOS, IMPUESTOS, 'paises/es-casa.js', 'paises/es-comunidades.js', ...MAPA];
  salir({ ruta: 'es/comunidades.html', raiz: '../', scripts: deMapa, llamada: 'Calc.paginaComunidades()', cat: 'impuestos', titulo: 'Impuestos por comunidad autónoma: mapa de ITP, herencias e IRPF',
    desc: 'Compara en el mapa lo que se paga en cada comunidad al comprar una vivienda, al heredar, en el IRPF y al comprar un coche usado.',
    extraHead: migasLD([['Inicio', 'es/'], ['Comunidades', 'es/comunidades.html']]), cuerpo: `<main class="envoltura"><h1>Impuestos por comunidad autónoma</h1>${COM.mapa()}</main>` });
  for (const c of Z.lista) salir({ ruta: `es/${c.id}/index.html`, raiz: '../../', scripts: deMapa, llamada: 'Calc.paginaComunidad()', atributos: ` data-comunidad="${c.id}"`, cat: 'impuestos', titulo: `Impuestos ${c.de}: vivienda, herencias e IRPF`,
    desc: `Lo que se paga ${c.en} al comprar una vivienda, al heredar${c.irpf ? ', en el IRPF' : ''} y al comprar un coche usado, y los festivos propios de 2027.`,
    extraHead: migasLD([['Inicio', 'es/'], ['Comunidades', 'es/comunidades.html'], [c.nombre, `es/${c.id}/`]]), cuerpo: `<main class="envoltura"><h1>Impuestos y festivos ${esc(c.de)}</h1>${COM.comunidad(c)}</main>` });
  for (const s of require('./es-secciones.js')({ esc }).filter(s => secciones.some(x => x.url === s.ruta))) salir({ ruta: s.ruta, raiz: '../', scripts: ['paises/es.js', ...s.scripts], llamada: s.llamada, cat: 'hogar', titulo: s.titulo, desc: s.desc,
    extraHead: migasLD([['Inicio', 'es/'], [s.nombre, s.ruta]]) + faqLD(s), cuerpo: s.html.replace('{{DIBUJO}}', dibujo(s.ruta)) });
  C._paisPagina = 'es'; C.elegirPais('es');
  const grupos = Object.keys(C.CATEGORIAS).map(k => { const ds = nacionales.filter(d => d.cat === k); return ds.length ? `<details class="grupo">${C.tituloGrupo(k, ds.length)}<ul>${ds.map(d => `<li><a href="${d.id}.html">${esc(d.titulo)}</a></li>`).join('')}</ul></details>` : ''; }).join('');
  const bienvenida = C.bienvenida();
  salir({ ruta: 'es/index.html', raiz: '../', scripts: [...ARCHIVOS, ...MAPA], llamada: "Calc.fijarPais('es'); Calc.portada()", atributos: ' data-raiz="../"', titulo: `${defs.length} calculadoras de España: sueldo, IRPF, hipoteca y autónomos`,
    desc: `${nacionales.length} calculadoras gratis para España y ${defs.length - nacionales.length} más por comunidad: sueldo neto, finiquito, paro, jubilación, Renta, autónomos, hipoteca y herencias. Con fuente y fecha.`,
    extraHead: ld({ '@type': 'WebPage', name: 'Todacuenta España', url: BASE + 'es/', inLanguage: 'es-ES' }),
    cuerpo: `<main><section class="portada"><div class="envoltura"><div>${bienvenida}</div></div></section><section class="seccion accesos"><div class="envoltura tarjetas">${secciones.map(s => `<a class="tarjeta" href="../${s.url}"><h2>${esc(s.titulo)}</h2><p>${esc(s.texto)}</p></a>`).join('')}</div></section><section class="seccion"><div class="envoltura"><p><a href="comunidades.html">Impuestos por comunidad autónoma</a></p><div class="grupos">${grupos}</div></div></section></main>` });
  salir({ ruta: 'es/perfil.html', raiz: '../', scripts: ARCHIVOS, llamada: "Calc.fijarPais('es'); Calc.paginaPerfil()", atributos: ' data-raiz="../"', titulo: 'Mi perfil', desc: 'Monta tu panel con las calculadoras que te sirven y tus próximos vencimientos.', cuerpo: '<main class="envoltura"><h1>Mi perfil</h1></main>' });
  for (const [a, titulo, desc] of [['quienes-somos', 'Quiénes somos y cómo calculamos', 'Qué es Todacuenta, de dónde salen las cifras de las calculadoras de España y qué hacemos cuando un dato no se puede confirmar.'], ['contacto', 'Contacto', 'Cómo avisar de un error, proponer una calculadora o hacer una consulta sobre la web.'], ['privacidad', 'Política de privacidad y cookies', 'Qué datos usa la web, qué se guarda en tu navegador y qué derechos tienes.']])
    salir({ ruta: `es/${a}.html`, raiz: '../', scripts: [], llamada: "Calc.fijarPais('es'); Calc.paginaTexto('../')", titulo, desc, cuerpo: fs.readFileSync(path.join(__dirname, `es-${a}.html`), 'utf8').replace(/{{FECHA}}/g, new Date(TEXTOS + 'T12:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })) });
  return defs.length;
}
module.exports = { ARCHIVOS, generar };
