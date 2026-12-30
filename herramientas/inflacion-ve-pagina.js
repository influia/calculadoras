/* Texto fijo de ve/inflacion.html. Los números los pone assets/js/paises/ve-inflacion-ui.js en el navegador. */
'use strict';
const faq = [
  ['¿De dónde sale la inflación?', 'Del Índice Nacional de Precios al Consumidor que publica el Banco Central de Venezuela. En algunos meses de 2024 y de 2026 lo calculamos con el porcentaje de cada mes, porque no encontramos el índice publicado.'],
  ['¿Cómo puede haber inflación en dólares?', 'Pasa cuando los precios en bolívares suben más rápido que el dólar del BCV. Entonces lo que ayer costaba un dólar hoy cuesta más de un dólar.'],
  ['¿Qué hago con montos anteriores a octubre de 2021?', 'Ese mes se le quitaron seis ceros al bolívar. Divide el monto viejo entre un millón antes de escribirlo: 4.000.000 de los de antes son 4 bolívares de hoy.'],
  ['¿La empresa tiene que subirme el sueldo por la inflación?', 'La ley no la obliga a seguir la inflación. Sí tiene que pagar por lo menos el salario mínimo, el cestaticket y lo que diga tu contrato colectivo.'],
  ['¿Cuándo sale el dato nuevo?', 'El BCV publica cada mes la inflación del mes anterior, casi siempre en los primeros diez días.']
];
const fecha = (m, a) => `<div class="campo"><label for="${m}">Desde qué mes</label><select id="${m}"></select></div>
<div class="campo"><label for="${a}">De qué año</label><select id="${a}"></select></div>`;
module.exports = ({ esc, tarjetas }) => ({ faq, html: `<main class="envoltura dolar">
<section class="calc-cab ch-cab"><img src="../assets/img/sueldo.webp" alt="Una calculadora con un sobre de dinero y monedas" width="900" height="637"><div class="migas"><a href="index.html">Inicio</a> › Inflación y sueldo</div><h1>¿Cuánto perdió tu sueldo?</h1><p>Compara lo que ganabas con lo que ganas, en bolívares o en dólares. Mira cuánta comida paga tu ingreso y la inflación mes a mes desde 2021.</p><p class="sello" id="in-fecha" role="status">Preparando los datos…</p></section>
<div id="in-panel" hidden>
<section id="valores"><div class="fichas-dolar" id="in-fichas"></div></section>
<div class="dos"><section class="escenario" id="sueldo"><h2>Si te pagan en bolívares</h2>
<div class="campo"><label for="in-antes">Lo que ganabas por mes, en bolívares</label><input id="in-antes" type="text" inputmode="numeric" autocomplete="off"></div>
${fecha('in-sm', 'in-sa')}
<div class="campo"><label for="in-hoy">Lo que ganas hoy, en bolívares</label><input id="in-hoy" type="text" inputmode="numeric" autocomplete="off"></div><div id="in-r" aria-live="polite"></div></section>
<section class="escenario" id="dolares"><h2>Si te pagan en dólares al BCV</h2>
<div class="campo"><label for="in-usd">Lo que ganas por mes, en dólares</label><input id="in-usd" type="text" inputmode="numeric" autocomplete="off"></div>
${fecha('in-um', 'in-ua')}<div id="in-usd-r" aria-live="polite"></div></section>
<section class="escenario" id="canasta"><h2>¿Cuánta comida paga?</h2>
<div class="campo"><label for="in-ing">Ingreso de toda la casa por mes, en dólares</label><input id="in-ing" type="text" inputmode="numeric" autocomplete="off"></div>
<div class="campo"><label for="in-per">Personas en la casa</label><input id="in-per" type="text" inputmode="numeric" autocomplete="off"></div><div id="in-can-r" aria-live="polite"></div></section>
<section class="escenario" id="antes"><h2>¿Cuánto vale hoy el dinero de antes?</h2>
<div class="campo"><label for="in-monto">Monto en bolívares</label><input id="in-monto" type="text" inputmode="numeric" autocomplete="off"></div>
${fecha('in-mm', 'in-ma')}<div id="in-monto-r" aria-live="polite"></div></section></div>
<section id="evolucion"><h2>La inflación en un año, mes a mes</h2><div class="panel-dolar" id="in-grafico"></div></section>
</div>
<section><h2>Calculadoras para seguir</h2><div class="tarjetas">${tarjetas}</div></section>
<section class="guia"><h2>Cómo hacemos la cuenta</h2>
<p>Dividimos el último índice de precios publicado por el del mes que elegiste y multiplicamos tu monto. Para los dólares usamos además la tasa del BCV al cierre de cada mes. La comida es la canasta alimentaria del Cendas-FVM, pensada para una familia de cinco personas, y la repartimos en partes iguales.</p>
<h2>Cómo pedir un aumento con números</h2><ul><li>Lleva la cuenta de arriba: cuánto ganabas, cuánto subieron los precios y cuánto te falta.</li><li>Pide que una parte del aumento sea salario y no solo bono. Es la que cuenta para utilidades, vacaciones y prestaciones.</li><li>Propón una fecha fija para revisarlo, por ejemplo cada tres meses.</li></ul>
<h2>Preguntas frecuentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>
<p class="fuente"><strong>De dónde salen los datos:</strong> <a href="https://www.bcv.org.ve/" target="_blank" rel="noopener">Banco Central de Venezuela</a>, índice de precios y tasa oficial, tomados también de <a href="https://finanzasdigital.com/inflacion-venezuela-noviembre-2026/" target="_blank" rel="noopener">Finanzas Digital</a> y de DolarApi (<a href="https://dolarapi.com" target="_blank" rel="noopener">https://dolarapi.com</a>), y <a href="https://finanzasdigital.com/canasta-alimentaria-familiar-de-noviembre-se-ubica-en-766-dolares-segun-el-cendas/" target="_blank" rel="noopener">canasta del Cendas-FVM</a>, noviembre de 2026. No es una página oficial.</p>
</main>` });
