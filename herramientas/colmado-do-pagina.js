/* Texto fijo de do/colmado-o-super.html. Los precios los pone assets/js/paises/do-colmado-ui.js en el navegador. */
'use strict';
const faq = [
  ['¿De dónde salen los precios?', 'Del Ministerio de Industria, Comercio y Mipymes (MICM). Cada semana anota precios en las grandes cadenas de supermercados, en mercados populares y en colmados, y publica el promedio de cada lugar.'],
  ['¿Son los precios de mi colmado o de mi supermercado?', 'No. Son promedios. En tu barrio puede costar más o menos, y el ministerio no publica el precio de cada tienda.'],
  ['¿Por qué algunos productos no tienen precio del colmado?', 'Porque el ministerio sigue menos productos ahí. Además, quitamos los precios que tienen errores claros de carga.'],
  ['¿Por qué al lado de un precio dice un mes?', 'Porque los precios más nuevos de ese producto venían con errores, y usamos los últimos que se pueden creer.'],
  ['¿Incluye las ofertas?', 'No las separa. Si tu supermercado tiene el día de los vegetales o de las carnes, ese día puede ganarle al mercado.'],
  ['¿Siempre conviene repartir la compra?', 'No. Si para ahorrar RD$100 pagas un pasaje o gastas gasolina, te quedas igual. Mira cuánto cuesta todo en un solo lugar y decide.']
];
module.exports = ({ esc, tarjetas }) => ({ faq, html: `<main class="envoltura changuito feria">
<section class="calc-cab ch-cab"><img src="../assets/img/do-mercado.webp" alt="Una calculadora con una bolsa de vegetales y una moneda junto a un puesto de mercado" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Colmado, mercado o súper</div><h1>¿Colmado, mercado o súper?</h1><p>Arma tu compra y mira dónde cuesta menos cada cosa, cuánto pagarías comprando todo en un solo lugar y cuánto ahorras si la repartes.</p><p class="sello" id="fe-fecha" role="status">Buscando los precios…</p></section>
<div id="fe-panel" hidden>
<p id="fe-titular" class="fe-titular" aria-live="polite"></p>
<div class="ch-panel">
<section class="escenario" aria-label="Precios">
<a class="ch-atajo" id="fe-atajo" href="#fe-compra" hidden></a>
<div class="ch-armadas" id="fe-grupos" role="group" aria-label="Tipo de producto"></div>
<ul class="ga-lista fe-lista" id="fe-lista"></ul>
</section>
<section class="escenario" id="fe-compra" aria-label="Tu compra"><h2 class="ch-sub">Tu compra <span id="fe-cuenta"></span></h2><div id="fe-total" aria-live="polite"></div>
<div class="ch-armadas"><button type="button" class="sec" id="fe-tipica">Compra de ejemplo</button><button type="button" class="sec" id="fe-vaciar">Vaciar</button></div></section>
</div>
<section id="fe-cambios" class="guia" hidden><h2>Lo que más cambió en un año</h2><p>Precios en el supermercado, contra las mismas semanas del año anterior.</p><div class="fe-cambios" id="fe-cambios-caja"></div></section>
</div>
<section class="guia"><h2>Cómo comparamos</h2>
<p>Para cada producto promediamos las últimas cuatro semanas publicadas en cada lugar. El ministerio redondea los precios, así que una diferencia de uno o dos pesos no dice mucho.</p>
<p>Llevamos todo a la misma medida: una funda de arroz de 10 libras del súper se compara por libra con el arroz suelto del colmado. En arroz, habichuelas y pollo tomamos la marca más barata que sigue el ministerio. En lo demás comparamos la misma marca o el mismo tipo de producto.</p>
<h2>Cómo ahorrar en la compra</h2><ul><li>Deja el colmado para lo que se acaba a mitad de semana.</li><li>En el mercado, compara dos o tres puestos antes de comprar.</li><li>Aprovecha los días de oferta de tu supermercado para la carne y los vegetales.</li><li>Si el colmado te fía, suma lo que pagas de más al mes: a veces equivale a un interés.</li></ul>
<h2>Preguntas frecuentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<section class="relacionadas"><h2>También te puede servir</h2><div class="tarjetas"><a class="tarjeta" href="combustibles.html"><h3>Combustibles de la semana</h3><p>El precio del galón y lo que gastas al mes.</p></a>${tarjetas}</div></section>
<p class="fuente"><strong>De dónde salen los datos:</strong> <a href="https://datos.gob.do/dataset/precios-justos" target="_blank" rel="noopener">Ministerio de Industria, Comercio y Mipymes (MICM), precios justos</a> (<a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener">ODbL</a>). Los promedios y las comparaciones los calculamos nosotros, y <a href="https://github.com/influia/calculadoras/tree/datos-do" target="_blank" rel="noopener">nuestra versión de los datos</a> tiene la misma licencia. No es una página oficial del gobierno.</p>
</main>` });
