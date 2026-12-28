/* Artículos y novedades del sitio. Los números salen de las mismas calculadoras, así no quedan distintos.
   Para sumar un artículo: agregalo al principio de la lista, corré generar-paginas.js y después
   herramientas/generar-imagenes.js para crear su imagen de portada. */
'use strict';
module.exports = C => {
  const $ = (n, p = 'ar') => C.fmt(n, 'dinero', p).replace(/\s/g, '\u00a0');
  const entero = n => '$\u00a0' + Math.round(n).toLocaleString('es-AR');
  const pc = (n, d = 2) => n.toLocaleString('es-AR', { maximumFractionDigits: d }) + '\u00a0%';
  const calc = (clave, valores, pais = 'ar') => {
    const d = C.defs[clave], base = Object.fromEntries(d.campos.map(c => [c.id, c.valor === '' ? NaN : c.valor]));
    const r = d.calcular({ ...base, ...valores }, { fmt: (n, f) => C.fmt(n, f, pais), pais });
    if (r.error) throw new Error(clave + ': ' + r.error);
    r.fila = t => { const f = r.filas.find(x => x.l.startsWith(t)); if (!f) throw new Error(clave + ': falta la fila ' + t); return f.v; };
    return r;
  };
  const tabla = (cab, filas) => `<div class="tabla-ancha"><table><thead><tr>${cab.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${filas.map(f => `<tr>${f.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  /* Barras horizontales, cada una con su valor escrito al lado */
  const barras = (titulo, filas) => {
    const max = Math.max(...filas.map(f => f[1]));
    return `<figure class="grafico"><figcaption>${titulo}</figcaption><ul class="ranking">${filas.map(([l, v, t]) => `<li><em>${l}</em><i><b style="width:${(v / max * 100).toFixed(1)}%"></b></i><span>${t}</span></li>`).join('')}</ul></figure>`;
  };
  const a = (clave, texto) => `<a href="../${clave}.html">${texto}</a>`;

  /* ---------- Cuentas ---------- */
  const M = C.paises.ar.datos.monotributo;
  const mono = calc('ar/monotributo', { facturacion: 26000000 }), antes = calc('ar/monotributo', { facturacion: 24000000 });
  const vac = [3, 7, 15, 22].map(n => calc('ar/vacaciones', { sueldo: 1500000, anios: n }));
  const mp = (forma, prov = 'buenos-aires') => calc('ar/mercado-pago-comision', { monto: 100000, forma, prov });
  const FORMAS = [['qr-cuenta-0', 'QR con dinero en cuenta'], ['qr-deb-0', 'QR con débito'], ['pt-deb-0', 'Point con débito'], ['qr-cred-10', 'QR con crédito, a 10 días'], ['qr-cred-0', 'QR con crédito, al instante'], ['link-35', 'Link de pago, a 35 días'], ['link-0', 'Link de pago, al instante']];
  const costo = f => 100000 - mp(f).principal.v;
  const precio = calc('ar/mercado-pago-cuanto-cobrar', { forma: 'qr-cred-0', prov: 'buenos-aires' });
  const tea = calc('general/conversor-tasas', {});
  const prest = calc('general/prestamo', { monto: 1000000, tna: 60, cuotas: 12 });
  const cuotaDe = i => 1000000 * i / (1 - Math.pow(1 + i, -12)), anual = i => (Math.pow(1 + i, 12) - 1) * 100;
  const conIva = 0.05 * 1.21;
  const equivale = (n, inf) => { let v = 0; for (let k = 1; k <= n; k++) v += Math.pow(1 + inf / 100, -k) / n; return (1 - v) * 100; };
  const q = calc('bo/quinquenio', { sueldo: 6000, anios: 5 }, 'bo'), qMulta = q.fila('Con la multa');

  const pf30 = calc('general/plazo-fijo', { monto: 1e6, tna: 30, dias: 30 });
  const tarj = calc('general/tarjeta-pago-minimo', { deuda: 500000, tna: 80, min: 10, iva: 21 });
  /* Deuda de tarjeta con un pago fijo por mes; el interés lleva 21 % de IVA */
  const saldar = (deuda, tna, pago) => { let s = deuda, meses = 0, intereses = 0; while (s > 0.5 && meses < 600) { const i = s * tna / 1200 * 1.21; intereses += i; s = s + i - Math.min(pago, s + i); meses++; } return { meses, intereses }; };
  const bolso = 15000 / (1 - .13 - .03 - .20);

  const ARTICULOS = [
    {
      slug: 'comprar-auto-usado-gastos-transferencia', fecha: '2026-12-28', chip: 'Autos', color: '#4fc1c6', pais: 'Argentina',
      titulo: 'Comprar un auto usado: los gastos que no están en el precio',
      desc: 'Sellos, registro, verificación y patente: qué se paga además del auto, cuánto cambia según la provincia y qué revisar antes de señar.',
      portada: ['Auto usado', 'Los gastos que no están en el precio'],
      calcs: ['ar/comparar-transferencia-auto', 'ar/comparar-patente', 'general/costo-viaje', 'general/rendimiento-auto'],
      html: `
<p>Encontraste el auto y el precio te cierra. Antes de señar, sumá lo que falta: la transferencia, la patente y las primeras reparaciones pueden agregar varios cientos de miles de pesos. Acá te contamos qué es cada gasto y cómo calcularlo.</p>
<h2>El impuesto de sellos, el que más cambia</h2>
<p>Lo cobra la provincia donde va a quedar radicado el auto, que es la de tu domicilio. Se aplica sobre el precio de venta o el valor de la tabla oficial de la DNRPA, lo que sea más alto. Por eso anotar un precio menor en los papeles no lo baja.</p>
<p>En un usado de $ 15 millones comprado a un particular, estos son algunos ejemplos:</p>
${barras('Sellos de un auto usado de $ 15 millones', ['san-juan', 'entre-rios', 'santa-fe', 'cordoba', 'buenos-aires'].map(id => { const p = C.provincias.por[id], v = 15e6 * p.auto.u / 100; return [p.nombre, v, entero(v)]; }))}
<p>Mirá ${a('ar/comparar-transferencia-auto', 'la comparación de todas las provincias')}. En algunas, comprar en una agencia inscripta y con factura baja la alícuota.</p>
<h2>Los gastos del registro</h2>
<p>Además de los sellos se pagan el arancel de la transferencia, los formularios y las certificaciones de firma. El arancel también depende del valor del auto. Pedí el presupuesto en el registro donde está radicado: te lo dan con el dominio.</p>
<p>Si el auto tiene cierta antigüedad o viene de otra jurisdicción, hace falta la verificación policial. Es un control de los números de motor y chasis, y conviene hacerlo antes de pagar, no después.</p>
<h2>La patente que viene</h2>
<p>La patente es un gasto de todos los años, y muchos la descubren cuando llega la primera boleta. Un auto valuado en $ 25 millones paga ${entero(C.provincias.patente(C.provincias.por.cordoba, 25e6).total)} por año en Córdoba y ${entero(C.provincias.patente(C.provincias.por.caba, 25e6).total)} en la Ciudad de Buenos Aires. ${a('ar/comparar-patente', 'Buscá tu provincia')} y dividí por 12 para saber cuánto suma a tu gasto mensual.</p>
<h2>Qué revisar antes de señar</h2>
<ol><li><strong>Informe de dominio.</strong> Dice quién es el dueño y si hay prenda, embargo o denuncia de robo. Se pide por internet a la DNRPA con la patente.</li>
<li><strong>Libre deuda de patentes.</strong> La deuda acompaña al auto, así que si no la paga el vendedor, la vas a pagar vos.</li>
<li><strong>Multas.</strong> Consultalas en la jurisdicción donde circulaba.</li>
<li><strong>Estado mecánico.</strong> Una revisión en un taller de confianza cuesta mucho menos que un motor.</li>
<li><strong>Quién firma.</strong> Tiene que ser el titular. Si está casado, puede hacer falta la firma del cónyuge.</li></ol>
<h2>Armá el número completo</h2>
<p>Supongamos un auto de $ 15.000.000 en la Provincia de Buenos Aires. Solo de sellos son ${entero(15e6 * C.provincias.por['buenos-aires'].auto.u / 100)}. Sumá el arancel del registro y dejá una reserva para cubiertas, aceite y correa. Reservar entre 5 % y 10 % del precio es una forma prudente de no quedarte corto.</p>
<h2>Después de comprar</h2>
<p>Hacé la transferencia enseguida. Mientras no esté inscripta, el auto sigue siendo del vendedor ante la ley, y para él también es un problema: le siguen llegando las patentes y las multas. Quien vende puede protegerse con la denuncia de venta.</p>`,
      fuentes: [['DNRPA', 'https://www.dnrpa.gov.ar/']]
    },
    {
      slug: 'gastos-de-escritura-como-calcularlos', fecha: '2026-12-28', chip: 'Vivienda', color: '#ffd59a', pais: 'Argentina',
      titulo: 'Gastos de escritura: cuánto sumar al precio de una casa',
      desc: 'Qué paga el comprador y qué paga el vendedor al escriturar, cuánto pesa el impuesto de sellos en cada provincia y cómo llegar sin sorpresas a la firma.',
      portada: ['La escritura', 'Cuánto sumar al precio de una casa'],
      calcs: ['ar/comparar-sellos-escritura', 'general/hipoteca', 'general/ahorro-objetivo', 'ar/provincias'],
      html: `
<p>El precio de una propiedad no es lo que vas a pagar. Entre impuestos, escribano e inmobiliaria se suma un porcentaje que hay que tener disponible el día de la firma, porque el banco no suele prestarlo.</p>
<h2>Los gastos, uno por uno</h2>
${tabla(['Gasto', 'Quién suele pagarlo', 'De qué depende'], [['Impuesto de sellos', 'Mitad cada parte', 'La provincia y el precio o la valuación fiscal'], ['Honorarios del escribano', 'El comprador', 'El precio de la operación; se conversan'], ['Certificados e inscripción', 'El comprador, en general', 'El registro de cada provincia'], ['Comisión inmobiliaria', 'Cada parte la suya', 'Lo que se acuerde y la norma local'], ['Impuestos por la venta', 'El vendedor', 'Cuándo compró y su situación'], ['Deudas de expensas y servicios', 'El vendedor', 'Tienen que estar canceladas al firmar']])}
<p>Es la costumbre, no una regla fija. Todo lo que acuerden distinto conviene escribirlo en la reserva o en el boleto.</p>
<h2>El impuesto de sellos según la provincia</h2>
<p>Es el gasto que más varía. Esto se paga en total por una propiedad de $ 100 millones, sin beneficios:</p>
${barras('Sellos de una casa de $ 100 millones', ['catamarca', 'cordoba', 'mendoza', 'santa-fe', 'neuquen', 'chubut'].map(id => { const p = C.provincias.por[id], v = C.provincias.sellosCasa(p, 100e6).total; return [p.nombre, v, v ? entero(v) : 'No paga']; }))}
<p>La lista completa está en ${a('ar/comparar-sellos-escritura', 'la comparación por provincia')}.</p>
<h2>Si es tu única vivienda, preguntá</h2>
<p>Varias provincias bajan o perdonan el impuesto cuando la casa va a ser tu vivienda única. En la Ciudad de Buenos Aires se paga solo por lo que supera ${entero(C.provincias.por.caba.casa.unica.tope)}. Con una propiedad de $ 250 millones, el impuesto pasa de ${entero(C.provincias.sellosCasa(C.provincias.por.caba, 250e6).total)} a ${entero(C.provincias.sellosCasa(C.provincias.por.caba, 250e6, 0, true).total)}.</p>
<p>El beneficio no es automático. Avisale al escribano desde el principio, porque hay que declararlo y cumplir los requisitos de cada lugar.</p>
<h2>Cómo pedir el presupuesto</h2>
<ol><li>Pedile al escribano un detalle por escrito, con cada concepto separado.</li><li>Preguntá qué base usó: precio o valuación fiscal.</li><li>Confirmá si los honorarios incluyen IVA.</li><li>Consultá a qué cotización se pasan a pesos los importes si la operación es en dólares.</li><li>Compará con otro escribano. En general, lo elige quien compra.</li></ol>
<h2>Si comprás con crédito</h2>
<p>El banco presta una parte del valor y agrega sus propios gastos: tasación, seguro y la constitución de la hipoteca. Sumalos antes de fijar tu presupuesto. Con la ${a('general/hipoteca', 'calculadora de crédito hipotecario')} podés ver la cuota y los ingresos que te van a pedir, y con la de ${a('general/ahorro-objetivo', 'ahorro para un objetivo')}, cuánto separar por mes para el anticipo y la escritura.</p>`,
      fuentes: []
    },
    {
      slug: 'plazo-fijo-o-inflacion-como-saber-si-ganas', fecha: '2026-12-28', chip: 'Ahorro', color: '#8c9bff', pais: 'Argentina',
      titulo: 'Plazo fijo e inflación: cómo saber si de verdad ganás',
      desc: 'Por qué cobrar intereses no siempre es ganar plata, cómo sacar el rendimiento real de un plazo fijo y desde qué tasa empieza a convenir.',
      portada: ['¿Ganás o perdés?', 'Tu plazo fijo contra la inflación'],
      calcs: ['general/plazo-fijo', 'general/inflacion-acumulada', 'general/poder-adquisitivo', 'general/interes-compuesto'],
      html: `
<p>Ponés $ 1.000.000 en un plazo fijo y a los 30 días tenés más pesos. ¿Ganaste? Depende de cuánto subieron los precios en ese mes. Si subieron más que tus intereses, tenés más billetes, pero podés comprar menos cosas.</p>
<h2>Primer paso: cuánto rinde por mes</h2>
<p>Los bancos muestran la tasa nominal anual (TNA). Para saber lo que rinde un mes, multiplicala por los días y dividila por 365. Con una TNA de 30 %, treinta días rinden ${pc(pf30.principal.v / 1e4)}: son ${$(pf30.principal.v)} sobre un millón.</p>
<h2>Segundo paso: descontar la inflación</h2>
<p>No alcanza con restar. La cuenta correcta es dividir: (1 + rendimiento) ÷ (1 + inflación) − 1. Con los números de un mes, restar da casi lo mismo, pero en un año la diferencia es grande.</p>
${tabla(['Si la inflación del mes es', 'Rendimiento real, con TNA 30 %', 'Qué pasó con tu millón'], [1, 2, 2.5, 3, 4].map(inf => { const x = (1 + pf30.principal.v / 1e6) / (1 + inf / 100) - 1; return [pc(inf), pc(x * 100), (x >= 0 ? 'Ganaste ' : 'Perdiste ') + entero(Math.abs(x * 1e6)) + ' de poder de compra']; }))}
<h2>La tasa que necesitás para empatar</h2>
<p>Esta tabla muestra la TNA mínima de un plazo fijo a 30 días para no perder contra cada nivel de inflación mensual. Por debajo de ese número, el plazo fijo solo achica la pérdida.</p>
${tabla(['Inflación mensual', 'TNA para empatar', 'Inflación acumulada en un año'], [1, 1.5, 2, 3, 4, 5].map(i => [pc(i), pc(i / 30 * 365), pc((Math.pow(1 + i / 100, 12) - 1) * 100)]))}
<h2>El problema de mirar para atrás</h2>
<p>La inflación que conocés es la del mes pasado, y la tasa que aceptás es para el mes que viene. Si la inflación viene bajando, un plazo fijo puede terminar mejor de lo que parecía. Si viene subiendo, al revés. Nadie lo sabe de antemano, y desconfiá de quien te lo asegure.</p>
<h2>Igual puede servir</h2>
<p>Perder un poco contra la inflación es mejor que dejar la plata quieta. Un millón en una cuenta sin rendimiento, con 2,5 % de inflación mensual, pierde ${pc((1 - Math.pow(1.025, -12)) * 100)} de su valor en un año.</p>
<ul><li><strong>Para gastos del mes,</strong> una cuenta que rinde todos los días puede ser más cómoda, porque el plazo fijo no se puede tocar antes de tiempo.</li><li><strong>Para una compra con fecha,</strong> compará la tasa con lo que puede subir eso que vas a comprar.</li><li><strong>Si tenés deuda con la tarjeta,</strong> pagarla suele rendir más que cualquier plazo fijo, porque la tasa que te cobran es mucho más alta.</li></ul>
<h2>Hacé tu cuenta</h2>
<p>Poné la tasa de tu banco en la ${a('general/plazo-fijo', 'calculadora de plazo fijo')} y compará el resultado con la ${a('general/inflacion-acumulada', 'inflación acumulada')}. El INDEC publica el dato oficial todos los meses. Las tasas de este artículo son ejemplos para mostrar la cuenta, no una recomendación de inversión.</p>`,
      fuentes: [['INDEC: índice de precios al consumidor', 'https://www.indec.gob.ar/indec/web/Nivel4-Tema-3-5-31']]
    },
    {
      slug: 'pago-minimo-tarjeta-cuanto-cuesta', fecha: '2026-12-28', chip: 'Tarjetas', color: '#ff8fb8', pais: 'Argentina',
      titulo: 'Pagar el mínimo de la tarjeta: lo que termina costando',
      desc: 'Qué pasa mes a mes cuando pagás solo el mínimo, cuánto se ahorra poniendo un poco más y un plan simple para salir de la deuda.',
      portada: ['El pago mínimo', 'Lo que termina costando de verdad'],
      calcs: ['general/tarjeta-pago-minimo', 'general/prestamo', 'general/cuotas-o-contado', 'general/presupuesto-50-30-20'],
      html: `
<p>El resumen trae dos números: el total y el mínimo. El mínimo parece un alivio, pero es la forma más lenta y más cara de pagar. Lo que no cubrís sigue generando intereses, y sobre esos intereses hay IVA.</p>
<h2>Un ejemplo con $ 500.000</h2>
<p>Supongamos una deuda de $ 500.000, una tasa de 80 % anual y un pago mínimo del 10 % del saldo, que nunca baja de $ 10.000. Si no volvés a usar la tarjeta y pagás siempre el mínimo, tardás <strong>${tarj.principal.v} meses</strong> y pagás ${$(tarj.fila('Intereses'))} de intereses. Terminás devolviendo ${$(tarj.fila('Total'))}.</p>
<p>¿Por qué tanto? Porque el mínimo es un porcentaje. A medida que baja la deuda, también baja lo que pagás, y cada mes una buena parte se va en intereses.</p>
<h2>La diferencia de pagar una cuota fija</h2>
<p>Con la misma deuda y la misma tasa, mirá lo que cambia si en vez del mínimo ponés siempre el mismo importe:</p>
${tabla(['Pago fijo por mes', 'Meses para terminar', 'Intereses e IVA'], [50000, 60000, 80000, 100000, 150000].map(p => { const r = saldar(500000, 80, p); return [entero(p), r.meses, entero(r.intereses)]; }))}
<p>El primer mes, el mínimo también ronda los $ 50.000. La diferencia es sostener ese importe en lugar de dejar que se achique.</p>
<h2>Un plan en cuatro pasos</h2>
<ol><li><strong>Dejá de usar esa tarjeta.</strong> Mientras haya saldo, cada compra nueva puede empezar a pagar intereses desde el primer día.</li><li><strong>Fijá una cuota</strong> que puedas sostener y programala para el día que cobrás.</li><li><strong>Averiguá un préstamo personal.</strong> Si la tasa total es menor que la de la tarjeta, podés cancelar todo y quedarte con una cuota fija. Compará el costo financiero total, no la tasa que aparece en grande.</li><li><strong>Atacá primero la más cara.</strong> Si tenés varias deudas, pagá el mínimo en todas y poné todo lo que sobra en la de tasa más alta.</li></ol>
<h2>Señales de alerta</h2>
<ul><li>Pagás una tarjeta con adelantos de otra.</li><li>No sabés cuánto debés en total.</li><li>Las cuotas ya tomadas se llevan más de un tercio de lo que cobrás.</li></ul>
<p>Si te pasa, llamá al banco antes de atrasarte. Suelen ofrecer planes de pago, y antes de aceptar uno pedí el costo total por escrito.</p>
<h2>¿Y las cuotas sin interés?</h2>
<p>Son otra cosa. Si pagás el total del resumen todos los meses, las cuotas sin interés no generan intereses. El problema empieza cuando una de esas cuotas queda en el saldo que no cubriste.</p>
<p>Calculá tu caso con la ${a('general/tarjeta-pago-minimo', 'calculadora de pago mínimo')} y compará con un ${a('general/prestamo', 'préstamo')}. La tasa y el mínimo de este ejemplo son ilustrativos: los tuyos están en el resumen.</p>`,
      fuentes: []
    },
    {
      slug: 'como-poner-precio-a-lo-que-vendes', fecha: '2026-12-28', chip: 'Negocios', color: '#ff9f6b', pais: 'Argentina',
      titulo: 'Cómo poner precio a lo que vendés sin trabajar gratis',
      desc: 'Costo real, comisiones, impuestos y margen: un método en cinco pasos con un ejemplo completo para emprendedores y comercios.',
      portada: ['Poner precio', 'Un método para no trabajar gratis'],
      calcs: ['general/precio-de-venta', 'general/ganancia-por-venta', 'general/punto-de-equilibrio', 'ar/mercado-pago-cuanto-cobrar'],
      html: `
<p>"Costo por dos" es fácil de recordar, pero no dice si ganás. Un precio tiene que cubrir lo que gastaste para hacer el producto, lo que se llevan las plataformas y los impuestos, los gastos fijos del negocio y tu sueldo. Vamos con un ejemplo: un bolso hecho a mano.</p>
<h2>1. Sacá el costo de verdad</h2>
<p>Laura gasta $ 7.000 en tela y herrajes y tarda una hora y media. Si valora su hora en $ 4.000, el costo no es $ 7.000, sino $ 13.000. Muchos emprendimientos parecen rentables solo porque nadie anota las horas.</p>
<p>Usá siempre el precio de reponer los materiales, no el que pagaste hace tres meses.</p>
<h2>2. Sumá lo que se lleva cada venta</h2>
<p>Si vende por internet, supongamos que la comisión de la plataforma es 13 % del precio, los impuestos sobre la venta 3 % y el envío que ella paga, $ 2.000. Los porcentajes se calculan sobre el precio final, así que no se pueden sumar al costo como si nada.</p>
<h2>3. Elegí cuánto querés ganar</h2>
<p>Laura quiere que le quede 20 % del precio para cubrir gastos fijos y ganancia. La cuenta es:</p>
<p><strong>Precio = (costo + envío) ÷ (1 − comisión − impuestos − margen)</strong></p>
<p>Con sus números: ($ 13.000 + $ 2.000) ÷ (1 − 0,13 − 0,03 − 0,20) = <strong>${entero(bolso)}</strong>.</p>
${barras('En qué se va cada bolso de ' + entero(bolso), [['Material y trabajo', 13000, entero(13000)], ['Comisión', bolso * .13, entero(bolso * .13)], ['Lo que queda', bolso * .2, entero(bolso * .2)], ['Envío', 2000, entero(2000)], ['Impuestos', bolso * .03, entero(bolso * .03)]])}
<h2>4. Controlá si alcanza para los gastos fijos</h2>
<p>Cada bolso deja ${entero(bolso * .2)}. Si paga $ 150.000 por mes entre monotributo, internet y publicidad, necesita vender <strong>${Math.ceil(150000 / (bolso * .2))} bolsos</strong> para cubrirlos. Recién desde el siguiente gana algo más que sus horas. Si ese número no es posible, hay que revisar el precio, el costo o los gastos.</p>
<h2>5. Mirá el mercado al final, no al principio</h2>
<p>Ahora sí, compará con la competencia. Si todos venden más barato, tenés tres caminos: bajar costos, ofrecer algo que justifique la diferencia o no vender ese producto. Copiar un precio sin conocer tus números puede ser copiar una pérdida.</p>
<h2>Los descuentos también se calculan</h2>
<p>Un 10 % de descuento no baja 10 % tu ganancia. En este ejemplo, el bolso pasaría a ${entero(bolso * .9)} y a Laura le quedarían ${entero(bolso * .9 * .84 - 15000)} en lugar de ${entero(bolso * .2)}: ${pc((1 - (bolso * .9 * .84 - 15000) / (bolso * .2)) * 100, 0)} menos. Antes de una promoción, pensá cuántas ventas de más necesitás para compensarlo.</p>
<h2>Revisalo seguido</h2>
<p>Anotá costos y precios en una planilla y repasala una vez por mes, o cada vez que cambie un material importante. Con la ${a('general/precio-de-venta', 'calculadora de precio de venta')} y la de ${a('general/ganancia-por-venta', 'ganancia por venta')} lo resolvés en minutos.</p>
<p>Las comisiones e impuestos del ejemplo son ilustrativos. Si cobrás con Mercado Pago, mirá ${a('ar/mercado-pago-cuanto-cobrar', 'cuánto cobrar para recibir lo que necesitás')}.</p>`,
      fuentes: []
    },
    {
      slug: 'recategorizacion-monotributo-febrero-2027', fecha: '2026-12-26', chip: 'Monotributo', color: '#e8452c', pais: 'Argentina',
      titulo: 'Recategorización del monotributo: qué hacer antes del 5 de febrero de 2027',
      desc: 'Hasta cuándo podés recategorizarte, qué tenés que sumar, qué pasa si seguís en la misma categoría y cuánto cambia la cuota.',
      portada: ['5 de febrero', 'Último día para recategorizarte en el monotributo'],
      calcs: ['ar/monotributo', 'ar/provincias'],
      html: `
<p>Dos veces por año, en febrero y en agosto, los monotributistas tienen que revisar si siguen en la categoría correcta. El próximo plazo vence el <strong>5 de febrero de 2027</strong>. Conviene hacer la cuenta en enero, con tiempo para buscar los datos.</p>
<h2>Qué tenés que sumar</h2>
<p>Se miran los últimos 12 meses completos. Para la recategorización de febrero de 2027, eso es de enero a diciembre de 2026. Los datos son cuatro:</p>
<ul><li><strong>Lo que facturaste.</strong> Sumá todas tus facturas y restá las notas de crédito. Cuenta lo facturado, aunque todavía no lo hayas cobrado.</li>
<li><strong>Los alquileres</strong> del local, la oficina o el lugar donde trabajás.</li>
<li><strong>La superficie</strong> que usás para la actividad.</li>
<li><strong>La energía eléctrica</strong> que consumiste en el año.</li></ul>
<p>Tu categoría es la primera en la que entran los cuatro datos. Si tu facturación da para la B pero el alquiler supera el límite de esa categoría, te corresponde una más alta.</p>
<h2>Tres resultados posibles</h2>
<ol><li><strong>Seguís en la misma categoría.</strong> No tenés que hacer nada. ARCA entiende que no hubo cambios.</li>
<li><strong>Te corresponde otra, más alta o más baja.</strong> Entrás con clave fiscal al portal Monotributo, elegís la opción para recategorizarte, revisás los datos y confirmás. Bajar también es tu derecho: si facturaste menos, no pagues de más.</li>
<li><strong>Superaste el tope de la categoría K.</strong> Quedás fuera del monotributo y pasás al régimen general. Ahí conviene hablar con un contador.</li></ol>
<p>Si empezaste hace menos de seis meses, todavía no te toca hacer este trámite.</p>
<h2>Un ejemplo con números</h2>
<p>Ana da clases y está en la categoría ${antes.fila('Categoría')}, con una cuota de ${$(antes.principal.v)}. En 2026 facturó ${$(26000000)}. Ese monto supera el tope de su categoría (${$(antes.fila('Tope'))}), así que pasa a la ${mono.fila('Categoría')} y su cuota sube a <strong>${$(mono.principal.v)}</strong>: ${$(mono.principal.v - antes.principal.v)} más por mes.</p>
${tabla(['Categoría', 'Tope de facturación anual', 'Cuota mensual, servicios', 'Cuota mensual, venta'], M.map(m => [m[0], entero(m[1]), entero(m[2] + m[4] + m[5]), entero(m[3] + m[4] + m[5])]))}
<p>Estos son los valores que rigen desde agosto de 2026. ARCA los actualiza dos veces por año, así que antes de decidir mirá la tabla nueva, que suele publicarse en enero.</p>
<h2>Desde cuándo pagás la cuota nueva</h2>
<p>La categoría nueva rige desde febrero. La cuota de ese mes vence el día 20, ya con el importe actualizado.</p>
<h2>Qué pasa si no lo hacés</h2>
<p>ARCA compara lo que declaraste con tus compras, tus gastos y lo que entra en tus cuentas. Si no cierra, te puede recategorizar de oficio. El aviso llega al Domicilio Fiscal Electrónico, y tenés 15 días para apelar.</p>
<p>Para no hacer la cuenta a mano, probá la ${a('ar/monotributo', 'calculadora de monotributo')}: te dice la categoría, la cuota y cuánto margen te queda. Si además pagás Ingresos Brutos, buscá tu ${a('ar/provincias', 'provincia en el mapa')}.</p>`,
      fuentes: [['ARCA: recategorización', 'https://www.afip.gob.ar/monotributo/ayuda/recategorizacion.asp'], ['ARCA: categorías vigentes', 'https://www.afip.gob.ar/monotributo/categorias.asp'], ['Resolución General 4309/2018', 'https://www.argentina.gob.ar/normativa/nacional/norma-314485/actualizacion']]
    },
    {
      slug: 'vacaciones-2027-dias-y-pago', fecha: '2026-12-26', chip: 'Trabajo', color: '#4fc1c6', pais: 'Argentina',
      titulo: 'Vacaciones en Argentina: cuántos días te tocan, cuánto cobrás y qué cambió en 2026',
      desc: 'Los días según tu antigüedad, por qué se divide por 25 y las reglas nuevas para avisar y dividir las vacaciones.',
      portada: ['14, 21, 28 o 35', 'Los días de vacaciones según tu antigüedad'],
      calcs: ['ar/vacaciones', 'ar/sueldo-neto', 'ar/aguinaldo'],
      html: `
<p>En relación de dependencia, los días de vacaciones dependen de tu antigüedad. Y no se pagan igual que un día común: valen un poco más.</p>
<h2>Cuántos días te corresponden</h2>
<p>Se cuenta la antigüedad que vas a tener al 31 de diciembre. Son días corridos, así que incluyen sábados, domingos y feriados.</p>
${barras('Días corridos de vacaciones según la antigüedad', [['Hasta 5 años', 14, '14 días'], ['De 5 a 10', 21, '21 días'], ['De 10 a 20', 28, '28 días'], ['Más de 20', 35, '35 días']])}
<p>Si trabajaste menos de la mitad del año, te toca un día de vacaciones por cada 20 trabajados.</p>
<h2>Cuánto se cobra</h2>
<p>Cada día de vacaciones vale tu sueldo mensual dividido 25. Un día común vale el sueldo dividido 30. Esa diferencia es el plus vacacional. Con un sueldo bruto de ${$(1500000)}, cada día de vacaciones vale ${entero(60000)}:</p>
${tabla(['Días', 'Pago bruto por vacaciones', 'Plus frente a días comunes'], vac.map(v => [v.fila('Días'), $(v.principal.v), $(v.fila('Plus'))]))}
<p>El pago se hace antes de que empiecen. Por eso el mes siguiente parece que cobraras menos: esos días ya te los pagaron. A estos montos se les descuentan los aportes, como a cualquier sueldo.</p>
<h2>Qué cambió con la reforma laboral</h2>
<p>La Ley 27.802, de 2026, modificó las reglas para fijar la fecha. Los días y la forma de pago siguen igual.</p>
<ul><li><strong>Época:</strong> se dan entre el 1 de octubre y el 30 de abril, pero ahora podés acordar otra fecha con tu empleador.</li>
<li><strong>Aviso:</strong> el empleador tiene que avisarte por escrito con al menos 30 días. Antes eran 45. Tu convenio puede fijar otro plazo.</li>
<li><strong>Dividirlas:</strong> se pueden partir en tramos si los dos están de acuerdo. Cada tramo tiene que ser de siete días o más.</li>
<li><strong>Verano:</strong> si no toman todos vacaciones a la vez, te tiene que tocar en verano al menos una vez cada tres años.</li>
<li><strong>Si te enfermás:</strong> avisando a tiempo, los días que no pudiste aprovechar se reprograman.</li></ul>
<h2>Hacé tu cuenta</h2>
<p>La ${a('ar/vacaciones', 'calculadora de vacaciones')} te da los días y el pago con tu sueldo. Para saber cuánto te queda en mano, usá la de ${a('ar/sueldo-neto', 'sueldo neto')}.</p>`,
      fuentes: [['Ley 27.802, artículo 41', 'https://www.argentina.gob.ar/normativa/nacional/ley-27802-423680/texto'], ['Ley de Contrato de Trabajo', 'https://www.argentina.gob.ar/normativa/nacional/ley-20744-1974-25552/actualizacion']]
    },
    {
      slug: 'cuanto-cobra-mercado-pago', fecha: '2026-12-26', chip: 'Mercado Pago', color: '#7ee0c0', pais: 'Argentina',
      titulo: 'Cuánto te descuenta Mercado Pago por cada venta de $ 100.000',
      desc: 'Comparación del costo de cobrar con QR, Point y link de pago, con el IVA incluido, y cómo pagar menos comisión.',
      portada: ['$ 100.000', '¿Cuánto te queda al cobrar con Mercado Pago?'],
      calcs: ['ar/mercado-pago-comision', 'ar/mercado-pago-cuanto-cobrar', 'ar/mercado-pago-cobrar-ya-o-esperar'],
      html: `
<p>La misma venta puede dejarte distinta plata según cómo te paguen y cuándo quieras recibirla. Hicimos la cuenta con una venta de ${$(100000)} en la provincia de Buenos Aires.</p>
${barras('Descuento total sobre una venta de $ 100.000, con IVA', FORMAS.map(([f, l]) => [l, costo(f), entero(costo(f))]))}
${tabla(['Forma de cobro', 'Comisión sin IVA', 'Te quedan'], FORMAS.map(([f, l]) => [l, pc(-mp(f).fila('Comisión') / 1000), entero(mp(f).principal.v)]))}
<p>Son costos de referencia al 21 de diciembre de 2026. Cambian según la provincia, y Mercado Pago los actualiza seguido. Los tuyos están en la app, en “Tu negocio” y después “Costos”.</p>
<h2>Por qué te descuentan más que la comisión</h2>
<p>A la comisión se le suma el 21 % de IVA. Una comisión del ${pc(-mp('qr-cred-0').fila('Comisión') / 1000)} termina siendo un ${pc(costo('qr-cred-0') / 1000)} de la venta. Según tu provincia y tu inscripción, también puede haber una retención de Ingresos Brutos, que no está en la tabla.</p>
<h2>Tres formas de pagar menos</h2>
<ol><li><strong>Ofrecé el QR con dinero en cuenta.</strong> Es la opción más barata de la tabla: descuenta ${entero(costo('qr-cuenta-0'))} por cada ${$(100000)}.</li>
<li><strong>Esperá para recibir la plata, si podés.</strong> En un QR con crédito, pasar de “al instante” a 10 días baja el descuento de ${entero(costo('qr-cred-0'))} a ${entero(costo('qr-cred-10'))}.</li>
<li><strong>Calculá el precio al revés.</strong> Sumarle la comisión al precio no alcanza, porque la comisión se cobra sobre el total. Para que te queden ${$(100000)} con crédito al instante, el precio tiene que ser ${entero(precio.principal.v)}.</li></ol>
<h2>¿Conviene esperar?</h2>
<p>Depende de para qué necesitás la plata. Si con ese dinero comprás mercadería que se vende rápido, cobrar al instante puede valer la comisión extra. Si iba a quedar quieto, esperar suele salir mejor. La calculadora de ${a('ar/mercado-pago-cobrar-ya-o-esperar', 'cobrar ya o esperar')} compara las dos opciones, y la de ${a('ar/mercado-pago-comision', 'comisiones')} hace la cuenta con tu provincia.</p>
<p>Todacuenta no es un sitio oficial de Mercado Pago ni tiene relación con la empresa.</p>`,
      fuentes: [['Mercado Pago: costos de Point', 'https://www.mercadopago.com.ar/ayuda/cuanto-cuesta-recibir-pagos-con-point_2779'], ['Mercado Pago: link de pago', 'https://www.mercadopago.com.ar/herramientas-para-vender/link-de-pago'], ['Tabla de QR y Point (PointWeb)', 'https://pointweb.com.ar/herramientas/calculadora-mercado-pago/']]
    },
    {
      slug: 'tna-tea-y-cft', fecha: '2026-12-26', chip: 'Finanzas', color: '#8c9bff', pais: '',
      titulo: 'TNA, TEA y CFT: cuál mirar antes de pedir un préstamo o hacer un plazo fijo',
      desc: 'Qué significa cada sigla, con un préstamo de ejemplo, y por qué la tasa más baja no siempre es la más barata.',
      portada: ['TNA, TEA, CFT', 'Qué significa cada tasa y cuál mirar'],
      calcs: ['general/conversor-tasas', 'general/prestamo', 'general/plazo-fijo'],
      html: `
<p>Dos préstamos pueden anunciar la misma tasa y costar distinto. La diferencia está en tres siglas que aparecen en la letra chica.</p>
<h2>TNA: la tasa del cartel</h2>
<p>La tasa nominal anual es la que más se publicita. Sirve como referencia, pero no cuenta qué pasa cuando los intereses se suman mes a mes. Para pasarla a una tasa mensual aproximada, dividila por 12.</p>
<h2>TEA: la tasa de verdad</h2>
<p>La tasa efectiva anual incluye el efecto de los intereses sobre intereses. Una TNA del 40 % que se renueva cada 30 días equivale a una TEA del ${pc(tea.principal.v)}. Es la que sirve para comparar dos plazos fijos con plazos distintos.</p>
<h2>CFT: lo que pagás en total</h2>
<p>El costo financiero total parte de la tasa efectiva y le suma comisiones, gastos e impuestos. En un préstamo es el número que importa, porque refleja lo que sale de tu bolsillo.</p>
<h2>El mismo préstamo, tres números</h2>
<p>Pedís ${$(1000000)} en 12 cuotas fijas, con una TNA del 60 %. La cuota pura es de ${entero(prest.principal.v)}. Si a los intereses se les suma el 21 % de IVA, algo habitual en los préstamos personales, el costo equivale a una cuota pareja de ${entero(cuotaDe(conIva))}. Todavía sin contar gastos ni seguros, los números quedan así:</p>
${barras('Un préstamo con TNA del 60 %, según cómo lo mires', [['TNA', 60, '60 %'], ['TEA', anual(0.05), pc(anual(0.05), 1)], ['Con IVA', anual(conIva), pc(anual(conIva), 1)]])}
<h2>Qué mirar en cada caso</h2>
<ul><li><strong>Vas a pedir plata:</strong> compará el CFT, siempre con el mismo monto y la misma cantidad de cuotas. Fijate si incluye el IVA.</li>
<li><strong>Vas a invertir:</strong> compará la TEA, y después comparala con la inflación que esperás. Si la inflación es más alta, tu plata pierde poder de compra aunque el saldo suba.</li>
<li><strong>Vas a financiar la tarjeta:</strong> buscá el CFT en el resumen. Suele ser de los créditos más caros.</li></ul>
<p>Para pasar de una tasa a otra usá el ${a('general/conversor-tasas', 'conversor de tasas')}. Para ver la cuota y el total de un crédito, la ${a('general/prestamo', 'calculadora de préstamos')}.</p>
<p>Las tasas de este artículo son ejemplos para explicar la cuenta, no ofertas de ningún banco.</p>`,
      fuentes: [['Argentina.gob.ar: tasas y costo de un préstamo', 'https://www.argentina.gob.ar/node/371108'], ['Banco Central: claves sobre préstamos', 'https://www.bcra.gob.ar/claves-sobre-prestamos/']]
    },
    {
      slug: 'cuotas-sin-interes-o-descuento', fecha: '2026-12-26', chip: 'Finanzas', color: '#8c9bff', pais: '',
      titulo: '¿Cuotas sin interés o descuento por pagar de contado? Cómo decidir',
      desc: 'La inflación hace que las cuotas fijas pesen menos con el tiempo. Esta tabla muestra a qué descuento equivale cada plan.',
      portada: ['¿Cuotas o contado?', 'A qué descuento equivalen las cuotas sin interés'],
      calcs: ['general/cuotas-o-contado', 'general/inflacion-acumulada', 'general/plazo-fijo'],
      html: `
<p>Te ofrecen 12 cuotas sin interés o un 15 % de descuento por pagar hoy. ¿Qué conviene? Con inflación, la respuesta se puede calcular.</p>
<h2>La idea en una línea</h2>
<p>Una cuota fija que pagás dentro de un año vale menos que la misma plata hoy. Entonces, pagar en cuotas sin interés es como recibir un descuento. Solo hay que saber de cuánto.</p>
<h2>A qué descuento equivalen las cuotas</h2>
${tabla(['Plan sin interés', 'Inflación del 1,5 % mensual', '2 % mensual', '3 % mensual'], [3, 6, 12, 18].map(n => [`${n} cuotas`, pc(equivale(n, 1.5), 1), pc(equivale(n, 2), 1), pc(equivale(n, 3), 1)]))}
<p>Buscá tu plan y la inflación que esperás. Si el descuento de contado es <strong>mayor</strong> que el número de la tabla, conviene pagar hoy. Si es <strong>menor</strong>, convienen las cuotas. La cuenta supone que la primera cuota se paga al mes de la compra.</p>
${barras('Descuento equivalente con una inflación del 2 % mensual', [3, 6, 12, 18].map(n => [`${n} cuotas`, equivale(n, 2), pc(equivale(n, 2), 1)]))}
<h2>El ejemplo, resuelto</h2>
<p>Con una inflación esperada del 2 % mensual, 12 cuotas sin interés equivalen a un descuento del ${pc(equivale(12, 2), 1)}. Como el 15 % de contado es más, conviene pagar hoy. Si la inflación esperada fuera del 3 %, las cuotas equivaldrían a un ${pc(equivale(12, 3), 1)} y convendrían ellas.</p>
<h2>Tres cosas para revisar antes</h2>
<ul><li><strong>Que sean sin interés de verdad.</strong> Multiplicá la cuota por la cantidad y compará con el precio de lista.</li>
<li><strong>Que el precio de lista no esté inflado.</strong> Mirá cuánto sale lo mismo en otro comercio.</li>
<li><strong>Que las cuotas entren en tu presupuesto.</strong> Si te atrasás con la tarjeta, los intereses se comen toda la ventaja.</li></ul>
<h2>¿Y si tenés la plata invertida?</h2>
<p>Usá el rendimiento mensual de tu inversión en lugar de la inflación. Si tu dinero rinde 2 % por mes, la columna del 2 % es la tuya.</p>
<p>Para hacerlo con tus números, está la calculadora de ${a('general/cuotas-o-contado', 'cuotas o contado')}. Para estimar los precios de los próximos meses, la de ${a('general/inflacion-acumulada', 'inflación acumulada')}.</p>`,
      fuentes: []
    },
    {
      slug: 'quinquenio-bolivia-cobrar-o-esperar', fecha: '2026-12-26', chip: 'Bolivia', color: '#f7e463', pais: 'Bolivia',
      titulo: 'Quinquenio en Bolivia: cuánto es, cómo se pide y cuándo conviene esperar',
      desc: 'A los cinco años de trabajo podés cobrar cinco sueldos promedio sin renunciar. Plazos, multa y cómo decidir.',
      portada: ['5 años, 5 sueldos', 'El quinquenio en Bolivia, explicado'],
      calcs: ['bo/quinquenio', 'bo/finiquito', 'bo/aguinaldo'],
      html: `
<p>En Bolivia, cuando cumplís cinco años seguidos en una empresa privada podés cobrar la indemnización de ese período sin dejar tu trabajo. Eso es el quinquenio, y está regulado por el Decreto Supremo 522.</p>
<h2>Cuánto te corresponde</h2>
<p>Un sueldo por cada año, es decir, cinco sueldos. Se usa el promedio del total ganado en los tres meses anteriores al pedido. Con un promedio de ${$(6000, 'bo')}, son <strong>${$(q.principal.v, 'bo')}</strong>.</p>
<h2>Cómo se pide</h2>
<ol><li>Escribí una nota simple a tu empleador pidiendo el pago del quinquenio. No te pueden exigir otro requisito.</li>
<li>Guardá una copia con sello o firma de recepción y la fecha.</li>
<li>El empleador tiene 30 días calendario para pagarte, en un solo pago. El decreto prohíbe dividirlo en cuotas.</li></ol>
<p>Tampoco te pueden pedir que renuncies para cobrarlo. La relación laboral sigue sin cortes.</p>
<h2>Si no te pagan a tiempo</h2>
<p>El monto se actualiza según la UFV y se suma una multa del 30 %. En el ejemplo, sin contar la actualización, pasaría de ${$(q.principal.v, 'bo')} a ${$(qMulta, 'bo')}.</p>
${barras('Quinquenio con un sueldo promedio de Bs 6.000', [['A tiempo', q.principal.v, $(q.principal.v, 'bo')], ['Con multa', qMulta, $(qMulta, 'bo')]])}
<h2>¿Cobrarlo ahora o esperar?</h2>
<p>No hay obligación de pedirlo apenas cumplís los cinco años. Podés acumularlo y pedirlo más adelante.</p>
<ul><li><strong>Esperar puede dar más</strong> si creés que tu sueldo va a subir más que los precios, porque se calcula con tu último promedio.</li>
<li><strong>Cobrarlo puede convenir</strong> si tenés deudas caras, si la empresa anda mal o si vas a usar la plata en algo que cuide su valor.</li></ul>
<p>Los años que cobrás ya no se vuelven a pagar en tu finiquito. Los que siguen se cuentan aparte.</p>
<p>Hacé la cuenta con la ${a('bo/quinquenio', 'calculadora de quinquenio')}. Para ver cuánto te tocaría si te vas de la empresa, está la de ${a('bo/finiquito', 'finiquito')}.</p>`,
      fuentes: [['Decreto Supremo 522', 'https://www.lexivox.org/norms/BO-DS-N522.html'], ['Ministerio de Trabajo: derechos laborales', 'https://mintrabajo.gob.bo/wp-content/uploads/2025/10/GRANDES-DERECHOS-LABORALES-WEB.pdf']]
    }
  ];

  /* Cambios del sitio, del más nuevo al más viejo */
  const NOVEDADES = [
    ['2026-12-28', `Nueva sección de ${a('ar/inflacion-y-sueldo', 'inflación y sueldo')}: cuánto perdió tu sueldo y cuánto tendrías que ganar hoy.`],
    ['2026-12-28', `Nueva sección de ${a('ar/alquileres', 'alquileres e inflación')}: calcula tu próximo aumento y muestra la inflación mes a mes.`],
    ['2026-12-28', `Nueva sección: ${a('ar/donde-rinde-mas', 'dónde rinde más tu plata')}, con las tasas del día de billeteras y plazos fijos.`],
    ['2026-12-28', `Sumamos ${a('ar/cuando-cobro', 'cuándo y cuánto cobro de ANSES')}, con la fecha y el monto según el final del DNI.`],
    ['2026-12-28', `Estrenamos la ${a('ar/dolar', 'sección del dólar')}, con todos los tipos de cambio, su historia y siete calculadoras nuevas.`],
    ['2026-12-28', `Llegó Brasil, en portugués, con ${a('br/index', 'calculadoras nacionales')} y un ${a('br/estados', 'mapa de impuestos por estado')}.`],
    ['2026-12-28', `Sumamos ${a('ar/comparar-ingresos-brutos', 'comparaciones de impuestos entre provincias')}, un ${a('glosario', 'glosario')} y cinco artículos nuevos.`],
    ['2026-12-28', 'Ampliamos 56 calculadoras con tablas, errores comunes y más preguntas, y cada provincia tiene su propia explicación.'],
    ['2026-12-26', 'Estrenamos la sección de artículos y un menú más claro.'],
    ['2026-12-25', `Llegó Bolivia, con calculadoras nacionales y un ${a('bo/departamentos', 'mapa por departamento')}.`],
    ['2026-12-25', `Corregimos los meses de recategorización del ${a('ar/monotributo', 'monotributo')}: son febrero y agosto.`],
    ['2026-12-22', `Sumamos siete calculadoras de ${a('ar/mercado-pago-comision', 'Mercado Pago')}.`],
    ['2026-12-22', `Agregamos impuestos por ${a('ar/provincias', 'provincia')}, con un mapa interactivo de Argentina.`],
    ['2026-12-22', 'Cada calculadora ahora tiene una guía con ejemplo y preguntas frecuentes.'],
    ['2026-12-17', 'Llegamos a las 100 calculadoras.']
  ];
  return { ARTICULOS, NOVEDADES };
};
