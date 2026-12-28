/* Texto fijo de ar/dolar.html. Los precios los pone assets/js/dolar-ui.js en el navegador.
   NOTICIAS: escritas por nosotros, con enlace a la nota original. No copiar textos de los diarios. */
'use strict';
const NOTICIAS = [
  ['2026-12-24', 'Desde el 1 de enero se puede pedir la devolución del 30 % por gastos en el exterior', 'ARCA habilita el trámite por las percepciones que te cobraron durante 2026 en compras en dólares con tarjeta. Los empleados y jubilados que pagan Ganancias lo informan por SiRADIG hasta el 31 de marzo. Los monotributistas y quienes no pagan Ganancias ni Bienes Personales lo piden con clave fiscal, un pedido por cada mes.', 'Infobae', 'https://www.infobae.com/economia/2026/12/24/se-podra-solicitar-la-devolucion-del-30-de-impuestos-por-gastos-en-el-exterior-quienes-estan-habilitados-y-como-hacer-el-tramite/'],
  ['2026-12-12', 'Si comprás dólar oficial, por 90 días no podés comprar MEP', 'Al comprar dólares en el banco firmás una declaración jurada. Durante los 90 días siguientes no podés comprar bonos, acciones ni CEDEARs que se paguen en dólares, y eso incluye el MEP. Vender lo que ya tenías sí se puede.', 'iProUP', 'https://www.iproup.com/finanzas/73932-comprar-dolar-oficial-restringe-algunas-inversiones-durante-90-dias-cuales']
];
const TIPOS = [
  ['oficial', 'Dólar oficial', 'Es el que venden los bancos. Cada uno pone su precio, por eso conviene comparar. Sirve para ahorrar y es la base con la que se calcula el dólar tarjeta.'],
  ['blue', 'Dólar blue', 'Es el del mercado informal, por fuera del circuito autorizado. Lo mostramos como referencia, porque mucha gente lo usa para comparar.'],
  ['bolsa', 'Dólar MEP o bolsa', 'Se consigue comprando un bono en pesos y vendiéndolo en dólares, desde una cuenta de inversión. Es legal y los dólares quedan en tu cuenta en Argentina.'],
  ['contadoconliqui', 'Contado con liquidación (CCL)', 'Funciona como el MEP, pero los dólares quedan en una cuenta del exterior. Lo usan sobre todo empresas e inversores.'],
  ['cripto', 'Dólar cripto', 'Es el precio que resulta de comprar con pesos una criptomoneda atada al dólar, como USDT. Funciona todos los días, a toda hora.'],
  ['tarjeta', 'Dólar tarjeta', 'Es el oficial más una percepción del 30 %. Se aplica a los consumos en dólares con tarjeta, como un viaje o una suscripción, si los pagás en pesos.'],
  ['mayorista', 'Dólar mayorista', 'Es el que usan los bancos y las empresas que importan o exportan. No se puede comprar como particular, pero marca el rumbo del oficial.']
];
const faq = [
  ['¿Cuál es el dólar más barato para ahorrar?', 'Cambia todos los días. Compará el oficial de tu banco con el MEP, sumando la comisión de cada uno. Nuestro comparador te muestra los dos con tu monto.'],
  ['¿Cada cuánto se actualizan los precios?', 'Se piden de nuevo cuando entrás, como mucho cada 10 minutos. Al lado de cada precio está la fecha y la hora de la última cotización. Los fines de semana y feriados se ve la del último día hábil.'],
  ['¿Qué es la brecha cambiaria?', 'La diferencia entre un dólar y otro, casi siempre entre el blue y el oficial. Si el oficial vale $ 1.000 y el blue $ 1.100, la brecha es del 10 %.'],
  ['¿Por qué hay un precio de compra y otro de venta?', 'Están dichos desde el lado del banco. Venta es a cuánto te vende los dólares, y compra es a cuánto te los compra. La diferencia es su ganancia.'],
  ['¿Pueden decirme si va a subir o bajar?', 'No. Mostramos precios y cuentas, no pronósticos ni consejos de inversión.']
];
module.exports = (C, { esc, fechaLarga, tarjetaCalc }) => {
  const espera = '<p class="aviso">Buscando los datos de hoy…</p>';
  const calcs = C.orden.map(k => C.defs[k]).filter(d => d.pais === 'ar' && d.cat === 'dolar');
  const DIARIOS = C.dolar.DIARIOS;
  return { faq, NOTICIAS, html: `<main class="envoltura dolar">
<section class="calc-cab"><div class="migas"><a href="../index.html">Inicio</a> › Dólar</div><h1>Dólar hoy en Argentina</h1><p>Todos los tipos de dólar, los bancos, otras monedas, la historia y las calculadoras para hacer tus cuentas, en un solo lugar.</p></section>
<nav class="chips" aria-label="En esta página"><a href="#precios">Precios</a><a href="#noticias">Noticias</a><a href="#evolucion">Evolución</a><a href="#calculadoras">Calculadoras</a><a href="#bancos">Bancos</a><a href="#monedas">Otras monedas</a><a href="#tipos">Qué es cada uno</a></nav>
<section id="precios"><h2>Precios de hoy</h2><div class="fichas-dolar" id="dolar-fichas">${espera}</div><div id="dolar-tipos"></div><p><a class="boton" href="comparar-dolar.html">Comparar con mi monto</a></p></section>
<section id="noticias"><h2>Qué pasa con el dólar</h2><div class="panel-dolar" id="dolar-resumen">${espera}</div>
<ul class="noticias">${NOTICIAS.map(([f, t, x, m, u]) => `<li><time datetime="${f}">${fechaLarga(f)}</time><h3>${esc(t)}</h3><p>${esc(x)} <a href="${u}" target="_blank" rel="noopener">Leer la nota en ${esc(m)}</a></p></li>`).join('')}</ul>
<p>Más noticias y cotizaciones en los diarios: ${DIARIOS.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join(' · ')}.</p></section>
<section id="evolucion"><h2>Cómo viene el dólar</h2><p class="aviso">Precio de venta de cada día.</p><div class="panel-dolar" id="dolar-grafico">${espera}</div><div id="dolar-dias"></div><p>¿Buscás un día puntual? Mirá <a href="dolar-historico.html">cuánto valía el dólar en una fecha</a>, desde 2011.</p></section>
<section id="calculadoras"><h2>Calculadoras del dólar</h2><div class="tarjetas">${calcs.map(d => tarjetaCalc(d, '../')).join('')}</div></section>
<div class="dos"><section id="bancos"><h2>El oficial, banco por banco</h2><div id="dolar-bancos">${espera}</div><p class="aviso">Solo los bancos con precio reciente. El resto está en el <a href="comparar-dolar.html">comparador</a>, con el enlace a su web.</p></section>
<section id="monedas"><h2>Otras monedas</h2><div id="dolar-monedas">${espera}</div><p class="aviso">Cotización de referencia. Para pasar un monto, usá el <a href="conversor-monedas.html">conversor de monedas</a>.</p></section></div>
<section class="guia" id="tipos"><h2>Qué es cada dólar</h2>${TIPOS.map(([k, t, x]) => `<h3 id="tipo-${k}">${t}</h3><p>${esc(x)}</p>`).join('')}
<h2>Preguntas frecuentes</h2>${faq.map(([p, r]) => `<h3>${esc(p)}</h3><p>${esc(r)}</p>`).join('')}</section>
<section class="fuente"><strong>De dónde salen los datos:</strong> precios de <a href="https://dolarapi.com/" target="_blank" rel="noopener">DolarApi</a>, bancos de <a href="https://criptoya.com/" target="_blank" rel="noopener">CriptoYa</a>, historia, inflación y riesgo país de <a href="https://argentinadatos.com/" target="_blank" rel="noopener">ArgentinaDatos</a>. Son orientativos y no son una recomendación de inversión.</section>
</main>` };
};
