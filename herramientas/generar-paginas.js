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
const ARCHIVOS = ['paises/ar.js', 'paises/ar-dolar.js', 'paises/ar-alquileres.js', 'paises/ar-sueldo-inflacion.js', 'paises/ar-rendimientos.js', 'paises/ar-mercadopago.js', ...PROVINCIAS, 'paises/bo.js', DEPARTAMENTOS, ...GENERALES];
const PORTADA = { ar: ['paises/ar.js', 'paises/ar-anses.js', 'paises/ar-dolar.js', 'paises/ar-alquileres.js', 'paises/ar-sueldo-inflacion.js', 'paises/ar-rendimientos.js', 'paises/ar-mercadopago.js', ...PROVINCIAS, ...MAPA], bo: ['paises/bo.js', DEPARTAMENTOS, ...MAPA_BO] };
/* Brasil va aparte, en portugués y con su propia portada: no se mezcla con los listados en español */
const BRASIL = ['paises/br.js', 'paises/br-inss.js', 'paises/br-impostos.js', 'paises/br-negocios.js', 'paises/br-financas.js', 'paises/br-casa.js', 'paises/br-estados-dados.js', 'paises/br-estados.js'];
const MAPA_BR = ['paises/br-mapa.js', 'mapa.js', 'paises/br-estados-ui.js'];
const ESPANA = require('./espana.js');
const URUGUAY = require('./uruguay.js'), CHILE = require('./chile.js'), PARAGUAY = require('./paraguay.js'), PERU = require('./peru.js'), ECUADOR = require('./ecuador.js'), COLOMBIA = require('./colombia.js'), PANAMA = require('./panama.js'), DOMINICANA = require('./dominicana.js'), GUATEMALA = require('./guatemala.js'), HONDURAS = require('./honduras.js'), VENEZUELA = require('./venezuela.js');
const COSTARICA = require('./costarica.js'), ELSALVADOR = require('./elsalvador.js'), PUERTORICO = require('./puertorico.js'), CUBA = require('./cuba.js');
const NICARAGUA = require('./nicaragua.js');
/* México también va aparte: usa las generales, pero tiene su portada, sus textos y su mapa (sin una página por estado) */
const MEXICO = ['paises/mx.js', 'paises/mx-trabajo.js', 'paises/mx-imss.js', 'paises/mx-impuestos.js', 'paises/mx-finanzas.js', 'paises/mx-vida.js', 'paises/mx-estados-datos.js', 'paises/mx-estados.js'];
const MAPA_MX = ['paises/mx-mapa.js', 'mapa.js', 'paises/mx-estados-ui.js'];
const PRIVACIDAD = '2026-12-28'; // última vez que cambió el texto de la política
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
cargar('idioma-pt.js'); cargar('idioma-es-es.js');
for (const f of [...ARCHIVOS, ...BRASIL, ...MEXICO, ...ESPANA.ARCHIVOS, ...URUGUAY.ARCHIVOS, ...CHILE.ARCHIVOS, ...PARAGUAY.ARCHIVOS, ...PERU.ARCHIVOS, ...ECUADOR.ARCHIVOS, ...COLOMBIA.ARCHIVOS, ...PANAMA.ARCHIVOS, ...DOMINICANA.ARCHIVOS, ...GUATEMALA.ARCHIVOS, ...HONDURAS.ARCHIVOS, ...VENEZUELA.ARCHIVOS, ...COSTARICA.ARCHIVOS, ...ELSALVADOR.ARCHIVOS, ...PUERTORICO.ARCHIVOS, ...CUBA.ARCHIVOS, ...NICARAGUA.ARCHIVOS, 'paises/ar-anses.js']) { actual = f; cargar(f); }

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const sinHtml = s => String(s).replace(/<[^>]+>/g, '');

