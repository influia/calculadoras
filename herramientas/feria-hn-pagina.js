/* Texto fijo de hn/feria-o-super.html. Los precios los pone assets/js/paises/hn-feria-ui.js en el navegador. */
'use strict';
const faq = [
  ['¿De dónde salen los precios?', 'Del Observatorio en Seguridad Alimentaria y Nutricional de la UNAH, que publica un monitoreo de 30 productos de la canasta básica. Los precios los anota la Secretaría de Desarrollo Económico en ferias, mercados y supermercados.'],
  ['¿Son los precios de mi feria o de mi súper?', 'No. Son promedios. En tu zona pueden costar más o menos, y el monitoreo no publica el precio de cada tienda.'],
  ['¿Por qué los precios no son de esta semana?', 'Porque el monitoreo sale cuando la universidad lo publica: a veces cada semana y a veces con uno o dos meses de atraso. Arriba ves la fecha exacta. Las verduras cambian rápido, así que tomalo como guía de dónde conviene, más que como el precio de hoy.'],
  ['¿Qué son las ferias?', 'Son las ferias del agricultor y los puntos de venta directa, como la Feria del Agricultor y del Artesano en Tegucigalpa. Suelen abrir de viernes a domingo.'],
  ['¿Incluye las ofertas del súper?', 'No las separa. El día de las verduras o de las carnes, tu supermercado puede ganarle a la feria.'],
  ['¿Siempre conviene repartir la compra?', 'No. Si para ahorrar L 30 pagás dos pasajes, te quedás igual. Mirá cuánto cuesta todo en un solo lugar y decidí.']
];
module.exports = ({ esc, tarjetas }) => ({ faq, html: `<main class="envoltura changuito feria">
<section class="calc-cab ch-cab"><img src="../assets/img/hn-feria.webp" alt="Una calculadora con una bolsa de verduras y una moneda junto a un puesto de feria" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Feria, mercado o súper</div><h1>¿Feria, mercado o súper?</h1><p>Armá tu compra y mirá dónde cuesta menos cada cosa, cuánto pagarías comprando todo en un solo lugar y cuánto ahorras si la repartes.</p><p class="sello" id="fe-fecha" role="status">Buscando los precios…</p></section>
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
<section id="historia"><h2>Cómo cambió cada producto</h2><div class="campo"><label for="fe-ver">Producto</label><select id="fe-ver"></select></div><div class="panel-dolar" id="fe-evolucion"></div></section>
<section id="fe-cambios" class="guia" hidden><h2>Lo que más cambió en un año</h2><p id="fe-cambios-n"></p><div class="fe-cambios" id="fe-cambios-caja"></div></section>
</div>
<section class="guia"><h2>Cómo comparamos</h2>
<p>Usamos el precio promedio de cada producto en la última fecha publicada, con la misma medida en los tres lugares: libra con libra y cartón con cartón.</p>
<p>La calidad y el tamaño pueden ser distintos. Una diferencia de menos de un lempira no dice mucho. Si un precio salta de una fecha a otra, mirá el gráfico del producto antes de sacar conclusiones.</p>
<h2>Cómo ahorrar en la compra</h2><ul><li>Llevá a la feria la lista de carnes, lácteos y verduras: ahí suele estar la mayor diferencia con el súper.</li><li>Preguntá en dos o tres puestos antes de comprar.</li><li>Comprá frijol y arroz en cantidad si tenés dónde guardarlos.</li><li>Llegá temprano para elegir, o al cierre para conseguir rebaja.</li></ul>
<h2>Preguntas frecuentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<section class="relacionadas"><h2>También te puede servir</h2><div class="tarjetas"><a class="tarjeta" href="combustibles.html"><h3>Combustibles en tu municipio</h3><p>El precio de la semana donde vivís.</p></a>${tarjetas}</div></section>
<p class="fuente"><strong>De dónde salen los datos:</strong> <a href="https://obsan.unah.edu.hn/dashboard-san/pilar-acceso/canasta-basica-alimentaria-y-salario-minimo/" target="_blank" rel="noopener">OBSAN-UNAH, monitoreo de precios de 30 productos de la canasta básica alimentaria</a>, con valores de la Secretaría de Desarrollo Económico. Las sumas y las comparaciones las hacemos nosotros. No es una página oficial del gobierno.</p>
</main>` });
