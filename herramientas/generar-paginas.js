/* Genera una página HTML por calculadora, la portada, el perfil y el sitemap.
   Uso: node herramientas/generar-paginas.js
   Volvé a correrlo cada vez que agregues o renombres una calculadora. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');

const RAIZ = path.join(__dirname, '..');
const CONFIG = JSON.parse(fs.readFileSync(path.join(RAIZ, 'config.json'), 'utf8'));
const BASE = CONFIG.dominioPropio ? `https://${CONFIG.dominioPropio}/` : CONFIG.urlBase;
/* Datos y calculadoras provinciales; la portada y el mapa suman la parte visual */
const PROVINCIAS = ['paises/ar-provincias-datos.js', 'paises/ar-provincias.js'];
const MAPA = ['paises/ar-mapa.js', 'mapa.js', 'provincias-ui.js'];
const DEPARTAMENTOS = 'paises/bo-departamentos.js';
const MAPA_BO = ['paises/bo-mapa.js', 'mapa.js', 'paises/bo-departamentos-ui.js'];
const GENERALES = ['general.js', 'finanzas.js', 'negocios.js', 'matematica.js', 'salud.js', 'fechas.js', 'conversiones.js', 'hogar.js'];
const ARCHIVOS = ['paises/ar.js', 'paises/ar-mercadopago.js', ...PROVINCIAS, 'paises/bo.js', DEPARTAMENTOS, ...GENERALES];
const PORTADA = { ar: ['paises/ar.js', 'paises/ar-mercadopago.js', ...PROVINCIAS, ...MAPA], bo: ['paises/bo.js', DEPARTAMENTOS, ...MAPA_BO] };
const PRIVACIDAD = '2026-12-26'; // última vez que cambió el texto de la política
const HOY = new Date().toISOString().slice(0, 10);

const ctx = { console, Date, Math, Intl, JSON, Object, Array, String, Number, RegExp, Promise, Set, Map, isFinite, parseFloat };
const memoria = {};
ctx.localStorage = { getItem: k => k in memoria ? memoria[k] : null, setItem: (k, v) => { memoria[k] = String(v); } };
ctx.window = ctx;
vm.createContext(ctx);
const cargar = f => vm.runInContext(fs.readFileSync(path.join(RAIZ, 'assets/js', f), 'utf8'), ctx, { filename: f });
cargar('core.js');
const C = ctx.Calc, original = C.registrar;
let actual;
C.registrar = d => { d._archivo = actual; original(d); };
for (const f of ARCHIVOS) { actual = f; cargar(f); }

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const sinHtml = s => String(s).replace(/<[^>]+>/g, '');

/* Analytics, AdSense y verificación de Search Console, según config.json */
function terceros() {
  let h = '';
  if (CONFIG.googleVerificacion) h += `<meta name="google-site-verification" content="${esc(CONFIG.googleVerificacion)}">\n`;
  if (CONFIG.adsenseCliente) h += `<meta name="google-adsense-account" content="${esc(CONFIG.adsenseCliente)}">\n<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(CONFIG.adsenseCliente)}" crossorigin="anonymous"></script>\n`;
  if (CONFIG.googleAnalytics) h += `<script async src="https://www.googletagmanager.com/gtag/js?id=${esc(CONFIG.googleAnalytics)}"></script>\n<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${esc(CONFIG.googleAnalytics)}');</script>\n`;
  if (CONFIG.cloudflareAnalytics) h += `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "${esc(CONFIG.cloudflareAnalytics)}"}'></script>\n`;
  return h;
}

