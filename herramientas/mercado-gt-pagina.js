/* Texto fijo de gt/mercado.html. Los precios los pone assets/js/paises/gt-mercado-ui.js en el navegador. */
'use strict';
const faq = [
  ['¿De dónde salen los precios?', 'Del Ministerio de Agricultura, Ganadería y Alimentación (MAGA). Anota precios en un mercado de cada departamento y publica cada mes el promedio de lo que paga la gente.'],
  ['¿Son los precios de mi mercado?', 'Solo si compras en el que visita el ministerio. Su nombre aparece junto a tu departamento. En otros mercados, tiendas y supermercados puedes pagar más o menos.'],
  ['¿Por qué cambia tanto de un departamento a otro?', 'Influye la distancia desde donde se cosecha, la época del año, cuánta gente compra ahí y el tamaño de lo que se vende. Una papa que viaja de San Marcos a Petén paga flete.'],
  ['¿Cada cuánto se actualiza?', 'Una vez al mes. El ministerio publica el boletín unas semanas después de que termina el mes.'],
  ['¿Es lo mismo que la canasta básica?', 'No. La canasta básica la calcula el INE con todo lo que come una persona. Aquí eliges tú los productos y las cantidades.'],
  ['¿Sirve para saber dónde cuesta menos vivir?', 'Sirve para comparar la comida. Para vivir cuentan también la renta, el transporte y la luz.']
];
module.exports = ({ esc, tarjetas }) => ({ faq, html: `<main class="envoltura changuito feria">
<section class="calc-cab ch-cab"><img src="../assets/img/gt-mercado.webp" alt="Una calculadora con una bolsa de verduras y una moneda junto a un puesto de mercado" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Mercado</div><h1>¿Cuánto cuesta el mercado en tu departamento?</h1><p>Arma tu compra, mira cuánto pagas donde vives, compárala con los otros departamentos y descubre qué subió y qué bajó.</p><p class="sello" id="fe-fecha" role="status">Buscando los precios…</p></section>
<div id="fe-panel" hidden>
<div class="campo"><label for="fe-depto">Tu departamento</label><select id="fe-depto"></select></div>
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
<section id="fe-deptos" class="tabla-prov"><h2>La misma compra en cada departamento</h2><div id="fe-ranking"></div></section>
<section id="fe-cambios" class="guia" hidden><h2 id="fe-cambios-t">Lo que más cambió en un año</h2><div class="fe-cambios" id="fe-cambios-caja"></div></section>
</div>
<section class="guia"><h2>Cómo comparamos</h2>
<p>Usamos el precio promedio del mes en el mercado que visita el ministerio en cada departamento. Es un solo mercado por departamento, así que una diferencia de pocos centavos no dice mucho.</p>
<p>Los productos que se venden por unidad cambian de tamaño: un repollo más caro puede ser también más grande. Los que se venden por libra se comparan mejor.</p>
<h2>Cómo ahorrar en el mercado</h2><ul><li>Compra lo que está en temporada. El tomate y la cebolla cambian mucho de un mes a otro.</li><li>Pregunta en dos o tres puestos antes de comprar.</li><li>Lleva grano y aceite en cantidad si tienes dónde guardarlos.</li><li>Pide que te pesen por libra lo que venden por montón.</li></ul>
<h2>Preguntas frecuentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<section class="relacionadas"><h2>También te puede servir</h2><div class="tarjetas"><a class="tarjeta" href="gasolina.html"><h3>Gasolina más barata</h3><p>Las gasolineras más baratas esta semana y el gas propano.</p></a>${tarjetas}</div></section>
<p class="fuente"><strong>De dónde salen los datos:</strong> <a href="https://precios.maga.gob.gt/informes/departamentales/" target="_blank" rel="noopener">MAGA, boletín mensual de precios departamentales al detallista</a>. Las sumas y las comparaciones las hacemos nosotros. No es una página oficial del gobierno.</p>
</main>` });
