/* Texto fijo de ec/donde-rinde-mas.html. Las tasas están en assets/js/paises/ec-rinde-ui.js. */
'use strict';
const faq = [
  ['¿Qué es una póliza?', 'Es un depósito a plazo fijo. Dejas tu dinero un tiempo y el banco o la cooperativa te paga un interés que ya sabes desde el primer día.'],
  ['¿Por qué no están todas las entidades?', 'Porque solo ponemos las que publican su tarifario y pudimos leer completo. Que una no aparezca no quiere decir que pague menos. Usa el campo «Tasa que te ofrecen» para compararla.'],
  ['¿Es más seguro un banco que una cooperativa?', 'Las cooperativas más grandes (segmento 1) tienen el mismo seguro que los bancos: hasta $32.000 por persona. En las más chicas cubre mucho menos, hasta $1.000 en los segmentos 4 y 5. Pregunta en qué segmento está la tuya.'],
  ['¿Cuánto me descuentan de impuestos?', 'Desde marzo de 2026 retienen 3% de lo que ganas, no de tu dinero. Las pólizas de 180 días o más no tienen esa retención.'],
  ['¿Puedo sacar el dinero antes?', 'En general no, o pierdes parte del interés. Si puedes necesitarlo, elige un plazo corto o divide el dinero en varias pólizas.'],
  ['¿Cobran por aparecer en la lista?', 'No. Ninguna entidad nos paga por aparecer ni por estar más arriba. El orden sale de la cuenta.']
];
module.exports = ({ esc, tarjetas }) => ({ faq, html: `<main class="envoltura changuito rinde">
<section class="calc-cab ch-cab"><img src="../assets/img/rinde.webp" alt="Una calculadora riega una planta que da monedas de oro" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Dónde rinde más</div><h1>Dónde rinde más tu plata en Ecuador</h1><p>Escribe cuánto tienes y por cuánto tiempo, y mira qué banco o cooperativa paga más por una póliza.</p><p class="sello" id="re-fecha" role="status">Buscando las tasas…</p></section>
<div class="ch-panel">
<section class="escenario" aria-label="Tu dinero">
<div class="campo"><label for="re-monto">Cuántos dólares tienes</label><input id="re-monto" type="text" inputmode="numeric" autocomplete="off"></div>
<div class="campo"><label for="re-plazo">Por cuánto tiempo</label><select id="re-plazo"></select></div>
<div class="campo"><label for="re-banco">Tu banco o cooperativa</label><select id="re-banco"></select><small>Te decimos cuánto dejas de ganar ahí.</small></div>
<div class="campo"><label for="re-of">Tasa que te ofrecen, en % (opcional)</label><input id="re-of" type="text" inputmode="decimal" placeholder="Ej.: 5,50" autocomplete="off"></div>
</section>
<section class="escenario" aria-label="Resultado"><div id="re-r" aria-live="polite"></div></section>
</div>
<section class="guia"><h2>Todas las tasas</h2><div id="re-tabla"></div><p class="aviso">Toca el nombre para ver el tarifario de cada entidad. Son las tasas para montos chicos: con más dinero suelen pagar un poco más.</p></section>
<section class="guia"><h2>Cómo hacemos la cuenta</h2>
<p>Lo que ganas es tu monto × la tasa × los días ÷ 360, que es como calculan los bancos en Ecuador, con el interés pagado al final. Usamos la tasa nominal de cada tarifario. Cuando hay una para agencia y otra por internet, ponemos la de internet, que suele ser mejor.</p>
<h2>Antes de elegir</h2><ul><li>Confirma la tasa con la entidad el mismo día: puede cambiar de una semana a otra.</li><li>Pregunta si renuevan la póliza solos cuando vence, y anota la fecha.</li><li>Compara 180 días o más contra plazos cortos: la tasa es más alta y no te retienen impuesto.</li></ul>
<h2>Preguntas frecuentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<section class="relacionadas"><h2>También te puede servir</h2><div class="tarjetas">${tarjetas}</div></section>
<p class="fuente"><strong>De dónde salen los datos:</strong> los tarifarios que publica cada entidad, enlazados en la tabla, y el <a href="https://contenido.bce.fin.ec/documentos/Estadisticas/SectorMonFin/TasasInteres/Indice.htm" target="_blank" rel="noopener">Banco Central del Ecuador</a> para el promedio. Retención: <a href="https://www.primicias.ec/economia/sri-retencion-impuesto-renta-inversiones-polizas-bancos-cooperativas-117479/" target="_blank" rel="noopener">Primicias</a>. No es una página oficial ni una recomendación de inversión.</p>
</main>` });
