/* Guías para las calculadoras más buscadas: explicación, ejemplo y preguntas frecuentes.
   El generador las agrega como texto fijo en cada página (lo lee Google) y como datos FAQPage.
   Los ejemplos usan los valores con los que abre cada calculadora: si cambiás esos valores
   o las cifras oficiales, revisá también el ejemplo. */
'use strict';

module.exports = {
  'ar/aguinaldo': {
    intro: [
      'El aguinaldo, o sueldo anual complementario (SAC), es un sueldo extra que se cobra en dos cuotas por año. Cada cuota equivale a la mitad del mejor sueldo bruto mensual del semestre. Si no trabajaste el semestre completo, cobrás la parte proporcional.',
      'La primera cuota corresponde a enero-junio y se paga hasta el 30 de junio. La segunda corresponde a julio-diciembre y se paga hasta el 18 de diciembre. El empleador tiene además hasta cuatro días hábiles de margen.'
    ],
    pasos: [
      'Buscá el sueldo bruto más alto que cobraste en el semestre (con horas extra y comisiones habituales).',
      'Dividilo por 2.',
      'Si trabajaste menos de 6 meses, multiplicá por los meses trabajados y dividí por 6.',
      'Al resultado se le descuentan los aportes: 11 % de jubilación, 3 % de PAMI y 3 % de obra social.'
    ],
    ejemplo: 'Con un mejor sueldo bruto de $ 1.500.000 y el semestre completo trabajado, el aguinaldo bruto es $ 750.000. Después de los aportes del 17 % ($ 127.500), cobrás $ 622.500 en mano, antes de una posible retención de Ganancias.',
    faq: [
      ['¿Cuándo se paga el aguinaldo?', 'La primera cuota hasta el 30 de junio y la segunda hasta el 18 de diciembre. La ley da al empleador hasta cuatro días hábiles más para pagarlo.'],
      ['¿El aguinaldo tiene descuentos?', 'Sí. Se le descuentan los mismos aportes que al sueldo: 11 % de jubilación, 3 % de PAMI y 3 % de obra social. Si pagás Ganancias, también puede tener retención.'],
      ['¿Me corresponde aguinaldo si trabajé pocos meses?', 'Sí, cobrás la parte proporcional al tiempo trabajado en el semestre. Si renunciás o te despiden, también te deben el aguinaldo proporcional.'],
      ['¿Qué sueldo se toma para calcularlo?', 'La mejor remuneración mensual bruta del semestre, incluyendo los conceptos habituales como horas extra, comisiones y adicionales.']
    ]
  },

  'ar/sueldo-neto': {
    intro: [
      'El sueldo neto, o "en mano", es lo que cobrás después de los descuentos de ley. El sueldo bruto es el que figura en el recibo antes de esos descuentos.',
      'A todos los empleados en relación de dependencia se les descuenta un 17 %: 11 % para la jubilación, 3 % para el PAMI y 3 % para la obra social. Si estás afiliado a un sindicato, se suma la cuota sindical. Si tu sueldo es alto, también hay retención de Ganancias.'
    ],
    pasos: [
      'Escribí tu sueldo bruto mensual.',
      'Si pagás cuota sindical, poné el porcentaje (suele estar entre 2 % y 3 %).',
      'Indicá si tenés cónyuge o hijos a cargo, porque bajan la retención de Ganancias.',
      'La calculadora te muestra cada descuento y lo que te queda en mano.'
    ],
    ejemplo: 'Con un sueldo bruto de $ 2.000.000 y sin cuota sindical, los descuentos son $ 220.000 de jubilación, $ 60.000 de PAMI y $ 60.000 de obra social. Con ese sueldo no hay retención de Ganancias, así que el sueldo en mano es $ 1.660.000.',
    faq: [
      ['¿Qué porcentaje se descuenta del sueldo bruto?', 'El 17 % en aportes (11 % jubilación, 3 % PAMI y 3 % obra social), más la cuota sindical si corresponde y Ganancias si tu sueldo supera el mínimo.'],
      ['¿Los aportes tienen tope?', 'Sí. Se calculan hasta la base imponible máxima que publica ANSES. Lo que ganes por encima de ese tope no tiene aportes.'],
      ['¿Cómo paso de sueldo neto a bruto?', 'Si no pagás Ganancias ni cuota sindical, dividí el neto por 0,83. Por ejemplo, $ 830.000 en mano equivalen a unos $ 1.000.000 brutos.'],
      ['¿Desde qué sueldo se paga Ganancias?', 'Depende de tus cargas de familia y se actualiza cada semestre. Podés verlo exacto en la calculadora de Ganancias de este sitio.']
    ]
  },

  'ar/monotributo': {
    intro: [
      'El monotributo es el régimen simplificado para personas que facturan montos chicos o medianos. Se paga una cuota fija por mes que incluye el impuesto integrado, el aporte jubilatorio (SIPA) y la obra social.',
      'La categoría va de la A a la K y depende de lo que facturaste en los últimos 12 meses. También cuentan la superficie del local, la energía que consumís y el alquiler que pagás. Cada febrero y cada agosto, hasta el día 5, tenés que revisar si te corresponde otra categoría: eso es la recategorización.'
    ],
    pasos: [
      'Escribí lo que facturaste en los últimos 12 meses, o tu promedio mensual.',
      'Elegí si prestás servicios o vendés cosas, porque el impuesto integrado cambia.',
      'La calculadora te dice tu categoría, la cuota mensual y cuánto margen te queda antes de pasar a la siguiente.'
    ],
    ejemplo: 'Si prestás servicios y facturaste $ 20.000.000 en el año, te corresponde la categoría C. La cuota mensual es $ 66.020,12: $ 18.246,86 de impuesto integrado, $ 22.078,71 de aporte jubilatorio y $ 25.694,55 de obra social. El tope de la categoría C es $ 24.670.494,31 por año.',
    faq: [
      ['¿Cuándo vence la cuota del monotributo?', 'El día 20 de cada mes. Si cae en fin de semana o feriado, pasa al día hábil siguiente.'],
      ['¿Cuándo hay que recategorizarse?', 'Dos veces por año, en febrero y en agosto, y el trámite se puede hacer hasta el día 5. Se miran los 12 meses anteriores: el año cerrado en diciembre para la de febrero, y el cerrado en junio para la de agosto. Si seguís en la misma categoría, no tenés que hacer nada.'],
      ['¿Qué pasa si me paso del tope de la categoría K?', 'Quedás excluido del monotributo y tenés que pasar al régimen general (autónomos, IVA y Ganancias). Conviene consultarlo con un contador.'],
      ['¿Si trabajo en relación de dependencia pago todo el monotributo?', 'No necesariamente. Si ya aportás como empleado, podés quedar exento del aporte jubilatorio y, en algunos casos, de la obra social.']
    ]
  },

  'ar/indemnizacion': {
    intro: [
      'Si te despiden sin causa, el empleador tiene que pagarte una indemnización por antigüedad, el preaviso (si no te avisó con tiempo) y lo proporcional de aguinaldo y vacaciones.',
      'La indemnización por antigüedad es un sueldo por cada año trabajado o fracción mayor a tres meses. Se toma la mejor remuneración mensual, normal y habitual del último año. Desde la Ley 27.802 de Modernización Laboral, esa base no incluye el aguinaldo, las vacaciones ni los premios que no se cobran todos los meses.'
    ],
    pasos: [
      'Poné la fecha en que entraste y la del despido.',
      'Escribí tu mejor sueldo bruto mensual del último año.',
      'Si conocés el tope de tu convenio, agregalo. Si no, dejalo en cero.',
      'La calculadora suma antigüedad, preaviso, aguinaldo y vacaciones proporcionales y los días trabajados del mes.'
    ],
    ejemplo: 'Una persona que entró el 1 de marzo de 2020, fue despedida el 21 de diciembre de 2026 y cobraba $ 1.500.000 tiene 6 años y 9 meses de antigüedad, que cuentan como 7 años: $ 10.500.000. Se suman 2 meses de preaviso ($ 3.000.000), el aguinaldo sobre el preaviso, el aguinaldo y las vacaciones proporcionales y los días trabajados del mes. En total son unos $ 16.836.842.',
    faq: [
      ['¿Cuánto preaviso corresponde?', 'Un mes si tenés menos de 5 años de antigüedad y dos meses si tenés 5 o más. Durante el período de prueba no corresponde preaviso.'],
      ['¿Cuánto es la indemnización mínima?', 'Nunca puede ser menor a un sueldo, aunque hayas trabajado menos de un año.'],
      ['¿Qué es el tope de convenio?', 'Es un máximo para la base de cálculo, igual a tres veces el salario promedio del convenio. Si se aplica, la base no puede bajar más de un 33 % respecto de tu sueldo real.'],
      ['¿Si renuncio cobro indemnización?', 'No. Si renunciás cobrás los días trabajados del mes y el aguinaldo y las vacaciones proporcionales. Para eso usá la calculadora de renuncia.'],
      ['¿Este cálculo es definitivo?', 'Es una estimación. La reforma laboral tiene planteos judiciales y cada caso puede tener multas o rubros extra, así que ante un despido real consultá con un abogado laboralista.']
    ]
  },

  'ar/iva': {
    intro: [
      'El IVA es el impuesto al valor agregado. En Argentina la alícuota general es 21 %. Hay una reducida de 10,5 % para algunos alimentos, la medicina prepaga, obras y bienes de capital, y una de 27 % para servicios como luz, gas y teléfono cuando los contrata una empresa.',
      'Con esta calculadora podés hacer las dos cuentas: sumarle el IVA a un precio neto o descubrir cuánto IVA hay dentro de un precio final.'
    ],
    pasos: [
      'Para sumar IVA: multiplicá el neto por 1,21 (o 1,105 o 1,27).',
      'Para sacar el IVA de un precio final: dividí el precio por 1,21 y obtenés el neto. La diferencia es el IVA.',
      'No restes el 21 % al precio final: da un número incorrecto.'
    ],
    ejemplo: 'Un producto de $ 100.000 netos, con IVA del 21 %, cuesta $ 121.000. Al revés, si un ticket dice $ 121.000 con IVA incluido, el neto es $ 100.000 y el IVA es $ 21.000.',
    faq: [
      ['¿Cómo saco el IVA de un precio final?', 'Dividí el precio final por 1,21. Por ejemplo, $ 121.000 ÷ 1,21 = $ 100.000 netos, y el IVA es $ 21.000.'],
      ['¿Por qué no se puede restar el 21 %?', 'Porque el 21 % se calcula sobre el neto, no sobre el total. Restar el 21 % de $ 121.000 da $ 95.590, que es menos que el neto real.'],
      ['¿Qué productos tienen IVA del 10,5 %?', 'Entre otros, algunos alimentos como la carne, frutas y verduras, la medicina prepaga, ciertas obras y los bienes de capital.'],
      ['¿Los monotributistas cobran IVA?', 'No. El monotributista emite factura C, que no discrimina IVA, porque el impuesto ya está incluido en su cuota mensual.']
    ]
  },

  'ar/ganancias': {
    intro: [
      'El impuesto a las Ganancias de los empleados se calcula sobre el sueldo anual, después de restar los aportes y las deducciones personales. Si lo que queda es positivo, se le aplica una escala progresiva que va del 5 % al 35 %.',
      'Las deducciones incluyen el mínimo no imponible, la deducción especial para empleados y las cargas de familia (cónyuge e hijos). ARCA las actualiza cada semestre, así que lo que te retienen puede cambiar de un mes a otro.'
    ],
    pasos: [
      'Escribí tu sueldo bruto mensual.',
      'Indicá si tenés cónyuge e hijos a cargo.',
      'La calculadora toma 13 sueldos (12 más el aguinaldo), resta aportes y deducciones y aplica la escala del artículo 94.'
    ],
    ejemplo: 'Con un sueldo bruto de $ 4.000.000 y sin cargas de familia, el bruto anual es $ 52.000.000. Después de restar $ 8.840.000 de aportes y $ 34.914.094 de deducciones personales, quedan $ 8.245.906 sujetos al impuesto. El impuesto anual es de unos $ 792.865, cerca de $ 66.072 por mes, y el tramo de la escala es el 15 %.',
    faq: [
      ['¿Desde qué sueldo se paga Ganancias en 2026?', 'Para un empleado soltero y sin hijos, a partir de un bruto mensual de alrededor de $ 3.236.000. Con cónyuge o hijos a cargo, el umbral es más alto.'],
      ['¿Qué gastos puedo deducir?', 'Además de las deducciones personales, podés deducir con límites el alquiler de tu vivienda, la prepaga, los intereses de un crédito hipotecario, el servicio doméstico y donaciones, entre otros. Se cargan en el formulario SIRADIG.'],
      ['¿El aguinaldo paga Ganancias?', 'Sí, el aguinaldo forma parte del ingreso anual y se considera en el cálculo del impuesto.'],
      ['¿Por qué me retienen distinto cada mes?', 'Porque el empleador ajusta la retención según lo acumulado en el año y según las deducciones que actualiza ARCA cada semestre.']
    ]
  },

  'ar/vacaciones': {
    intro: [
      'Los días de vacaciones dependen de tu antigüedad al 31 de diciembre: 14 días corridos hasta 5 años, 21 días de 5 a 10 años, 28 días de 10 a 20 años y 35 días con más de 20 años.',
      'Las vacaciones se pagan antes de empezar a tomarlas. Cada día de vacaciones vale el sueldo dividido 25, no dividido 30. Por eso en el mes de vacaciones cobrás un poco más: es el plus vacacional.'
    ],
    pasos: [
      'Escribí tu sueldo bruto mensual.',
      'Poné tus años de antigüedad.',
      'La calculadora te dice cuántos días te tocan, cuánto vale cada uno y cuánto cobrás de más frente a días comunes.'
    ],
    ejemplo: 'Con un sueldo de $ 1.200.000 y 3 años de antigüedad te corresponden 14 días. Cada día vale $ 48.000 (sueldo ÷ 25), así que cobrás $ 672.000 por las vacaciones, $ 112.000 más que por 14 días comunes.',
    faq: [
      ['¿Cuántos días de vacaciones me corresponden?', '14 días hasta 5 años de antigüedad, 21 de 5 a 10 años, 28 de 10 a 20 años y 35 con más de 20 años.'],
      ['¿Qué pasa si trabajé menos de seis meses?', 'Te corresponde un día de vacaciones cada 20 días trabajados.'],
      ['¿Cuándo me tienen que pagar las vacaciones?', 'Antes de que empiecen. El pago se hace al inicio del período de vacaciones.'],
      ['¿Por qué se divide por 25?', 'Lo establece la Ley de Contrato de Trabajo para que el día de vacaciones valga más que un día común.']
    ]
  },

  'ar/jubilacion': {
    intro: [
      'La jubilación ordinaria de ANSES se pide con 60 años las mujeres y 65 los varones, y con al menos 30 años de aportes.',
      'El haber se arma con la Prestación Básica Universal (PBU), que es igual para todos, más un 1,5 % del sueldo promedio por cada año de aportes, hasta 35 años. El resultado nunca puede ser menor al haber mínimo ni mayor al máximo, que se actualizan todos los meses por inflación.'
    ],
    pasos: [
      'Elegí si sos mujer o varón y poné tu edad.',
      'Escribí los años de aportes que tenés hoy.',
      'Poné tu sueldo bruto promedio.',
      'La calculadora estima cuándo te jubilás y cuánto cobrarías con los valores vigentes.'
    ],
    ejemplo: 'Una mujer de 55 años con 25 años de aportes y un sueldo de $ 1.500.000 se jubilaría a los 60, con 30 años de aportes. Le corresponde la PBU ($ 207.591) más $ 675.000 por sus años de aporte, unos $ 882.591 por mes con los valores de diciembre de 2026.',
    faq: [
      ['¿A qué edad me puedo jubilar?', 'Las mujeres a los 60 años y los varones a los 65, con 30 años de aportes en ambos casos.'],
      ['¿Cuánto es la jubilación mínima?', 'En diciembre de 2026 el haber mínimo es $ 453.796,70, y quienes cobran el mínimo reciben además un bono de $ 70.000.'],
      ['¿Qué pasa si no tengo 30 años de aportes?', 'Podés completar los años con una moratoria, si está vigente, o pedir la Pensión Universal para el Adulto Mayor (PUAM) a partir de los 65 años.'],
      ['¿Cómo se calcula el sueldo promedio?', 'ANSES usa el promedio de los últimos 120 sueldos actualizados. Por eso el resultado real puede ser distinto al de esta estimación.']
    ]
  },

  'ar/horas-extra': {
    intro: [
      'Las horas extra son las que trabajás por encima de tu jornada. En días hábiles se pagan con un recargo del 50 %. Los sábados después de las 13, los domingos y los feriados se pagan con un recargo del 100 %.',
      'Primero hay que saber cuánto vale tu hora normal: se divide el sueldo mensual por las horas que trabajás por mes. Muchos convenios usan 200 horas para una jornada de 48 horas semanales.'
    ],
    pasos: [
      'Escribí tu sueldo bruto mensual y las horas que trabajás por mes.',
      'Poné cuántas horas extra hiciste al 50 % y cuántas al 100 %.',
      'La calculadora te dice el valor de cada hora y cuánto te tienen que pagar.'
    ],
    ejemplo: 'Con un sueldo de $ 1.200.000 y 200 horas por mes, tu hora vale $ 6.000. La hora al 50 % vale $ 9.000 y la hora al 100 % vale $ 12.000. Con 10 horas al 50 % y 4 al 100 % te corresponden $ 138.000 más, y el sueldo del mes queda en $ 1.338.000.',
    faq: [
      ['¿Cuánto se paga la hora extra?', 'Un 50 % más que la hora normal en días hábiles y un 100 % más los sábados después de las 13, los domingos y los feriados.'],
      ['¿Cuántas horas extra se pueden hacer?', 'La normativa fija un máximo de 3 horas por día, 30 por mes y 200 por año, salvo excepciones de cada actividad.'],
      ['¿Las horas extra tienen descuentos?', 'Sí, llevan los mismos aportes que el sueldo y cuentan para el aguinaldo si son habituales.']
    ]
  },

  'general/plazo-fijo': {
    intro: [
      'Un plazo fijo te paga un interés por dejar tu plata en el banco durante un tiempo. El banco informa la TNA (tasa nominal anual). Para saber cuánto ganás en tu plazo, se usa la parte proporcional a los días.',
      'El plazo mínimo de un plazo fijo tradicional es de 30 días. Al vencimiento cobrás el capital más los intereses. Si renovás todo, incluidos los intereses, el rendimiento crece: eso lo muestra la TEA (tasa efectiva anual).'
    ],
    pasos: [
      'Escribí cuánto querés invertir.',
      'Poné la TNA que te ofrece el banco.',
      'Elegí los días del plazo.',
      'La calculadora te muestra la ganancia, el total y la TEA.'
    ],
    ejemplo: 'Si ponés $ 1.000.000 a 30 días con una TNA del 30 %, ganás $ 24.657,53 y al vencimiento cobrás $ 1.024.657,53. Si renovaras todo cada mes durante un año, la tasa efectiva sería del 34,5 %.',
    faq: [
      ['¿Cómo se calcula el interés de un plazo fijo?', 'Capital × TNA × días ÷ 365. Por ejemplo, $ 1.000.000 × 0,30 × 30 ÷ 365 = $ 24.657,53.'],
      ['¿Qué diferencia hay entre TNA y TEA?', 'La TNA es la tasa nominal que informa el banco. La TEA muestra lo que ganarías en un año si reinvirtieras los intereses en cada renovación.'],
      ['¿Conviene un plazo fijo contra la inflación?', 'Depende de si la tasa mensual le gana a la inflación del mes. Podés compararlo con la calculadora de inflación acumulada.']
    ]
  },

  'general/prestamo': {
    intro: [
      'Esta calculadora usa el sistema francés, el más común en préstamos personales: pagás todos los meses la misma cuota, que mezcla capital e intereses. Al principio la cuota tiene más interés y al final, más capital.',
      'Para comparar préstamos, mirá el costo total. La TNA sola no alcanza: también importan la cantidad de cuotas, los gastos y los seguros, que se reflejan en el CFT (costo financiero total) que el banco tiene que informar.'
    ],
    pasos: [
      'Escribí el monto que pedís.',
      'Poné la TNA del préstamo.',
      'Elegí la cantidad de cuotas mensuales.',
      'La calculadora te muestra la cuota, el total a devolver y cuánto pagás de intereses.'
    ],
    ejemplo: 'Un préstamo de $ 3.000.000 a 24 cuotas con una TNA del 50 % tiene una cuota de $ 200.132. En total devolvés $ 4.803.176, de los cuales $ 1.803.176 son intereses.',
    faq: [
      ['¿Qué es el sistema francés?', 'Es el sistema de cuota fija: todos los meses pagás lo mismo. La parte de intereses baja y la de capital sube a medida que avanzás.'],
      ['¿Qué es el CFT?', 'El costo financiero total. Suma la tasa de interés, los impuestos, los seguros y los gastos. Es el mejor número para comparar préstamos.'],
      ['¿Conviene pagar en cuotas o de contado?', 'Depende de la tasa y de la inflación. Podés compararlo con la calculadora de cuotas o contado.']
    ]
  },

  'general/interes-compuesto': {
    intro: [
      'El interés compuesto es ganar intereses sobre los intereses que ya ganaste. Si reinvertís lo que rinde tu dinero, cada año el crecimiento es mayor que el anterior.',
      'Esta calculadora suma también un aporte mensual, para ver cuánto podés juntar si ahorrás todos los meses durante varios años.'
    ],
    pasos: [
      'Escribí el capital con el que empezás.',
      'Poné cuánto vas a sumar por mes.',
      'Elegí la tasa anual y la cantidad de años.'
    ],
    ejemplo: 'Si empezás con $ 500.000, sumás $ 100.000 por mes y conseguís un 30 % anual, en 5 años tenés unos $ 15.799.054. Vos pusiste $ 6.500.000 y el resto, $ 9.299.054, son intereses.',
    faq: [
      ['¿Cuál es la fórmula del interés compuesto?', 'Capital final = capital inicial × (1 + tasa) elevado a la cantidad de períodos. Con aportes mensuales se suma cada aporte con su propio interés.'],
      ['¿Qué diferencia hay con el interés simple?', 'En el interés simple los intereses no se reinvierten, así que siempre ganás lo mismo por período. En el compuesto, la ganancia crece con el tiempo.'],
      ['¿Hay que descontar la inflación?', 'Sí. Para saber si tu dinero creció de verdad, compará la tasa con la inflación del mismo período.']
    ]
  },

  'general/imc': {
    intro: [
      'El índice de masa corporal (IMC) relaciona tu peso con tu altura. Se calcula dividiendo el peso en kilos por la altura en metros elevada al cuadrado.',
      'La Organización Mundial de la Salud usa estos rangos en adultos: menos de 18,5 es bajo peso, de 18,5 a 24,9 es peso normal, de 25 a 29,9 es sobrepeso y 30 o más es obesidad.'
    ],
    pasos: [
      'Escribí tu peso en kilos.',
      'Escribí tu altura en centímetros.',
      'La calculadora te dice tu IMC, el rango y el peso normal para tu altura.'
    ],
    ejemplo: 'Una persona de 70 kg y 1,70 m tiene un IMC de 24,2 (70 ÷ 1,70²), dentro del peso normal. Para esa altura, el peso normal va de 53,5 a 72 kg.',
    faq: [
      ['¿Cómo se calcula el IMC?', 'Peso en kilos dividido por la altura en metros al cuadrado. Por ejemplo, 70 ÷ (1,70 × 1,70) = 24,2.'],
      ['¿El IMC sirve para todos?', 'No del todo. No distingue músculo de grasa y no se usa igual en niños, embarazadas o deportistas. Es una referencia general.'],
      ['¿Qué hago si mi IMC está fuera del rango normal?', 'Consultalo con un médico o nutricionista, que puede evaluar tu caso con más datos.']
    ]
  },

  'general/inflacion-acumulada': {
    intro: [
      'La inflación acumulada no es la suma de las inflaciones mensuales. Cada mes los precios suben sobre los precios del mes anterior, así que los porcentajes se multiplican.',
      'Por eso la inflación de un año siempre es mayor que la suma de los doce meses. Esta calculadora hace la cuenta bien y te muestra la diferencia.'
    ],
    pasos: [
      'Escribí la inflación mensual promedio.',
      'Elegí la cantidad de meses.',
      'La calculadora multiplica los meses y te da la inflación acumulada.'
    ],
    ejemplo: 'Con una inflación del 2,5 % por mes durante 12 meses, la inflación acumulada es 34,5 %, no 30 %. La cuenta es 1,025 elevado a la 12, menos 1.',
    faq: [
      ['¿Cómo se calcula la inflación acumulada?', 'Se multiplican los factores de cada mes: (1 + inflación del mes 1) × (1 + mes 2) × … y al final se resta 1.'],
      ['¿Por qué no se pueden sumar las inflaciones?', 'Porque cada aumento se aplica sobre precios que ya habían subido. Sumarlas da un número menor al real.'],
      ['¿Dónde veo la inflación oficial?', 'El INDEC publica el índice de precios al consumidor (IPC) todos los meses.']
    ]
  },

  'general/aumento-alquiler': {
    intro: [
      'Esta calculadora te dice cuánto vas a pagar de alquiler después de un aumento, a partir del alquiler actual y del porcentaje de ajuste.',
      'El porcentaje depende de lo que diga tu contrato: puede ajustar por un índice, como el IPC, o por un porcentaje fijo, y cada cierta cantidad de meses.'
    ],
    pasos: [
      'Escribí el alquiler que pagás hoy.',
      'Poné el porcentaje de aumento que corresponde según tu contrato.',
      'La calculadora te muestra el nuevo alquiler y cuánto sube por mes.'
    ],
    ejemplo: 'Si pagás $ 600.000 y te corresponde un ajuste del 15 %, el nuevo alquiler es $ 690.000: $ 90.000 más por mes.',
    faq: [
      ['¿Cada cuánto aumenta el alquiler?', 'Lo define tu contrato. Revisá la cláusula de ajuste: ahí figura el índice y la frecuencia.'],
      ['¿Cómo sé qué porcentaje me toca si ajusta por IPC?', 'En Argentina, la calculadora de alquileres e inflación busca los índices y te da el porcentaje. Para otro país, sacalo con la de inflación acumulada.']
    ]
  }
};

