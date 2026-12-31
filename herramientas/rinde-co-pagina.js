/* Texto fijo de co/donde-rinde-mas.html. Las tasas las pone assets/js/rinde-ui.js en el navegador. */
'use strict';
const faq = [
  ['¿De dónde salen las tasas?', 'De la Superintendencia Financiera. Cada banco le informa todos los días cuánto dinero recibió y a qué tasa. Son las tasas que de verdad pagó, no las de su publicidad.'],
  ['¿Mi banco me va a dar exactamente esa tasa?', 'No siempre. Es el promedio de lo que pagó a todos sus clientes en dos semanas. A ti te puede ofrecer un poco más o un poco menos, según el monto, y muchas veces es mejor si lo abres por internet. Úsala para saber a quién preguntarle primero.'],
  ['¿Qué quiere decir que capta mucho de grandes inversionistas?', 'Que buena parte del dinero de ese banco viene de empresas y fondos, que negocian tasas más altas. El promedio puede ser mayor que lo que le ofrecen a una persona.'],
  ['¿Es seguro un banco que no conozco?', 'Todos los que aparecen están vigilados por la Superintendencia Financiera. En los bancos y compañías de financiamiento inscritos, Fogafín cubre hasta $50 millones por persona y por entidad. Las cooperativas financieras tienen su propio seguro, el de Fogacoop.'],
  ['¿Puedo sacar el dinero de un CDT antes de tiempo?', 'No, salvo que lo vendas a otra persona, casi siempre perdiendo algo. Si puedes necesitarlo, mira la opción de cuenta de ahorros o reparte en varios plazos.'],
  ['¿Cuánto me descuentan de impuestos?', 'En un CDT, el banco retiene 4% de los intereses. Ese dinero lo descuentas después si declaras renta. En las cuentas de ahorros puede haber otra retención, que aquí no restamos.'],
  ['¿Cobran por aparecer en la lista?', 'No. Ninguna entidad nos paga por aparecer ni por estar más arriba. El orden sale de la cuenta.']
];
module.exports = ({ esc, tarjetas }) => ({ faq, html: `<main class="envoltura changuito rinde">
<section class="calc-cab ch-cab"><img src="../assets/img/rinde.webp" alt="Una calculadora riega una planta que da monedas de oro" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Dónde rinde más</div><h1>Dónde rinde más tu plata</h1><p>Escribe cuánto tienes y por cuánto tiempo, y mira qué banco paga más en CDT y en cuentas de ahorros.</p><p class="sello" id="ri-fecha" role="status">Buscando las tasas… puede tardar unos segundos</p></section>
<div class="ch-panel" id="ri-panel" hidden>
<section class="escenario" aria-label="Tu dinero">
<div class="campo"><label for="ri-monto">Cuánto dinero tienes</label><input id="ri-monto" type="text" inputmode="numeric" autocomplete="off"></div>
<div class="campo"><label for="ri-plazo">Dónde y por cuánto tiempo</label><select id="ri-plazo"></select></div>
<div class="campo"><label for="ri-banco">Tu banco de hoy</label><select id="ri-banco"></select><small>Te decimos cuánto dejas de ganar ahí.</small></div>
</section>
<section class="escenario" aria-label="Resultado"><div id="ri-resultado" aria-live="polite"></div></section>
</div>
<section class="guia" id="ri-tabla" hidden><h2>¿Qué plazo paga más hoy?</h2><div id="ri-plazos"></div><p class="aviso">«La del medio» es la tasa que deja a la mitad de las entidades arriba y a la otra mitad abajo.</p></section>
<section class="guia"><h2>Cómo comparamos</h2>
<p>Sumamos lo que cada entidad recibió en las últimas dos semanas en cada plazo y calculamos la tasa promedio, dándole más peso a los días con más dinero. Dejamos afuera las que no reciben al público y las que casi no tuvieron operaciones.</p>
<p>La tasa es efectiva anual. Lo que ganas es tu monto × [(1 + tasa) elevado a (días ÷ 365) − 1]. Para la inflación usamos la de los últimos doce meses publicados.</p>
<h2>Antes de elegir</h2><ul><li>Pregunta la tasa por escrito y confirma que sea efectiva anual.</li><li>Si tienes más de $50 millones, reparte entre entidades para que el seguro cubra todo.</li><li>Anota el día en que vence. Muchos bancos renuevan el CDT solos.</li></ul>
<h2>Preguntas frecuentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<section class="relacionadas"><h2>También te puede servir</h2><div class="tarjetas">${tarjetas}</div></section>
<p class="fuente"><strong>De dónde salen los datos:</strong> <a href="https://www.datos.gov.co/d/axk9-g2nh" target="_blank" rel="noopener">Superintendencia Financiera de Colombia, tasas de captación</a>, en Datos Abiertos (<a href="https://creativecommons.org/licenses/by-sa/4.0/deed.es" target="_blank" rel="noopener">CC BY-SA 4.0</a>). Los promedios los calculamos nosotros y se pueden reutilizar con la misma licencia. No es una página oficial ni una recomendación de inversión.</p>
</main>` });