/* Analytics, AdSense y verificación de Search Console, según config.json */
function terceros(pais) {
  let h = '';
  if (CONFIG.googleVerificacion) h += `<meta name="google-site-verification" content="${esc(CONFIG.googleVerificacion)}">\n`;
  if (CONFIG.adsenseCliente) h += `<meta name="google-adsense-account" content="${esc(CONFIG.adsenseCliente)}">\n`;
  /* España: sin código de anuncios hasta activar el mensaje de consentimiento que exige la UE */
  if (CONFIG.adsenseCliente && pais !== 'es') h += `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(CONFIG.adsenseCliente)}" crossorigin="anonymous"></script>\n`;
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
<html lang="${{ br: 'pt-BR', mx: 'es-MX', es: 'es-ES', uy: 'es-UY', cl: 'es-CL', py: 'es-PY', pe: 'es-PE', ec: 'es-EC', co: 'es-CO', pa: 'es-PA', do: 'es-DO', gt: 'es-GT', hn: 'es-HN', ve: 'es-VE', cr: 'es-CR', sv: 'es-SV', pr: 'es-PR', cu: 'es-CU' }[pais] || 'es'}">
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
<meta property="og:locale" content="${{ bo: 'es_BO', br: 'pt_BR', mx: 'es_MX', es: 'es_ES', uy: 'es_UY', cl: 'es_CL', py: 'es_PY', pe: 'es_PE', ec: 'es_EC', co: 'es_CO', pa: 'es_PA', do: 'es_DO', gt: 'es_GT', hn: 'es_HN', ve: 'es_VE', cr: 'es_CR', sv: 'es_SV', pr: 'es_PR', cu: 'es_CU' }[pais] || 'es_AR'}">
<meta property="og:image" content="${BASE}${imagen}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0b1433">
<link rel="icon" href="${raiz}assets/img/icono.svg" type="image/svg+xml">
<link rel="icon" href="${raiz}assets/img/icono-96.png" type="image/png" sizes="96x96">
<link rel="apple-touch-icon" href="${raiz}assets/img/icono-180.png">
${['text', 'display'].map(f => `<link rel="preload" href="${raiz}assets/fonts/red-hat-${f}-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>`).join('\n')}
${terceros(pais)}
<link rel="stylesheet" href="${raiz}assets/css/estilos.css">
</head>
<body${atributos}>
${C.cabecera(raiz)}
${cuerpo}
${C.pie(cat)}
<noscript><p>${pais === 'br' ? 'Esta página precisa do JavaScript ativado.' : 'Esta página necesita JavaScript activado.'}</p></noscript>
${['core.js', ...({ br: ['idioma-pt.js'], es: ['idioma-es-es.js'] }[pais] || []), ...scripts].map(s => `<script src="${raiz}assets/js/${s}"></script>`).join('\n')}
<script>${llamada}</script>
</body>
</html>
`;
}

const GUIAS = { ...require('./guias.js'), ...require('./guias-alquileres.js'), ...require('./guia-sueldo-inflacion.js') };
const tablaHTML = ([cab, filas]) => `<div class="tabla-ancha"><table><thead><tr>${cab.map(c => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${filas.map(f => `<tr>${f.map((c, i) => i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
/* Suma a cada guía su ampliación: sección propia, tabla, errores comunes y más preguntas */
const AMPLIACIONES = require('./ampliaciones.js')(C);
for (const [id, x] of Object.entries(AMPLIACIONES)) {
  const g = GUIAS['general/' + id];
  if (!g) throw new Error('Ampliación sin guía: ' + id);
  g.extra = `<h2>${esc(x.h)}</h2>${x.p.map(t => `<p>${esc(t)}</p>`).join('')}${tablaHTML(x.t)}<h2>Errores comunes</h2><ul>${x.e.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
  g.faq = (g.faq || []).concat(x.f);
}
function guiaHTML(g, pt) {
  let h = `<section class="guia" id="guia"><h2>${pt ? 'Como funciona' : 'Cómo funciona'}</h2>` + g.intro.map(t => `<p>${esc(t)}</p>`).join('');
  if (g.pasos) h += '<h3>Paso a paso</h3><ol>' + g.pasos.map(t => `<li>${esc(t)}</li>`).join('') + '</ol>';
  if (g.ejemplo) h += `<h2>${pt ? 'Exemplo' : 'Ejemplo'}</h2><p>${esc(g.ejemplo)}</p>`;
  h += g.extra || '';
  if (g.faq) h += `<h2>${pt ? 'Perguntas frequentes' : 'Preguntas frecuentes'}</h2>` + g.faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('');
  return h + '</section>';
}
/* Video vertical de una página: aparece solo si existen assets/videos/<ruta-con-guiones>.mp4 y .jpg */
function videoHTML(clave, raiz, titulo) {
  const v = 'assets/videos/' + clave.replace(/\//g, '-');
  if (!['.mp4', '.jpg'].every(x => fs.existsSync(path.join(RAIZ, v + x)))) return '';
  return `<section class="video" id="video"><h2>Miralo en un minuto</h2><video controls playsinline preload="none" poster="${raiz}${v}.jpg" aria-label="${esc(titulo)}"><source src="${raiz}${v}.mp4" type="video/mp4"></video></section>`;
}
const PROV = require('./guias-provincias.js')(C), DEPTO = require('./guias-departamentos.js')(C);
const EN_PAIS = { ar: [/argentina/i, ' en Argentina'], bo: [/bolivia/i, ' en Bolivia'] };
/* Archivos que necesita la página de una calculadora */
function scriptsDe(d) {
  if (d.pais === 'general') return ['paises/ar.js', 'paises/bo.js', 'paises/mx.js', 'paises/uy.js', 'paises/cl.js', 'paises/py.js', 'paises/pe.js', 'paises/ec.js', 'paises/co.js', 'paises/pa.js', 'paises/do.js', 'paises/gt.js', 'paises/hn.js', 'paises/ve.js', 'paises/cr.js', 'paises/sv.js', 'paises/pr.js', 'paises/cu.js', d._archivo];
  if (d.pais === 'bo') return d.provincia ? ['paises/bo.js', DEPARTAMENTOS] : ['paises/bo.js'];
  if (d.provincia || d._archivo === 'paises/ar-provincias.js') return ['paises/ar.js', ...PROVINCIAS];
  return d._archivo === 'paises/ar.js' ? ['paises/ar.js'] : ['paises/ar.js', ...(d.requiere || []), d._archivo];
}
function faqLD(g) {
  if (!g.faq) return '';
  const datos = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: g.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
  return `<script type="application/ld+json">${JSON.stringify(datos).replace(/</g, '\\u003c')}</script>\n`;
}

const defs = C.orden.map(k => C.defs[k]).filter(d => !['br', 'mx', 'es', 'uy', 'cl', 'py', 'pe', 'ec', 'co', 'pa', 'do', 'gt', 'hn', 've', 'cr', 'sv', 'pr', 'cu', 'ni'].includes(d.pais)), [defsBR, defsMX] = ['br', 'mx'].map(p => C.orden.map(k => C.defs[k]).filter(d => d.pais === p));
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
  const cuerpo = `<main class="envoltura"><h1>${esc(d.titulo)}</h1><p>${esc(desc)}</p>${videoHTML(d.clave, raiz, d.titulo)}${g ? g.html || guiaHTML(g) : ''}${relacionadas(d, raiz)}</main>`;
  const migas = [['Inicio', ''], ...(d.provincia ? [[C.pais(d.pais).zonas.nombre, C.pais(d.pais).zonas.url], [d.provincia.nombre, `${d.pais}/${d.provincia.id}/`]] : []), [d.titulo, ruta]];
  escribir(ruta, pagina({ ruta, titulo, desc, raiz, cuerpo, scripts: scriptsDe(d), llamada: 'Calc.montar()' + (d.despues ? `; ${d.despues}` : ''), cat: d.cat, pais: d.pais === 'bo' ? 'bo' : 'ar', extraHead: migasLD(migas) + (g ? faqLD(g) : ''), atributos: ` data-calc="${d.clave}" data-raiz="${raiz}"` }));
  urls.push(BASE + ruta);
}

/* Sección del dólar */
const DOLAR = require('./dolar.js')(C, { esc, fechaLarga, tarjetaCalc });
escribir('ar/dolar.html', pagina({
  ruta: 'ar/dolar.html', raiz: '../', scripts: ['paises/ar.js', 'paises/ar-dolar.js', 'dolar-ui.js'], llamada: 'Calc.paginaDolar()', cat: 'dolar',
  titulo: 'Dólar hoy en Argentina: oficial, blue, MEP, tarjeta y bancos | Todacuenta',
  desc: 'El precio de todos los dólares en Argentina, banco por banco, con su evolución, noticias explicadas y calculadoras para comparar y convertir.',
  extraHead: migasLD([['Inicio', ''], ['Dólar', 'ar/dolar.html']]) + faqLD(DOLAR), cuerpo: DOLAR.html
}));
urls.push(BASE + 'ar/dolar.html');

/* El changuito: comparador de supermercados */
const CHANGUITO = require('./changuito-pagina.js')({ esc });
escribir('ar/changuito.html', pagina({
  ruta: 'ar/changuito.html', raiz: '../', scripts: ['paises/ar.js', 'changuito-ui.js'], llamada: 'Calc.paginaChanguito()',
  titulo: 'Comparar precios de supermercados en Argentina: El changuito | Todacuenta',
  desc: 'Armá tu lista y mirá en qué supermercado de tu zona sale menos la compra completa. Precios actualizados todos los días.',
  extraHead: migasLD([['Inicio', ''], ['El changuito', 'ar/changuito.html']]) + faqLD(CHANGUITO), cuerpo: CHANGUITO.html
}));
urls.push(BASE + 'ar/changuito.html');
/* Cuándo y cuánto cobro (ANSES) */
const ANSES = require('./anses.js')(C, { esc, fechaLarga, tarjetaCalc });
escribir('ar/cuando-cobro.html', pagina({
  ruta: 'ar/cuando-cobro.html', raiz: '../', scripts: ['paises/ar.js', 'paises/ar-anses.js', 'anses-ui.js'], llamada: 'Calc.paginaAnses()', cat: 'jubilacion',
  titulo: `Cuándo cobro ANSES en ${ANSES.mesAnio}: fechas y montos por DNI | Todacuenta`,
  desc: `Con el último número de tu DNI, mirá qué día cobrás y cuánto en ${ANSES.mesAnio}: jubilaciones, pensiones, PUAM, AUH y SUAF, y el calendario de todo el año.`,
  extraHead: migasLD([['Inicio', ''], ['Cuándo y cuánto cobro', 'ar/cuando-cobro.html']]) + faqLD(ANSES), cuerpo: ANSES.html
}));
urls.push(BASE + 'ar/cuando-cobro.html');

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

/* Bolivia: secciones especiales */
{
  const tarjetas = l => l.map(x => tarjetaCalc(C.defs[x], '../')).join('');
  const DOLAR_BO = require('./dolar-bo-pagina.js')({ esc, tarjetas: tarjetas(['bo/conversor-dolar', 'bo/sueldo-liquido', 'bo/aguinaldo', 'bo/finiquito']) });
  escribir('bo/dolar.html', pagina({
    ruta: 'bo/dolar.html', raiz: '../', scripts: ['paises/bo.js', 'dolar-pais-ui.js'], llamada: "Calc.paginaDolarPais('bo')", cat: 'dolar', pais: 'bo', titulo: 'Dólar hoy en Bolivia: oficial, paralelo e historia | Todacuenta',
    desc: 'A cuánto están el dólar oficial y el paralelo en Bolivia, cuál conviene para comprar o vender, un conversor y cuánto valía en cualquier fecha.',
    extraHead: migasLD([['Inicio', ''], ['Dólar', 'bo/dolar.html']]) + faqLD(DOLAR_BO), cuerpo: DOLAR_BO.html
  }));
  const TANQUE_BO = require('./combustibles-pagina.js')('bo', { esc, tarjetas: tarjetas(['bo/impuesto-vehiculo', 'bo/transferencia-vehiculo', 'bo/conversor-dolar', 'bo/sueldo-liquido']) });
  escribir('bo/combustibles.html', pagina({
    ruta: 'bo/combustibles.html', raiz: '../', scripts: ['paises/bo.js', 'tanque-ui.js'], llamada: "Calc.paginaTanque('bo')", cat: 'hogar', pais: 'bo', titulo: 'Precio de la gasolina y el diésel en Bolivia hoy | Todacuenta',
    desc: 'Precios de la gasolina, el diésel, el GNV y la garrafa en Bolivia, cuánto cuesta llenar tu tanque, tu gasto por mes y cada cambio del diésel.',
    extraHead: migasLD([['Inicio', ''], ['Combustibles', 'bo/combustibles.html']]) + faqLD(TANQUE_BO), cuerpo: TANQUE_BO.html
  }));
  urls.push(BASE + 'bo/dolar.html', BASE + 'bo/combustibles.html');
}

/* Brasil */
{
  const GUIA_BR = require('./guias-brasil.js')(C), ESTADOS = require('./guias-estados-br.js')(C);
  const DE_ESTADO = ['paises/br.js', 'paises/br-impostos.js', 'paises/br-estados-dados.js', 'paises/br-estados.js'];
  const nacionales = defsBR.filter(d => !d.provincia);
  const scriptsBR = d => d._archivo === 'paises/br.js' ? ['paises/br.js'] : d._archivo === 'paises/br-estados.js' ? ['paises/br.js', 'paises/br-estados-dados.js', 'paises/br-estados.js'] : d._archivo === 'paises/br-financas.js' ? ['paises/br.js', 'paises/br-impostos.js', d._archivo] : ['paises/br.js', d._archivo];
  const salir = o => { escribir(o.ruta, pagina({ pais: 'br', ...o, titulo: o.titulo + ' | Todacuenta' })); urls.push(BASE + o.ruta.replace(/(^|\/)index\.html$/, '$1')); };
  for (const d of defsBR) {
    const ruta = d.clave + '.html', raiz = '../'.repeat(d.clave.split('/').length - 1), p = d.provincia, g = p ? ESTADOS.calculadora(d) : GUIA_BR.guia(d), desc = sinHtml(d.desc);
    const tema = nacionales.filter(o => o.cat === d.cat), i = tema.indexOf(d), otras = p ? [] : tema.slice(i + 1).concat(tema.slice(0, i)).slice(0, 4);
    const rel = otras.length ? `<section class="relacionadas" id="relacionadas"><h2>Também pode ajudar</h2><div class="tarjetas">${otras.map(o => tarjetaCalc(o, raiz)).join('')}</div></section>` : '';
    const migas = [['Início', 'br/'], ...(p ? [['Estados', 'br/estados.html'], [p.nombre, `br/${p.id}/`]] : []), [d.titulo, ruta]];
    salir({ ruta, raiz, desc, titulo: d.titulo, scripts: scriptsBR(d), llamada: 'Calc.montar()', cat: d.cat, extraHead: migasLD(migas) + faqLD(g), atributos: ` data-calc="${d.clave}" data-raiz="${raiz}"`,
      cuerpo: `<main class="envoltura"><h1>${esc(d.titulo)}</h1><p>${esc(desc)}</p>${g.html || guiaHTML(g, true)}${rel}</main>` });
  }
  GUIA_BR.conferir();
  const mapaBR = [...DE_ESTADO, ...MAPA_BR];
  salir({ ruta: 'br/estados.html', raiz: '../', scripts: mapaBR, llamada: 'Calc.paginaEstados()', cat: 'impuestos', titulo: 'Impostos por estado 2027: mapa do IPVA, herança e ICMS',
    desc: 'Escolha seu estado no mapa do Brasil e calcule o IPVA, o imposto sobre herança e doação e o ICMS. Compare as alíquotas dos 26 estados e do Distrito Federal.',
    extraHead: migasLD([['Início', 'br/'], ['Estados', 'br/estados.html']]), cuerpo: `<main class="envoltura"><h1>Impostos por estado</h1>${ESTADOS.mapa()}</main>` });
  for (const p of C.zonas.br.lista) salir({ ruta: `br/${p.id}/index.html`, raiz: '../../', scripts: mapaBR, llamada: 'Calc.paginaEstado()', atributos: ` data-estado="${p.id}"`, cat: 'impuestos', titulo: `Impostos ${p.de} 2027: IPVA, herança e ICMS`,
    desc: `Calcule os impostos ${p.de}: IPVA 2027 de carro e moto, ${p.itcmd ? `${p.itcmd.nome} sobre herança e doação` : 'isenções'} e ICMS de ${p.icms.toLocaleString('pt-BR')}%, com exemplos e comparação com a região.`,
    extraHead: migasLD([['Início', 'br/'], ['Estados', 'br/estados.html'], [p.nombre, `br/${p.id}/`]]), cuerpo: `<main class="envoltura"><h1>Impostos ${esc(p.de)}</h1>${ESTADOS.estado(p)}</main>` });
  /* Secciones especiales: los datos los arma .github/workflows/brasil.yml */
  const cartoes = l => l.map(k => tarjetaCalc(C.defs['br/' + k], '../')).join('');
  const JUROS = require('./juros-br-pagina.js')({ esc, tarjetas: cartoes(['emprestimo-pessoal', 'consignado-inss', 'financiamento-veiculo', 'quitacao-antecipada']) });
  salir({ ruta: 'br/juros-dos-bancos.html', raiz: '../', scripts: ['paises/br.js', 'paises/br-juros-ui.js'], llamada: 'Calc.paginaJurosBR()', cat: 'finanzas', titulo: 'Qual banco cobra menos juros hoje: empréstimo, consignado e carro',
    desc: 'Compare a taxa de juros que cada banco cobra no empréstimo pessoal, consignado, carro, imóvel, cartão e cheque especial, com dados do Banco Central.',
    extraHead: migasLD([['Início', 'br/'], ['Juros dos bancos', 'br/juros-dos-bancos.html']]) + faqLD(JUROS), cuerpo: JUROS.html });
  const COMB = require('./combustivel-br-pagina.js')({ esc, tarjetas: cartoes(['etanol-ou-gasolina', 'custo-mensal-carro', 'comparar-ipva', 'financiamento-veiculo']) });
  salir({ ruta: 'br/combustivel.html', raiz: '../', scripts: ['paises/br.js', 'paises/br-combustivel-ui.js'], llamada: 'Calc.paginaCombustivelBR()', cat: 'hogar', titulo: 'Posto mais barato da sua cidade: gasolina, etanol, diesel e gás',
    desc: 'Veja os postos com a gasolina, o etanol, o diesel e o botijão mais baratos em cerca de 400 cidades do Brasil, e se hoje compensa etanol ou gasolina.',
    extraHead: migasLD([['Início', 'br/'], ['Combustível', 'br/combustivel.html']]) + faqLD(COMB), cuerpo: COMB.html });
  C._paisPagina = 'br';
  const grupos = Object.keys(C.CATEGORIAS).map(c => { const ds = nacionales.filter(d => d.cat === c); return ds.length ? `<details class="grupo">${C.tituloGrupo(c, ds.length)}<ul>${ds.map(d => `<li><a href="${d.id}.html">${esc(d.titulo)}</a></li>`).join('')}</ul></details>` : ''; }).join('');
  const bienvenida = C.bienvenida();
  salir({ ruta: 'br/index.html', raiz: '../', scripts: [...BRASIL, ...MAPA_BR], llamada: "Calc.fijarPais('br'); Calc.portada()", atributos: ' data-raiz="../"', titulo: `${defsBR.length} calculadoras do Brasil: salário, impostos, INSS, MEI e financiamento`,
    desc: `${nacionales.length} calculadoras gratuitas para o Brasil e mais ${defsBR.length - nacionales.length} por estado: salário líquido, rescisão, férias, aposentadoria, Imposto de Renda, MEI, financiamento, IPVA e herança. Valores com fonte e data.`,
    extraHead: ld({ '@type': 'WebPage', name: 'Todacuenta Brasil', url: BASE + 'br/', inLanguage: 'pt-BR' }),
    cuerpo: `<main><section class="portada"><div class="envoltura"><div>${bienvenida}</div></div></section><section class="seccion"><div class="envoltura"><p><a href="juros-dos-bancos.html">Qual banco cobra menos juros</a></p><p><a href="combustivel.html">Posto mais barato da cidade</a></p><p><a href="estados.html">Impostos por estado: IPVA, herança e ICMS</a></p><div class="grupos">${grupos}</div></div></section></main>` });
  salir({ ruta: 'br/perfil.html', raiz: '../', scripts: BRASIL, llamada: "Calc.fijarPais('br'); Calc.paginaPerfil()", atributos: ' data-raiz="../"', titulo: 'Meu perfil', desc: 'Monte seu painel com as calculadoras que servem para você e seus próximos vencimentos.', cuerpo: '<main class="envoltura"><h1>Meu perfil</h1></main>' });
  for (const [a, titulo, desc] of [['sobre', 'Quem somos e como calculamos', 'O que é o Todacuenta, de onde vêm os valores das calculadoras do Brasil e o que fazemos quando um dado não pode ser confirmado.'], ['contato', 'Contato', 'Como avisar de um erro, sugerir uma calculadora ou tirar uma dúvida sobre o site.'], ['privacidade', 'Política de privacidade e cookies', 'Que dados o site usa, que cookies os anúncios do Google usam e como desativá-los.']])
    salir({ ruta: `br/${a}.html`, raiz: '../', scripts: [], llamada: "Calc.fijarPais('br'); Calc.paginaTexto('../')", titulo, desc, cuerpo: fs.readFileSync(path.join(__dirname, `br-${a}.html`), 'utf8').replace(/{{FECHA}}/g, '2026-12-28') });
}

/* México */
{
  const GUIA_MX = require('./guias-mexico.js')(C);
  const DE_ESTADO = ['paises/mx.js', 'paises/mx-estados-datos.js', 'paises/mx-estados.js'];
  const salir = o => { escribir(o.ruta, pagina({ pais: 'mx', ...o, titulo: o.titulo + ' | Todacuenta' })); urls.push(BASE + o.ruta.replace(/(^|\/)index\.html$/, '$1')); };
  const enMexico = t => /m[ée]xico|cdmx|cfe|imss|infonavit|cetes|sat\b|rfc|curp|afore|uma\b|resico|udis|remesas|bienestar/i.test(t) ? t : t + ' en México';
  for (const d of defsMX) {
    const g = GUIA_MX.guia(d), ruta = d.clave + '.html', desc = sinHtml(d.desc), tema = defsMX.filter(o => o.cat === d.cat), i = tema.indexOf(d);
    const otras = tema.slice(i + 1).concat(tema.slice(0, i)).slice(0, 4);
    salir({ ruta, raiz: '../', desc, titulo: enMexico(d.titulo), scripts: d._archivo === 'paises/mx-estados.js' ? DE_ESTADO : ['paises/mx.js', d._archivo], llamada: 'Calc.montar()', cat: d.cat, extraHead: migasLD([['Inicio', 'mx/'], [d.titulo, ruta]]) + faqLD(g), atributos: ` data-calc="${d.clave}" data-raiz="../"`,
      cuerpo: `<main class="envoltura"><h1>${esc(d.titulo)}</h1><p>${esc(desc)}</p>${guiaHTML(g)}${otras.length ? `<section class="relacionadas" id="relacionadas"><h2>También te puede servir</h2><div class="tarjetas">${otras.map(o => tarjetaCalc(o, '../')).join('')}</div></section>` : ''}</main>` });
  }
  GUIA_MX.conferir();
  salir({ ruta: 'mx/estados.html', raiz: '../', scripts: [...MEXICO, ...MAPA_MX], llamada: 'Calc.paginaEstadosMx()', cat: 'impuestos', titulo: 'Impuestos por estado en México: mapa de nómina y hospedaje',
    desc: 'Toca tu estado en el mapa de México y mira el impuesto sobre nómina, el de hospedaje y el salario mínimo de la frontera. Compara los 32 estados.',
    extraHead: migasLD([['Inicio', 'mx/'], ['Estados', 'mx/estados.html']]), cuerpo: `<main class="envoltura"><h1>Impuestos por estado</h1>${GUIA_MX.mapa().html}</main>` });
  /* Secciones especiales con datos que se actualizan solos (rama datos-mx) */
  const GASOLINA = require('./gasolina-pagina.js')({ esc, tarjetas: ['mx/costo-auto', 'mx/ieps-gasolina', 'mx/credito-auto', 'mx/ganancia-uber'].map(k => tarjetaCalc(C.defs[k], '../')).join('') });
  salir({ ruta: 'mx/gasolina.html', raiz: '../', scripts: ['paises/mx.js', 'gasolina-ui.js'], llamada: "Calc.paginaGasolina('mx')", cat: 'hogar', titulo: 'Precio de la gasolina hoy en México: la más barata cerca de ti',
    desc: 'Mira qué gasolineras de tu ciudad venden más barata la Magna, la Premium y el diésel, y el promedio de cada estado. Precios de la CNE, actualizados cada día.',
    extraHead: migasLD([['Inicio', 'mx/'], ['Gasolina', 'mx/gasolina.html']]) + faqLD(GASOLINA), cuerpo: GASOLINA.html });
  const SUPER = require('./super-mx-pagina.js')({ esc });
  salir({ ruta: 'mx/super.html', raiz: '../', scripts: ['paises/mx.js', 'changuito-ui.js'], llamada: "Calc.paginaChanguito('mx')", cat: 'hogar', titulo: 'Comparador de súper en México: dónde cuesta menos tu lista',
    desc: 'Arma tu lista y compara el total en Walmart, Soriana, Chedraui, Bodega Aurrera, La Comer, H-E-B y más, en 32 ciudades y zonas. Con precios de Profeco.',
    extraHead: migasLD([['Inicio', 'mx/'], ['Comparador de súper', 'mx/super.html']]) + faqLD(SUPER), cuerpo: SUPER.html });
  C._paisPagina = 'mx';
  const grupos = Object.keys(C.CATEGORIAS).map(c => { const ds = defsMX.filter(d => d.cat === c); return ds.length ? `<details class="grupo">${C.tituloGrupo(c, ds.length)}<ul>${ds.map(d => `<li><a href="${d.id}.html">${esc(d.titulo)}</a></li>`).join('')}</ul></details>` : ''; }).join('');
  const bienvenida = C.bienvenida();
  salir({ ruta: 'mx/index.html', raiz: '../', scripts: [...MEXICO, ...MAPA_MX, ...GENERALES], llamada: "Calc.fijarPais('mx'); Calc.portada()", atributos: ' data-raiz="../"', titulo: `${defsMX.length} calculadoras de México: sueldo, ISR, IMSS, pensión y crédito`,
    desc: `${defsMX.length} calculadoras gratis para México: sueldo neto, aguinaldo, finiquito, ISR, RESICO, IVA, IMSS, Modalidad 40, Afore, Cetes, Infonavit, RFC y CURP. Con cifras de 2027 y su fuente.`,
    extraHead: ld({ '@type': 'WebPage', name: 'Todacuenta México', url: BASE + 'mx/', inLanguage: 'es-MX' }),
    cuerpo: `<main><section class="portada"><div class="envoltura"><div>${bienvenida}</div></div></section><section class="seccion"><div class="envoltura"><p><a href="gasolina.html">Gasolina más barata cerca de ti</a></p><p><a href="super.html">Comparador de supermercados</a></p><p><a href="estados.html">Impuestos por estado: nómina, hospedaje y salario mínimo de la frontera</a></p><div class="grupos">${grupos}</div></div></section></main>` });
  salir({ ruta: 'mx/perfil.html', raiz: '../', scripts: [...MEXICO, ...GENERALES], llamada: "Calc.fijarPais('mx'); Calc.paginaPerfil()", atributos: ' data-raiz="../"', titulo: 'Mi perfil', desc: 'Arma tu tablero con las calculadoras que te sirven en México y tus próximos vencimientos.', cuerpo: '<main class="envoltura"><h1>Mi perfil</h1></main>' });
}

/* España */
const totalES = ESPANA.generar(C, { pagina, escribir, urls, BASE, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc });

/* Chile */
const totalCL = CHILE.generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc });
/* República Dominicana */
const totalDO = DOMINICANA.generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc });
/* Guatemala */
const totalGT = GUATEMALA.generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc });
/* Honduras */
const totalHN = HONDURAS.generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc });
/* Venezuela */
const totalVE = VENEZUELA.generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc });
/* Ecuador */
const totalEC = ECUADOR.generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc });
/* Paraguay */
const totalPY = PARAGUAY.generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc });

