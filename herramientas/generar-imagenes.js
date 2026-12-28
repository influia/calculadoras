/* Crea los íconos, la imagen para compartir y la portada de cada artículo (assets/img).
   Necesita Playwright. Uso: node herramientas/generar-imagenes.js */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { chromium } = require('playwright');
const RAIZ = path.join(__dirname, '..'), IMG = path.join(RAIZ, 'assets/img');
const ctx = { console, Date, Math, Intl, JSON, Object, Array, String, Number, RegExp, Promise, Set, Map, isFinite, parseFloat };
ctx.window = ctx; vm.createContext(ctx);
for (const f of ['core.js', 'paises/ar.js', 'paises/ar-dolar.js', 'paises/ar-mercadopago.js', 'paises/ar-provincias-datos.js', 'paises/ar-provincias.js', 'paises/bo.js', 'general.js', 'finanzas.js']) vm.runInContext(fs.readFileSync(path.join(RAIZ, 'assets/js', f), 'utf8'), ctx);
const { ARTICULOS } = require('./articulos.js')(ctx.Calc);

const cuadros = (l, r) => `<svg viewBox="0 0 21 21" width="${l}" height="${l}"><rect width="9" height="9" rx="${r}" fill="#3b4fd8"/><rect x="12" width="9" height="9" rx="${r}" fill="#4fc1c6"/><rect y="12" width="9" height="9" rx="${r}" fill="#f7e463"/><rect x="12" y="12" width="9" height="9" rx="${r}" fill="#e8452c"/></svg>`;
const letra = n => `data:font/woff2;base64,${fs.readFileSync(path.join(RAIZ, `assets/fonts/red-hat-${n}-latin-wght-normal.woff2`)).toString('base64')}`;
const css = `<style>@font-face{font-family:D;font-weight:300 900;src:url(${letra('display')})}@font-face{font-family:T;font-weight:300 700;src:url(${letra('text')})}
*{margin:0;box-sizing:border-box}body{background:#0b1433;color:#eef1ff;font-family:T}
.c{width:1200px;height:630px;padding:64px 72px;background:#1a2858;isolation:isolate;display:flex;flex-direction:column;justify-content:space-between;position:relative;overflow:hidden}
.m{display:flex;align-items:center;gap:18px;font:800 38px D}.g{font:800 104px/1 D;letter-spacing:-2px;white-space:nowrap}.s{font-size:42px;line-height:1.25;color:#c6cef0;margin-top:24px;max-width:900px}
.f{position:absolute;z-index:-1;right:-170px;top:-300px;opacity:.55}.b{position:absolute;left:0;right:0;bottom:0;height:18px}</style>`;
const lamina = (g, s, color) => `${css}<div class="c"><div class="f">${cuadros(470, 1.6)}</div><div class="m">${cuadros(44, 2)}Todacuenta</div><div><div class="g" style="color:${color}">${g}</div><div class="s">${s}</div></div><div></div><div class="b" style="background:${color}"></div></div>`;

(async () => {
  fs.mkdirSync(path.join(IMG, 'articulos'), { recursive: true });
  fs.writeFileSync(path.join(IMG, 'icono.svg'), cuadros(96, 2).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  const foto = async (html, archivo, l, h = l) => { await p.setViewportSize({ width: l, height: h }); await p.setContent(html); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: path.join(IMG, archivo) }); };
  for (const l of [96, 180, 512]) await foto(`<style>body{margin:0;background:#0b1433;display:grid;place-items:center;height:100vh}</style>${cuadros(Math.round(l * .66), 2)}`, `icono-${l}.png`, l);
  await foto(lamina('Hacé la cuenta', 'Calculadoras gratis de impuestos, sueldo, finanzas y más', '#f7e463'), 'todacuenta.png', 1200, 630);
  for (const a of ARTICULOS) await foto(lamina(a.portada[0], a.portada[1], a.color), `articulos/${a.slug}.png`, 1200, 630);
  await b.close();
})();
