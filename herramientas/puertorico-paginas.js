/* Texto fijo de pr/gasolina.html (assets/js/paises/pr-gasolina-ui.js) y pr/luz.html (assets/js/paises/pr-luz-ui.js).
   Los números los ponen esos programas en el navegador. */
'use strict';
const a = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
const espera = '<p class="aviso">Buscando los datos…</p>';
const gas = [
  ['¿Es el precio de mi estación?', 'Es el precio de cada marca que publica DACO. Cada estación pone el suyo, así que la tuya puede cobrar un poco más o un poco menos. Compáralo con el letrero antes de entrar.'],
  ['¿Por qué se vende por litro si medimos en millas?', 'En Puerto Rico la gasolina se vende por litro, como en casi todo el mundo, y las carreteras marcan kilómetros, pero los límites de velocidad y el velocímetro van en millas. Un galón tiene 3.785 litros.'],
  ['¿La gasolina más barata es peor?', 'Toda la gasolina que se vende tiene que cumplir los mismos requisitos mínimos. La diferencia entre marcas está en los aditivos. Lo que importa es usar el octanaje que pide el manual.'],
  ['¿Me conviene la premium?', 'Solo si el manual de tu carro la pide. En un motor hecho para regular pagas más por litro sin ganar potencia ni rendimiento.'],
  ['¿Puedo denunciar un precio abusivo?', 'Sí. DACO recibe querellas si el precio de la bomba no coincide con el del letrero o si se pasa del margen permitido. Guarda el recibo y toma una foto.']
];
const luz = [
  ['¿Por qué mi factura no da igual?', 'Puede ser por los días del ciclo, por un ajuste, por un atraso o porque tienes otra tarifa. Los clientes con subsidio (LRS, RH3 o RFR) pagan menos que en esta cuenta.'],
  ['¿Qué son los factores que cambian cada tres meses?', 'Son lo que cuesta el combustible y la energía que se compra a otros generadores, más algunos subsidios. El Negociado de Energía los revisa en enero, abril, julio y octubre. Es la parte más grande de la factura.'],
  ['¿Las placas me dan luz cuando se va la luz?', 'Solo si tienes batería. Sin ella, el sistema se apaga cuando cae la red, por seguridad de quienes reparan las líneas.'],
  ['¿Qué es la medición neta?', 'Lo que tus placas producen y no usas va a la red y te lo acreditan en la factura, kilovatio por kilovatio. Esa regla está protegida por ley, pero ha estado en disputa: confirma las condiciones antes de firmar.'],
  ['¿Conviene comprar las placas o alquilarlas?', 'Si las compras, el ahorro es tuyo y el equipo suma a la casa. En un alquiler no pones dinero, pero firmas por 20 o 25 años y el pago suele subir cada año. Lee qué pasa si vendes la casa.']
];
const cierre = (l) => l.map(([q, r]) => `<h3>${q}</h3><p>${r}</p>`).join('');
module.exports = ({ tarjetas }) => ({
  gasolina: { faq: gas, html: `<main class="envoltura changuito dolar gasolina">
<section class="calc-cab ch-cab"><img src="../assets/img/pr-gasolina.webp" alt="Una calculadora carga gasolina en un surtidor" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Gasolina</div><h1>La gasolina, marca por marca</h1><p>Cuánto cobra cada marca en Puerto Rico por litro y por galón, y cuánto te ahorras si cambias de bomba.</p><p class="sello" id="pg-fecha" role="status">Buscando los precios…</p></section>
<div id="pg-panel" hidden>
<section id="precios"><div class="fichas-dolar" id="pg-fichas">${espera}</div></section>
<div class="dos"><section class="escenario" id="gasto"><h2>Lo que gastas</h2>
<div class="campo"><label for="pg-tipo">Combustible</label><select id="pg-tipo"></select></div>
<div class="campo"><label for="pg-marca">Dónde echas gasolina</label><select id="pg-marca"></select></div>
<div class="campo"><label for="pg-tanque">Galones de tu tanque</label><input id="pg-tanque" type="number" inputmode="decimal" min="1" max="200"></div>
<div class="campo"><label for="pg-millas">Millas que haces por semana</label><input id="pg-millas" type="number" inputmode="decimal" min="0" max="5000"></div>
<div class="campo"><label for="pg-rinde">Millas por galón de tu carro</label><input id="pg-rinde" type="number" inputmode="decimal" min="1" max="150"></div></section>
<section class="escenario" aria-label="Tu resultado"><div id="pg-gasto" aria-live="polite"></div></section></div>
<section id="marcas" class="tabla-prov"><h2>De la más barata a la más cara</h2><div id="pg-ranking"></div></section>
<section id="evolucion"><h2>Cómo cambió el precio</h2><div class="panel-dolar" id="pg-grafico">${espera}</div></section>
</div>
<section class="guia"><h2>Cómo gastar menos en gasolina</h2><ul><li>Mira dos o tres estaciones de tu ruta y anota la más barata. Dar una vuelta larga para ahorrar un centavo por litro no compensa.</li><li>Pregunta el precio con tarjeta: algunas estaciones cobran más que en efectivo.</li><li>Revisa la presión de las gomas cada mes. Con poca presión el carro gasta más.</li><li>Junta las diligencias en una sola salida y evita la hora del tapón.</li></ul>
<h2>Preguntas frecuentes</h2>${cierre(gas)}</section>
<section class="relacionadas"><h2>También te puede servir</h2><div class="tarjetas">${tarjetas(['llenar-el-tanque', 'costo-viaje', 'costo-del-carro', 'peajes'])}</div></section>
<p class="fuente"><strong>De dónde salen los datos:</strong> ${a('https://www.daco.pr.gov/recursos', 'Departamento de Asuntos del Consumidor (DACO)')}, precios de gasolina y diésel por marca. Las cuentas y los promedios los hacemos nosotros. No es una página oficial del gobierno.</p>
</main>` },
  luz: { faq: luz, html: `<main class="envoltura changuito dolar">
<section class="calc-cab ch-cab"><img src="../assets/img/pr-luz.webp" alt="Una calculadora sostiene una bombilla encendida junto a un contador de luz" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Factura de luz</div><h1>Tu factura de la luz</h1><p>Pon tus kilovatios y mira qué pagas, qué aparatos gastan más y si te convienen las placas solares.</p><p class="sello" id="pl-fecha" role="status">Tarifa residencial de LUMA</p></section>
<div class="ch-panel"><section class="escenario" aria-label="Tu consumo"><h2>Tu consumo</h2>
<div class="campo"><label for="pl-kwh">Consumo del mes, en kWh</label><input id="pl-kwh" type="number" inputmode="decimal" min="1" max="10000"><small>Está en tu factura. Una casa típica gasta cerca de 800.</small></div>
<div class="chips" role="group" aria-label="Consumos típicos"><button type="button" data-kwh="400">400: apartamento</button><button type="button" data-kwh="800">800: casa típica</button><button type="button" data-kwh="1400">1,400: varios aires</button></div></section>
<section class="escenario" aria-label="Tu factura"><div id="pl-factura" aria-live="polite"></div></section></div>
<section id="trimestres"><h2>La misma factura, trimestre por trimestre</h2><div class="fichas-dolar" id="pl-historia"></div></section>
<section id="aparatos" class="tabla-prov"><h2>Qué se lleva tu dinero</h2><p>Lo que suma cada aparato en un mes de uso común. Los vatios son típicos: el tuyo puede gastar más o menos.</p><div id="pl-aparatos"></div></section>
<section id="placas"><h2>¿Te convienen las placas solares?</h2><div class="dos"><div class="escenario">
<div class="campo"><label for="pl-cubre">Parte del consumo que quieres cubrir</label><select id="pl-cubre"><option value="100">Todo</option><option value="75">Tres cuartas partes</option><option value="50">La mitad</option></select></div>
<div class="campo"><label for="pl-vatio">Precio por vatio instalado, en dólares</label><input id="pl-vatio" type="number" inputmode="decimal" min="1" max="8" step="0.05"><small>Suele estar entre $3.00 y $3.50.</small></div>
<div class="campo"><label for="pl-bateria">Batería, en dólares</label><input id="pl-bateria" type="number" inputmode="decimal" min="0" max="60000" step="500"><small>Pon 0 si no quieres. Suele costar entre $10,000 y $20,000.</small></div>
<div class="campo"><label for="pl-tasa">Interés del préstamo, en %</label><input id="pl-tasa" type="number" inputmode="decimal" min="0" max="25" step="0.25"></div>
<div class="campo"><label for="pl-anios">Años para pagarlo</label><select id="pl-anios"><option>10</option><option>15</option><option>20</option><option>25</option></select></div></div>
<div class="escenario"><div id="pl-solar" aria-live="polite"></div></div></div></section>
<section class="guia"><h2>Cómo bajar la factura</h2><ul><li>Empieza por el aire: súbelo dos grados y límpiale el filtro cada mes. Un inverter gasta cerca de 40% menos que uno común.</li><li>Prende el calentador de agua media hora antes de bañarte y apágalo. Mejor todavía, uno solar.</li><li>Tiende la ropa: la secadora es de lo que más gasta por hora.</li><li>Revisa la goma de la puerta de la nevera y sepárala de la pared.</li></ul>
<h2>Cómo hacemos la cuenta</h2><p>Usamos la tarifa residencial general: un cargo fijo, la tarifa base por kilovatio y los factores del trimestre. Con 800 kWh da la misma factura que anunció el Negociado de Energía. En las placas suponemos medición neta, 1,600 kWh al año por cada kilovatio instalado y que el cargo fijo se paga siempre.</p>
<h2>Preguntas frecuentes</h2>${cierre(luz)}</section>
<section class="relacionadas"><h2>También te puede servir</h2><div class="tarjetas">${tarjetas(['consumo-de-aparatos', 'placas-solares', 'factura-de-agua', 'electrico-o-gasolina'])}</div></section>
<p class="fuente"><strong>De dónde salen los datos:</strong> ${a('https://www.noticel.com/en/noticias/20261217/negociado-de-energia-aprueba-reduccion-de-2-8-por-ciento-en-la-factura-de-electricidad/', 'factores de enero a marzo de 2027')}, ${a('https://energia.pr.gov/wp-content/uploads/sites/7/2026/06/20260630-MI20200001-Resolucion-y-Orden.pdf', 'órdenes del Negociado de Energía')} y ${a('https://solarunitedneighbors.org/wp-content/uploads/2025/03/SUN_MAR2025_PR_NEM_FAQ_ESP.pdf', 'Solar United Neighbors')}. No es una página oficial del gobierno ni de LUMA.</p>
</main>` }
});