/* Perú */
const totalPE = PERU.generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc });

/* Colombia */
const totalCO = COLOMBIA.generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc });
/* Panamá */
const totalPA = PANAMA.generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc });
/* Costa Rica */
const totalCR = COSTARICA.generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc });
/* El Salvador */
const totalSV = ELSALVADOR.generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc });
const totalPR = PUERTORICO.generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc });

/* Cuba */
const totalCU = CUBA.generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc });
/* Nicaragua */
const totalNI = NICARAGUA.generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc });
/* Uruguay */
const totalUY = URUGUAY.generar(C, { pagina, escribir, urls, BASE, GENERALES, esc, sinHtml, ld, migasLD, faqLD, guiaHTML, tarjetaCalc });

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
<img class="portada-art" src="../${imagen}" alt="${esc(a.portada.join('. '))}" width="1200" height="630">${videoHTML('articulos/' + a.slug, '../', a.titulo)}${a.html}
${a.fuentes.length ? `<section class="fuente"><strong>Fuentes:</strong> ${a.fuentes.map(([t, u]) => `<a href="${u}" rel="noopener" target="_blank">${t}</a>`).join(' · ')}</section>` : ''}
<p class="aviso">Este artículo es informativo y no reemplaza el consejo de un profesional. ¿Viste un error? <a href="../contacto.html">Escribinos</a>.</p></article>
<section class="relacionadas"><h2>Hacé la cuenta</h2><div class="tarjetas">${a.calcs.map(k => { const c = PROV.comparativas.find(c => c.ruta === k + '.html'); return c ? `<a class="tarjeta" href="../${c.ruta}"><h3>${esc(c.corto)}</h3><p>${esc(c.desc)}</p></a>` : C.defs[k] ? tarjetaCalc(C.defs[k], '../') : `<a class="tarjeta" href="../${k}.html"><h3>Calculadoras por provincia</h3><p>Ingresos Brutos, sellos, patente y más, según dónde vivís.</p></a>`; }).join('')}</div></section></main>`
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

/* Índice por tema, glosario y cómo calculamos */
const TEMAS_INTRO = {
  impuestos: 'Lo que pagás al fisco nacional y a tu provincia: IVA, monotributo, Ganancias, Ingresos Brutos, sellos y patente. Cada una muestra la fuente y la fecha de los valores.',
  trabajo: 'Para entender tu recibo y saber qué te corresponde: sueldo en mano, aguinaldo, vacaciones, horas extra, renuncia y despido.',
  jubilacion: 'Estimá cuánto cobrarías y si te alcanzan los años de aportes, según las reglas de cada país.',
  dolar: 'Convertir, comparar bancos y tipos de dólar, y saber cuánto valía en una fecha. Con precios del día.',
  finanzas: 'Préstamos, plazos fijos, ahorro, tarjetas y tasas. Sirven en cualquier país, porque la matemática es la misma.',
  negocios: 'Para ponerle precio a lo que vendés, saber cuánto te queda y cuántas ventas necesitás para cubrir los gastos.',
  mercadopago: 'Comisiones, plazos para recibir la plata, cuotas y rendimiento de Mercado Pago en Argentina.',
  matematica: 'De la escuela a la vida diaria: porcentajes, fracciones, regla de tres, áreas, volúmenes y ecuaciones, con la fórmula explicada.',
  salud: 'Referencias generales para adultos sobre peso, calorías, agua, sueño y entrenamiento. No reemplazan una consulta médica.',
  fechas: 'Contá días corridos o hábiles, calculá una edad exacta o averiguá en qué día cae una fecha.',
  conversiones: 'Pasá de una unidad a otra: pulgadas, libras, grados, PSI, millas y más, con tablas de valores frecuentes.',
  hogar: 'Pintura, pisos, hormigón, consumo eléctrico, viajes y gastos compartidos, para comprar justo y no quedarte corto.',
  utiles: 'Otras cuentas que resuelven dudas de todos los días.'
};
escribir('calculadoras.html', pagina({
  ruta: 'calculadoras.html', raiz: './', scripts: [], llamada: 'Calc.paginaTexto()',
  titulo: 'Todas las calculadoras por tema | Todacuenta', desc: 'Índice completo de calculadoras gratis de Todacuenta, ordenadas por tema: impuestos, trabajo, finanzas, negocios, matemática, salud, hogar y más.',
  extraHead: migasLD([['Inicio', ''], ['Calculadoras por tema', 'calculadoras.html']]),
  cuerpo: `<main class="envoltura"><section class="calc-cab"><div class="migas"><a href="index.html">Inicio</a> › Calculadoras por tema</div><h1>Todas las calculadoras por tema</h1><p>Elegí un tema y entrá a la calculadora que necesitás. Si no sabés cuál es, <a href="index.html">escribí tu pregunta en la portada</a>.</p></section>
