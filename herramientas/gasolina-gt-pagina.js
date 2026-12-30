/* Texto fijo de gt/gasolina.html. Los precios los pone assets/js/paises/gt-gasolina-ui.js en el navegador. */
'use strict';
const faq = [
  ['¿Cada cuánto cambian los precios?', 'El Ministerio de Energía y Minas visita las gasolineras de la ciudad los lunes y publica la lista esa misma semana. Entre un lunes y otro, una gasolinera puede cambiar su precio.'],
  ['¿Por qué solo aparecen gasolineras de la capital y sus alrededores?', 'Porque el ministerio publica gasolinera por gasolinera solo en la zona metropolitana. Para el resto del país calcula un precio de referencia por municipio, que también mostramos.'],
  ['¿Las gasolineras pueden cobrar lo que quieran?', 'En Guatemala el precio es libre. Lo que sí deben hacer es mostrarlo a la vista y despachar la cantidad que marca la bomba.'],
  ['¿Qué es la baja de impuestos que dura hasta junio?', 'El Decreto 31-2026 quitó el IVA y el impuesto a los combustibles hasta el 30 de junio de 2027. Cuando termine, el precio puede subir aunque el petróleo no cambie.'],
  ['¿Me conviene echar súper?', 'Solo si el manual de tu carro la pide. En un motor hecho para regular pagas más por galón y no gana fuerza ni rinde más.'],
  ['¿Dónde denuncio si me despachan de menos?', 'En la Diaco o en la Dirección General de Hidrocarburos del ministerio. Guarda la factura y anota la bomba, el día y la hora.']
];
const espera = '<p class="aviso">Buscando los datos…</p>';
module.exports = ({ esc, tarjetas }) => ({ faq, html: `<main class="envoltura changuito dolar">
<section class="calc-cab ch-cab"><img src="../assets/img/gt-gasolina.webp" alt="Una calculadora con una moneda en la mano carga gasolina en un surtidor" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Gasolina</div><h1>Gasolina más barata en Guatemala</h1><p>Las gasolineras más baratas de la capital esta semana, el precio en tu municipio y cuánto cuesta el gas propano.</p><p class="sello" id="gt-fecha" role="status">Buscando los precios…</p></section>
<div id="gt-panel" hidden>
<div class="dos"><section class="escenario" id="buscar"><h2>Qué vas a echar</h2>
<div class="campo"><label for="gt-tipo">Combustible</label><select id="gt-tipo"></select></div>
<div class="campo"><label for="gt-modo">Cómo te atienden</label><select id="gt-modo"></select></div>
<div class="campo"><label for="gt-galones">Galones</label><input id="gt-galones" type="number" inputmode="decimal" min="1" max="500"></div></section>
<section class="escenario" id="baratas" aria-label="Las más baratas"><div id="gt-baratas" aria-live="polite">${espera}</div></section></div>
<div class="dos"><section class="escenario" id="municipio"><h2>En tu municipio</h2>
<div class="campo"><label for="gt-depto">Departamento</label><select id="gt-depto"></select></div>
<div class="campo"><label for="gt-muni">Municipio</label><select id="gt-muni"></select></div><div id="gt-muni-r" aria-live="polite">${espera}</div></section>
<section class="escenario" id="propano"><h2>Gas propano</h2>
<div class="campo"><label for="gt-lb">Cilindro</label><select id="gt-lb"></select></div><div id="gt-gas" aria-live="polite">${espera}</div></section></div>
<section id="semanas"><h2>Cómo cambió en las últimas semanas</h2><p class="aviso">Promedio en autoservicio, en la ciudad de Guatemala.</p><div class="panel-dolar" id="gt-evolucion">${espera}</div></section>
</div>
<section class="guia"><h2>Cómo gastar menos en gasolina</h2><ul><li>Usa autoservicio: suele costar cerca de un quetzal menos por galón.</li><li>Revisa la presión de las llantas cada mes. Con poca presión el carro gasta más.</li><li>Junta los mandados en un solo viaje: el motor frío consume más.</li><li>Antes de cruzar la ciudad por unos centavos, multiplica la diferencia por los galones que vas a echar.</li></ul>
<h2>Preguntas frecuentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<section class="relacionadas"><h2>También te puede servir</h2><div class="tarjetas"><a class="tarjeta" href="mercado.html"><h3>El mercado en tu departamento</h3><p>Cuánto cuesta tu compra donde vives.</p></a>${tarjetas}</div></section>
<p class="fuente"><strong>De dónde salen los datos:</strong> <a href="https://mem.gob.gt/que-hacemos/hidrocarburos/comercializacion-downstream/precios-combustible-nacionales/" target="_blank" rel="noopener">Ministerio de Energía y Minas de Guatemala</a>: precios más bajos en la ciudad, informe semanal, precios de referencia por municipio y precios de gas propano por empresa. Los ordenamos y hacemos las cuentas nosotros. No es una página oficial del gobierno.</p>
</main>` });
