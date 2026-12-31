/* Texto fijo de ni/canasta.html. Los precios los pone assets/js/paises/ni-canasta-ui.js en el navegador. */
'use strict';
const faq = [
  ['¿De dónde salen los precios?', 'Del Instituto Nacional de Información de Desarrollo (INIDE), que publica cada mes el precio promedio de los 53 productos de la canasta básica.'],
  ['¿Son los precios de mi pulpería o de mi supermercado?', 'No. Son promedios. En tu barrio podés encontrar el mismo producto más barato o más caro.'],
  ['¿Para cuántas personas es la canasta?', 'Las cantidades oficiales son para una familia de seis personas durante un mes.'],
  ['¿La canasta incluye alquiler?', 'Sí, pero solo C$900 por mes, un valor acordado que no cambia desde 2007. Si alquilás, tu gasto real es mucho mayor.'],
  ['¿Por qué falta algún mes?', 'A veces el INIDE se saltea meses o los publica con atraso. En esos casos usamos el último mes anterior con dato.']
];
const espera = '<p class="aviso">Buscando los datos…</p>';
module.exports = ({ esc, tarjetas }) => ({ faq, html: `<main class="envoltura changuito feria dolar">
<section class="calc-cab ch-cab"><img src="../assets/img/ni-canasta.webp" alt="Una calculadora con una bolsa de verduras y una moneda junto a un puesto de mercado" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Canasta básica</div><h1>¿Cuánto subió tu compra?</h1><p>El precio de los 53 productos de la canasta básica de Nicaragua, mes a mes desde 2007. Armá tu compra y mirá cuánto costaba antes.</p><p class="sello" id="ca-fecha" role="status">Buscando los precios…</p></section>
<div id="ca-panel" hidden>
<div class="fichas-dolar" id="ca-fichas">${espera}</div>
<p id="ca-titular" class="fe-titular"></p>
<div class="ch-panel">
<section class="escenario" aria-label="Precios"><div class="ch-armadas" id="ca-grupos" role="group" aria-label="Tipo de producto"></div><ul class="ga-lista fe-lista" id="ca-lista"></ul></section>
<section class="escenario" aria-label="Tu compra"><h2 class="ch-sub">Tu compra <span id="ca-cuenta"></span></h2><div id="ca-total" aria-live="polite"></div>
<div class="ch-armadas"><button type="button" class="sec" id="ca-ejemplo">Compra de ejemplo</button><button type="button" class="sec" id="ca-vaciar">Vaciar</button></div></section>
</div>
<section id="evolucion"><h2>Cómo cambió el precio</h2><div class="campo"><label for="ca-ver">Producto</label><select id="ca-ver"></select></div><div class="panel-dolar" id="ca-grafico">${espera}</div></section>
<section class="guia"><h2>Lo que más cambió en un año</h2><div class="fe-cambios" id="ca-cambios"></div></section>
<div id="ca-tabla"></div>
</div>
<section class="guia"><h2>Cómo leer la canasta</h2>
<p>La canasta tiene 23 alimentos, 15 gastos del hogar y 15 prendas de ropa y zapatos. El gas, la luz, el agua y el bus entran con cantidades fijas: por ejemplo, 100 kilovatios de luz y 240 pasajes por mes.</p>
<p>No incluye medicinas, colegio, internet ni comidas afuera. Sirve para ver cómo cambian los precios, más que para saber cuánto necesita tu familia.</p>
<h2>Cómo ahorrar en la compra</h2><ul><li>Mirá qué verdura está más barata este mes: son los precios que más se mueven.</li><li>Compará por libra: en granos y azúcar, el quintal o la arroba suelen bajar el precio.</li><li>En el mercado, preguntá en dos o tres tramos antes de comprar.</li><li>Si la pulpería te fía, sumá lo que pagás de más al mes.</li></ul>
<h2>Preguntas frecuentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<section class="relacionadas"><h2>También te puede servir</h2><div class="tarjetas"><a class="tarjeta" href="luz.html"><h3>Recibo de luz</h3><p>Cuánto vas a pagar y qué pasa si te pasás de 150 kWh.</p></a>${tarjetas}</div></section>
<p class="fuente"><strong>De dónde salen los datos:</strong> <a href="https://www.inide.gob.ni/Home/canasta" target="_blank" rel="noopener">Instituto Nacional de Información de Desarrollo (INIDE), canasta básica</a>. Las comparaciones las calculamos nosotros. No es una página oficial del gobierno.</p>
</main>` });