<nav class="chips" aria-label="Temas">${Object.keys(TEMAS_INTRO).filter(c => defs.some(d => d.cat === c && !d.provincia)).map(c => `<a href="#${c}">${C.CATEGORIAS[c].nombre}</a>`).join('')}<a href="#zonas">Por provincia o departamento</a></nav>
${Object.keys(TEMAS_INTRO).map(c => { const ds = defs.filter(d => d.cat === c && !d.provincia); return ds.length ? `<section class="seccion" id="${c}"><h2>${C.CATEGORIAS[c].nombre}</h2><p>${TEMAS_INTRO[c]}</p><div class="tarjetas">${c === 'jubilacion' ? '<a class="tarjeta" href="ar/cuando-cobro.html"><h3>Cuándo y cuánto cobro de ANSES</h3><p>Tu fecha y tu monto con el final del DNI.</p></a>' : ''}${ds.map(d => `<a class="tarjeta" href="${d.clave}.html"><h3>${esc(d.titulo)}${d.pais === 'bo' && !/bolivia/i.test(d.titulo) ? ' (Bolivia)' : ''}</h3><p>${d.corto || esc(sinHtml(d.desc))}</p></a>`).join('')}</div></section>` : ''; }).join('')}
<section class="seccion" id="zonas"><h2>Por provincia o departamento</h2><p>Los impuestos provinciales de Argentina, comparados entre sí, y las calculadoras de cada departamento de Bolivia.</p><div class="tarjetas"><a class="tarjeta" href="ar/provincias.html"><h3>Provincias de Argentina</h3><p>Elegí la tuya en el mapa.</p></a><a class="tarjeta" href="bo/departamentos.html"><h3>Departamentos de Bolivia</h3><p>Herencias y días hábiles con sus feriados.</p></a><a class="tarjeta" href="mx/index.html" hreflang="es-MX"><h3>México</h3><p>Sueldo, ISR, IMSS, pensión, créditos y un mapa con los estados.</p></a><a class="tarjeta" href="cl/index.html" hreflang="es-CL"><h3>Chile</h3><p>Sueldo líquido, AFP, impuestos, créditos en UF y un mapa con las regiones.</p></a><a class="tarjeta" href="br/index.html" hreflang="pt-BR"><h3>Brasil, en portugués</h3><p>Sueldo, impuestos, jubilación y un mapa con los estados.</p></a><a class="tarjeta" href="es/index.html" hreflang="es-ES"><h3>España</h3><p>Sueldo, impuestos, hipoteca, jubilación y un mapa con las comunidades.</p></a><a class="tarjeta" href="uy/index.html" hreflang="es-UY"><h3>Uruguay</h3><p>Sueldo líquido, BPS, IRPF, alquiler, UTE y un mapa con los departamentos.</p></a><a class="tarjeta" href="py/index.html" hreflang="es-PY"><h3>Paraguay</h3><p>Salario mínimo, IPS, aguinaldo, IVA, ANDE y un mapa con los departamentos.</p></a><a class="tarjeta" href="pe/index.html" hreflang="es-PE"><h3>Perú</h3><p>Sueldo neto, gratificación, CTS, AFP, SUNAT y un mapa con los departamentos.</p></a><a class="tarjeta" href="ec/index.html" hreflang="es-EC"><h3>Ecuador</h3><p>Sueldo, décimos, IESS, impuesto a la renta, luz y un mapa con las provincias.</p></a><a class="tarjeta" href="pa/index.html" hreflang="es-PA"><h3>Panamá</h3><p>Salario, décimo, liquidación, CSS, ITBMS, hipoteca y un mapa con las provincias y comarcas.</p></a><a class="tarjeta" href="do/index.html" hreflang="es-DO"><h3>República Dominicana</h3><p>Sueldo neto, prestaciones, regalía, ITBIS, AFP y un mapa con las provincias.</p></a><a class="tarjeta" href="gt/index.html" hreflang="es-GT"><h3>Guatemala</h3><p>Salario neto, aguinaldo, Bono 14, IGSS, ISR, IVA, luz y un mapa con los departamentos.</p></a><a class="tarjeta" href="hn/index.html" hreflang="es-HN"><h3>Honduras</h3><p>Sueldo, prestaciones, IHSS, RAP, ISR, ISV, combustibles por municipio y un mapa con los departamentos.</p></a><a class="tarjeta" href="ve/index.html" hreflang="es-VE"><h3>Venezuela</h3><p>Sueldo, prestaciones, utilidades, ISLR, dólar BCV y paralelo, y un mapa con los estados.</p></a><a class="tarjeta" href="cr/index.html" hreflang="es-CR"><h3>Costa Rica</h3><p>Salario, aguinaldo, Caja, renta, marchamo, buses, luz y un mapa con las provincias.</p></a><a class="tarjeta" href="ni/index.html" hreflang="es-NI"><h3>Nicaragua</h3><p>Salario, aguinaldo, liquidación, IR, INSS, cuota fija, dólar y un mapa con los departamentos.</p></a><a class="tarjeta" href="sv/index.html" hreflang="es-SV"><h3>El Salvador</h3><p>Salario, renta, aguinaldo, Quincena 25, AFP, vivienda, luz y un mapa con los departamentos.</p></a><a class="tarjeta" href="pr/index.html" hreflang="es-PR"><h3>Puerto Rico</h3><p>Sueldo neto, planilla, Seguro Social, CRIM, hipoteca, luz, gasolina y un mapa con los 78 municipios.</p></a><a class="tarjeta" href="cu/index.html" hreflang="es-CU"><h3>Cuba</h3><p>Salario, jubilación, dólar, remesas, aduana, cuenta propia, luz y un mapa con las provincias.</p></a>${PROV.comparativas.map(c => `<a class="tarjeta" href="${c.ruta}"><h3>${esc(c.corto)}</h3><p>${esc(c.desc)}</p></a>`).join('')}</div></section></main>`
}));
const GLOSARIO = require('./glosario.js').slice().sort((a, b) => a[0].localeCompare(b[0], 'es'));
const nombreDe = k => { const c = PROV.comparativas.find(c => c.ruta === k + '.html'), a = ARTICULOS.find(a => 'articulos/' + a.slug === k); if (!c && !a && !C.defs[k]) throw new Error('Glosario: no existe ' + k); return c ? c.corto : a ? a.titulo : C.defs[k].titulo; };
escribir('glosario.html', pagina({
  ruta: 'glosario.html', raiz: './', scripts: [], llamada: 'Calc.paginaTexto()',
  titulo: 'Glosario de impuestos, trabajo y finanzas en palabras simples | Todacuenta', desc: `Qué quieren decir alícuota, TNA, CFT, base imponible, sellos y otros términos: ${GLOSARIO.length} palabras explicadas en criollo.`,
  extraHead: migasLD([['Inicio', ''], ['Glosario', 'glosario.html']]),
  cuerpo: `<main class="envoltura"><section class="calc-cab"><div class="migas"><a href="index.html">Inicio</a> › Glosario</div><h1>Glosario en palabras simples</h1><p>Las palabras que aparecen en boletas, recibos y contratos, explicadas sin vueltas. Cada una lleva a la página donde se usa.</p></section>
