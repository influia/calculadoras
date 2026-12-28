/* Texto fijo de ar/alquileres.html e inflación entre fechas. Los datos del mes los pone ar-alquileres.js en el navegador. */
'use strict';
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const faq = [
  ['¿Qué porcentaje me pueden aumentar?', 'El que resulte del índice o del porcentaje que figura en tu contrato. Los contratos firmados desde el 29 de diciembre de 2023 pueden usar el índice y la frecuencia que acuerden las dos partes.'],
  ['¿Qué meses de inflación se cuentan?', 'Los que diga el contrato. Lo más común es usar los últimos publicados, porque la inflación de un mes se conoce a mediados del siguiente. Por ejemplo, un contrato trimestral que aumenta el 1 de enero cuenta septiembre, octubre y noviembre.'],
  ['¿Qué es el ICL y en qué se diferencia del IPC?', 'El IPC mide cuánto suben los precios. El ICL combina precios y salarios en partes iguales, y el Banco Central publica un valor para cada día. Para saber el aumento se divide el valor del día del aumento por el del aumento anterior.'],
  ['¿Por qué tengo que escribir yo el ICL?', 'Porque el Banco Central no permite copiar sus contenidos en sitios con publicidad sin su autorización. Te decimos qué dos fechas buscar y hacemos la cuenta.'],
  ['¿Por qué dice que el resultado es aproximado?', 'Porque falta que se publique la inflación de algún mes que entra en la cuenta. Lo completamos con el promedio de los últimos tres meses. Cuando sale el dato, el resultado se actualiza solo.'],
  ['¿Me pueden aumentar si el contrato no dice nada?', 'Si el contrato no tiene una cláusula de ajuste, en general se paga el mismo monto hasta que termine. Ante una duda o un reclamo, consultá con un abogado o con una oficina de defensa del inquilino.']
];
const espera = '<p class="aviso">Buscando los datos…</p>';
module.exports = {
  'ar/alquileres': {
    meta: 'Calculá cuánto vas a pagar de alquiler desde el próximo aumento, por IPC, ICL o porcentaje fijo, y mirá la inflación mes a mes en Argentina.',
    faq,
    html: `<div id="guia"><section class="inflacion"><h2 id="alquiler-titulo">Cuánto aumentan los alquileres por IPC</h2><div id="alquiler-aumentos">${espera}</div>
<h2>La inflación, mes a mes</h2><div class="fichas-dolar" id="inflacion-fichas">${espera}</div><div class="panel-dolar" id="inflacion-grafico">${espera}</div><div id="inflacion-meses"></div>
<p>¿Querés actualizar un monto viejo? Usá la <a href="inflacion-entre-fechas.html">calculadora de inflación entre dos fechas</a>.</p></section>
<section class="guia"><h2>Cómo se calcula el aumento</h2><p>Primero mirá la cláusula de ajuste de tu contrato. Ahí tienen que estar el índice, cada cuántos meses se aplica y, si usa la inflación, qué meses se cuentan.</p>
<ol><li>Escribí lo que pagás hoy y desde cuándo.</li><li>Elegí cada cuánto aumenta y con qué índice.</li><li>Mirá la fecha del próximo aumento y cuánto vas a pagar.</li></ol>
<h2>Ejemplo</h2><p>Pagás $ 600.000 desde el 1 de octubre de 2026 y tu contrato aumenta cada tres meses por IPC. El 1 de enero de 2027 se cuentan septiembre (1,9 %), octubre (2,2 %) y noviembre (1,5 %). Los porcentajes se multiplican: el aumento es de 5,7 % y pasás a pagar $ {{EJEMPLO}}.</p>
<h2>Preguntas frecuentes</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section></div>`
      .replace('{{EJEMPLO}}', Math.round(600000 * 1.019 * 1.022 * 1.015).toLocaleString('es-AR'))
  },
  'ar/inflacion-entre-fechas': {
    meta: 'Calculá cuánta inflación hubo en Argentina entre dos fechas y cuánto valdría hoy un monto de antes, con los datos mensuales del INDEC.',
    intro: ['Cuando suben los precios, la misma plata alcanza para menos. Esta calculadora te dice cuánto necesitás hoy para comprar lo que antes comprabas con un monto.', 'Sirve para comparar un sueldo de hace un año con el de ahora, saber si una venta te dejó ganancia de verdad o actualizar una deuda entre conocidos.'],
    pasos: ['Escribí el monto de la primera fecha.', 'Elegí desde y hasta cuándo.', 'Mirá la inflación del período y el monto actualizado.'],
    ejemplo: 'Entre septiembre y noviembre de 2026 se cuentan octubre (2,2 %) y noviembre (1,5 %). La inflación acumulada es de 3,73 %, así que $ 100.000 de septiembre equivalen a $ 103.733 de noviembre.',
    faq: [
      ['¿Por qué no se cuenta el mes de la primera fecha?', 'Porque la inflación de un mes mide cuánto subieron los precios durante ese mes. Si el monto ya es de ese mes, lo que falta sumar empieza en el siguiente.'],
      ['¿Cuándo sale el dato nuevo?', 'El INDEC publica la inflación de cada mes a mediados del mes siguiente. La calculadora lo toma sola cuando aparece en la serie que consultamos.'],
      ['¿Sirve para un juicio o una liquidación?', 'No. En esos casos la ley o el juez definen qué índice y qué fechas se usan. Tomala como una referencia.']
    ]
  }
};