/* Fecha de cada página en el sitemap: cambia solo si cambió su contenido */
const SITEMAP = path.join(RAIZ, 'sitemap.xml'), fechas = {};
if (fs.existsSync(SITEMAP)) for (const [, u, f] of fs.readFileSync(SITEMAP, 'utf8').matchAll(/<loc>(.*?)<\/loc><lastmod>(.*?)<\/lastmod>/g)) fechas[u] = f;
function escribir(ruta, html) {
  const archivo = path.join(RAIZ, ruta), url = BASE + ruta.replace(/(^|\/)index\.html$/, '$1');
  if (!fs.existsSync(archivo) || fs.readFileSync(archivo, 'utf8') !== html || !fechas[url]) fechas[url] = HOY;
  fs.mkdirSync(path.dirname(archivo), { recursive: true });
  fs.writeFileSync(archivo, html);
}
const ld = datos => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...datos }).replace(/</g, '\\u003c')}</script>\n`;
/* pasos: [[nombre, ruta], …]; el último es la página actual */
const migasLD = pasos => ld({ '@type': 'BreadcrumbList', itemListElement: pasos.map(([name, r], i) => ({ '@type': 'ListItem', position: i + 1, name, item: BASE + r })) });

function pagina({ ruta, titulo, desc, raiz, cuerpo, scripts, llamada, atributos = '', extraHead = '', cat, pais = 'ar', imagen = 'assets/img/todacuenta.png', tipo = 'website' }) {
  const url = BASE + ruta.replace(/(^|\/)index\.html$/, '$1');
  C._paisPagina = pais; C.elegirPais(pais);
  C._raiz = raiz; // el pie va también en el HTML fijo, para buscadores que no ejecutan JavaScript
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(desc)}">
${extraHead}<link rel="canonical" href="${url}">
<meta property="og:type" content="${tipo}">
<meta property="og:site_name" content="Todacuenta">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="${pais === 'bo' ? 'es_BO' : 'es_AR'}">
<meta property="og:image" content="${BASE}${imagen}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0b1433">
<link rel="icon" href="${raiz}assets/img/icono.svg" type="image/svg+xml">
<link rel="icon" href="${raiz}assets/img/icono-96.png" type="image/png" sizes="96x96">
<link rel="apple-touch-icon" href="${raiz}assets/img/icono-180.png">
${['text', 'display'].map(f => `<link rel="preload" href="${raiz}assets/fonts/red-hat-${f}-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>`).join('\n')}
${terceros()}
<link rel="stylesheet" href="${raiz}assets/css/estilos.css">
</head>
<body${atributos}>
${C.cabecera(raiz)}
${cuerpo}
${C.pie(cat)}
<noscript><p>Esta página necesita JavaScript activado.</p></noscript>
${['core.js', ...scripts].map(s => `<script src="${raiz}assets/js/${s}"></script>`).join('\n')}
<script>${llamada}</script>
</body>
</html>
`;
}

const GUIAS = require('./guias.js');
const tablaHTML = ([cab, filas]) => `<div class="tabla-ancha"><table><thead><tr>${cab.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${filas.map(f => `<tr>${f.map((c, i) => i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
/* Suma a cada guía su ampliación: sección propia, tabla, errores comunes y más preguntas */
const AMPLIACIONES = require('./ampliaciones.js')(C);
for (const [id, x] of Object.entries(AMPLIACIONES)) {
  const g = GUIAS['general/' + id];
  if (!g) throw new Error('Ampliación sin guía: ' + id);
  g.extra = `<h2>${esc(x.h)}</h2>${x.p.map(t => `<p>${esc(t)}</p>`).join('')}${tablaHTML(x.t)}<h2>Errores comunes</h2><ul>${x.e.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
  g.faq = (g.faq || []).concat(x.f);
}
function guiaHTML(g) {
  let h = '<section class="guia" id="guia"><h2>Cómo funciona</h2>' + g.intro.map(t => `<p>${esc(t)}</p>`).join('');
  if (g.pasos) h += '<h3>Paso a paso</h3><ol>' + g.pasos.map(t => `<li>${esc(t)}</li>`).join('') + '</ol>';
  if (g.ejemplo) h += `<h2>Ejemplo</h2><p>${esc(g.ejemplo)}</p>`;
  h += g.extra || '';
  if (g.faq) h += '<h2>Preguntas frecuentes</h2>' + g.faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('');
  return h + '</section>';
}
const PROV = require('./guias-provincias.js')(C), DEPTO = require('./guias-departamentos.js')(C);
const EN_PAIS = { ar: [/argentina/i, ' en Argentina'], bo: [/bolivia/i, ' en Bolivia'] };
/* Archivos que necesita la página de una calculadora */
function scriptsDe(d) {
  if (d.pais === 'general') return ['paises/ar.js', 'paises/bo.js', d._archivo];
  if (d.pais === 'bo') return d.provincia ? ['paises/bo.js', DEPARTAMENTOS] : ['paises/bo.js'];
  if (d.provincia || d._archivo === 'paises/ar-provincias.js') return ['paises/ar.js', ...PROVINCIAS];
  return d._archivo === 'paises/ar.js' ? ['paises/ar.js'] : ['paises/ar.js', d._archivo];
}
function faqLD(g) {
  if (!g.faq) return '';
  const datos = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: g.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
  return `<script type="application/ld+json">${JSON.stringify(datos).replace(/</g, '\\u003c')}</script>\n`;
}

const defs = C.orden.map(k => C.defs[k]);
const { ARTICULOS, NOVEDADES } = require('./articulos.js')(C);
const fechaLarga = f => new Date(f + 'T12:00:00').toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' });
const tarjetaCalc = (d, raiz) => `<a class="tarjeta" href="${raiz}${d.clave}.html"><h3>${esc(d.titulo)}</h3><p>${d.corto}</p></a>`;
const tarjetaArticulo = (a, raiz, h = 'h3') => `<a class="tarjeta" href="${raiz}articulos/${a.slug}.html"><img src="${raiz}assets/img/articulos/${a.slug}.png" alt="" width="1200" height="630" loading="lazy"><span class="chip" style="background:${a.color}">${a.chip}</span><${h}>${esc(a.titulo)}</${h}><p>${esc(a.desc)}</p></a>`;
/* Otras calculadoras del mismo tema y país, y los artículos que hablan de esta */
function relacionadas(d, raiz) {
  if (d.provincia) return '';
  const tema = defs.filter(o => o.cat === d.cat && !o.provincia && (o.pais === d.pais || o.pais === 'general')), i = tema.indexOf(d);
  const otras = tema.slice(i + 1).concat(tema.slice(0, i)).sort((a, b) => (b.pais === d.pais) - (a.pais === d.pais)).slice(0, 4);
  const notas = ARTICULOS.filter(a => a.calcs.includes(d.clave));
  if (!otras.length && !notas.length) return '';
  return `<section class="relacionadas" id="relacionadas"><h2>También te puede servir</h2>${notas.map(a => `<p><a href="${raiz}articulos/${a.slug}.html">${esc(a.titulo)}</a></p>`).join('')}<div class="tarjetas">${otras.map(o => tarjetaCalc(o, raiz)).join('')}</div></section>`;
}
const urls = [];
for (const d of defs) {
  const ruta = d.clave + '.html';
  const lugar = EN_PAIS[d.pais];
  const titulo = d.titulo + (lugar && !lugar[0].test(d.titulo) && !(d.pais === 'ar' && (d.provincia || /patagonia/i.test(d.titulo))) ? (d.pais === 'bo' && d.provincia ? ', Bolivia' : lugar[1]) : '') + ' | Todacuenta';
  const g = d.provincia ? (d.pais === 'bo' ? DEPTO : PROV).calculadora(d) : GUIAS[d.clave];
  const desc = (g && g.meta) || sinHtml(d.desc).slice(0, 300);
  const raiz = '../'.repeat(d.clave.split('/').length - 1);
  const cuerpo = `<main class="envoltura"><h1>${esc(d.titulo)}</h1><p>${esc(desc)}</p>${g ? g.html || guiaHTML(g) : ''}${relacionadas(d, raiz)}</main>`;
  const migas = [['Inicio', ''], ...(d.provincia ? [[C.pais(d.pais).zonas.nombre, C.pais(d.pais).zonas.url], [d.provincia.nombre, `${d.pais}/${d.provincia.id}/`]] : []), [d.titulo, ruta]];
  escribir(ruta, pagina({ ruta, titulo, desc, raiz, cuerpo, scripts: scriptsDe(d), llamada: 'Calc.montar()', cat: d.cat, pais: d.pais === 'bo' ? 'bo' : 'ar', extraHead: migasLD(migas) + (g ? faqLD(g) : ''), atributos: ` data-calc="${d.clave}" data-raiz="${raiz}"` }));
  urls.push(BASE + ruta);
}

/* Mapa general y portada de cada provincia */
const DE_PROV = ['paises/ar.js', ...PROVINCIAS, ...MAPA];
escribir('ar/provincias.html', pagina({
  ruta: 'ar/provincias.html', raiz: '../', scripts: DE_PROV, llamada: 'Calc.paginaProvincias()',
  titulo: 'Calculadoras por provincia: mapa de impuestos de Argentina | Todacuenta',
  desc: 'Elegí tu provincia en el mapa y calculá Ingresos Brutos, sellos, patente, tasa de justicia y más con sus reglas. Compará las 24 jurisdicciones.',
  cuerpo: `<main class="envoltura"><h1>Calculadoras por provincia</h1>${PROV.mapa()}</main>`
}));
urls.push(BASE + 'ar/provincias.html');
for (const c of PROV.comparativas) {
  escribir(c.ruta, pagina({ ruta: c.ruta, raiz: '../', scripts: [], llamada: "Calc.paginaTexto('../')", titulo: c.titulo + ' | Todacuenta', desc: c.desc, extraHead: migasLD([['Inicio', ''], ['Provincias', 'ar/provincias.html'], [c.corto, c.ruta]]) + faqLD(c), cuerpo: `<main class="envoltura">${c.html}</main>`, cat: 'impuestos' }));
  urls.push(BASE + c.ruta);
}
/* Direcciones viejas: la calculadora de zona patagónica era una por provincia */
for (const p of C.provincias.lista.filter(p => p.patagonia)) {
  const a = BASE + 'ar/ganancias-patagonia.html';
  fs.writeFileSync(path.join(RAIZ, `ar/${p.id}/ganancias.html`), `<!DOCTYPE html>\n<html lang="es"><head><meta charset="utf-8"><title>Ganancias en la zona patagónica | Todacuenta</title><meta name="robots" content="noindex"><link rel="canonical" href="${a}"><meta http-equiv="refresh" content="0; url=${a}"></head><body><p>Esta calculadora se mudó: <a href="${a}">Ganancias en la zona patagónica</a>.</p></body></html>\n`);
}
for (const p of C.provincias.lista) {
  const ruta = `ar/${p.id}/`;
  escribir(ruta + 'index.html', pagina({
    ruta, raiz: '../../', scripts: DE_PROV, llamada: 'Calc.paginaProvincia()', atributos: ` data-provincia="${p.id}"`,
    titulo: `Calculadoras de ${p.de}: impuestos provinciales 2026 | Todacuenta`,
    desc: `Calculá los impuestos de ${p.de}: ${p.calcs.map(k => C.defs[k].tituloCorto).join(', ')}. Valores 2026 con su fuente.`,
    cuerpo: `<main class="envoltura"><h1>Calculadoras de ${esc(p.de)}</h1>${PROV.provincia(p)}</main>`
  }));
  urls.push(BASE + ruta);
}

/* Bolivia: mapa y portada de cada departamento */
const DE_DEPTO = ['paises/bo.js', DEPARTAMENTOS, ...MAPA_BO];
escribir('bo/departamentos.html', pagina({
  ruta: 'bo/departamentos.html', raiz: '../', scripts: DE_DEPTO, llamada: 'Calc.paginaDepartamentos()', pais: 'bo',
  titulo: 'Calculadoras por departamento: mapa de Bolivia | Todacuenta',
  desc: 'Elegí tu departamento en el mapa de Bolivia y calculá el impuesto a herencias y donaciones y los días hábiles con sus feriados.',
  cuerpo: `<main class="envoltura"><h1>Calculadoras por departamento</h1>${DEPTO.mapa()}</main>`
}));
urls.push(BASE + 'bo/departamentos.html');
for (const p of C.zonas.bo.lista) {
  const ruta = `bo/${p.id}/`;
  escribir(ruta + 'index.html', pagina({
    ruta, raiz: '../../', scripts: DE_DEPTO, llamada: 'Calc.paginaDepartamento()', atributos: ` data-departamento="${p.id}"`, pais: 'bo',
    titulo: `Calculadoras de ${p.nombre}, Bolivia: herencias y feriados | Todacuenta`,
    desc: `Calculadoras para ${p.nombre}: ${p.calcs.map(k => C.defs[k].tituloCorto.toLowerCase().replace('cobija', 'Cobija')).join(', ')}, con el feriado del ${p.fecha}.`,
    cuerpo: `<main class="envoltura"><h1>Calculadoras de ${esc(p.nombre)}</h1>${DEPTO.departamento(p)}</main>`
  }));
  urls.push(BASE + ruta);
}

/* Artículos */
const EDITOR = { name: 'Todacuenta', url: BASE, logo: BASE + 'assets/img/icono-512.png' };
for (const a of ARTICULOS) {
  const ruta = `articulos/${a.slug}.html`, imagen = `assets/img/articulos/${a.slug}.png`;
  const extraHead = migasLD([['Inicio', ''], ['Artículos', 'articulos/'], [a.titulo, ruta]]) + ld({
    '@type': 'Article', headline: a.titulo, description: a.desc, image: BASE + imagen, inLanguage: 'es', datePublished: a.fecha, dateModified: a.actualizado || a.fecha,
    mainEntityOfPage: BASE + ruta, author: { '@type': 'Organization', name: 'Todacuenta', url: BASE + 'acerca.html' }, publisher: { '@type': 'Organization', ...EDITOR }
  });
  escribir(ruta, pagina({
    ruta, raiz: '../', scripts: [], llamada: "Calc.paginaTexto('../')", titulo: a.titulo + ' | Todacuenta', desc: a.desc, imagen, tipo: 'article', extraHead,
    cuerpo: `<main class="envoltura"><article class="articulo"><div class="calc-cab"><div class="migas"><a href="../index.html">Inicio</a> › <a href="index.html">Artículos</a> › ${a.chip}</div>
<h1>${esc(a.titulo)}</h1><p class="bajada">${esc(a.desc)}</p><p class="aviso">Publicado el <time datetime="${a.fecha}">${fechaLarga(a.fecha)}</time>${a.actualizado ? ` · Actualizado el <time datetime="${a.actualizado}">${fechaLarga(a.actualizado)}</time>` : ''} · Por Todacuenta</p></div>
<img class="portada-art" src="../${imagen}" alt="${esc(a.portada.join('. '))}" width="1200" height="630">${a.html}
${a.fuentes.length ? `<section class="fuente"><strong>Fuentes:</strong> ${a.fuentes.map(([t, u]) => `<a href="${u}" rel="noopener" target="_blank">${t}</a>`).join(' · ')}</section>` : ''}
<p class="aviso">Este artículo es informativo y no reemplaza el consejo de un profesional. ¿Viste un error? <a href="../contacto.html">Escribinos</a>.</p></article>
<section class="relacionadas"><h2>Hacé la cuenta</h2><div class="tarjetas">${a.calcs.map(k => C.defs[k] ? tarjetaCalc(C.defs[k], '../') : `<a class="tarjeta" href="../${k}.html"><h3>Calculadoras por provincia</h3><p>Ingresos Brutos, sellos, patente y más, según dónde vivís.</p></a>`).join('')}</div></section></main>`
  }));
  urls.push(BASE + ruta);
}
escribir('articulos/index.html', pagina({
  ruta: 'articulos/index.html', raiz: '../', scripts: [], llamada: "Calc.paginaTexto('../')",
  titulo: 'Artículos y novedades sobre impuestos, trabajo y ahorro | Todacuenta', desc: 'Guías claras con ejemplos y cuentas resueltas sobre monotributo, vacaciones, Mercado Pago, préstamos y más, y las novedades del sitio.',
  extraHead: migasLD([['Inicio', ''], ['Artículos', 'articulos/']]),
  cuerpo: `<main class="envoltura"><section class="calc-cab"><div class="migas"><a href="../index.html">Inicio</a> › Artículos</div><h1>Artículos y novedades</h1><p>Temas de plata y trabajo explicados con ejemplos, y los últimos cambios del sitio.</p></section>
<div class="tarjetas con-foto">${ARTICULOS.map(a => tarjetaArticulo(a, '../', 'h2')).join('')}</div>
<section class="seccion"><h2>Novedades del sitio</h2><ul class="novedades">${NOVEDADES.map(([f, t]) => `<li><time datetime="${f}">${fechaLarga(f)}</time><span>${t}</span></li>`).join('')}</ul></section></main>`
}));
urls.push(BASE + 'articulos/');

const lista = [`<li><a href="ar/provincias.html">Calculadoras por provincia</a></li>`, `<li><a href="bo/departamentos.html">Calculadoras por departamento de Bolivia</a></li>`].concat(defs.filter(d => !d.provincia).map(d => `<li><a href="${d.clave}.html">${esc(d.titulo)}${d.pais === 'bo' && !/bolivia/i.test(d.titulo) ? ' en Bolivia' : ''}</a></li>`)).join('');
escribir('index.html', pagina({
  ruta: 'index.html', raiz: './', scripts: [], llamada: `Calc.abrirPortada(${JSON.stringify(PORTADA)}, ${JSON.stringify(GENERALES)})`,
  titulo: `Todacuenta: ${defs.length} calculadoras de impuestos, sueldo, finanzas, salud y más`,
  desc: `${defs.length} calculadoras gratuitas en español para Argentina y Bolivia: IVA, monotributo, Ganancias, sueldo neto, indemnización, jubilación, préstamos, IMC, conversores y más. Con cifras oficiales actualizadas y el resultado explicado.`,
  extraHead: ld({ '@type': 'WebSite', name: 'Todacuenta', url: BASE, inLanguage: 'es' }) + ld({ '@type': 'Organization', ...EDITOR, email: 'contacto@todacuenta.com' }) + `<meta name="claude:search" content="Sitio de calculadoras financieras, impositivas, de salud, matemática y conversores en español, con fondo azul marino y acentos de colores. Se elige el país y se calcula IVA, monotributo, Ganancias, sueldo neto, jubilación, préstamos, IMC y mucho más, con resultados explicados y escenarios comparables.">\n`,
  cuerpo: `<main><section class="portada"><div class="envoltura"><div>${C.BIENVENIDA}</div></div></section>
<section class="seccion"><div class="envoltura"><h2>Todas las calculadoras</h2><ul>${lista}</ul></div></section>
<section class="seccion" id="articulos"><div class="envoltura"><h2>Artículos y novedades</h2><div class="tarjetas con-foto">${ARTICULOS.slice(0, 3).map(a => tarjetaArticulo(a, './')).join('')}</div><p style="margin-top:20px"><a href="articulos/index.html">Ver todos los artículos y novedades</a></p></div></section></main>`
}));
escribir('perfil.html', pagina({
  ruta: 'perfil.html', raiz: './', scripts: ARCHIVOS, llamada: 'Calc.paginaPerfil()',
  titulo: 'Mi perfil | Todacuenta', desc: 'Armá tu tablero con las calculadoras que te sirven y tus próximos vencimientos.',
  cuerpo: '<main class="envoltura"><h1>Mi perfil</h1></main>'
}));
escribir('privacidad.html', pagina({
  ruta: 'privacidad.html', raiz: './', scripts: [], llamada: 'Calc.paginaTexto()',
  titulo: 'Política de privacidad y cookies | Todacuenta', desc: 'Qué datos usa el sitio, qué cookies usan los anuncios de Google y cómo desactivarlas.',
  cuerpo: fs.readFileSync(path.join(__dirname, 'privacidad.html'), 'utf8').replace(/{{FECHA}}/g, PRIVACIDAD)
}));
escribir('acerca.html', pagina({
  ruta: 'acerca.html', raiz: './', scripts: [], llamada: 'Calc.paginaTexto()',
  titulo: 'Quiénes somos | Todacuenta', desc: 'Qué es Todacuenta, para quién es y de dónde salen las cifras de sus calculadoras gratis.',
  cuerpo: fs.readFileSync(path.join(__dirname, 'acerca.html'), 'utf8')
}));
escribir('contacto.html', pagina({
  ruta: 'contacto.html', raiz: './', scripts: [], llamada: 'Calc.paginaTexto()',
  titulo: 'Contacto | Todacuenta', desc: 'Cómo escribirnos para avisar de un error, proponer una calculadora o hacer una consulta sobre el sitio.',
  cuerpo: fs.readFileSync(path.join(__dirname, 'contacto.html'), 'utf8')
}));
fs.writeFileSync(path.join(RAIZ, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  [BASE, ...urls, BASE + 'acerca.html', BASE + 'contacto.html', BASE + 'privacidad.html'].map(u => `  <url><loc>${u}</loc><lastmod>${fechas[u]}</lastmod></url>`).join('\n') + '\n</urlset>\n');
const pub = CONFIG.adsenseCliente.replace(/^ca-/, '');
if (pub) fs.writeFileSync(path.join(RAIZ, 'ads.txt'), `google.com, ${pub}, DIRECT, f08c47fec0942fa0\n`);
if (CONFIG.dominioPropio) fs.writeFileSync(path.join(RAIZ, 'CNAME'), CONFIG.dominioPropio + '\n');
fs.writeFileSync(path.join(RAIZ, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${BASE}sitemap.xml\n`);
fs.writeFileSync(path.join(RAIZ, '404.html'), `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Página no encontrada | Todacuenta</title><meta name="robots" content="noindex">
<link rel="stylesheet" href="${BASE}assets/css/estilos.css"></head>
<body><main class="envoltura" style="padding:60px 16px"><h1>No encontramos esa página</h1>
<p><a href="${BASE}">Volver a todas las calculadoras</a></p>
<p><a href="${BASE}acerca.html">Quiénes somos</a> · <a href="${BASE}contacto.html">Contacto</a> · <a href="${BASE}privacidad.html">Privacidad y cookies</a></p></main></body></html>
`);
const porCat = {};
defs.forEach(d => { porCat[d.cat] = (porCat[d.cat] || 0) + 1; });
console.log(`Generadas ${defs.length} calculadoras`, porCat);
