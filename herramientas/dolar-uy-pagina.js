/* Texto fijo de uy/dolar.html. Los precios los pone assets/js/dolar-pais-ui.js en el navegador. */
'use strict';
const faq = [
  ['¿Qué es el dólar interbancario?', 'El precio al que los bancos se compran y venden dólares entre ellos. Lo publica el Banco Central cada día hábil y sirve de referencia. En una casa de cambio vas a encontrar otro precio.'],
  ['¿Por qué hay un precio para comprar y otro para vender?', 'Porque el banco gana con la diferencia. Cuando vos comprás dólares pagás el precio más alto, y cuando los vendés te dan el más bajo.'],
  ['¿Conviene cambiar por la aplicación?', 'En general sí. En el BROU el precio de la web y la aplicación (eBROU) es mejor que el de la ventanilla. Necesitás una cuenta en pesos y otra en dólares.'],
  ['¿Por qué el BROU paga tan poco por los pesos argentinos?', 'Porque casi no trabaja con esa moneda y deja un margen enorme. Compará en casas de cambio, sobre todo cerca de la frontera y en Montevideo.'],
  ['¿Pueden decirme si va a subir o bajar?', 'No. Mostramos precios y cuentas, no pronósticos ni consejos de inversión.']
];
const espera = '<p class="aviso">Buscando los datos…</p>';
module.exports = ({ esc, tarjetas }) => ({ faq, html: `<main class="envoltura dolar">
<section class="calc-cab ch-cab"><img src="../assets/img/uy-dolar.webp" alt="Una calculadora sostiene un billete y una moneda junto a un tablero con el precio del dólar" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Dólar</div><h1>Dólar hoy en Uruguay</h1><p>A cuánto compra y vende el BROU, cómo viene el dólar, el peso argentino y cuánto valía cualquier día desde el año 2000.</p><p class="sello" id="dp-fecha" role="status">Buscando el dólar de hoy…</p></section>
<div id="dp-panel" hidden>
<section id="precios"><div class="fichas-dolar" id="dp-fichas">${espera}</div><p id="dp-resumen"></p></section>
<section id="banco"><h2>A cuánto está en el BROU</h2><div id="dp-banco">${espera}</div></section>
<div class="dos"><section class="escenario" id="dp-cambio" hidden><h2>¿Cuánto me dan o me cobran?</h2>
<div class="campo"><label for="dp-cam-op">Qué querés hacer</label><select id="dp-cam-op"><option value="compra">Comprar moneda extranjera</option><option value="venta">Vender moneda extranjera</option></select></div>
<div class="campo"><label for="dp-cam-moneda">Moneda</label><select id="dp-cam-moneda"></select></div>
<div class="campo"><label for="dp-cam-n">Cantidad</label><input id="dp-cam-n" type="text" inputmode="decimal" value="100" autocomplete="off"></div><div id="dp-cam-r" aria-live="polite"></div></section>
<section class="escenario" id="convertir"><h2>¿Es bueno el precio que me ofrecen?</h2>
<div class="campo"><label for="dp-usd">Dólares</label><input id="dp-usd" type="text" inputmode="decimal" value="100" autocomplete="off"></div>
<div class="campo"><label for="dp-local">Pesos, al interbancario</label><input id="dp-local" type="text" inputmode="numeric" autocomplete="off"></div>
<div class="campo"><label for="dp-ofrecen">¿A cuánto te lo ofrecen? (opcional)</label><input id="dp-ofrecen" type="text" inputmode="decimal" placeholder="Ej.: 42,10" autocomplete="off"></div><p id="dp-ofrecen-r" aria-live="polite"></p></section></div>
<section id="evolucion"><h2>Cómo viene el dólar</h2><div class="panel-dolar" id="dp-grafico">${espera}</div><div id="dp-dias"></div></section>
<div class="dos"><section class="escenario" id="fecha"><h2>¿Cuánto valía ese día?</h2>
<div class="campo"><label for="dp-dia">Día</label><input id="dp-dia" type="date"></div>
<div class="campo"><label for="dp-dia-usd">Dólares (opcional)</label><input id="dp-dia-usd" type="text" inputmode="decimal" value="100" autocomplete="off"></div><div id="dp-dia-r" aria-live="polite"></div></section>
<section class="escenario" id="argentino"><h2>El peso argentino</h2><div id="dp-ars">${espera}</div></section></div>
</div>
<section><h2>Calculadoras del dólar</h2><div class="tarjetas">${tarjetas}</div></section>
<section class="guia"><h2>Cómo cambiar sin perder de más</h2><ul><li>Compará el precio que te ofrecen con el interbancario antes de aceptar. Escribilo arriba y te decimos la diferencia.</li><li>En aeropuertos, terminales y pasos de frontera el cambio suele ser peor. Cambiá ahí solo lo justo.</li><li>Si vas a pagar algo en dólares, mirá primero cuánto te cobra tu tarjeta por la conversión.</li></ul>
<h2>Preguntas frecuentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<p class="fuente"><strong>De dónde salen los datos:</strong> <a href="https://datosuruguay.com/dolar?utm_source=api&amp;utm_medium=attribution&amp;utm_campaign=backlinks" target="_blank" rel="noopener">Datos de datosUruguay.com</a> (<a href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="noopener">CC BY 4.0</a>), que junta los precios del BROU y los del Banco Central. No es una página oficial ni una recomendación de inversión.</p>
</main>` });
