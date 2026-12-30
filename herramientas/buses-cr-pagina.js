/* Texto fijo de cr/buses.html. Las tarifas las pone assets/js/paises/cr-tarifas-ui.js en el navegador. */
'use strict';
const faq = [
  ['¿De dónde salen las tarifas?', 'De los datos abiertos de la Aresep, la autoridad que fija el precio de los buses en Costa Rica. Son los precios máximos autorizados para cada ruta.'],
  ['¿Cuánto pagan los adultos mayores?', 'Desde los 65 años, en los viajes cortos no pagan. En los más largos pagan una tarifa reducida: la mitad o tres cuartos, según la distancia. Hay que mostrar la cédula o la identificación de la Caja.'],
  ['¿Qué es la tarifa mínima?', 'Es lo menos que se paga por subir en un tramo corto de esa ruta, aunque te bajes pronto.'],
  ['¿Por qué aparecen varias opciones para el mismo viaje?', 'Porque puede haber varias empresas, caminos distintos o un servicio directo y otro con paradas. Fijate en el nombre del recorrido.'],
  ['¿Qué hago si me cobran de más?', 'Pedí el comprobante, anotá la ruta, la hora y la unidad, y presentá la queja en la Aresep o en el Consejo de Transporte Público.'],
  ['¿Están los horarios?', 'No. La lista oficial trae solo tarifas. Los horarios los da cada empresa.']
];
module.exports = ({ esc, tarjetas }) => ({ faq, html: `<main class="envoltura changuito">
<section class="calc-cab ch-cab"><img src="../assets/img/cr-buses.webp" alt="Una calculadora con una moneda en la mano espera un bus" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Tarifas de bus</div><h1>Tarifas de bus en Costa Rica</h1><p>Escribí de dónde a dónde vas y mirá cuánto cuesta el pasaje, cuánto paga un adulto mayor y cuánto se te va por mes.</p><p class="sello" id="cr-fecha" role="status">Buscando las tarifas…</p></section>
<div class="ch-panel" id="cr-panel" hidden>
<section class="escenario" aria-label="Tu viaje">
<div class="campo"><label for="bu-desde">Desde</label><input id="bu-desde" type="search" placeholder="Ej.: San José" autocomplete="off"></div>
<div class="campo"><label for="bu-hasta">Hasta</label><input id="bu-hasta" type="search" placeholder="Ej.: Liberia, Heredia, Jacó" autocomplete="off"></div>
<div class="chips" id="bu-ejemplos" aria-label="Viajes de ejemplo"></div>
<div class="campo"><label for="bu-viajes">Buses que tomás por día</label><input id="bu-viajes" type="number" inputmode="numeric" min="1" max="20"><small>Ida y vuelta con un solo bus son 2.</small></div>
<div class="campo"><label for="bu-dias">Días por mes</label><input id="bu-dias" type="number" inputmode="numeric" min="1" max="31"></div>
</section>
<section class="escenario" aria-label="Tarifas"><div id="bu-resultado" aria-live="polite"></div></section>
</div>
<section class="guia"><h2>Cómo usar esta página</h2>
<p>Las rutas de Costa Rica se cobran por tramos: el mismo bus tiene un precio hasta cada parada. Elegí en la lista el tramo que hacés y la cuenta del mes se actualiza.</p>
<p>Si no aparece tu parada, probá con el pueblo o el distrito más cercano que use la ruta, o dejá vacío uno de los dos lugares.</p>
<h2>Cómo gastar menos en buses</h2><ul><li>Compará el servicio directo con el regular: a veces cuestan distinto.</li><li>Si tomás dos buses, buscá si una ruta intersectorial te lleva sin pasar por el centro de San José.</li><li>Las tarifas se revisan por lo menos una vez por año. Si subieron, tu presupuesto también tiene que cambiar.</li></ul>
<h2>Preguntas frecuentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<section class="relacionadas"><h2>También te puede servir</h2><div class="tarjetas">${tarjetas}</div></section>
<p class="fuente"><strong>De dónde salen los datos:</strong> <a href="https://aresep.go.cr/datos-abiertos/tarifas-autobus/" target="_blank" rel="noopener">Aresep, datos abiertos de tarifas de autobús</a>. El gasto por mes lo calculamos nosotros. No es una página oficial del gobierno.</p>
</main>` });
