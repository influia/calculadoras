/* Guías de las calculadoras nacionales de Bolivia. Mismo formato que guias.js.
   Los ejemplos usan los valores con los que abre cada calculadora (salvo finiquito y renuncia,
   que abren con la fecha de hoy): si cambian las cifras oficiales, revisalos. */
'use strict';

module.exports = {
  'bo/iva': {
    meta: 'Calculá el IVA del 13 % en Bolivia: cuánto impuesto tiene una factura o qué precio cobrar para cubrirlo. Con la fórmula y un ejemplo.',
    intro: [
      'En Bolivia el IVA es del 13 % y se calcula “por dentro”: el impuesto ya forma parte del precio que figura en la factura. No es un recargo que se suma al final, como en otros países.',
      'Por eso sumar el 13 % a tu precio no alcanza. Para que te quede lo que querés hay que dividir por 0,87, y el aumento real es del 14,94 %.'
    ],
    pasos: ['Escribí el monto.', 'Elegí si querés ver el IVA de una factura o agregarlo a un precio.', 'Para quitarlo, la calculadora toma el 13 % del total. Para agregarlo, divide el precio por 0,87.'],
    ejemplo: 'Una factura de Bs 1.000 tiene Bs 130 de IVA y Bs 870 de precio neto. Al revés, para que te queden Bs 1.000 netos hay que facturar Bs 1.149,43.',
    faq: [
      ['¿Por qué se habla de 13 % y de 14,94 %?', 'Son el mismo impuesto. El 13 % se mide sobre el total de la factura. El 14,94 % se mide sobre el precio sin IVA y se llama tasa efectiva.'],
      ['¿Puedo descontar el IVA de mis compras?', 'Sí, si estás en el régimen general y la compra tiene factura y es de tu actividad. Ese 13 % es tu crédito fiscal.'],
      ['¿El Régimen Simplificado cobra IVA?', 'No. Paga una cuota fija cada dos meses y no emite facturas.']
    ]
  },
  'bo/impuestos-factura': {
    meta: '¿Cuánto te queda de una factura en Bolivia? Calculá el IVA del 13 % y el IT del 3 %, con el descuento por tus compras con factura.',
    intro: [
      'Cada factura del régimen general paga dos impuestos por mes: el IVA (13 %) y el Impuesto a las Transacciones o IT (3 %). Los dos se calculan sobre el total facturado.',
      'Del IVA podés descontar el 13 % de tus compras con factura. Del IT no: se paga completo, aunque no hayas tenido ganancia.'
    ],
    pasos: ['Escribí lo que facturás o lo que querés que te quede.', 'Sumá las compras con factura del mismo mes.', 'Mirá cuánto va a cada impuesto y cuánto te queda.'],
    ejemplo: 'Si facturás Bs 5.000 y no tenés compras, pagás Bs 650 de IVA y Bs 150 de IT. Te quedan Bs 4.200.',
    faq: [
      ['¿Qué impuesto falta?', 'El impuesto a las utilidades (IUE), del 25 % sobre la ganancia del año. Los profesionales independientes tienen además reglas propias de RC-IVA. No están en esta cuenta.'],
      ['¿El IUE se puede descontar del IT?', 'Sí. El IUE que pagaste se puede usar a cuenta del IT de los meses siguientes, hasta agotarlo.'],
      ['¿Qué pasa si mis compras superan a mis ventas?', 'No pagás IVA ese mes y el saldo queda a favor para el mes siguiente. El IT se paga igual.'],
      ['¿Cuándo se declara?', 'Todos los meses. La fecha depende del último dígito de tu NIT.']
    ]
  },
  'bo/regimen-simplificado': {
    meta: 'Categorías y cuotas del Régimen Tributario Simplificado de Bolivia en 2026. Escribí tu capital y tus ventas y mirá cuánto pagás cada dos meses.',
    intro: [
      'El Régimen Tributario Simplificado (RTS) es para comerciantes minoristas, artesanos y vivanderos con negocios chicos. En lugar de IVA, IT y utilidades, pagan una sola cuota fija cada dos meses.',
      'Hay seis categorías según el capital, de Bs 47 a Bs 350 por bimestre. Para quedarte en el régimen también tenés que respetar un tope de ventas y de precio por unidad.'
    ],
    pasos: ['Elegí tu actividad.', 'Sumá tu capital: mercadería, muebles, herramientas y equipos.', 'Escribí tus ventas del año y el precio de lo más caro que vendés.', 'Mirá tu categoría y tu cuota.'],
    ejemplo: 'Un comerciante con Bs 20.000 de capital y Bs 120.000 de ventas al año está en la categoría 3. Paga Bs 147 cada dos meses, Bs 882 al año.',
    faq: [
      ['¿Cuándo se paga?', 'Hasta el día 10 de marzo, mayo, julio, septiembre, noviembre y enero. Cada pago corresponde a los dos meses anteriores.'],
      ['¿Puedo dar factura?', 'No. Si tus clientes te piden factura, necesitás pasar al régimen general.'],
      ['¿Qué pasa si mi capital es menor a Bs 12.001?', 'No hace falta que te inscribas, siempre que tampoco superes las ventas anuales permitidas.'],
      ['¿En Cobija se paga lo mismo?', 'No. En la zona franca de Cobija se paga el 40 % de la cuota. Hay una calculadora aparte en la página de Pando.']
    ]
  },
  'bo/rc-iva': {
    meta: 'Calculá el RC-IVA de tu sueldo en Bolivia y cuántas facturas necesitás presentar para no pagarlo. Con el salario mínimo de 2026.',
    intro: [
      'El RC-IVA es el impuesto del 13 % que pagan los sueldos más altos. Se aplica sobre lo que queda después de restar tus aportes y dos salarios mínimos, que hoy son Bs 6.600.',
      'La buena noticia es que se puede bajar hasta cero presentando facturas de tus compras. También se descuenta, sin hacer nada, el 13 % de un salario mínimo.'
    ],
    pasos: ['Escribí tu total ganado del mes.', 'Sumá las facturas que tenés a tu nombre y con tu cédula.', 'Mirá cuánto te retienen y cuánto te falta en facturas.'],
    ejemplo: 'Con Bs 15.000 de total ganado y sin facturas te retienen Bs 412,17. Para no pagar nada tenés que presentar facturas por Bs 3.170,50.',
    faq: [
      ['¿Desde qué sueldo se paga?', 'Desde un total ganado de unos Bs 11.340 por mes, con el salario mínimo de Bs 3.300.'],
      ['¿Qué facturas sirven?', 'Las que están a tu nombre, con tu número de documento, y tienen hasta 120 días de antigüedad.'],
      ['¿Cómo las presento?', 'En el Formulario 110, por internet, entre el 1 y el 20 de cada mes.'],
      ['¿Qué pasa si presento de más?', 'El saldo queda a tu favor y se usa en los meses siguientes.']
    ]
  },
  'bo/retenciones': {
    meta: 'Calculadora de retenciones en Bolivia para pagos sin factura: 16 % en servicios y alquileres, 8 % en compras de bienes.',
    intro: [
      'Cuando una empresa le paga a alguien que no da factura, tiene que retener impuestos y depositarlos. Por servicios y alquileres retiene el 16 % (13 % de RC-IVA y 3 % de IT). Por compra de bienes, el 8 % (5 % de IUE y 3 % de IT).',
      'Antes de aceptar un trabajo conviene aclarar si el monto es antes o después de la retención. La diferencia es grande.'
    ],
    pasos: ['Escribí el monto acordado.', 'Elegí si es un servicio, un bien o un alquiler.', 'Indicá si ese monto es el total o lo que se recibe en mano.'],
    ejemplo: 'Por un servicio de Bs 3.000 sin factura se retienen Bs 480 y se reciben Bs 2.520. Para recibir Bs 3.000 en mano, el pago total tiene que ser de Bs 3.571,43.',
    faq: [
      ['¿Quién paga la retención?', 'La descuenta y la deposita quien paga. En la práctica sale de lo que recibe la otra persona, salvo que acuerden un monto en mano.'],
      ['¿Por qué otras páginas dicen 15,5 %?', 'Era la tasa anterior para servicios: 12,5 % de IUE más 3 % de IT. Desde la Ley 1448 se retiene RC-IVA, y el total es del 16 %.'],
      ['¿Me conviene emitir factura?', 'Si trabajás seguido con empresas, suele convenir: podés descontar el IVA de tus compras y conseguís más clientes.']
    ]
  },
  'bo/impuesto-vehiculo': {
    meta: 'Estimá el impuesto anual de tu vehículo en Bolivia según su valor y su modelo, con la rebaja por antigüedad y el descuento por pronto pago.',
    intro: [
      'Todos los vehículos registrados pagan un impuesto anual a la alcaldía donde están radicados. Se calcula sobre una base que baja un 20 % por cada año de antigüedad, no sobre el precio al que lo comprarías hoy.',
      'A esa base se le aplica una escala que va del 1,5 % al 5 %. Los vehículos de transporte público autorizado pagan la mitad.'
    ],
    pasos: ['Escribí el valor que tenía el vehículo cuando era nuevo.', 'Poné el año del modelo y la gestión que vas a pagar.', 'Mirá el impuesto estimado y compará con lo que figura en el RUAT.'],
    ejemplo: 'Un auto modelo 2018 que nuevo valía Bs 150.000 tiene una base de Bs 31.457,28 en la gestión 2025. El impuesto ronda los Bs 471,86.',
    faq: [
      ['¿Por qué el monto del RUAT es distinto?', 'Porque el valor de cada vehículo sale de tablas oficiales según marca, clase y cilindrada, y la escala se actualiza cada año. Usamos la escala nacional de la gestión 2024: es una estimación.'],
      ['¿Cuándo se paga?', 'Cada alcaldía fija la fecha. Al principio suele haber un 10 % de descuento.'],
      ['¿Qué pasa si no pago?', 'Se acumulan multas e intereses, y no vas a poder transferir el vehículo hasta ponerte al día.']
    ]
  },
  'bo/transferencia-vehiculo': {
    meta: 'Cuánto cuesta transferir un auto usado en Bolivia: el impuesto del 3 % y los gastos de notaría y trámites.',
    intro: [
      'Al comprar un vehículo usado hay que pagar el impuesto municipal a las transferencias, que es el 3 %. Se calcula sobre el precio de venta o sobre la base del impuesto anual, lo que sea más alto.',
      'También hay gastos de notaría y de registro. Cambian según el lugar, así que pedí el presupuesto antes de cerrar el trato.'
    ],
    pasos: ['Escribí el precio de venta.', 'Si la sabés, copiá la base de la boleta del impuesto anual.', 'Sumá los trámites que te presupuestaron.'],
    ejemplo: 'Por un auto de Bs 60.000 el impuesto es de Bs 1.800.',
    faq: [
      ['¿Quién paga la transferencia, el comprador o el vendedor?', 'Se puede acordar. Dejalo escrito en la minuta para evitar problemas.'],
      ['¿Qué reviso antes de comprar?', 'Que no deba impuestos anuales ni multas, que no tenga gravámenes y que los números de motor y chasis coincidan con los papeles.'],
      ['¿Sirve quedarse solo con el poder?', 'No es lo mismo que transferir: el vehículo sigue a nombre del dueño anterior, con sus deudas y problemas legales.']
    ]
  },
  'bo/compra-casa': {
    meta: 'Calculá los gastos de comprar una casa o un departamento en Bolivia: impuesto del 3 %, Derechos Reales, notaría y trámites.',
    intro: [
      'El precio no es lo único que pagás al comprar un inmueble. Hay que sumar el 3 % de impuesto a la transferencia, la inscripción en Derechos Reales y los honorarios de abogado y notaría.',
      'En total suele rondar el 4 % del precio, sin contar la comisión de una inmobiliaria.'
    ],
    pasos: ['Escribí el precio acordado.', 'Si lo tenés, sumá el valor catastral que figura en la boleta del impuesto anual.', 'Ajustá los trámites y la comisión según lo que te presupuesten.'],
    ejemplo: 'Por una casa de Bs 700.000 pagás Bs 21.000 de impuesto, Bs 3.500 de Derechos Reales y unos Bs 1.500 de trámites: Bs 26.000 en total.',
    faq: [
      ['¿Por qué es importante inscribir en Derechos Reales?', 'Porque sin la inscripción la compra no vale frente a otras personas. El folio real es la prueba de que sos el dueño.'],
      ['¿Qué pido antes de firmar?', 'El folio real actualizado, los impuestos de los últimos años pagados, el certificado catastral y el certificado de que no tiene hipotecas ni otros gravámenes.'],
      ['¿Y si compro con crédito?', 'El banco suma el avalúo, los seguros y la inscripción de la hipoteca. Para la cuota, usá la calculadora de crédito de vivienda social.']
    ]
  },
  'bo/sueldo-liquido': {
    meta: 'Calculá tu sueldo líquido en Bolivia: de total ganado a líquido pagable, con el 12,71 % de aportes, bono de antigüedad y RC-IVA.',
    intro: [
      'El líquido pagable es lo que cobrás en mano. Al total ganado se le descuenta el 12,71 % para la Gestora y, en los sueldos altos, el RC-IVA y el Aporte Nacional Solidario.',
      'El seguro de salud no te lo descuentan: lo paga el empleador.'
    ],
    pasos: ['Escribí tu sueldo básico.', 'Sumá tus años de antigüedad y otros ingresos del mes.', 'Si tu sueldo paga RC-IVA, cargá tus facturas.', 'Mirá cada descuento por separado y compará con tu boleta.'],
    ejemplo: 'Con un sueldo de Bs 5.000 y sin antigüedad te descuentan Bs 635,50 de aportes y no pagás RC-IVA. Te quedan Bs 4.364,50.',
    faq: [
      ['¿Qué es el 12,71 %?', 'Es la suma de 10 % para tu cuenta de vejez, 1,71 % de riesgo común, 0,5 % de comisión de la Gestora y 0,5 % de aporte solidario.'],
      ['¿Cuánto es el salario mínimo?', 'Bs 3.300 por mes desde enero de 2026. Con los descuentos quedan Bs 2.880,57 en mano.'],
      ['¿Por qué mi boleta dice otro monto?', 'Puede haber anticipos, préstamos, cuotas sindicales, faltas o un bono calculado sobre otra base.']
    ]
  },
  'bo/aguinaldo': {
    meta: 'Calculá tu aguinaldo de Navidad en Bolivia, completo o por duodécimas. Cuándo se paga, quién lo cobra y qué pasa si se atrasan.',
    intro: [
      'El aguinaldo es un sueldo extra que se paga hasta el 20 de diciembre. Se calcula con el promedio del total ganado de los últimos tres meses.',
      'Si no trabajaste todo el año cobrás duodécimas: una parte por cada mes y día trabajado. Hace falta haber trabajado al menos tres meses.'
    ],
    pasos: ['Escribí el total ganado de tus últimos tres meses.', 'Indicá cuántos meses y días trabajaste en el año.', 'La calculadora saca el promedio y lo multiplica por el tiempo trabajado.'],
    ejemplo: 'Con Bs 5.000 en los últimos tres meses y el año completo cobrás Bs 5.000. Si entraste el 1 de julio, son seis meses: Bs 2.500.',
    faq: [
      ['¿Le descuentan aportes o impuestos?', 'No. Se paga completo, sin descuentos.'],
      ['¿Qué pasa si no me pagan a tiempo?', 'En el sector privado el empleador tiene que pagar el doble. Podés reclamar en el Ministerio de Trabajo.'],
      ['¿Hay doble aguinaldo?', 'El segundo aguinaldo “Esfuerzo por Bolivia” solo se paga si la economía crece más del 4,5 %. En el primer semestre de 2026 cayó, así que no lo contamos.'],
      ['¿Lo cobro si renuncio o me despiden?', 'Sí, por duodécimas, dentro de tu finiquito.']
    ]
  },
  'bo/bono-antiguedad': {
    meta: 'Calculadora del bono de antigüedad en Bolivia 2026: escala del 5 % al 50 % sobre tres salarios mínimos.',
    intro: [
      'El bono de antigüedad se paga todos los meses desde que cumplís dos años en la empresa. No depende de tu sueldo: es un porcentaje de tres salarios mínimos, que hoy suman Bs 9.900.',
      'La escala va del 5 % a los dos años hasta el 50 % a los veinticinco.'
    ],
    pasos: ['Escribí tus años cumplidos en la empresa.', 'Elegí el tipo de empleador.', 'Mirá cuánto cobrás por mes y cuándo sube.'],
    ejemplo: 'Con 5 años de antigüedad en una empresa te corresponde el 11 % de Bs 9.900: Bs 1.089 por mes.',
    faq: [
      ['¿Cuál es la escala?', 'De 2 a 4 años, 5 %. De 5 a 7, 11 %. De 8 a 10, 18 %. De 11 a 14, 26 %. De 15 a 19, 34 %. De 20 a 24, 42 %. Desde los 25, 50 %.'],
      ['¿Cambia cuando sube el salario mínimo?', 'Sí. Se recalcula con el nuevo salario mínimo.'],
      ['¿Cuenta para el aguinaldo y el finiquito?', 'Sí, porque forma parte del total ganado.']
    ]
  },
  'bo/finiquito': {
    meta: 'Calculá tu finiquito en Bolivia si te despiden: indemnización, desahucio de tres sueldos, aguinaldo y vacaciones pendientes.',
    intro: [
      'Si te despiden sin causa justificada te corresponden dos pagos grandes: la indemnización, de un sueldo por año trabajado, y el desahucio, de tres sueldos.',
      'Se suman el aguinaldo por duodécimas, las vacaciones que no tomaste y los días trabajados del último mes. Todo se calcula con el promedio de tus últimos tres meses.'
    ],
    pasos: ['Poné tu fecha de ingreso y la de despido.', 'Escribí el promedio de tu total ganado de los últimos tres meses.', 'Sumá los días de vacaciones y del mes que te deben.', 'Si ya cobraste un quinquenio, indicalo para no contarlo dos veces.'],
    ejemplo: 'Con un promedio de Bs 5.000, tres años y seis meses de trabajo y un despido el 30 de junio, corresponden Bs 17.500 de indemnización, Bs 15.000 de desahucio y Bs 2.500 de aguinaldo: Bs 35.000 en total.',
    faq: [
      ['¿Cuánto tiempo tienen para pagarme?', 'Quince días calendario desde el despido. Si se pasan, deben actualizar el monto y sumar una multa del 30 %.'],
      ['¿Y si trabajé menos de 90 días?', 'No hay indemnización, pero sí se pagan los días trabajados.'],
      ['¿Si me despiden con causa pierdo todo?', 'Se pierde el desahucio y, en algunas causas graves, también se discute la indemnización. Consultá en el Ministerio de Trabajo antes de firmar.'],
      ['¿Puedo pedir volver al trabajo en lugar de cobrar?', 'Si el despido fue sin causa podés pedir la reincorporación ante la Jefatura de Trabajo. Si cobrás el finiquito, en general se entiende que aceptaste irte.']
    ]
  },
  'bo/renuncia': {
    meta: '¿Qué te pagan si renunciás en Bolivia? Calculá tu finiquito por retiro voluntario: indemnización, aguinaldo y vacaciones.',
    intro: [
      'En Bolivia renunciar no te hace perder la indemnización. Si trabajaste más de 90 días, te corresponde un sueldo promedio por cada año, igual que en un despido.',
      'Lo que no se paga en una renuncia es el desahucio, que son tres sueldos.'
    ],
    pasos: ['Poné tu fecha de ingreso y tu último día de trabajo.', 'Escribí el promedio de los últimos tres meses.', 'Sumá vacaciones y días que te deben.'],
    ejemplo: 'Con un promedio de Bs 5.000, tres años y seis meses de trabajo y una renuncia al 30 de junio, corresponden Bs 17.500 de indemnización y Bs 2.500 de aguinaldo: Bs 20.000.',
    faq: [
      ['¿Cómo conviene renunciar?', 'Por escrito y con una copia firmada o sellada por la empresa. Esa fecha sirve para contar el plazo de pago.'],
      ['¿En cuánto tiempo me tienen que pagar?', 'En quince días calendario. Después corre la multa del 30 %.'],
      ['¿Me pueden obligar a renunciar?', 'No. Si te presionan o te bajan el sueldo, puede ser un despido indirecto y corresponder el desahucio. Consultá antes de firmar.']
    ]
  },
  'bo/quinquenio': {
    meta: 'Calculadora de quinquenio en Bolivia: cuánto cobrás al cumplir cinco años de trabajo continuo sin dejar tu empleo.',
    intro: [
      'Cuando cumplís cinco años seguidos en la misma empresa podés pedir que te paguen la indemnización de ese período. Son cinco sueldos promedio.',
      'Seguís trabajando con tu antigüedad intacta. Lo único que cambia es que esos cinco años ya no se cuentan en la indemnización de tu finiquito.'
    ],
    pasos: ['Escribí el promedio de los tres meses anteriores al pedido.', 'Indicá tus años continuos en la empresa.', 'Si ya cobraste quinquenios, restalos.'],
    ejemplo: 'Con un promedio de Bs 6.000 y cinco años de trabajo te corresponden Bs 30.000.',
    faq: [
      ['¿Me conviene pedirlo o esperar?', 'Depende. Si tu sueldo sube más que los precios, esperar puede dar más, porque el finiquito se calcula con tu último promedio. Si necesitás la plata o tenés deudas caras, puede convenir cobrarlo.'],
      ['¿Cómo se pide?', 'Con una nota escrita al empleador. Guardá una copia con sello de recepción.'],
      ['¿Me lo pueden pagar en cuotas?', 'La norma prevé un pago único. Si se atrasan, se actualiza por UFV y se suma una multa del 30 %.']
    ]
  },
  'bo/vacaciones': {
    meta: 'Cuántos días de vacaciones te tocan en Bolivia según tu antigüedad (15, 20 o 30 días hábiles) y cuánto te pagan si dejás el trabajo.',
    intro: [
      'Las vacaciones se ganan al cumplir cada año de trabajo. Son 15 días hábiles hasta los cinco años, 20 hasta los diez y 30 desde los diez.',
      'Se toman con el sueldo completo. Solo se pagan en dinero cuando se termina el contrato.'
    ],
    pasos: ['Escribí tus años cumplidos y los meses desde tu último aniversario.', 'Sumá los días que te quedaron de años anteriores.', 'Poné tu sueldo para ver cuánto valen.'],
    ejemplo: 'Con tres años de trabajo te corresponden 15 días hábiles. Con un sueldo de Bs 5.000, cada día vale Bs 166,67.',
    faq: [
      ['¿Quién decide la fecha?', 'Se acuerda con el empleador, según un rol de turnos.'],
      ['¿Los feriados cuentan como vacaciones?', 'No. Solo se descuentan los días hábiles.'],
      ['¿Y si no cumplí el primer año?', 'Todavía no ganaste el descanso, y si te vas antes no se pagan vacaciones proporcionales.']
    ]
  },
  'bo/horas-extra': {
    meta: 'Calculá tus horas extra en Bolivia: se pagan el doble. También el recargo nocturno y los domingos trabajados.',
    intro: [
      'La hora extra se paga con el 100 % de recargo, o sea, el doble de tu hora normal. Para sacar la hora normal se divide el sueldo mensual por 30 días y por 8 horas.',
      'El trabajo de noche lleva un recargo del 25 % al 50 % según la actividad, y el domingo trabajado se paga triple.'
    ],
    pasos: ['Escribí tu sueldo mensual.', 'Sumá las horas extra y las nocturnas del mes.', 'Si trabajaste domingos, indicá cuántos.'],
    ejemplo: 'Con un sueldo de Bs 4.800 tu hora vale Bs 20 y la extra Bs 40. Diez horas extra en el mes son Bs 400.',
    faq: [
      ['¿Cuántas horas dura la jornada?', 'Hasta 8 horas por día y 48 por semana. Para las mujeres y los menores de 18 años, 40 horas por semana.'],
      ['¿Qué es horario nocturno?', 'De 20:00 a 6:00.'],
      ['¿Los cargos de confianza cobran horas extra?', 'En general no: los puestos de dirección, vigilancia o confianza están fuera del límite de jornada.']
    ]
  },
  'bo/subsidio-frontera': {
    meta: 'Subsidio de frontera en Bolivia: calculá el 20 % extra que te corresponde si trabajás a menos de 50 km de la frontera.',
    intro: [
      'Quienes trabajan a 50 kilómetros o menos de una frontera internacional cobran un 20 % más por mes. Vale para el sector público y el privado.',
      'Lo que importa es el lugar donde trabajás, aunque la empresa tenga su sede en otra ciudad.'
    ],
    pasos: ['Escribí tu sueldo mensual.', 'Si no te lo pagaron, indicá cuántos meses te deben.'],
    ejemplo: 'Con un sueldo de Bs 4.000 el subsidio es de Bs 800 por mes, y cobrás Bs 4.800.',
    faq: [
      ['¿Cómo se miden los 50 kilómetros?', 'En línea recta hasta la frontera, no por la ruta.'],
      ['¿Reemplaza a otros bonos?', 'Sustituyó a los antiguos bonos de frontera, zona o región. Se suma al bono de antigüedad.'],
      ['¿Qué hago si no me lo pagan?', 'Reclamá por escrito y, si no hay respuesta, andá a la Jefatura de Trabajo con tus boletas y tu contrato.']
    ]
  },
  'bo/subsidio-lactancia': {
    meta: 'Subsidio prenatal, de natalidad y de lactancia en Bolivia: cuántos paquetes son, cuánto valen en 2026 y quién los recibe.',
    intro: [
      'Las trabajadoras con seguro de salud, y las parejas de los trabajadores asegurados, reciben tres subsidios que paga el empleador: prenatal, de natalidad y de lactancia.',
      'El prenatal y el de lactancia son paquetes mensuales de productos por Bs 2.000. El de natalidad es un pago único en efectivo de un salario mínimo.'
    ],
    pasos: ['Elegí desde qué mes de embarazo lo vas a recibir.', 'Indicá si esperás uno o mellizos.', 'Mirá cuánto suma cada subsidio.'],
    ejemplo: 'Desde el quinto mes de embarazo hasta el primer año de un bebé son 17 paquetes por Bs 34.000 y Bs 3.300 en efectivo: Bs 37.300 en total.',
    faq: [
      ['¿Desde cuándo se cobra el prenatal?', 'Desde el quinto mes, con el control médico de tu caja de salud.'],
      ['¿Se puede cobrar en dinero?', 'No. Los paquetes se entregan en productos.'],
      ['¿Y si no tengo seguro?', 'Existe el Subsidio Universal Prenatal por la Vida, que entrega paquetes a embarazadas sin seguro de salud.']
    ]
  },
  'bo/costo-laboral': {
    meta: 'Cuánto cuesta contratar a un trabajador en Bolivia: sueldo, 17,21 % de aportes patronales, aguinaldo e indemnización.',
    intro: [
      'Contratar cuesta más que el sueldo. El empleador paga aportes por el 17,21 % del total ganado y conviene que guarde todos los meses una parte para el aguinaldo y la indemnización.',
      'Con todo sumado, un trabajador cuesta cerca de un tercio más que su sueldo.'
    ],
    pasos: ['Escribí el sueldo básico.', 'Si la persona ya trabaja con vos, sumá su antigüedad.', 'Mirá el costo mensual y el anual.'],
    ejemplo: 'Un sueldo de Bs 4.000 le cuesta a la empresa Bs 5.355,07 por mes: Bs 688,40 de aportes y Bs 666,67 de reservas.',
    faq: [
      ['¿Qué incluye el 17,21 %?', 'Un 10 % para la caja de salud, 1,71 % de riesgo profesional, 2 % para vivienda y 3,5 % de aporte solidario.'],
      ['¿Por qué guardar para la indemnización?', 'Porque se paga aunque la persona renuncie, y a los cinco años puede pedir el quinquenio.'],
      ['¿Qué no está incluido?', 'La prima anual si la empresa tuvo utilidades, el reemplazo durante las vacaciones, los subsidios por maternidad y la ropa de trabajo.']
    ]
  },
  'bo/jubilacion': {
    meta: 'Calculá a qué edad te podés jubilar en Bolivia y cuánto sería tu Pensión Solidaria de Vejez con las reglas de la Ley 1582.',
    intro: [
      'La Pensión Solidaria de Vejez se puede pedir desde los 58 años con al menos 10 años de aportes. Las mujeres pueden adelantar un año por cada hijo nacido vivo, hasta tres.',
      'El monto depende de cuántos años aportaste y del promedio de tus últimos 24 sueldos, siempre entre un mínimo y un máximo. Cuantos más años, más alto es el porcentaje y más altos los límites.'
    ],
    pasos: ['Escribí tu edad y tus años de aportes hasta hoy.', 'Poné el promedio de tus últimos 24 sueldos.', 'Mirá la edad a la que llegás y la pensión estimada si seguís aportando hasta ese día.'],
    ejemplo: 'Una mujer de 50 años, sin hijos, con 20 años de aportes y un promedio de Bs 5.000 se puede jubilar a los 58 con 28 años de aportes. Su pensión solidaria sería de unos Bs 3.400 por mes.',
    faq: [
      ['¿Qué pasa si tengo menos de 10 años de aportes?', 'No alcanza para la pensión solidaria. Podés seguir aportando o retirar lo que tenés en tu cuenta, según tu caso. Desde los 60 años está la Renta Dignidad.'],
      ['¿Me puedo jubilar antes de los 58?', 'Sí, si lo que ahorraste en tu cuenta personal alcanza para pagar la pensión que exige la ley. También hay reglas especiales para mineros y trabajos insalubres.'],
      ['¿Cómo sé cuántos aportes tengo?', 'Pedí tu estado de ahorro previsional en la Gestora Pública, en sus oficinas o por internet.'],
      ['¿La jubilación se suma con la Renta Dignidad?', 'Sí. Quienes tienen una pensión cobran Bs 300 más por mes desde los 60 años.']
    ]
  },
  'bo/renta-dignidad': {
    meta: 'Renta Dignidad en Bolivia: cuánto se cobra con y sin jubilación, el aguinaldo y los bonos PEPE y PEPE II.',
    intro: [
      'La Renta Dignidad es un pago mensual de por vida para todas las personas de 60 años o más que viven en Bolivia. No hace falta haber aportado.',
      'Son Bs 350 por mes para quienes no tienen jubilación y Bs 300 para quienes sí la tienen. En diciembre se cobra un aguinaldo igual a un mes.'
    ],
    pasos: ['Escribí la edad.', 'Indicá si la persona cobra una jubilación o renta.', 'Mirá el total por mes y por año.'],
    ejemplo: 'Una persona de 62 años sin jubilación cobra Bs 350 de Renta Dignidad y Bs 150 del bono PEPE: Bs 500 por mes. La Renta Dignidad sola suma Bs 4.550 al año con el aguinaldo.',
    faq: [
      ['¿Dónde se cobra?', 'En los bancos y entidades autorizadas de todo el país, con la cédula de identidad.'],
      ['¿Desde qué día puedo cobrar?', 'Desde el día de tu cumpleaños de cada mes. Si naciste el 15, desde el 15.'],
      ['¿Qué es el PEPE II?', 'Un pago extra de Bs 250 cada dos meses, anunciado hasta abril de 2027, para quienes no tienen jubilación.'],
      ['¿Hace falta haber trabajado o aportado?', 'No. La cobran todas las personas de 60 años o más que cumplen los requisitos, aunque nunca hayan aportado.']
    ]
  },
  'bo/vivienda-social': {
    meta: 'Calculá la cuota de un crédito de vivienda social en Bolivia con las tasas máximas del 5,5 %, 6 % y 6,5 %, y si tu vivienda entra en el límite.',
    intro: [
      'Los créditos para la primera y única vivienda tienen una tasa máxima fijada por decreto. Depende del valor de la vivienda: 5,5 %, 6 % o 6,5 % por año.',
      'Los límites están en UFV, una unidad que sube con la inflación. Por eso el tope en bolivianos cambia todos los días.'
    ],
    pasos: ['Escribí el valor de la vivienda y elegí si es casa o departamento.', 'Restá lo que podés poner de tu bolsillo.', 'Elegí el plazo y mirá la cuota.'],
    ejemplo: 'Una casa de Bs 700.000 equivale a unas 205.830 UFV y le toca la tasa del 5,5 %. Financiada por completo a 20 años, la cuota es de Bs 4.815,21 por mes, sin seguros.',
    faq: [
      ['¿Puedo pedir el 100 % del valor?', 'La norma lo permite para vivienda social, pero cada banco decide según tus ingresos.'],
      ['¿Qué otros gastos hay?', 'Seguro de desgravamen, seguro contra incendio, avalúo, notaría y la inscripción de la hipoteca.'],
      ['¿Sirve para comprar un terreno?', 'Sí, si es para construir tu vivienda, con un límite más bajo: 184.000 UFV.'],
      ['¿La tasa es fija?', 'El decreto fija el máximo que pueden cobrarte. Preguntale al banco si la tasa puede cambiar durante el crédito.']
    ]
  },
  'bo/conversor-dolar': {
    meta: 'Convertí bolivianos a dólares y dólares a bolivianos con el tipo de cambio oficial del día o el dólar paralelo.',
    intro: [
      'Durante años el dólar oficial en Bolivia estuvo fijo en Bs 6,96. Ya no: ahora cambia a diario y está mucho más cerca del precio paralelo.',
      'Esta calculadora busca la cotización del día. Si te ofrecen otra, la podés escribir a mano para saber cuánto recibirías.'
    ],
    pasos: ['Escribí el monto.', 'Elegí si vas de bolivianos a dólares o al revés.', 'Elegí la cotización oficial, la paralela o la que te ofrecieron.'],
    ejemplo: 'Con un dólar a Bs 11,68, como el del 24 de diciembre de 2026, Bs 1.000 son US$ 85,62.',
    faq: [
      ['¿Qué es el dólar paralelo?', 'Es el precio al que se compran y venden dólares fuera de los bancos. Tomamos el del dólar digital (USDT) en Binance, que se usa como referencia.'],
      ['¿Por qué en la casa de cambio me dan otro valor?', 'Porque hay un precio de compra y otro de venta, y cada casa suma su margen. Acá usamos el de venta.'],
      ['¿De dónde sale la cotización?', 'De DolarApi, un servicio que reúne el tipo de cambio oficial y el precio en Binance.']
    ]
  }
};