<dl class="glosario">${GLOSARIO.map(([t, x, k]) => `<dt>${esc(t)}</dt><dd>${esc(x)} <a href="${k}.html">${esc(nombreDe(k))}</a></dd>`).join('')}</dl></main>`
}));
escribir('como-calculamos.html', pagina({
  ruta: 'como-calculamos.html', raiz: './', scripts: [], llamada: 'Calc.paginaTexto()',
  titulo: 'Cómo calculamos y de dónde salen los datos | Todacuenta', desc: 'Qué fuentes usamos, cada cuánto cambian los valores, qué hacemos si no podemos confirmar un dato y cómo avisarnos de un error.',
  cuerpo: fs.readFileSync(path.join(__dirname, 'como-calculamos.html'), 'utf8')
}));
urls.push(...['calculadoras.html', 'glosario.html', 'como-calculamos.html'].map(u => BASE + u));

const lista = [`<li><a href="ar/cuando-cobro.html">Cuándo y cuánto cobro de ANSES</a></li>`, `<li><a href="ar/provincias.html">Calculadoras por provincia</a></li>`, `<li><a href="bo/dolar.html">Dólar hoy en Bolivia</a></li>`, `<li><a href="bo/combustibles.html">Gasolina y diésel en Bolivia</a></li>`, `<li><a href="bo/departamentos.html">Calculadoras por departamento de Bolivia</a></li>`, `<li><a href="mx/index.html" hreflang="es-MX">Calculadoras de México</a></li>`, `<li><a href="cl/index.html" hreflang="es-CL">Calculadoras de Chile</a></li>`, `<li><a href="co/index.html" hreflang="es-CO">Calculadoras de Colombia</a></li>`, `<li><a href="br/index.html" hreflang="pt-BR">Calculadoras de Brasil, en portugués</a></li>`, `<li><a href="es/index.html" hreflang="es-ES">Calculadoras de España</a></li>`, `<li><a href="uy/index.html" hreflang="es-UY">Calculadoras de Uruguay</a></li>`, `<li><a href="py/index.html" hreflang="es-PY">Calculadoras de Paraguay</a></li>`, `<li><a href="pe/index.html" hreflang="es-PE">Calculadoras de Perú</a></li>`, `<li><a href="ec/index.html" hreflang="es-EC">Calculadoras de Ecuador</a></li>`, `<li><a href="pa/index.html" hreflang="es-PA">Calculadoras de Panamá</a></li>`, `<li><a href="do/index.html" hreflang="es-DO">Calculadoras de República Dominicana</a></li>`, `<li><a href="gt/index.html" hreflang="es-GT">Calculadoras de Guatemala</a></li>`, `<li><a href="hn/index.html" hreflang="es-HN">Calculadoras de Honduras</a></li>`, `<li><a href="ve/index.html" hreflang="es-VE">Calculadoras de Venezuela</a></li>`, `<li><a href="cr/index.html" hreflang="es-CR">Calculadoras de Costa Rica</a></li>`, `<li><a href="ni/index.html" hreflang="es-NI">Calculadoras de Nicaragua</a></li>`, `<li><a href="sv/index.html" hreflang="es-SV">Calculadoras de El Salvador</a></li>`, `<li><a href="pr/index.html" hreflang="es-PR">Calculadoras de Puerto Rico</a></li>`, `<li><a href="cu/index.html" hreflang="es-CU">Calculadoras de Cuba</a></li>`].join('');
const gruposES = Object.keys(C.CATEGORIAS).map(c => { const ds = defs.filter(d => d.cat === c && !d.provincia); return ds.length ? `<details class="grupo">${C.tituloGrupo(c, ds.length)}<ul>${ds.map(d => `<li><a href="${d.clave}.html">${esc(d.titulo)}${d.pais === 'bo' && !/bolivia/i.test(d.titulo) ? ' en Bolivia' : ''}</a></li>`).join('')}</ul></details>` : ''; }).join('');
escribir('index.html', pagina({
  ruta: 'index.html', raiz: './', scripts: [], llamada: `Calc.abrirPortada(${JSON.stringify(PORTADA)}, ${JSON.stringify(GENERALES)})`,
  titulo: `Todacuenta: ${defs.length} calculadoras de impuestos, sueldo, finanzas, salud y más`,
  desc: `${defs.length} calculadoras gratuitas en español para Argentina, Bolivia y México: IVA, monotributo, Ganancias, sueldo neto, indemnización, jubilación, préstamos, IMC, conversores y más. Con cifras oficiales actualizadas y el resultado explicado.`,
  extraHead: ld({ '@type': 'WebSite', name: 'Todacuenta', url: BASE, inLanguage: 'es' }) + ld({ '@type': 'Organization', ...EDITOR, email: 'contacto@todacuenta.com' }) + `<meta name="claude:search" content="Sitio de calculadoras financieras, impositivas, de salud, matemática y conversores en español, con fondo azul marino y acentos de colores. Se elige el país y se calcula IVA, monotributo, Ganancias, sueldo neto, jubilación, préstamos, IMC y mucho más, con resultados explicados y escenarios comparables.">\n`,
  cuerpo: `<main><section class="portada"><div class="envoltura"><div>${C.BIENVENIDA}</div></div></section>
