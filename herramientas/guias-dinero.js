/* Guías de las calculadoras de trabajo, finanzas y negocios (segunda tanda).
   Mismo formato que guias.js. Los ejemplos usan los valores con los que abre cada calculadora. */
'use strict';

module.exports = {
  'ar/ganancias-patagonia': {
    intro: [
      'Quienes trabajan en Neuquén, Río Negro, Chubut, Santa Cruz, Tierra del Fuego o La Pampa tienen las deducciones personales de Ganancias aumentadas un 22 %. Como se resta más antes de aplicar la escala, el impuesto baja y hay sueldos que dejan de pagar.',
      'Lo que cuenta es el lugar donde trabajás, no dónde está la oficina central de la empresa. La calculadora hace las dos cuentas, con y sin el beneficio, y te muestra la diferencia por mes.'
    ],
    pasos: [
      'Escribí tu sueldo bruto mensual, antes de los descuentos.',
      'Indicá si tenés cónyuge o conviviente e hijos menores a cargo.',
      'Mirá el impuesto promedio por mes y cuánto te ahorrás por la zona.',
      'Compará con tu recibo: la retención de un mes puede ser distinta, pero el total del año debería parecerse.'
    ],
    ejemplo: 'Con un sueldo bruto de $ 5.000.000 y sin cargas de familia, el impuesto promedio es de $ 108.877 por mes. En el resto del país serían $ 230.494. La diferencia es de $ 121.617 por mes.',
    faq: [
      ['¿Tengo que hacer un trámite para tener el 22 %?', 'No. Tu empleador lo aplica al calcular la retención según el lugar donde trabajás. Revisá tu recibo y, si no figura, consultalo.'],
      ['¿La Pampa cuenta como Patagonia?', 'Para este beneficio, sí. Está incluida junto con las cinco provincias patagónicas.'],
      ['¿Los jubilados también lo tienen?', 'Los jubilados tienen un régimen propio, con un mínimo calculado en haberes jubilatorios.'],
      ['¿El aguinaldo entra en la cuenta?', 'Sí. Se calcula sobre 13 sueldos: los 12 meses más el aguinaldo.']
    ]
  },

  'ar/renuncia': {
    intro: [
      'Si renunciás no cobrás indemnización ni preaviso, pero el empleador te tiene que pagar la liquidación final: los días trabajados del mes, el aguinaldo proporcional y las vacaciones que no llegaste a tomar.',
      'La renuncia se comunica por telegrama gratuito o en forma digital, según lo que permita tu empleador. Conviene avisar con 15 días de anticipación, porque si no el empleador puede descontarte ese preaviso.'
    ],
    pasos: [
      'Poné la fecha en que entraste y tu último día de trabajo.',
      'Escribí tu sueldo bruto mensual.',
      'La calculadora suma los días del mes, el aguinaldo proporcional y las vacaciones no gozadas.'
    ],
    ejemplo: 'Una persona que entró el 1 de mayo de 2022, cobra $ 1.200.000 y deja de trabajar el 22 de diciembre de 2026 cobra $ 880.000 por los 22 días del mes, unos $ 570.652 de aguinaldo proporcional y unos $ 710.049 de vacaciones no gozadas. La liquidación final bruta es de unos $ 2.160.701, y en mano quedan unos $ 1.793.382.',
    faq: [
      ['¿Si renuncio cobro indemnización?', 'No. La indemnización corresponde solo cuando te despiden sin causa. Si renunciás cobrás la liquidación final.'],
      ['¿Con cuánta anticipación tengo que avisar?', 'La ley pide 15 días de preaviso al trabajador. Si no avisás, el empleador puede descontarte esos días de la liquidación.'],
      ['¿Cuándo me tienen que pagar la liquidación final?', 'Dentro de los cuatro días hábiles posteriores a la fecha en que terminó la relación laboral.']
    ]
  },

  'ar/dolar-tarjeta': {
    intro: ['Cuando pagás con tarjeta algo que está en dólares, como un pasaje, una compra afuera o una suscripción, el banco te lo cobra al dólar oficial más una percepción del 30 %.', 'Esta calculadora te muestra el total en pesos, qué parte es percepción y cuánto te costaría si pagás esos dólares con dólares tuyos.'],
    ejemplo: 'Una compra de US$ 100 con el oficial a $ 1.500 son $ 150.000. Con la percepción del 30 % se suman $ 45.000, y pagás $ 195.000.',
    faq: [['¿Puedo recuperar el 30 %?', 'En muchos casos sí. Es un pago a cuenta de Ganancias o Bienes Personales: si pagás esos impuestos lo descontás, y si no, podés pedirle la devolución a ARCA.'], ['¿Cómo evito la percepción?', 'Pagando los consumos en dólares del resumen con dólares de tu caja de ahorro. Avisale a tu banco o hacelo desde la app antes del vencimiento.'], ['¿Por qué mi resumen da un poco distinto?', 'Porque cada banco usa su propio dólar oficial y la fecha del cierre o del pago. Algunos servicios digitales suman además 21 % de IVA.']]
  },
  'ar/dolar-mep': {
    intro: ['El dólar MEP se consigue comprando un bono en pesos y vendiéndolo en dólares. En el camino tu banco o broker cobra una comisión, así que cada dólar te sale un poco más que el precio que ves publicado.', 'Escribí cuántos pesos vas a usar y la comisión, y te mostramos cuántos dólares te quedan de verdad.'],
    ejemplo: 'Con $ 500.000, un MEP a $ 1.500 y una comisión total de 1 %, pagás $ 5.000 de comisión y te quedan 330 dólares. Cada uno te sale $ 1.515,15.',
    faq: [['¿Necesito una cuenta especial?', 'Sí, una cuenta de inversión (comitente) en un banco o broker, y una caja de ahorro en dólares a tu nombre para retirarlos.'], ['¿Hay que esperar entre la compra y la venta del bono?', 'Para las personas que viven en Argentina ya no hay un plazo mínimo obligatorio desde abril de 2025. Igual puede haber demoras propias de cada broker.'], ['¿Puedo comprar MEP si compré dólar oficial?', 'Tenés que esperar 90 días desde la compra del oficial. Al comprar en el banco firmás una declaración jurada que lo dice.']]
  },
  'ar/brecha-cambiaria': {
    intro: ['La brecha cambiaria es cuánto más caro es un dólar que otro. La más conocida compara el blue con el oficial.', 'Si no escribís nada, la calculamos con los precios del día. También podés poner dos valores tuyos, por ejemplo para ver la brecha de otra época.'],
    ejemplo: 'Si el oficial está a $ 1.500 y el blue a $ 1.560, la diferencia es de $ 60 y la brecha es del 4 %.',
    faq: [['¿Para qué sirve mirar la brecha?', 'Muestra cuánta distancia hay entre el mercado oficial y los demás. Suele agrandarse cuando hay restricciones o incertidumbre.'], ['¿Puede ser negativa?', 'Sí. Pasa cuando el dólar que comparás vale menos que el de base.']]
  },
  'ar/dolar-o-plazo-fijo': {
    intro: ['¿Conviene comprar dólares o dejar los pesos en un plazo fijo? Depende de cuánto suba el dólar en ese tiempo, y eso nadie lo sabe.', 'Lo que sí se puede calcular es el punto de equilibrio: hasta qué precio tiene que llegar el dólar para empatarle al plazo fijo.'],
    ejemplo: 'Con el dólar a $ 1.500 y un plazo fijo a 30 días con una TNA de 36,5 %, ganás 3 % en pesos. El dólar tiene que pasar de $ 1.545 para que haya convenido comprarlo.',
    faq: [['¿Qué precio uso para vender los dólares?', 'El de compra del banco, que es lo que te pagan. Es más bajo que el de venta, así que el dólar tiene que subir un poco más para empatar.'], ['¿La TNA es lo que gano en un mes?', 'No, es la tasa por un año. Para un plazo de 30 días, dividila por 365 y multiplicala por 30.'], ['¿Me están recomendando una de las dos?', 'No. Es una cuenta para que decidas vos. El plazo fijo tiene un resultado conocido en pesos, y el dólar puede subir o bajar.']]
  },
  'ar/dolar-historico': {
    intro: ['Elegí un día y te decimos cuánto valía el dólar oficial, el blue o el MEP, cuánto subió hasta hoy y cuántos pesos eran tus dólares.', 'También lo comparamos con la inflación, para saber si en ese tiempo el dólar le ganó a los precios o se quedó atrás.'],
    ejemplo: 'Si un día el dólar valía $ 1.000 y hoy vale $ 1.500, subió 50 %. Si en ese tiempo los precios subieron 60 %, el dólar quedó más barato en comparación.',
    faq: [['¿Desde qué fecha hay datos?', 'Desde enero de 2011 para el oficial y el blue. El MEP empieza más tarde.'], ['¿Es el precio de compra o de venta?', 'El de venta, que es al que se compraban los dólares ese día.'], ['¿Sirve para un trámite o un juicio?', 'No, es una referencia. Para algo formal, usá la cotización del Banco Nación o del Banco Central.']]
  },
  'ar/conversor-monedas': {
    intro: ['Pasá pesos argentinos a euros, reales, pesos chilenos o pesos uruguayos, o al revés, con la cotización oficial de referencia.', 'Si te ofrecen otro precio en una casa de cambio, escribilo y hacemos la cuenta con ese.'],
    ejemplo: 'Con el real a $ 300, un gasto de R$ 250 equivale a $ 75.000.',
    faq: [['¿Es el precio que voy a pagar con tarjeta?', 'No exactamente. Con tarjeta el consumo se pasa a dólares y después a pesos, y puede sumar la percepción del 30 %.'], ['¿Conviene llevar pesos argentinos a un país vecino?', 'Suele ser mejor llevar dólares o pagar con tarjeta, porque afuera el peso argentino se cambia a un precio bajo. Compará antes de viajar.']]
  },

  'ar/comparar-dolar': {
    intro: [
      'Escribís un monto y ves cuántos dólares te dan en cada banco, y cuántos serían con el blue, el MEP, el cripto o el tarjeta. También funciona al revés, para saber cuántos pesos recibís si vendés.',
      'El dólar oficial no cuesta lo mismo en todos lados: cada banco pone su precio. En montos chicos la diferencia es poca, pero crece con el monto.',
      'Si viste otro precio en un diario o en tu banco, escribilo y lo sumamos a la comparación.'
    ],
    ejemplo: 'Con $ 1.500.000, un banco que vende el dólar a $ 1.500 te da 1.000 dólares. Otro que lo vende a $ 1.520 te da 986,84. Son unos 13 dólares de diferencia por la misma plata.',
    faq: [
      ['¿Por qué no aparece el precio de mi banco?', 'Mostramos solo precios de los últimos días. Si nuestra fuente no tiene uno reciente de tu banco, te dejamos el enlace a su web para que lo mires y lo escribas en la comparación.'],
      ['¿Por qué los diarios muestran casi los mismos precios?', 'Porque para el oficial y el blue suelen tomar las mismas referencias. En el MEP y el contado con liquidación puede haber diferencias, según el bono y la hora que use cada uno.'],
      ['¿Qué precio miro si quiero comprar dólares?', 'El de venta, que es al que te los venden. Si querés vender los tuyos, mirá el de compra, que siempre es más bajo.'],
      ['¿Por qué el dólar tarjeta es más caro?', 'Porque al precio oficial se le suma una percepción de impuestos. Se usa para consumos en el exterior con tarjeta.'],
      ['¿El blue es legal?', 'Se negocia por fuera del mercado autorizado, así que comprar o vender ahí no es una operación legal. Lo mostramos solo como referencia.']
    ]
  },

  'ar/conversor-dolar': {
    intro: [
      'Con este conversor pasás pesos a dólares o dólares a pesos con la cotización del día: oficial, blue o MEP. Si preferís, podés escribir la cotización que te ofrecen.',
      'Para comprar dólares se usa el precio de venta, que es el que te cobra la casa de cambio o el banco. Para vender, se usa el precio de compra.'
    ],
    ejemplo: 'Si el dólar se vende a $ 1.500 y tenés $ 150.000, te alcanzan para 100 dólares. Al revés, 100 dólares a una cotización de compra de $ 1.450 equivalen a $ 145.000.',
    faq: [
      ['¿Qué diferencia hay entre el dólar oficial, el blue y el MEP?', 'El oficial es el que venden los bancos. El MEP se consigue comprando y vendiendo bonos en una cuenta de inversión. El blue es el del mercado informal.'],
      ['¿Qué precio uso para comprar dólares?', 'El de venta, que es el más alto de los dos. El de compra es lo que te pagan si vendés tus dólares.'],
      ['¿De dónde salen las cotizaciones?', 'Las toma DolarApi, que replica cotizaciones públicas. Si no aparecen, podés escribir la tuya.']
    ]
  },

  'general/porcentajes': {
    intro: [
      'Esta calculadora resuelve las tres cuentas de porcentajes más comunes: cuánto queda con un descuento, cuánto queda con un aumento y qué porcentaje representa un número de otro.',
      'Para calcular un porcentaje se multiplica el monto por el porcentaje y se divide por 100. Para aplicar un descuento, se resta ese resultado; para un aumento, se suma.'
    ],
    ejemplo: 'Un producto de $ 50.000 con un 15 % de descuento queda en $ 42.500. Te ahorrás $ 7.500 (50.000 × 15 ÷ 100).',
    faq: [
      ['¿Cómo calculo el 15 % de un número?', 'Multiplicá el número por 15 y dividí por 100. Por ejemplo, el 15 % de 50.000 es 7.500.'],
      ['¿Cómo sé qué porcentaje es un número de otro?', 'Dividí la parte por el total y multiplicá por 100. Por ejemplo, 30 de 120 es el 25 %.'],
      ['¿Un aumento del 20 % y después un descuento del 20 % vuelven al mismo precio?', 'No. 100 con 20 % de aumento es 120, y 120 con 20 % de descuento es 96.']
    ]
  },

  'general/interes-simple': {
    intro: [
      'En el interés simple los intereses se calculan siempre sobre el capital inicial, sin sumarse al capital. Por eso la ganancia es la misma en cada período.',
      'Es la forma de calcular, por ejemplo, el interés de un plazo fijo que no se renueva.'
    ],
    ejemplo: 'Un capital de $ 1.000.000 a una tasa anual del 30 % durante 180 días genera $ 147.945 de interés (1.000.000 × 0,30 × 180 ÷ 365). El monto final es $ 1.147.945.',
    faq: [
      ['¿Cuál es la fórmula del interés simple?', 'Interés = capital × tasa anual × días ÷ 365.'],
      ['¿En qué se diferencia del interés compuesto?', 'En el compuesto los intereses se suman al capital y generan nuevos intereses. Con el mismo capital y la misma tasa, el compuesto siempre termina dando más.']
    ]
  },

  'general/conversor-tasas': {
    intro: [
      'Los bancos informan la TNA (tasa nominal anual), pero lo que ganás o pagás de verdad depende de cada cuánto se capitalizan los intereses. Esa tasa real es la TEA (tasa efectiva anual).',
      'Esta calculadora pasa de TNA a TEA y a tasa mensual, para que puedas comparar un plazo fijo, una billetera virtual o un préstamo en las mismas condiciones.'
    ],
    ejemplo: 'Una TNA del 40 % con capitalización mensual equivale a una tasa del 3,29 % por mes y a una TEA del 48,23 %.',
    faq: [
      ['¿Qué es la TNA?', 'Es la tasa nominal anual: la tasa que informa el banco, sin contar la reinversión de los intereses.'],
      ['¿Qué es la TEA?', 'Es la tasa efectiva anual: lo que rinde o cuesta en un año si los intereses se reinvierten en cada período.'],
      ['¿Cómo saco la tasa mensual?', 'Multiplicá la TNA por 30 y dividí por 365. Con una TNA del 40 %, da 3,29 % por mes.']
    ]
  },

  'general/poder-adquisitivo': {
    intro: [
      'Que tu sueldo suba no significa que puedas comprar más. Para saberlo hay que comparar el aumento con la inflación del mismo período.',
      'La cuenta correcta no es restar los porcentajes, sino dividir: (1 + aumento) ÷ (1 + inflación) − 1. Si da negativo, perdiste poder de compra.'
    ],
    ejemplo: 'Si tu sueldo pasó de $ 800.000 a $ 1.000.000 (25 % de aumento) y la inflación fue del 30 %, perdiste un 3,85 % de poder de compra. Para empatar la inflación tendrías que cobrar $ 1.040.000.',
    faq: [
      ['¿Cómo sé si mi sueldo le ganó a la inflación?', 'Compará el aumento con la inflación del mismo período. Si el aumento es mayor, ganaste poder de compra.'],
      ['¿Dónde busco la inflación del período?', 'El INDEC publica el IPC todos los meses. Para varios meses, usá la calculadora de inflación acumulada.']
    ]
  },

  'general/cuotas-o-contado': {
    intro: [
      'Con inflación, una cuota fija pesa cada mes un poco menos. Por eso pagar en cuotas a veces conviene aunque el total sea mayor que el precio de contado.',
      'La calculadora trae cada cuota a valor de hoy usando la inflación que esperás. Si la suma da menos que el precio de contado, convienen las cuotas.'
    ],
    ejemplo: 'Un producto de $ 900.000 de contado o 12 cuotas de $ 100.000: con una inflación del 2,5 % mensual, las cuotas valen hoy $ 1.025.776. Conviene el contado, que te ahorra $ 125.776.',
    faq: [
      ['¿Conviene pagar en cuotas sin interés?', 'Casi siempre sí: si el total en cuotas es igual al precio de contado, la inflación hace que cada cuota valga menos.'],
      ['¿Qué inflación pongo?', 'La que esperás para los próximos meses. Podés tomar como referencia el último dato del INDEC o el Relevamiento de Expectativas de Mercado del Banco Central.']
    ]
  },

  'general/duplicar-dinero': {
    intro: [
      'Esta calculadora te dice cuántos años tarda una inversión en duplicarse a una tasa anual, reinvirtiendo las ganancias.',
      'Una regla rápida es la regla del 72: dividís 72 por la tasa anual y obtenés los años aproximados.'
    ],
    ejemplo: 'Con un rendimiento del 8 % anual, tu dinero se duplica en 9,01 años. La regla del 72 da 9 años (72 ÷ 8).',
    faq: [
      ['¿Qué es la regla del 72?', 'Es un atajo: 72 dividido la tasa anual da los años que tarda en duplicarse el dinero. Funciona bien con tasas de entre 4 % y 15 %.'],
      ['¿Tengo que descontar la inflación?', 'Sí, si querés saber en cuánto se duplica tu poder de compra. Usá la tasa real, es decir, la que queda por encima de la inflación.']
    ]
  },

  'general/ahorro-objetivo': {
    intro: [
      'Definí cuánto querés juntar y en cuántos meses, y la calculadora te dice cuánto ahorrar por mes. Tiene en cuenta lo que ya tenés y lo que rinde tu ahorro.',
      'Sirve para planificar un viaje, el anticipo de un auto o de una casa, o cualquier meta concreta.'
    ],
    ejemplo: 'Para juntar $ 10.000.000 en 24 meses, con $ 1.000.000 ya ahorrados y un rendimiento del 20 % anual, tenés que ahorrar $ 291.396 por mes. El rendimiento aporta unos $ 2.006.507.',
    faq: [
      ['¿Qué rendimiento pongo?', 'El que te da el lugar donde vas a ahorrar, como un plazo fijo, un fondo común de inversión o una cuenta remunerada.'],
      ['¿Y si mi meta es en dólares?', 'Hacé la cuenta en dólares, con el rendimiento que te dan en dólares.']
    ]
  },

  'general/sistema-aleman': {
    intro: [
      'En el sistema francés la cuota es fija todos los meses. En el sistema alemán lo fijo es la parte de capital, así que la cuota empieza más alta y va bajando.',
      'Con el mismo monto, tasa y plazo, el sistema alemán paga menos intereses en total, porque el capital se devuelve más rápido.'
    ],
    ejemplo: 'Un préstamo de $ 5.000.000 a 36 cuotas con una TNA del 40 % tiene una cuota fija de $ 240.551 en el sistema francés. En el alemán la primera cuota es $ 305.556 y la última $ 143.519, y en total pagás $ 576.494 menos de intereses.',
    faq: [
      ['¿Cuál conviene, francés o alemán?', 'El alemán paga menos intereses, pero las primeras cuotas son más altas. El francés es más fácil de planificar porque la cuota no cambia.'],
      ['¿Qué sistema usan los bancos?', 'La mayoría de los préstamos personales usan el sistema francés. Algunos créditos hipotecarios ofrecen el alemán.']
    ]
  },

  'general/hipoteca': {
    intro: [
      'Calculá la cuota de un crédito hipotecario y cuánto tiene que ganar tu hogar para que el banco te lo otorgue. Los bancos suelen pedir que la cuota no supere un porcentaje del ingreso, por lo general el 25 %.',
      'En los créditos UVA la cuota se ajusta por inflación, así que el resultado es la cuota inicial. Además del anticipo, sumá los gastos de escritura y de otorgamiento.'
    ],
    ejemplo: 'Para una propiedad de $ 100.000.000 con un 75 % financiado a 20 años y una tasa del 5 %, el crédito es de $ 75.000.000. La cuota inicial es $ 494.967 y el hogar necesita ingresos de al menos $ 1.979.867. El anticipo es de $ 25.000.000.',
    faq: [
      ['¿Cuánto tengo que ganar para un crédito hipotecario?', 'Depende del banco. En general la cuota no puede superar entre el 25 % y el 30 % del ingreso del hogar.'],
      ['¿Qué es un crédito UVA?', 'Es un crédito en Unidades de Valor Adquisitivo, que se ajustan por inflación. La tasa es más baja, pero la cuota en pesos sube con la inflación.'],
      ['¿Qué gastos hay además del anticipo?', 'Escritura, sellos, tasación y otorgamiento del crédito. Pueden sumar entre un 5 % y un 10 % del valor de la propiedad.']
    ]
  },

  'general/roi': {
    intro: [
      'El ROI (retorno de la inversión) mide cuánto ganaste en relación con lo que pusiste. Sirve para cualquier inversión: acciones, un local, un auto para trabajar o una campaña.',
      'Se calcula sumando el valor final y los ingresos del período, restando lo invertido y los gastos, y dividiendo por lo invertido.'
    ],
    ejemplo: 'Si invertiste $ 1.000.000, vendiste a $ 1.300.000 y pagaste $ 20.000 de comisiones, ganaste $ 280.000. El ROI es del 28 %.',
    faq: [
      ['¿Qué es un buen ROI?', 'Depende del plazo y del riesgo. Para comparar inversiones de distinta duración, usá la rentabilidad anual (CAGR).'],
      ['¿El ROI tiene en cuenta el tiempo?', 'No. Un 28 % en un año no es lo mismo que en cinco. Para eso está la calculadora de rentabilidad anual.']
    ]
  },

  'general/rentabilidad-anual': {
    intro: [
      'La rentabilidad anual compuesta, o CAGR, te dice cuánto rindió una inversión en promedio por año, aunque haya subido y bajado en el camino.',
      'Es la mejor forma de comparar inversiones que duraron distinta cantidad de años.'
    ],
    ejemplo: 'Si una inversión pasó de $ 1.000.000 a $ 2.500.000 en 4 años, rindió un 150 % en total. Eso equivale a un 25,74 % por año.',
    faq: [
      ['¿Cómo se calcula el CAGR?', '(valor final ÷ valor inicial) elevado a (1 ÷ años), menos 1.'],
      ['¿Por qué no divido el rendimiento total por los años?', 'Porque los rendimientos se acumulan unos sobre otros. 150 % ÷ 4 da 37,5 %, que exagera lo que rindió por año.']
    ]
  },

  'general/presupuesto-50-30-20': {
    intro: [
      'La regla 50/30/20 divide tu ingreso neto en tres partes: 50 % para necesidades (alquiler, comida, servicios, transporte), 30 % para gustos y 20 % para ahorro o para pagar deudas.',
      'No es una ley fija. Si tus gastos fijos son más altos, podés ajustar los porcentajes, pero lo importante es que el ahorro no quede en cero.'
    ],
    ejemplo: 'Con un ingreso neto de $ 1.500.000, la regla sugiere $ 750.000 para necesidades, $ 450.000 para gustos y $ 300.000 para ahorro o deudas.',
    faq: [
      ['¿Qué cuenta como necesidad?', 'Lo que no podés dejar de pagar: vivienda, comida, servicios, transporte, salud y las cuotas mínimas de tus deudas.'],
      ['¿Y si mis necesidades superan el 50 %?', 'Pasa seguido. Bajá primero los gustos y tratá de mantener aunque sea un 10 % de ahorro.']
    ]
  },

  'general/tarjeta-pago-minimo': {
    intro: [
      'Pagar solo el mínimo de la tarjeta evita la mora, pero el resto de la deuda genera intereses muy altos, a los que además se les suma IVA.',
      'Esta calculadora simula mes a mes cuánto tardarías en cancelar la deuda pagando el mínimo y sin hacer compras nuevas.'
    ],
    ejemplo: 'Con un saldo de $ 500.000, una TNA del 80 % y un pago mínimo del 10 % del saldo, tardarías 79 meses en cancelarlo. Pagarías $ 1.783.951 en total, de los cuales $ 1.283.951 son intereses.',
    faq: [
      ['¿Qué pasa si pago el mínimo de la tarjeta?', 'No caés en mora, pero el saldo que queda paga intereses de financiación más IVA, y la deuda tarda mucho en bajar.'],
      ['¿Conviene refinanciar en cuotas?', 'A veces sí, si la tasa del plan de cuotas es menor que la de financiación. Compará el costo financiero total de cada opción.']
    ]
  },

  'general/fondo-emergencia': {
    intro: [
      'Un fondo de emergencia es plata guardada para imprevistos: perder el trabajo, un problema de salud o un arreglo urgente. Lo habitual es cubrir de 3 a 6 meses de gastos fijos.',
      'Si tus ingresos son variables o trabajás por tu cuenta, conviene apuntar a 6 meses o más. Guardalo en algo seguro y que puedas retirar rápido.'
    ],
    ejemplo: 'Con gastos fijos de $ 900.000 por mes, un fondo de 6 meses es de $ 5.400.000. Ahorrando $ 200.000 por mes, lo juntás en 27 meses.',
    faq: [
      ['¿Cuántos meses tiene que cubrir el fondo de emergencia?', 'Entre 3 y 6 meses de gastos fijos. Más si tus ingresos son inestables.'],
      ['¿Dónde conviene guardarlo?', 'En un lugar sin riesgo y que puedas retirar en el día, como una cuenta remunerada o un fondo money market.']
    ]
  },

  'general/libertad-financiera': {
    intro: [
      'La libertad financiera es tener un capital que genere lo suficiente para cubrir tus gastos sin trabajar. Una referencia muy usada es la regla del 4 %: si cada año retirás el 4 % del capital, en general no se agota.',
      'Con esa regla, necesitás juntar 25 veces tu gasto anual. La calculadora también estima cuántos años te faltan según lo que aportás y lo que rinde.'
    ],
    ejemplo: 'Para cubrir $ 1.000.000 por mes con una tasa de retiro del 4 %, necesitás $ 300.000.000. Si ya tenés $ 5.000.000, aportás $ 300.000 por mes y obtenés un 5 % real anual, llegarías en unos 31,6 años.',
    faq: [
      ['¿Qué es la regla del 4 %?', 'Es una referencia que surge de estudios sobre carteras de inversión: retirar el 4 % anual del capital, ajustado por inflación, suele alcanzar para unos 30 años.'],
      ['¿Qué es el rendimiento real?', 'Lo que rinde una inversión por encima de la inflación. Es el que importa para mantener tu poder de compra.']
    ]
  },

  'general/margen-ganancia': {
    intro: [
      'El margen y el markup se confunden seguido. El margen es la ganancia como porcentaje del precio de venta. El markup, o recargo, es la ganancia como porcentaje del costo.',
      'Con el mismo producto, el markup siempre da un porcentaje más alto que el margen.'
    ],
    ejemplo: 'Si algo te cuesta $ 6.000 y lo vendés a $ 10.000, ganás $ 4.000 por unidad. El margen es del 40 % (4.000 ÷ 10.000) y el markup del 66,67 % (4.000 ÷ 6.000).',
    faq: [
      ['¿Cuál es la diferencia entre margen y markup?', 'El margen se calcula sobre el precio de venta y el markup sobre el costo.'],
      ['¿Cómo calculo el precio para tener un margen determinado?', 'Dividí el costo por (1 − margen). Podés hacerlo con la calculadora de precio de venta.']
    ]
  },

  'general/precio-de-venta': {
    intro: [
      'Para ganar un porcentaje del precio de venta no alcanza con sumar ese porcentaje al costo. La cuenta correcta es dividir el costo por (1 − margen).',
      'Si al precio hay que agregarle un impuesto, como el IVA, se suma al final.'
    ],
    ejemplo: 'Si un producto te cuesta $ 6.000 y querés un margen del 30 %, el precio es $ 8.571,43 y ganás $ 2.571,43. Si solo sumaras el 30 % al costo, lo venderías a $ 7.800 y tu margen sería del 23 %.',
    faq: [
      ['¿Cómo calculo el precio de venta con un margen?', 'Precio = costo ÷ (1 − margen). Con un costo de 6.000 y un margen del 30 %: 6.000 ÷ 0,70 = 8.571,43.'],
      ['¿Por qué no sumo el porcentaje al costo?', 'Porque el margen se mide sobre el precio, no sobre el costo. Sumar el 30 % al costo deja un margen menor.']
    ]
  },

  'general/punto-de-equilibrio': {
    intro: [
      'El punto de equilibrio es la cantidad que tenés que vender para cubrir todos tus costos. Por debajo perdés plata; por encima empezás a ganar.',
      'Se calcula dividiendo los costos fijos por lo que te deja cada unidad después de pagar su costo variable (la contribución).'
    ],
    ejemplo: 'Con costos fijos de $ 1.500.000 por mes, un precio de $ 10.000 y un costo variable de $ 6.000, cada venta deja $ 4.000. Necesitás vender 375 unidades por mes, es decir, facturar $ 3.750.000.',
    faq: [
      ['¿Qué son los costos fijos?', 'Los que pagás vendas o no: alquiler, sueldos, servicios, abonos.'],
      ['¿Qué son los costos variables?', 'Los que crecen con cada unidad vendida: mercadería, envases, comisiones, envíos.']
    ]
  },

  'general/descuentos-sucesivos': {
    intro: [
      'Cuando se aplican dos descuentos seguidos, el segundo se calcula sobre el precio ya rebajado. Por eso un 20 % más un 10 % no es un 30 %.',
      'Esta calculadora te da el precio final y el descuento real total.'
    ],
    ejemplo: 'Un producto de $ 100.000 con un 20 % y después un 10 % de descuento queda en $ 72.000. El descuento real es del 28 %, no del 30 %.',
    faq: [
      ['¿Cómo se calculan dos descuentos seguidos?', 'Precio × (1 − primer descuento) × (1 − segundo descuento).'],
      ['¿Importa el orden de los descuentos?', 'No. 20 % y después 10 % da lo mismo que 10 % y después 20 %.']
    ]
  },

  'general/comision-ventas': {
    intro: [
      'Calculá tu comisión por ventas con un porcentaje fijo, y sumá un porcentaje extra sobre lo que vendas por encima del objetivo, si tu esquema lo tiene.'
    ],
    ejemplo: 'Con ventas por $ 5.000.000, una comisión del 5 % y un extra del 3 % sobre lo que supere un objetivo de $ 4.000.000, cobrás $ 250.000 de comisión base y $ 30.000 de extra. En total, $ 280.000.',
    faq: [
      ['¿La comisión tiene descuentos?', 'Si sos empleado, la comisión es parte del sueldo y lleva los mismos aportes.'],
      ['¿La comisión cuenta para el aguinaldo?', 'Sí, si es habitual forma parte de la remuneración que se usa para calcularlo.']
    ]
  },

  'general/tarifa-freelance': {
    intro: [
      'Para ponerle precio a tu hora como freelancer, partí de lo que querés ganar por mes. Sumale tus gastos de trabajo y los impuestos, y dividí por las horas que realmente vas a facturar.',
      'No todas tus horas son facturables: parte del tiempo se va en buscar clientes, administrar y aprender. Lo habitual es facturar entre el 50 % y el 70 % de las horas que trabajás.'
    ],
    ejemplo: 'Para quedarte con $ 1.500.000 por mes, con $ 200.000 de gastos, un 15 % de impuestos y 100 horas facturables, tu tarifa mínima es $ 20.000 por hora. Tenés que facturar $ 2.000.000 por mes.',
    faq: [
      ['¿Cuántas horas facturables pongo?', 'Contá solo las horas que le cobrás a un cliente. Con una jornada completa, suelen ser entre 80 y 120 por mes.'],
      ['¿Qué impuestos pongo si soy monotributista?', 'Dividí tu cuota mensual por lo que facturás por mes para obtener el porcentaje. La calculadora de monotributo te da la cuota.']
    ]
  },

  'general/recargo-tarjeta': {
    intro: [
      'Si cobrás con tarjeta, una billetera virtual o un link de pago, la plataforma te descuenta una comisión, y a esa comisión se le suma IVA.',
      'Para que te quede el monto que querés, no alcanza con sumar el porcentaje al precio: hay que dividir por (1 − comisión con IVA).'
    ],
    ejemplo: 'Si querés recibir $ 100.000 y la plataforma cobra un 6 % más IVA, tenés que cobrar $ 107.828. Te descuentan $ 7.828,34, así que el recargo a aplicar es del 7,83 %.',
    faq: [
      ['¿Por qué no alcanza con sumar el porcentaje?', 'Porque la comisión se calcula sobre el precio final, que ya incluye el recargo.'],
      ['¿Se le cobra IVA a la comisión?', 'Sí. Las comisiones de las plataformas de cobro llevan IVA, que en Argentina es del 21 %.']
    ]
  },

  'general/costo-unitario': {
    intro: [
      'El costo por unidad es lo que te cuesta realmente cada producto. Incluye materiales, mano de obra y una parte de los gastos fijos, como el alquiler o la luz.',
      'Es el punto de partida para poner un precio que te deje ganancia.'
    ],
    ejemplo: 'Si un lote de 120 unidades usa $ 300.000 en materiales, $ 200.000 en mano de obra y $ 100.000 de gastos fijos, el lote cuesta $ 600.000 y cada unidad $ 5.000.',
    faq: [
      ['¿Cómo reparto los gastos fijos?', 'Dividí los gastos fijos del mes por la cantidad de unidades que producís en el mes, o asignale a cada lote la parte que le corresponde.'],
      ['¿Y después cómo pongo el precio?', 'Usá la calculadora de precio de venta con el costo unitario y el margen que querés.']
    ]
  },

  'general/ganancia-por-venta': {
    intro: [
      'Si vendés online, del precio se van la comisión de la plataforma, el envío y los impuestos. Esta calculadora te muestra cuánto te queda de verdad.',
      'Sirve para revisar si un producto te conviene antes de publicarlo.'
    ],
    ejemplo: 'Un producto que vendés a $ 25.000 y te cuesta $ 12.000, con una comisión del 13 %, $ 2.000 de envío a tu cargo y un 3 % de impuestos, te deja $ 7.000. Tu margen real es del 28 %.',
    faq: [
      ['¿Qué impuestos pongo?', 'Los que se calculan sobre la venta, como Ingresos Brutos o las retenciones de la plataforma. Varían según tu provincia y tu situación.'],
      ['¿Cómo mejoro el margen?', 'Revisá el precio, negociá el costo del producto o el envío, y compará las comisiones de cada plataforma.']
    ]
  },

  'general/roas': {
    intro: [
      'El ROAS es el retorno de la inversión en publicidad: cuántos pesos vendiste por cada peso que pusiste en anuncios.',
      'Que el ROAS sea mayor a 1 no alcanza para ganar. Lo que importa es que la ganancia de cada venta supere lo que te costó conseguirla.'
    ],
    ejemplo: 'Si gastaste $ 200.000 en publicidad y vendiste $ 900.000 en 30 ventas, el ROAS es 4,5 y cada venta te costó $ 6.666,67. Con un margen del 35 %, te quedan $ 115.000 después de la publicidad. El ROAS mínimo para no perder es 2,86.',
    faq: [
      ['¿Qué es un buen ROAS?', 'Depende de tu margen. Con un margen del 35 %, necesitás al menos 2,86 para no perder plata.'],
      ['¿Cómo calculo el ROAS mínimo?', 'Dividí 1 por tu margen. Con un margen del 25 %, el mínimo es 4.']
    ]
  },

  'general/tasa-conversion': {
    intro: [
      'La tasa de conversión es el porcentaje de visitas o consultas que terminan en una venta. Te ayuda a saber cuánta gente tenés que atraer para llegar a tu objetivo.'
    ],
    ejemplo: 'Si tuviste 2.000 visitas y 40 ventas, tu tasa de conversión es del 2 %. Para llegar a 60 ventas necesitás 3.000 visitas.',
    faq: [
      ['¿Cuál es una tasa de conversión normal?', 'En tiendas online suele estar entre el 1 % y el 3 %, pero cambia mucho según el rubro y el precio.'],
      ['¿Cómo la mejoro?', 'Con mejores fotos y descripciones, precios claros, envío visible y un proceso de compra simple.']
    ]
  },

  'general/crecimiento-ventas': {
    intro: [
      'Si vendiste más pesos que el año pasado, no necesariamente vendiste más. Esta calculadora descuenta la inflación para mostrarte el crecimiento real.'
    ],
    ejemplo: 'Si pasaste de vender $ 3.000.000 a $ 3.900.000 y la inflación fue del 20 %, el crecimiento nominal es del 30 %, pero el real es del 8,33 %.',
    faq: [
      ['¿Cómo calculo el crecimiento real?', '(ventas nuevas ÷ ventas anteriores) ÷ (1 + inflación) − 1.'],
      ['¿Qué inflación uso?', 'La del mismo período que comparás. Para varios meses, usá la calculadora de inflación acumulada.']
    ]
  }
};
