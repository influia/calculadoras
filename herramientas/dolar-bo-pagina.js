/* Texto fijo de bo/dolar.html. Los precios los pone assets/js/dolar-pais-ui.js en el navegador. */
'use strict';
const faq = [
  ['¿Qué es el dólar oficial?', 'El que publica el Banco Central de Bolivia cada día. Durante más de catorce años estuvo fijo en Bs 6,96 para la venta. Desde el 27 de junio de 2026 cambia según lo que pasa en el mercado.'],
  ['¿Qué es el dólar paralelo?', 'El precio al que la gente compra y vende dólares fuera de los bancos. Acá mostramos el de Binance, donde se cambian bolivianos por dólares digitales (USDT). En la calle puede ser un poco distinto.'],
  ['¿Por qué ahora están tan cerca?', 'Porque el oficial dejó de ser fijo y sube o baja con el mercado. Cuando estaba clavado en 6,96, el paralelo llegó a costar mucho más.'],
  ['¿Mi banco me tiene que vender a este precio?', 'No necesariamente. El oficial es una referencia. Cada banco y cada tarjeta puede usar su propio precio y sumar comisiones: preguntá antes de pagar.'],
  ['¿Pueden decirme si va a subir o bajar?', 'No. Mostramos precios y cuentas, no pronósticos ni consejos de inversión.']
];
const espera = '<p class="aviso">Buscando los datos…</p>';
module.exports = ({ esc, tarjetas }) => ({ faq, html: `<main class="envoltura dolar">
<section class="calc-cab ch-cab"><img src="../assets/img/bo-dolar.webp" alt="Una calculadora sostiene un billete y una moneda junto a un tablero con el precio del dólar" width="900" height="637"><div class="migas"><a href="../index.html">Inicio</a> › Dólar</div><h1>Dólar hoy en Bolivia</h1><p>El oficial y el paralelo, cuál te conviene, cómo cambió desde que dejó de costar Bs 6,96 y cuánto valía cualquier día.</p><p class="sello" id="dp-fecha" role="status">Buscando el dólar de hoy…</p></section>
<div id="dp-panel" hidden>
<section id="precios"><div class="fichas-dolar" id="dp-fichas">${espera}</div><p id="dp-resumen"></p></section>
<section id="paralelo"><h2>Oficial y paralelo</h2><div id="dp-paralelo">${espera}</div></section>
<div class="dos"><section class="escenario" id="dp-cambio" hidden><h2>¿Oficial o paralelo?</h2>
<div class="campo"><label for="dp-cam-op">Qué querés hacer</label><select id="dp-cam-op"><option value="compra">Comprar dólares</option><option value="venta">Vender dólares</option></select></div>
<div class="campo"><label for="dp-cam-n">Dólares</label><input id="dp-cam-n" type="text" inputmode="decimal" value="100" autocomplete="off"></div><div id="dp-cam-r" aria-live="polite"></div></section>
<section class="escenario" id="convertir"><h2>¿Es bueno el precio que me ofrecen?</h2>
<div class="campo"><label for="dp-usd">Dólares</label><input id="dp-usd" type="text" inputmode="decimal" value="100" autocomplete="off"></div>
<div class="campo"><label for="dp-local">Bolivianos, al oficial</label><input id="dp-local" type="text" inputmode="numeric" autocomplete="off"></div>
<div class="campo"><label for="dp-ofrecen">¿A cuánto te lo ofrecen? (opcional)</label><input id="dp-ofrecen" type="text" inputmode="decimal" placeholder="Ej.: 12,10" autocomplete="off"></div><p id="dp-ofrecen-r" aria-live="polite"></p></section></div>
<section id="evolucion"><h2>Cómo viene el dólar oficial</h2><div class="panel-dolar" id="dp-grafico">${espera}</div><div id="dp-dias"></div></section>
<section class="escenario" id="fecha"><h2>¿Cuánto valía ese día?</h2>
<div class="campo"><label for="dp-dia">Día</label><input id="dp-dia" type="date"></div>
<div class="campo"><label for="dp-dia-usd">Dólares (opcional)</label><input id="dp-dia-usd" type="text" inputmode="decimal" value="100" autocomplete="off"></div><div id="dp-dia-r" aria-live="polite"></div></section>
</div>
<section><h2>Calculadoras para seguir</h2><div class="tarjetas">${tarjetas}</div></section>
<section class="guia"><h2>Antes de cambiar</h2><ul><li>Mirá los dos precios de arriba y anotá cuál te conviene para lo que querés hacer.</li><li>Si pagás con tarjeta en otro país, preguntá en tu banco qué precio usan y cuánto cobran de comisión.</li><li>Si cambiás con otra persona, hacelo en un lugar seguro y contá los billetes antes de irte.</li></ul>
<h2>Preguntas frecuentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<p class="fuente"><strong>De dónde salen los datos:</strong> <a href="https://www.bcb.gob.bo/" target="_blank" rel="noopener">Banco Central de Bolivia, cotizaciones oficiales del dólar</a>, y <a href="https://bo.dolarapi.com/" target="_blank" rel="noopener">DolarApi Bolivia</a> para el paralelo. No es una página oficial ni una recomendación de inversión.</p>
</main>` });
