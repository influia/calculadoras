/* Texto fijo de sv/donde-rinde-mas.html (assets/js/rinde-ui.js) y sv/que-banco-cobra-menos.html (assets/js/paises/sv-prestamos-ui.js).
   Las tasas las ponen esos programas en el navegador. */
'use strict';
const FUENTE = 'https://ssf.gob.sv/descargas/tasas_int/tasas_1226.pdf', LEY = 'https://ssf.gob.sv/images/stories/descarga_otras_leyes/Ley_impuesto_sobre_la_renta.pdf', IGD = 'https://igd.gob.sv/nuevo-monto-de-la-garantia-de-depositos-en-el-salvador/';
const a = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
const faqRinde = [
  ['¿De dónde salen las tasas?', 'De la Superintendencia del Sistema Financiero. Cada mes publica lo que paga cada banco y cada sociedad de ahorro y crédito.'],
  ['¿Mi banco me va a dar exactamente esa tasa?', 'No siempre. Muchos informan una tasa «hasta», que es la más alta. Con un monto grande a veces se puede negociar algo mejor. Úsala para saber a quién preguntarle primero.'],
  ['¿Es seguro un banco que no conozco?', 'Todos los que aparecen están supervisados por la Superintendencia. El Instituto de Garantía de Depósitos cubre hasta $12,054 por persona en cada entidad miembro. Si tienes más, reparte.'],
  ['¿Me descuentan impuestos?', 'Si el saldo promedio de tus depósitos no llega a $25,000 en el mes, los intereses no pagan renta. Desde ese monto restamos 10%, que es lo que retiene el banco.'],
  ['¿Puedo sacar el dinero antes de que venza?', 'Depende del contrato. Muchas entidades lo permiten, pero pierdes una parte o todo el interés. Pregúntalo antes de firmar.'],
  ['¿Y las cooperativas y cajas de crédito?', 'No están en este informe, así que no las comparamos. Si te ofrecen más, pregunta quién las supervisa y si tus ahorros tienen garantía.']
];
const faqCobra = [
  ['¿De dónde salen las tasas?', 'De la Superintendencia del Sistema Financiero, que publica cada mes lo que cobra cada banco. Usamos la tasa efectiva, que junta el interés, las comisiones y los recargos.'],
  ['¿Me van a cobrar exactamente eso?', 'Casi seguro que menos. Los bancos informan la tasa más alta que aplican. La tuya depende de tu ingreso, tu historial y el plazo. La lista sirve para saber quién tiene el techo más bajo.'],
  ['¿Qué pasa si me piden más que esa tasa?', 'Pide que te expliquen la tasa efectiva por escrito. Si pasa del máximo legal, puedes reclamar en la Superintendencia o en la Defensoría del Consumidor.'],
  ['¿Baja la tasa si me descuentan la cuota del sueldo?', 'Sí. Con orden de descuento el máximo legal es más bajo, porque el banco corre menos riesgo. Si tu empleador lo acepta, conviene preguntarlo.'],
  ['¿Cómo elegimos la tarjeta?', 'Cada banco informa tasas según el límite mínimo de cada tarjeta. Miramos las que se dan desde la mitad de tu límite hasta tu límite y tomamos la más cara, porque no sabemos cuál tienes. No sumamos membresía, seguros ni recargos por mora.'],
  ['¿Cualquiera puede pedir en todas las entidades?', 'No siempre. Algunas que emiten tarjetas, como Comédica o Bancovi, son cooperativas y te pueden pedir que seas socio.']
];
const cola = (faq, tarjetas, esc) => `<h2>Preguntas frecuentes</h2>${faq.map(([q, r]) => `<h3>${esc(q)}</h3><p>${esc(r)}</p>`).join('')}</section>
<section class="relacionadas"><h2>También te puede servir</h2><div class="tarjetas">${tarjetas}</div></section>`;

