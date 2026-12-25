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
const ARCHIVOS = ['paises/ar.js', 'paises/ar-mercadopago.js', ...PROVINCIAS, 'paises/bo.js', DEPARTAMENTOS, 'general.js', 'finanzas.js', 'negocios.js', 'matematica.js', 'salud.js', 'fechas.js', 'conversiones.js', 'hogar.js'];
const HOY = new Date().toISOString().slice(0, 10);

const ctx = { console, Date, Math, Intl, JSON, Object, Array, String, Number, RegExp, Promise, Set, Map, isFinite, parseFloat };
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
const icono = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 21 21'%3E%3Crect width='9' height='9' rx='2' fill='%233b4fd8'/%3E%3Crect x='12' width='9' height='9' rx='2' fill='%234fc1c6'/%3E%3Crect y='12' width='9' height='9' rx='2' fill='%23f7e463'/%3E%3Crect x='12' y='12' width='9' height='9' rx='2' fill='%23e8452c'/%3E%3C/svg%3E";

/* Analytics, AdSense y verificación de Search Console, según config.json */
function terceros() {
  let h = '';
  if (CONFIG.googleVerificacion) h += `<meta name="google-site-verification" content="${esc(CONFIG.googleVerificacion)}">\n`;
  if (CONFIG.adsenseCliente) h += `<meta name="google-adsense-account" content="${esc(CONFIG.adsenseCliente)}">\n<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(CONFIG.adsenseCliente)}" crossorigin="anonymous"></script>\n`;
  if (CONFIG.googleAnalytics) h += `<script async src="https://www.googletagmanager.com/gtag/js?id=${esc(CONFIG.googleAnalytics)}"></script>\n<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${esc(CONFIG.googleAnalytics)}');</script>\n`;
  if (CONFIG.cloudflareAnalytics) h += `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "${esc(CONFIG.cloudflareAnalytics)}"}'></script>\n`;
  return h;
}