Object.assign(module.exports, require('./guias-dinero.js'), require('./guias-varios.js'), require('./guias-mercadopago.js'), require('./guias-bolivia.js'), require('./guia-donde-rinde.js'));

/* Descripciones para Google cuando la de la calculadora queda muy corta o muy larga (ideal: 70 a 160 caracteres). */
const META = {
  'ar/indemnizacion': 'Calculá tu indemnización por despido sin causa en Argentina: antigüedad, preaviso, aguinaldo y vacaciones proporcionales, con la Ley 27.802.',
  'general/anio-bisiesto': 'Averiguá si un año es bisiesto, cuántos días tiene y cuáles son los próximos años bisiestos. Con la regla explicada y ejemplos.',
  'general/area-rectangulo': 'Calculá el área, el perímetro y la diagonal de un rectángulo o cuadrado. Ideal para saber los metros cuadrados de un ambiente o terreno.',
  'general/longitud': 'Convertí pulgadas a centímetros, pies a metros, millas a kilómetros y más. Conversor de longitud gratis con todas las equivalencias.',
  'general/potencia': 'Convertí HP a kW, CV a vatios y frigorías a BTU. Conversor de potencia gratis con todas las equivalencias.',
  'general/presion': 'Convertí PSI a bar, atmósferas y kilopascales, por ejemplo para inflar las cubiertas del auto. Conversor de presión gratis.',
  'general/regla-de-tres': 'Resolvé una regla de tres simple, directa o inversa, en segundos. Con la fórmula explicada y ejemplos paso a paso.',
  'general/semanas-y-meses': 'Convertí días a semanas, meses y años, o al revés. También segundos, minutos y horas. Conversor de tiempo gratis.',
  'general/superficie': 'Convertí hectáreas a metros cuadrados, acres y pies cuadrados. Conversor de superficie gratis para terrenos y campos.',
  'general/volumen-cilindro': 'Calculá el volumen de un cilindro en metros cúbicos y litros, por ejemplo un tanque de agua, una maceta o un caño.',
  'general/volumen-esfera': 'Calculá el volumen y la superficie de una esfera a partir del radio. Con la fórmula explicada y un ejemplo.',
  'general/ovulacion': 'Calculá tus días fértiles, el día de ovulación estimado y la fecha de tu próxima menstruación según tu ciclo.'
};
for (const k in META) if (module.exports[k]) module.exports[k].meta = META[k];