module.exports = ({ esc, tarjetas }) => ({
  rinde: { faq: faqRinde, html: `<main class="envoltura changuito rinde">
<section class="calc-cab ch-cab"><img src="../assets/img/rinde.webp" alt="Una calculadora riega una planta que da monedas de oro" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Dónde rinde más</div><h1>Qué banco paga más por tu dinero</h1><p>Escribe cuánto tienes y por cuánto tiempo, y mira qué banco de El Salvador te da más.</p><p class="sello" id="ri-fecha" role="status">Buscando las tasas…</p></section>
<div class="ch-panel" id="ri-panel" hidden>
<section class="escenario" aria-label="Tu dinero">
<div class="campo"><label for="ri-monto">Cuánto dinero tienes</label><input id="ri-monto" type="text" inputmode="numeric" autocomplete="off"></div>
<div class="campo"><label for="ri-plazo">Dónde y por cuánto tiempo</label><select id="ri-plazo"></select></div>
<div class="campo"><label for="ri-banco">Tu banco de hoy</label><select id="ri-banco"></select><small>Te decimos cuánto dejas de ganar ahí.</small></div>
</section>
<section class="escenario" aria-label="Resultado"><div id="ri-resultado" aria-live="polite"></div></section>
</div>
<section class="guia" id="ri-tabla" hidden><h2>¿Qué plazo paga más?</h2><div id="ri-plazos"></div><p class="aviso">«La del medio» es la tasa que deja a la mitad de las entidades arriba y a la otra mitad abajo. Las cuentas de ahorro pagan según tu saldo.</p></section>
<section class="guia"><h2>Cómo comparamos</h2>
<p>Usamos la tasa por año que cada entidad informa para cada plazo. Lo que ganas es tu monto × tasa × días ÷ 360. En la cuenta de ahorros contamos un mes con el saldo quieto.</p>
<p>Para la inflación usamos la de los últimos doce meses publicados. Si tu dinero gana menos que eso, con el tiempo compras menos.</p>
<h2>Antes de elegir</h2><ul><li>Pide la tasa por escrito y pregunta qué pasa si sacas el dinero antes.</li><li>Pregunta si se renueva solo al vencer.</li><li>Una cuenta de ahorros puede pedirte un saldo mínimo o cobrarte comisión.</li></ul>
${cola(faqRinde, tarjetas(['deposito-a-plazo', 'garantia-de-depositos', 'remesa-para-meta', 'inflacion']), esc)}
<p class="fuente"><strong>De dónde salen los datos:</strong> ${a(FUENTE, 'Superintendencia del Sistema Financiero, tasas de interés')}, un informe nuevo cada mes. Garantía: ${a(IGD, 'IGD')}. Impuesto: ${a(LEY, 'Ley de Impuesto sobre la Renta, artículo 4')}. El orden y las cuentas son nuestros. No es una página oficial ni una recomendación de inversión.</p>
</main>` },
  cobra: { faq: faqCobra, html: `<main class="envoltura changuito rinde">
<section class="calc-cab ch-cab"><img src="../assets/img/br-juros.webp" alt="Una calculadora con billetes y un signo de porcentaje al lado de un banco" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Qué banco cobra menos</div><h1>Qué banco cobra menos en El Salvador</h1><p>Elige préstamo o tarjeta y mira hasta cuánto te puede cobrar cada banco, del más barato al más caro.</p><p class="sello" id="co-fecha" role="status">Buscando las tasas…</p></section>
<div class="ch-panel" id="co-panel" hidden>
<section class="escenario" aria-label="Tu deuda">
<div class="campo"><label for="co-tipo">Qué quieres comparar</label><select id="co-tipo"></select></div>
<div class="campo"><label for="co-v" id="co-vl">Cuánto necesitas</label><input id="co-v" type="text" inputmode="numeric" autocomplete="off"></div>
<div class="campo"><label for="co-k">En cuántas cuotas mensuales</label><input id="co-k" type="number" inputmode="numeric" min="1" max="480"></div>
<div class="campo"><label for="co-l">Límite de tu tarjeta</label><select id="co-l"></select></div>
<div class="campo"><label for="co-banco">Tu banco de hoy</label><select id="co-banco"></select><small>Te decimos cuánto más podrías pagar ahí.</small></div>
</section>
<section class="escenario" aria-label="Resultado"><div id="co-resultado" aria-live="polite"></div></section>
</div>
<section class="guia" id="co-todos" hidden><h2>Qué deuda cuesta menos</h2><div id="co-tabla"></div><p class="aviso">Con montos de ejemplo: $2,000 personal, $60,000 para casa, $1,500 de microcrédito y una tarjeta con límite de $1,000. «La del medio» deja a la mitad de los bancos arriba y a la otra mitad abajo.</p></section>
<section class="guia"><h2>Cómo comparamos</h2>
<p>Cada banco informa la tasa efectiva más alta que cobra. Con esa tasa calculamos una cuota fija sobre el saldo que vas debiendo. Los préstamos a un año o menos usan una tasa, y los más largos, otra.</p>
<p>La ley contra la usura pone un máximo según el tipo de préstamo y el monto. Cuando la tasa publicada lo pasa, usamos el máximo legal para préstamos personales grandes y para casas. Los otros máximos no los aplicamos.</p>
<h2>Antes de firmar</h2><ul><li>Pide la cuota, la tasa efectiva y el total por escrito en al menos tres bancos.</li><li>Pregunta por los seguros y por el recargo si pagas antes.</li><li>Si quieres pasar la deuda de la tarjeta a un préstamo, compara primero las dos tasas: no siempre conviene.</li><li>No le deposites a nadie por adelantado para que te aprueben un préstamo. Es estafa.</li></ul>
${cola(faqCobra, tarjetas(['prestamo-personal', 'tarjeta-de-credito', 'juntar-deudas', 'cuanto-me-prestan']), esc)}
<p class="fuente"><strong>De dónde salen los datos:</strong> ${a(FUENTE, 'Superintendencia del Sistema Financiero, tasas de interés')}, un informe nuevo cada mes, con los máximos legales. El orden y las cuentas son nuestros. No es una página oficial ni una recomendación de crédito.</p>
</main>` }
});
