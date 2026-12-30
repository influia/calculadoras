/* Texto fijo de cu/dolar.html (assets/js/paises/cu-dolar-ui.js) y cu/aduana.html (cu-aduana-ui.js). Los números los ponen esos programas en el navegador. */
'use strict';
module.exports = ({ esc, tarjetas, F }) => {
  const a = x => `<a href="${x.url}" target="_blank" rel="noopener">${esc(x.t)}</a>`;
  const preguntas = faq => `<h2>Preguntas frecuentes</h2>${faq.map(([q, r]) => `<h3>${esc(q)}</h3><p>${esc(r)}</p>`).join('')}</section>`;
  const faqDolar = [
    ['¿Por qué hay tantos precios del dólar en Cuba?', 'Porque el Banco Central usa tres tasas a la vez. Una fija de 24 pesos para algunas cuentas del Estado, otra fija de 120 para otras empresas, y una flotante, que cambia cada día y es la que usan los bancos y CADECA con las personas. Aparte está el precio de la calle.'],
    ['¿Qué es el precio de la calle?', 'El que la gente acuerda entre particulares. El que mostramos es el promedio que calcula elTOQUE con anuncios de compra y venta. No es oficial y en tu barrio puede ser distinto.'],
    ['¿Cuál tasa uso para mis cuentas?', 'La del lugar donde de verdad vas a cambiar. Para saber cuánto vale un salario o un precio, casi todos miran la de la calle, porque es la que más se consigue.'],
    ['¿Puedo comprar dólares en CADECA?', 'Se venden con turnos y con un límite por persona, y no siempre hay. Pregunta antes de ir.'],
    ['¿Los precios de esta página cambian solos?', 'No. Los cargamos a mano y siempre mostramos la fecha. Si tienes uno más nuevo, escríbelo en la casilla del precio que te ofrecen.'],
    ['¿Pueden decirme si va a subir o bajar?', 'No. Mostramos precios y cuentas, no pronósticos ni consejos de inversión.']
  ];
  const faqAduana = [
    ['¿Por qué dice 100% o 200% y al final es poco?', 'Porque el arancel personal se paga en pesos cubanos con el dólar a 24, una tasa muy vieja. Con el dólar real cerca de los mil pesos, un arancel de 249 dólares son 5,976 pesos, unos 6 dólares.'],
    ['¿Qué puedo llevar sin pagar?', 'Tus efectos personales, y los alimentos, el aseo y las medicinas en bultos separados. Del resto, los primeros 50.99 dólares.'],
    ['¿Con qué valor cuentan mis cosas?', 'La Aduana tiene una lista de precios. Un celular cuenta 80 dólares aunque haya costado más. La ropa y los zapatos cuentan por peso: 10 dólares por kilo.'],
    ['¿Qué pasa si me paso de 1,000 dólares?', 'Desde el 12 de octubre de 2026 puedes pagar esa parte como comercial, en dólares, o pedir que la reembarquen. El impuesto va de 15% a 30%.'],
    ['¿Conviene mandar un paquete o llevarlo en la maleta?', 'De Aduana, el paquete suele pagar menos que la maleta de un visitante. Pero la agencia cobra el envío por libra, y eso casi siempre es más que el arancel. Suma las dos cosas.'],
    ['¿Se pagan los paneles solares y las baterías?', 'Los paneles, inversores y baterías de una lista oficial están libres de impuesto. Confirma antes de viajar que tu modelo entra.']
  ];
  return {
    dolar: { faq: faqDolar, html: `<main class="envoltura dolar changuito">
<section class="calc-cab ch-cab"><img src="../assets/img/cu-dolar.webp" alt="Una calculadora con billetes y una moneda junto a un tablero que compara el dólar en la calle, en CADECA y en el banco" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Dólar</div><h1>Dólar en Cuba: calle, CADECA y bancos</h1><p>Mira cada precio del dólar y del euro, dónde te conviene cambiar y cómo viene la tasa oficial.</p><p class="sello" id="cd-fecha" role="status">Buscando los precios…</p></section>
<div id="cd-panel" hidden>
<p class="aviso" id="cd-vieja" hidden>Estos precios ya tienen más de diez días. Úsalos como guía y escribe el que te ofrecen hoy.</p>
<section id="precios"><div class="fichas-dolar" id="cd-fichas"></div></section>
<div class="ch-panel">
<section class="escenario" aria-label="Lo que quieres cambiar">
<div class="campo"><label for="cd-op">Qué quieres hacer</label><select id="cd-op"><option value="venta">Vender: tengo dólares o euros</option><option value="compra">Comprar: tengo pesos</option></select></div>
<div class="campo"><label for="cd-mon">Moneda</label><select id="cd-mon"><option value="usd">Dólares</option><option value="eur">Euros</option></select></div>
<div class="campo"><label for="cd-n">Cantidad</label><input id="cd-n" type="text" inputmode="decimal" value="100" autocomplete="off"></div>
<div class="campo"><label for="cd-o">¿A cuánto te lo ofrecen? (opcional)</label><input id="cd-o" type="text" inputmode="decimal" placeholder="Ej.: 960" autocomplete="off"><small>Pesos por cada uno.</small></div>
</section>
<section class="escenario" aria-label="Resultado"><div id="cd-r" aria-live="polite"></div></section>
</div>
<section style="margin-top:32px"><h2>Todos los precios</h2><div id="cd-tabla"></div><p class="aviso">«Te pagan» es si vendes. «Te cobran» es si compras.</p></section>
<section class="escenario" id="convertir"><h2>De dólares a pesos y al revés</h2>
<div class="campo"><label for="cd-tasa">Con qué tasa</label><select id="cd-tasa"></select></div>
<div class="campo"><label for="cd-usd">Dólares</label><input id="cd-usd" type="text" inputmode="decimal" value="50" autocomplete="off"></div>
<div class="campo"><label for="cd-cup">Pesos cubanos</label><input id="cd-cup" type="text" inputmode="decimal" autocomplete="off"></div><p id="cd-conv" aria-live="polite"></p></section>
<section id="evolucion" style="margin-top:32px"><h2>Cómo viene la tasa oficial</h2><p>La tasa flotante del Banco Central empezó el 18 de diciembre de 2025 en 410 pesos. En un poco más de un año pasó a más del doble.</p><div class="panel-dolar" id="cd-grafico"></div></section>
</div>
<section style="margin-top:32px"><h2>Calculadoras para seguir</h2><div class="tarjetas">${tarjetas(['remesa', 'peso-a-dolar', 'mlc-a-peso', 'otras-monedas', 'salario-en-dolares', 'pagar-en-dolares-o-pesos'])}</div></section>
<section class="guia"><h2>Antes de cambiar</h2><ul><li>Pregunta dos precios: el de compra y el de venta. La diferencia es lo que se queda quien cambia.</li><li>En el banco y en CADECA te dan comprobante. Entre particulares no hay reclamo si algo sale mal.</li><li>Cuenta los billetes antes de irte. Muchos no aceptan los rotos, manchados o muy viejos.</li><li>Si te mandan dinero, pide que te digan a qué tasa lo pagan, no solo la comisión.</li></ul>
${preguntas(faqDolar)}
<p class="fuente"><strong>De dónde salen los datos:</strong> las tasas del Banco Central, los bancos y CADECA, de ${a(F.cambio)}. La de la calle, de ${a(F.toque)}, un promedio que no es oficial. La historia de la tasa oficial, de ${a(F.cambioMes)}. No pudimos consultar el sitio del Banco Central de Cuba. No es una página oficial ni una recomendación de inversión.</p>
</main>` },
    aduana: { faq: faqAduana, html: `<main class="envoltura changuito rinde">
<section class="calc-cab ch-cab"><img src="../assets/img/cu-aduana.webp" alt="Una calculadora con un pasaporte en la mano, junto a una maleta roja y unas cajas" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Aduana</div><h1>Aduana de Cuba: cuánto pago por lo que llevo o mando</h1><p>Arma la lista de tu maleta o de tu paquete y mira cuánto se paga, en pesos y en dólares reales.</p><p class="sello">Reglas vigentes al 30 de diciembre de 2026</p></section>
<div class="ch-panel" id="ad-panel" hidden>
<section class="escenario" aria-label="Lo que llevas o mandas">
<div class="campo"><label for="ad-como">Cómo entra a Cuba</label><select id="ad-como"><option value="n">En mi maleta: no resido en Cuba, o ya importé este año</option><option value="r">En mi maleta: resido en Cuba y es mi primera vez en el año</option><option value="p">Por paquete o envío</option></select></div>
<div class="campo"><label for="ad-que">Equipos</label><select id="ad-que"></select></div>
<div id="ad-lista" aria-live="polite"></div>
<div class="campo"><label for="ad-kg">Ropa, zapatos y otras misceláneas, en kilos</label><input id="ad-kg" type="text" inputmode="decimal" autocomplete="off"><small>Cada kilo cuenta 10 dólares.</small></div>
<div class="campo"><label for="ad-libre">Comida, aseo y medicinas, en kilos</label><input id="ad-libre" type="text" inputmode="decimal" autocomplete="off"></div>
</section>
<section class="escenario" aria-label="Resultado"><div id="ad-r" aria-live="polite"></div></section>
</div>
<section class="guia" id="ad-cuadro" hidden><h2>¿Maleta o paquete?</h2><div id="ad-compara"></div><p class="aviso">Solo el pago en la Aduana, con la misma lista. Falta el pasaje, el exceso de equipaje o lo que cobra la agencia.</p>
<details class="comparar"><summary>Ver con qué valor cuenta la Aduana cada artículo</summary><div id="ad-valores"></div></details></section>
<section class="guia"><h2>Cómo hacemos la cuenta</h2>
<p><strong>Maleta de un visitante:</strong> los primeros 50.99 dólares no pagan. De ahí a 500.99 se paga 100% del valor, y de 501 a 1,000, 200%. Se cobra en pesos, a 24 por dólar.</p>
<p><strong>Maleta de un residente, primera vez en el año:</strong> igual, pero con 4% y 8%.</p>
<p><strong>Paquete:</strong> 30 dólares o 3 kilos libres y 30% por el resto, también a 24 por dólar, más 100 pesos de servicio. Hasta 500 dólares por paquete.</p>
<p><strong>Lo que pasa de 1,000 dólares en la maleta:</strong> 15% hasta 2,000, 20% hasta 4,000, 25% hasta 6,000 y 30% de ahí en adelante, en dólares, más un servicio de 2 a 50.</p>
<p>El valor real en dólares sale de dividir los pesos entre el precio de la calle del 30 de diciembre de 2026, 970 pesos.</p>
<h2>Antes de viajar o mandar</h2><ul><li>Separa la comida, el aseo y las medicinas en su propio bulto.</li><li>Guarda las facturas. Si tu equipo cuesta menos que el valor de la lista, pueden ayudarte.</li><li>Si llevas más de 5,000 dólares en efectivo, decláralos al entrar.</li><li>Algunas cosas piden permiso, como drones, radios y equipos de red. Pregunta antes de comprarlas.</li></ul>
${preguntas(faqAduana)}
<section class="relacionadas"><h2>También te puede servir</h2><div class="tarjetas">${tarjetas(['aduana-equipaje', 'aduana-envio', 'aduana-exceso', 'remesa-o-combo'])}</div></section>
<p class="fuente"><strong>De dónde salen los datos:</strong> ${[F.aduanaNueva, F.aduanaEnvios, F.aduanaEquipaje, F.aduanaLista, F.aduanaTabla].map(a).join(', ')}. Son sitios que explican la norma: no pudimos consultar el de la Aduana General de la República. No es una página oficial. Antes de un gasto grande, confirma con la Aduana.</p>
</main>` }
  };
};
