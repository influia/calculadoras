/* Genera una página HTML por calculadora, la portada, el perfil y el sitemap.
   Uso: node herramientas/generar-paginas.js
   Volvé a correrlo cada vez que agregues o renombres una calculadora. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');

const RAIZ = path.join(__dirname, '..');
const BASE = 'https://influia.github.io/calculadoras/';
const ARCHIVOS = ['paises/ar.js', 'general.js', 'finanzas.js', 'negocios.js', 'matematica.js', 'salud.js', 'fechas.js', 'conversiones.js', 'hogar.js'];
const HOY = new Date().toISOString().slice(0, 10);

const ctx = { console, Date, Math, Intl, JSON, Object, Array, String, Number, RegExp, Promise, Set, isFinite, parseFloat };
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

function pagina({ ruta, titulo, desc, raiz, cuerpo, scripts, llamada, atributos = '', extraHead = '' }) {
  const url = BASE + (ruta === 'index.html' ? '' : ruta);
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(desc)}">
${extraHead}<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Calculadoras">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="es_AR">
<meta name="theme-color" content="#0b1433">
<link rel="icon" href="${icono}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Red+Hat+Display:wght@800&family=Red+Hat+Text:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${raiz}assets/css/estilos.css">
</head>
<body${atributos}>
${cuerpo}
<noscript><p>Esta página necesita JavaScript activado.</p></noscript>
${['core.js', ...scripts].map(s => `<script src="${raiz}assets/js/${s}"></script>`).join('\n')}
<script>${llamada}</script>
</body>
</html>
`;
}

const defs = C.orden.map(k => C.defs[k]);
const urls = [];
for (const d of defs) {
  const ruta = d.clave + '.html';
  const titulo = d.titulo + (d.pais === 'ar' && !/argentina/i.test(d.titulo) ? ' en Argentina' : '') + ' | Calculadoras';
  const desc = sinHtml(d.desc).slice(0, 300);
  const cuerpo = `<main class="envoltura"><h1>${esc(d.titulo)}</h1><p>${esc(desc)}</p></main>`;
  const scripts = d._archivo === 'paises/ar.js' ? ['paises/ar.js'] : ['paises/ar.js', d._archivo];
  fs.mkdirSync(path.join(RAIZ, d.pais), { recursive: true });
  fs.writeFileSync(path.join(RAIZ, ruta), pagina({ ruta, titulo, desc, raiz: '../', cuerpo, scripts, llamada: 'Calc.montar()', atributos: ` data-calc="${d.clave}" data-raiz="../"` }));
  urls.push(BASE + ruta);
}

const lista = defs.map(d => `<li><a href="${d.clave}.html">${esc(d.titulo)}</a></li>`).join('');
fs.writeFileSync(path.join(RAIZ, 'index.html'), pagina({
  ruta: 'index.html', raiz: './', scripts: ARCHIVOS, llamada: 'Calc.portada()',
  titulo: `${defs.length} calculadoras de impuestos, sueldo, finanzas, salud y más`,
  desc: `${defs.length} calculadoras gratuitas en español: IVA, monotributo, Ganancias, sueldo neto, indemnización, jubilación, préstamos, IMC, conversores y más. Con cifras oficiales actualizadas y el resultado explicado.`,
  extraHead: `<meta name="claude:search" content="Sitio de calculadoras financieras, impositivas, de salud, matemática y conversores en español, con fondo azul marino y acentos de colores. Se elige el país y se calcula IVA, monotributo, Ganancias, sueldo neto, jubilación, préstamos, IMC y mucho más, con resultados explicados y escenarios comparables.">\n`,
  cuerpo: `<main class="envoltura"><h1>Calculadoras</h1><ul>${lista}</ul></main>`
}));
fs.writeFileSync(path.join(RAIZ, 'perfil.html'), pagina({
  ruta: 'perfil.html', raiz: './', scripts: ARCHIVOS, llamada: 'Calc.paginaPerfil()',
  titulo: 'Mi perfil | Calculadoras', desc: 'Armá tu tablero con las calculadoras que te sirven y tus próximos vencimientos.',
  cuerpo: '<main class="envoltura"><h1>Mi perfil</h1></main>'
}));
fs.writeFileSync(path.join(RAIZ, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  [BASE, ...urls].map(u => `  <url><loc>${u}</loc><lastmod>${HOY}</lastmod></url>`).join('\n') + '\n</urlset>\n');
const porCat = {};
defs.forEach(d => { porCat[d.cat] = (porCat[d.cat] || 0) + 1; });
console.log(`Generadas ${defs.length} calculadoras`, porCat);
