/* Texto fijo de pe/inflacion.html. Los números los pone assets/js/paises/pe-inflacion-ui.js en el navegador. */
'use strict';
const faq = [
  ['¿Qué es la inflación?', 'Lo que suben los precios en promedio. Si la inflación de un año es 5%, lo que costaba S/ 100 ahora cuesta S/ 105.'],
  ['¿De qué ciudad son los datos?', 'De Lima Metropolitana, que es el índice que usan los contratos y las leyes. En otras ciudades los precios pueden haber subido más o menos.'],
  ['¿Por qué siento que todo subió más?', 'Porque el índice promedia cientos de productos. Si gastas casi todo en comida o en alquiler y eso subió más, tu inflación es más alta.'],
  ['¿Cuándo sale el dato nuevo?', 'El INEI lo publica el primer día de cada mes, con la inflación del mes anterior. Esta página lo toma del Banco Central, que puede tardar unos días más.'],
  ['¿Mi empleador tiene que subirme el sueldo por la inflación?', 'No hay una ley que lo obligue, salvo que lo diga tu contrato o el convenio de tu sindicato. El sueldo mínimo solo sube cuando sale un decreto.']
];
module.exports = ({ esc, tarjetas }) => ({ faq, html: `<main class="envoltura dolar">
<section class="calc-cab ch-cab"><img src="../assets/img/sueldo.webp" alt="Una calculadora con un sobre de dinero y monedas" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Inflación y sueldo</div><h1>¿Tu sueldo le gana a la inflación?</h1><p>Mira cuánto tendrías que ganar hoy para comprar lo mismo que antes, cuánto vale el dinero de otros años y la inflación mes a mes.</p><p class="sello" id="in-fecha" role="status">Buscando los datos…</p></section>
<div id="in-panel" hidden>
<section id="valores"><div class="fichas-dolar" id="in-fichas"></div></section>
<div class="dos"><section class="escenario" id="sueldo"><h2>Tu sueldo contra los precios</h2>
<div class="campo"><label for="in-antes">Lo que ganabas, en soles</label><input id="in-antes" type="text" inputmode="numeric" autocomplete="off"></div>
<div class="campo"><label for="in-sm">Desde qué mes</label><select id="in-sm"></select></div>
<div class="campo"><label for="in-sa">De qué año</label><select id="in-sa"></select></div>
<div class="campo"><label for="in-hoy">Lo que ganas hoy, en soles</label><input id="in-hoy" type="text" inputmode="numeric" autocomplete="off"></div><div id="in-r" aria-live="polite"></div></section>
<section class="escenario" id="antes"><h2>¿Cuánto vale hoy el dinero de antes?</h2>
<div class="campo"><label for="in-monto">Monto en soles</label><input id="in-monto" type="text" inputmode="numeric" autocomplete="off"></div>
<div class="campo"><label for="in-mm">De qué mes</label><select id="in-mm"></select></div>
<div class="campo"><label for="in-ma">De qué año</label><select id="in-ma"></select></div><div id="in-monto-r" aria-live="polite"></div></section></div>
<section id="evolucion"><h2>La inflación en un año, mes a mes</h2><div class="panel-dolar" id="in-grafico"></div></section>
</div>
<section><h2>Calculadoras para seguir</h2><div class="tarjetas">${tarjetas}</div></section>
<section class="guia"><h2>Cómo hacemos la cuenta</h2>
<p>Dividimos el último índice de precios publicado por el del mes que elegiste y multiplicamos ese número por tu monto. Usamos el índice de precios al consumidor de Lima Metropolitana.</p>
<h2>Cómo pedir un aumento con números</h2><ul><li>Lleva la cuenta de arriba: cuánto ganabas, cuánto subieron los precios y cuánto te falta.</li><li>Pide primero no perder contra la inflación, y después lo que corresponda por tu trabajo.</li><li>Compara siempre sueldos netos con netos, o brutos con brutos.</li></ul>
<h2>Preguntas frecuentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<p class="fuente"><strong>De dónde salen los datos:</strong> <a href="https://estadisticas.bcrp.gob.pe/estadisticas/series/mensuales/inflacion" target="_blank" rel="noopener">Banco Central de Reserva del Perú, BCRPData</a>, índice de precios al consumidor de Lima Metropolitana que calcula el INEI. No es una página oficial.</p>
</main>` });
