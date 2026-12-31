/* Texto fijo de pe/dolar.html. Los precios los pone assets/js/dolar-pais-ui.js en el navegador. */
'use strict';
const faq = [
  ['¿Qué es el dólar interbancario?', 'El precio al que los bancos se compran y venden dólares entre ellos. Lo publica el Banco Central de Reserva y sirve de referencia. En una casa de cambio o en tu banco vas a encontrar otro precio.'],
  ['¿Es el mismo tipo de cambio que usa la SUNAT?', 'No. La SUNAT usa el que publica la Superintendencia de Banca y Seguros. Suelen ser parecidos, pero para tus declaraciones usa el de la SUNAT.'],
  ['¿Por qué el último precio es de hace unos días?', 'Porque los fines de semana y feriados no hay operaciones, y el Banco Central lo publica después del cierre.'],
  ['¿Dónde conviene cambiar?', 'Donde haya menos distancia entre el precio de compra y el de venta. Las casas de cambio por internet suelen dar mejor precio que la ventanilla del banco. Comprueba que estén registradas en la SBS.'],
  ['¿Pueden decirme si va a subir o bajar?', 'No. Mostramos precios y cuentas, no pronósticos ni consejos de inversión.']
];
const espera = '<p class="aviso">Buscando los datos…</p>';
module.exports = ({ esc, tarjetas }) => ({ faq, html: `<main class="envoltura dolar">
<section class="calc-cab ch-cab"><img src="../assets/img/pe-dolar.webp" alt="Una calculadora sostiene un billete y una moneda junto a un tablero con el precio del dólar" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Dólar</div><h1>Dólar hoy en Perú</h1><p>El precio de referencia del Banco Central, si te están dando un buen cambio y cuánto valía cualquier día desde 1997.</p><p class="sello" id="dp-fecha" role="status">Buscando el dólar de hoy…</p></section>
<div id="dp-panel" hidden>
<section id="precios"><div class="fichas-dolar" id="dp-fichas">${espera}</div><p id="dp-resumen"></p><div id="dp-puntas"></div></section>
<div class="dos"><section class="escenario" id="dp-cambio"><h2>¿Es buena esta casa de cambio?</h2>
<div class="campo"><label for="dp-cam-n">Dólares</label><input id="dp-cam-n" type="text" inputmode="decimal" value="100" autocomplete="off"></div>
<div class="campo"><label for="dp-cam-c">Precio de compra que te muestran</label><input id="dp-cam-c" type="text" inputmode="decimal" autocomplete="off"></div>
<div class="campo"><label for="dp-cam-v">Precio de venta que te muestran</label><input id="dp-cam-v" type="text" inputmode="decimal" autocomplete="off"><small>Vienen con un ejemplo: cámbialos por los que ves.</small></div><div id="dp-cam-r" aria-live="polite"></div></section>
<section class="escenario" id="convertir"><h2>De dólares a soles</h2>
<div class="campo"><label for="dp-usd">Dólares</label><input id="dp-usd" type="text" inputmode="decimal" value="100" autocomplete="off"></div>
<div class="campo"><label for="dp-local">Soles, al interbancario</label><input id="dp-local" type="text" inputmode="numeric" autocomplete="off"></div>
<div class="campo"><label for="dp-ofrecen">¿A cuánto te lo ofrecen? (opcional)</label><input id="dp-ofrecen" type="text" inputmode="decimal" placeholder="Ej.: 3.520" autocomplete="off"></div><p id="dp-ofrecen-r" aria-live="polite"></p></section></div>
<section id="evolucion"><h2>Cómo viene el dólar</h2><div class="panel-dolar" id="dp-grafico">${espera}</div><div id="dp-dias"></div></section>
<section class="escenario" id="fecha"><h2>¿Cuánto valía ese día?</h2>
<div class="campo"><label for="dp-dia">Día</label><input id="dp-dia" type="date"></div>
<div class="campo"><label for="dp-dia-usd">Dólares (opcional)</label><input id="dp-dia-usd" type="text" inputmode="decimal" value="100" autocomplete="off"></div><div id="dp-dia-r" aria-live="polite"></div></section>
</div>
<section><h2>Calculadoras del dólar</h2><div class="tarjetas">${tarjetas}</div></section>
<section class="guia"><h2>Cómo cambiar sin perder de más</h2><ul><li>Compara el precio que te ofrecen con el interbancario antes de aceptar.</li><li>Evita cambiar en el aeropuerto: el precio suele ser peor. Cambia ahí solo lo justo.</li><li>Si cambias en la calle, cuenta el dinero delante del cambista y revisa los billetes.</li></ul>
<h2>Preguntas frecuentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<p class="fuente"><strong>De dónde salen los datos:</strong> <a href="https://estadisticas.bcrp.gob.pe/estadisticas/series/diarias/tipo-de-cambio" target="_blank" rel="noopener">Banco Central de Reserva del Perú, BCRPData</a>, tipo de cambio interbancario. No es una página oficial ni una recomendación de inversión.</p>
</main>` });