function pagina({ ruta, titulo, desc, raiz, cuerpo, scripts, llamada, atributos = '', extraHead = '', cat, pais = 'ar' }) {
  const url = BASE + (ruta === 'index.html' ? '' : ruta);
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
<meta property="og:type" content="website">
<meta property="og:site_name" content="Todacuenta">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="${pais === 'bo' ? 'es_BO' : 'es_AR'}">
<meta name="theme-color" content="#0b1433">
<link rel="icon" href="${icono}">
${terceros()}
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Red+Hat+Display:wght@800&family=Red+Hat+Text:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${raiz}assets/css/estilos.css">
</head>
<body${atributos}>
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
function guiaHTML(g) {
  let h = '<section class="guia" id="guia"><h2>Cómo funciona</h2>' + g.intro.map(t => `<p>${esc(t)}</p>`).join('');
  if (g.pasos) h += '<h3>Paso a paso</h3><ol>' + g.pasos.map(t => `<li>${esc(t)}</li>`).join('') + '</ol>';
  if (g.ejemplo) h += `<h2>Ejemplo</h2><p>${esc(g.ejemplo)}</p>`;
  if (g.faq) h += '<h2>Preguntas frecuentes</h2>' + g.faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('');
  return h + '</section>';
}
const PROV = require('./guias-provincias.js')(C), DEPTO = require('./guias-departamentos.js')(C);
const EN_PAIS = { ar: [/argentina/i, ' en Argentina'], bo: [/bolivia/i, ' en Bolivia'] };
/* Archivos que necesita la página de una calculadora */
function scriptsDe(d) {
  if (d.pais === 'general') return ['paises/ar.js', 'paises/bo.js', d._archivo];
  if (d.pais === 'bo') return d.provincia ? ['paises/bo.js', DEPARTAMENTOS] : ['paises/bo.js'];
  if (d.provincia) return ['paises/ar.js', ...PROVINCIAS];
  return d._archivo === 'paises/ar.js' ? ['paises/ar.js'] : ['paises/ar.js', d._archivo];
}
function faqLD(g) {
  if (!g.faq) return '';
  const datos = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: g.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
  return `<script type="application/ld+json">${JSON.stringify(datos).replace(/</g, '\\u003c')}</script>\n`;
}

const defs = C.orden.map(k => C.defs[k]);
const urls = [];
for (const d of defs) {
  const ruta = d.clave + '.html';
  const lugar = EN_PAIS[d.pais];
  const titulo = d.titulo + (lugar && !lugar[0].test(d.titulo) ? (d.pais === 'bo' && d.provincia ? ', Bolivia' : lugar[1]) : '') + ' | Todacuenta';
  const g = d.provincia ? (d.pais === 'bo' ? DEPTO : PROV).calculadora(d) : GUIAS[d.clave];
  const desc = (g && g.meta) || sinHtml(d.desc).slice(0, 300);
  const raiz = '../'.repeat(d.clave.split('/').length - 1);
  const cuerpo = `<main class="envoltura"><h1>${esc(d.titulo)}</h1><p>${esc(desc)}</p>${g ? g.html || guiaHTML(g) : ''}</main>`;
  fs.mkdirSync(path.dirname(path.join(RAIZ, ruta)), { recursive: true });
  fs.writeFileSync(path.join(RAIZ, ruta), pagina({ ruta, titulo, desc, raiz, cuerpo, scripts: scriptsDe(d), llamada: 'Calc.montar()', cat: d.cat, pais: d.pais === 'bo' ? 'bo' : 'ar', extraHead: g ? faqLD(g) : '', atributos: ` data-calc="${d.clave}" data-raiz="${raiz}"` }));
  urls.push(BASE + ruta);
}

/* Mapa general y portada de cada provincia */
const DE_PROV = ['paises/ar.js', ...PROVINCIAS, ...MAPA];
fs.writeFileSync(path.join(RAIZ, 'ar/provincias.html'), pagina({
  ruta: 'ar/provincias.html', raiz: '../', scripts: DE_PROV, llamada: 'Calc.paginaProvincias()',
  titulo: 'Calculadoras por provincia: mapa de impuestos de Argentina | Todacuenta',
  desc: 'Elegí tu provincia en el mapa y calculá Ingresos Brutos, sellos, patente, tasa de justicia y más con sus reglas. Compará las 24 jurisdicciones.',
  cuerpo: `<main class="envoltura"><h1>Calculadoras por provincia</h1>${PROV.mapa()}</main>`
}));
urls.push(BASE + 'ar/provincias.html');
for (const p of C.provincias.lista) {
  const ruta = `ar/${p.id}/`;
  fs.writeFileSync(path.join(RAIZ, ruta, 'index.html'), pagina({
    ruta, raiz: '../../', scripts: DE_PROV, llamada: 'Calc.paginaProvincia()', atributos: ` data-provincia="${p.id}"`,
    titulo: `Calculadoras de ${p.de}: impuestos provinciales 2026 | Todacuenta`,
    desc: `Calculá los impuestos de ${p.de}: ${p.calcs.map(k => C.defs[k].tituloCorto).join(', ')}. Valores 2026 con su fuente.`,
    cuerpo: `<main class="envoltura"><h1>Calculadoras de ${esc(p.de)}</h1>${PROV.provincia(p)}</main>`
  }));
  urls.push(BASE + ruta);
}

/* Bolivia: mapa y portada de cada departamento */
const DE_DEPTO = ['paises/bo.js', DEPARTAMENTOS, ...MAPA_BO];
fs.writeFileSync(path.join(RAIZ, 'bo/departamentos.html'), pagina({
  ruta: 'bo/departamentos.html', raiz: '../', scripts: DE_DEPTO, llamada: 'Calc.paginaDepartamentos()', pais: 'bo',
  titulo: 'Calculadoras por departamento: mapa de Bolivia | Todacuenta',
  desc: 'Elegí tu departamento en el mapa de Bolivia y calculá el impuesto a herencias y donaciones y los días hábiles con sus feriados.',
  cuerpo: `<main class="envoltura"><h1>Calculadoras por departamento</h1>${DEPTO.mapa()}</main>`
}));
urls.push(BASE + 'bo/departamentos.html');
for (const p of C.zonas.bo.lista) {
  const ruta = `bo/${p.id}/`;
  fs.writeFileSync(path.join(RAIZ, ruta, 'index.html'), pagina({
    ruta, raiz: '../../', scripts: DE_DEPTO, llamada: 'Calc.paginaDepartamento()', atributos: ` data-departamento="${p.id}"`, pais: 'bo',
    titulo: `Calculadoras de ${p.nombre}, Bolivia: herencias y feriados | Todacuenta`,
    desc: `Calculadoras para ${p.nombre}: ${p.calcs.map(k => C.defs[k].tituloCorto.toLowerCase().replace('cobija', 'Cobija')).join(', ')}, con el feriado del ${p.fecha}.`,
    cuerpo: `<main class="envoltura"><h1>Calculadoras de ${esc(p.nombre)}</h1>${DEPTO.departamento(p)}</main>`
  }));
  urls.push(BASE + ruta);
}

const lista = [`<li><a href="ar/provincias.html">Calculadoras por provincia</a></li>`, `<li><a href="bo/departamentos.html">Calculadoras por departamento de Bolivia</a></li>`].concat(defs.filter(d => !d.provincia).map(d => `<li><a href="${d.clave}.html">${esc(d.titulo)}${d.pais === 'bo' && !/bolivia/i.test(d.titulo) ? ' en Bolivia' : ''}</a></li>`)).join('');
fs.writeFileSync(path.join(RAIZ, 'index.html'), pagina({
  ruta: 'index.html', raiz: './', scripts: [...ARCHIVOS, ...MAPA, ...MAPA_BO.filter(f => !MAPA.includes(f))], llamada: 'Calc.portada()',
  titulo: `Todacuenta: ${defs.length} calculadoras de impuestos, sueldo, finanzas, salud y más`,
  desc: `${defs.length} calculadoras gratuitas en español para Argentina y Bolivia: IVA, monotributo, Ganancias, sueldo neto, indemnización, jubilación, préstamos, IMC, conversores y más. Con cifras oficiales actualizadas y el resultado explicado.`,
  extraHead: `<meta name="claude:search" content="Sitio de calculadoras financieras, impositivas, de salud, matemática y conversores en español, con fondo azul marino y acentos de colores. Se elige el país y se calcula IVA, monotributo, Ganancias, sueldo neto, jubilación, préstamos, IMC y mucho más, con resultados explicados y escenarios comparables.">\n`,
  cuerpo: `<main class="envoltura"><h1>Calculadoras</h1><ul>${lista}</ul></main>`
}));
fs.writeFileSync(path.join(RAIZ, 'perfil.html'), pagina({
  ruta: 'perfil.html', raiz: './', scripts: ARCHIVOS, llamada: 'Calc.paginaPerfil()',
  titulo: 'Mi perfil | Todacuenta', desc: 'Armá tu tablero con las calculadoras que te sirven y tus próximos vencimientos.',
  cuerpo: '<main class="envoltura"><h1>Mi perfil</h1></main>'
}));
fs.writeFileSync(path.join(RAIZ, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  [BASE, ...urls, BASE + 'acerca.html', BASE + 'contacto.html', BASE + 'privacidad.html'].map(u => `  <url><loc>${u}</loc><lastmod>${HOY}</lastmod></url>`).join('\n') + '\n</urlset>\n');
fs.writeFileSync(path.join(RAIZ, 'privacidad.html'), pagina({
  ruta: 'privacidad.html', raiz: './', scripts: [], llamada: 'Calc.paginaTexto()',
  titulo: 'Política de privacidad y cookies | Todacuenta', desc: 'Qué datos usa el sitio, qué cookies usan los anuncios de Google y cómo desactivarlas.',
  cuerpo: fs.readFileSync(path.join(__dirname, 'privacidad.html'), 'utf8').replace(/{{FECHA}}/g, HOY)
}));
fs.writeFileSync(path.join(RAIZ, 'acerca.html'), pagina({
  ruta: 'acerca.html', raiz: './', scripts: [], llamada: 'Calc.paginaTexto()',
  titulo: 'Quiénes somos | Todacuenta', desc: 'Qué es Todacuenta, para quién es y de dónde salen las cifras de sus calculadoras gratis.',
  cuerpo: fs.readFileSync(path.join(__dirname, 'acerca.html'), 'utf8')
}));
fs.writeFileSync(path.join(RAIZ, 'contacto.html'), pagina({
  ruta: 'contacto.html', raiz: './', scripts: [], llamada: 'Calc.paginaTexto()',
  titulo: 'Contacto | Todacuenta', desc: 'Cómo escribirnos para avisar de un error, proponer una calculadora o hacer una consulta sobre el sitio.',
  cuerpo: fs.readFileSync(path.join(__dirname, 'contacto.html'), 'utf8')
}));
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
