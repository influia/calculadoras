/* Texto fijo de ve/dolar.html. Los precios los pone assets/js/dolar-pais-ui.js en el navegador. */
'use strict';
const faq = [
  ['¿Qué es el dólar BCV?', 'La tasa oficial que publica el Banco Central de Venezuela cada día hábil. Es la que tienen que usar las tiendas, los bancos y los contratos que se pagan en bolívares.'],
  ['¿Qué es el dólar paralelo?', 'El precio al que la gente compra y vende dólares fuera de los bancos. No hay uno solo: mostramos un promedio, y en la calle o por Binance puede ser un poco distinto.'],
  ['¿A qué hora cambia el BCV?', 'La tasa nueva sale en la tarde y vale para el día hábil siguiente. El fin de semana y los feriados queda la última.'],
  ['¿Una tienda me puede cobrar al paralelo?', 'No. Si el precio está en dólares y pagas en bolívares, tiene que usar la tasa del BCV del día. Guarda la factura y una foto del precio si quieres reclamar en la Sundde.'],
  ['¿Pueden decirme si va a subir?', 'No. Mostramos precios y cuentas, no pronósticos ni consejos de inversión.']
];
const espera = '<p class="aviso">Buscando los datos…</p>';
module.exports = ({ esc, tarjetas }) => ({ faq, html: `<main class="envoltura dolar">
<section class="calc-cab ch-cab"><img src="../assets/img/ve-dolar.webp" alt="Una calculadora sostiene un billete y una moneda junto a un tablero con el precio del dólar" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Dólar</div><h1>Dólar hoy en Venezuela</h1><p>El del BCV y el paralelo, qué distancia hay entre los dos, con cuál te están cobrando y cuánto valía cualquier día desde 2023.</p><p class="sello" id="dp-fecha" role="status">Buscando el dólar de hoy…</p></section>
<div id="dp-panel" hidden>
<section id="precios"><div class="fichas-dolar" id="dp-fichas">${espera}</div><p id="dp-resumen"></p></section>
<section id="paralelo"><h2>BCV, paralelo y euro</h2><div id="dp-paralelo">${espera}</div></section>
<div class="dos"><section class="escenario" id="dp-cambio" hidden><h2>¿Con qué dólar te cobraron?</h2>
<div class="campo"><label for="dp-cam-usd">Precio en dólares</label><input id="dp-cam-usd" type="text" inputmode="decimal" value="20" autocomplete="off"></div>
<div class="campo"><label for="dp-cam-bs">Lo que te cobraron en bolívares</label><input id="dp-cam-bs" type="text" inputmode="decimal" autocomplete="off"></div><div id="dp-cam-r" aria-live="polite"></div></section>
<section class="escenario" id="convertir"><h2>Pasar de dólares a bolívares</h2>
<div class="campo"><label for="dp-usd">Dólares</label><input id="dp-usd" type="text" inputmode="decimal" value="100" autocomplete="off"></div>
<div class="campo"><label for="dp-local">Bolívares, a la tasa del BCV</label><input id="dp-local" type="text" inputmode="numeric" autocomplete="off"></div>
<div class="campo"><label for="dp-ofrecen">¿A cuánto te lo ofrecen? (opcional)</label><input id="dp-ofrecen" type="text" inputmode="decimal" placeholder="Ej.: 1080" autocomplete="off"></div><p id="dp-ofrecen-r" aria-live="polite"></p></section></div>
<section id="evolucion"><h2>Cómo viene el dólar del BCV</h2><div class="panel-dolar" id="dp-grafico">${espera}</div><div id="dp-dias"></div></section>
<section class="escenario" id="fecha"><h2>¿Cuánto valía ese día?</h2>
<div class="campo"><label for="dp-dia">Día</label><input id="dp-dia" type="date"></div>
<div class="campo"><label for="dp-dia-usd">Dólares (opcional)</label><input id="dp-dia-usd" type="text" inputmode="decimal" value="100" autocomplete="off"></div><div id="dp-dia-r" aria-live="polite"></div></section>
</div>
<section><h2>Calculadoras para seguir</h2><div class="tarjetas">${tarjetas}</div></section>
<section class="guia"><h2>Antes de cambiar o pagar</h2><ul><li>Si pagas en bolívares, revisa que la tasa sea la del BCV de hoy.</li><li>Si pagas con billetes, pregunta si suman el 3% de IGTF y si hay descuento.</li><li>Si vendes dólares, espera a ver el dinero en tu cuenta. Una captura de pantalla no prueba nada.</li></ul>
<h2>Preguntas frecuentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<p class="fuente"><strong>De dónde salen los datos:</strong> DolarApi (<a href="https://dolarapi.com" target="_blank" rel="noopener">https://dolarapi.com</a>), que toma la tasa oficial del <a href="https://www.bcv.org.ve/" target="_blank" rel="noopener">Banco Central de Venezuela</a> y un promedio del paralelo. Se actualizan cada tres horas. No es una página oficial ni una recomendación de inversión.</p>
</main>` });