<section class="zocalo quieta" id="zocalo" aria-label="Noticias"><b>Hoy</b><div class="zocalo-vista"><ul>${DOLAR.NOTICIAS.slice(0, 4).map(([f, t]) => `<li><a href="./ar/dolar.html#noticias" data-fecha="${f}">${esc(t)}</a></li>`).join('')}${ARTICULOS.slice(0, 3).map(a => `<li><a href="./articulos/${a.slug}.html">${esc(a.titulo)}</a></li>`).join('')}</ul></div></section>
<section class="seccion"><div class="envoltura"><h2>Todas las calculadoras</h2><ul>${lista}</ul><div class="grupos">${gruposES}</div></div></section>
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
<p>Puede que la dirección haya cambiado o tenga un error de tipeo. Esto es lo que más se busca:</p>
<ul>${['ar/sueldo-neto', 'ar/monotributo', 'ar/aguinaldo', 'ar/indemnizacion', 'general/prestamo', 'general/porcentajes', 'bo/finiquito'].map(k => `<li><a href="${BASE}${k}.html">${esc(C.defs[k].titulo)}</a></li>`).join('')}</ul>
<p><a href="${BASE}calculadoras.html">Ver todas las calculadoras por tema</a> · <a href="${BASE}ar/provincias.html">Impuestos por provincia</a> · <a href="${BASE}articulos/">Artículos</a> · <a href="${BASE}glosario.html">Glosario</a></p>
<p><a href="${BASE}acerca.html">Quiénes somos</a> · <a href="${BASE}contacto.html">Contacto</a> · <a href="${BASE}privacidad.html">Privacidad y cookies</a></p></main></body></html>
`);
const porCat = {};
defs.forEach(d => { porCat[d.cat] = (porCat[d.cat] || 0) + 1; });
console.log(`Generadas ${defs.length} calculadoras`, porCat, `${defsBR.length} de Brasil, ${defsMX.length} de México, ${totalES} de España, ${totalUY} de Uruguay, ${totalPY} de Paraguay, ${totalPE} de Perú, ${totalEC} de Ecuador, ${totalPA} de Panamá, ${totalDO} de República Dominicana, ${totalGT} de Guatemala, ${totalHN} de Honduras, ${totalVE} de Venezuela, ${totalCL} de Chile, ${totalCR} de Costa Rica, ${totalNI} de Nicaragua, ${totalSV} de El Salvador, ${totalPR} de Puerto Rico, ${totalCU} de Cuba y ${totalCO} de Colombia`);
