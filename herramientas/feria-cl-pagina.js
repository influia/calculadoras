/* Texto fijo de cl/feria-o-super.html. Los precios los pone assets/js/paises/cl-feria-ui.js en el navegador. */
'use strict';
const faq = [
  ['¿De dónde salen los precios?', 'De ODEPA, la oficina de estudios del Ministerio de Agricultura. Cada semana registra precios en ferias libres, supermercados, carnicerías y panaderías de nueve regiones.'],
  ['¿Son los precios de mi feria?', 'No. Son promedios de tu región. En tu feria puede costar más o menos, sobre todo según la hora y el tamaño del producto.'],
  ['¿Es la misma calidad en los dos lados?', 'En frutas y verduras comparamos solo la primera calidad de cada lugar. Aun así puede haber diferencias de tamaño o de madurez.'],
  ['¿Por qué las cerezas o los arándanos cuestan tanto más en el súper?', 'Porque el supermercado suele venderlos en potes chicos, y aquí todo está llevado a precio por kilo.'],
  ['¿Por qué no está mi región?', 'ODEPA registra estos precios en Arica y Parinacota, Coquimbo, Valparaíso, Metropolitana, Maule, Ñuble, Biobío, La Araucanía y Los Lagos. Si vives en otra, usa la más cercana como referencia.'],
  ['¿Incluye las ofertas del supermercado?', 'Son precios promedio y pueden incluir alguna oferta de esa semana. No incluyen descuentos con tarjeta ni de club.']
];
module.exports = ({ esc, tarjetas }) => ({ faq, html: `<main class="envoltura changuito feria">
<section class="calc-cab ch-cab"><img src="../assets/img/feria.webp" alt="Una calculadora con una bolsa de verduras y una moneda junto a un puesto de feria" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Feria o súper</div><h1>¿Feria o supermercado?</h1><p>Mira qué cuesta menos en la feria, en el súper, en la carnicería o en la panadería de tu región, y cuánto ahorras con tu compra.</p><p class="sello" id="fe-fecha" role="status">Buscando los precios…</p></section>
<div id="fe-panel" hidden>
<p id="fe-titular" class="fe-titular" aria-live="polite"></p>
<div class="ch-panel">
<section class="escenario" aria-label="Precios">
<div class="campo"><label for="fe-region">Tu región</label><select id="fe-region"></select></div>
<a class="ch-atajo" id="fe-atajo" href="#fe-compra" hidden></a>
<div class="ch-armadas" id="fe-grupos" role="group" aria-label="Tipo de producto"></div>
<ul class="ga-lista fe-lista" id="fe-lista"></ul>
</section>
<section class="escenario" id="fe-compra" aria-label="Tu compra"><h2 class="ch-sub">Tu compra <span id="fe-cuenta"></span></h2><div id="fe-total" aria-live="polite"></div>
<div class="ch-armadas"><button type="button" class="sec" id="fe-tipica">Compra de ejemplo</button><button type="button" class="sec" id="fe-vaciar">Vaciar</button></div></section>
</div>
<section id="fe-cambios" class="guia" hidden><h2>Lo que más cambió en la feria este mes</h2><p>Frutas y verduras, contra cuatro semanas antes.</p><div class="fe-cambios" id="fe-cambios-caja"></div></section>
</div>
<section class="guia"><h2>Cómo comparamos</h2>
<p>Para cada producto tomamos el precio promedio de cada lugar en la última semana publicada. Si esa semana falta un dato, usamos el de una o dos semanas antes. Cuando se puede, comparamos los mismos sectores de la región, para que un barrio más caro no cambie el resultado.</p>
<p>El total supone que compras cada cosa donde cuesta menos. Si ir a varios lugares te complica, mira cuánto suma cada uno y decide si vale el viaje.</p>
<h2>Cómo ahorrar en la feria</h2><ul><li>Ve hacia el final: muchos puestos bajan los precios antes de levantar.</li><li>Elige lo que está en temporada. Es lo que más baja.</li><li>Lleva efectivo y tus bolsas, y mira la pesa.</li></ul>
<h2>Preguntas frecuentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<section class="relacionadas"><h2>También te puede servir</h2><div class="tarjetas"><a class="tarjeta" href="bencina.html"><h3>Bencina más barata cerca de ti</h3><p>Con los precios que informa cada estación.</p></a>${tarjetas}</div></section>
<p class="fuente"><strong>De dónde salen los datos:</strong> <a href="https://datos.odepa.gob.cl/dataset/precios-consumidor" target="_blank" rel="noopener">ODEPA, precios al consumidor</a> (<a href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="noopener">CC BY</a>). Los promedios por región y las comparaciones los calculamos nosotros. No es una página oficial del gobierno.</p>
</main>` });
