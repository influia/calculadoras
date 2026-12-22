/* Guías de las calculadoras de Mercado Pago. Mismo formato que guias.js.
   Los ejemplos usan los valores con los que abre cada calculadora: si cambian las comisiones, revisalos. */
'use strict';

module.exports = {
  'ar/mercado-pago-comision': {
    meta: 'Calculá la comisión de Mercado Pago con QR, Point o link de pago, el IVA y cuánta plata te queda. Con los costos de tu provincia.',
    intro: [
      'Cada vez que cobrás con Mercado Pago te descuentan una comisión, y a esa comisión se le suma el 21 % de IVA. El porcentaje depende de tres cosas: cómo te pagan, cuándo querés recibir la plata y en qué provincia vendés.',
      'Lo más barato es que te paguen por QR con dinero en cuenta. Lo más caro es cobrar con tarjeta de crédito o link de pago y recibir la plata al instante.'
    ],
    pasos: ['Escribí el monto que vas a cobrar.', 'Elegí tu provincia y la forma de cobro.', 'Si en tu cuenta ves otro porcentaje, escribilo.', 'Mirá cuánto te queda y compará con las otras formas de cobro.'],
    ejemplo: 'En Buenos Aires, si cobrás $ 100.000 por QR con tarjeta de crédito y recibís la plata al instante, la comisión es del 6,29 % ($ 6.290) más $ 1.320,90 de IVA. Te quedan $ 92.389,10.',
    faq: [
      ['¿Dónde veo mi comisión exacta?', 'En la app o la web de Mercado Pago, en “Tu negocio” y después “Costos”. Ahí también elegís cuándo recibir la plata.'],
      ['¿Por qué me descuentan más que la comisión?', 'Porque a la comisión se le suma IVA y, según tu provincia y tu inscripción, puede haber una retención de Ingresos Brutos.'],
      ['¿Puedo recuperar el IVA de la comisión?', 'Si sos responsable inscripto, en general lo tomás como crédito fiscal. Si sos monotributista, es un costo.'],
      ['¿Cuánto cobra Mercado Pago por QR?', 'Con dinero en cuenta, 0,80 % más IVA. Con débito o crédito es más, y baja si esperás unos días para recibir la plata.']
    ]
  },
  'ar/mercado-pago-cuanto-cobrar': {
    meta: 'Calculá qué precio cobrar con Mercado Pago para que te quede el monto que querés, después de la comisión y el IVA.',
    intro: [
      'Si querés recibir un monto justo, no alcanza con sumarle la comisión al precio. La comisión se calcula sobre el precio final, así que siempre te quedaría un poco menos.',
      'Esta calculadora hace la cuenta al revés: parte de lo que querés recibir y te da el precio.'
    ],
    pasos: ['Escribí cuánta plata querés que te quede.', 'Elegí tu provincia y la forma de cobro.', 'La calculadora divide por lo que queda después de la comisión y el IVA.'],
    ejemplo: 'Para recibir $ 100.000 en Buenos Aires cobrando por QR con crédito al instante, el precio tiene que ser $ 108.238. La comisión con IVA se lleva $ 8.237,88.',
    faq: [
      ['¿Puedo cobrar más caro al que paga con tarjeta?', 'En un solo pago, no: el artículo 37 de la Ley 25.065 no permite diferencias de precio entre contado y tarjeta. Lo recomendable es fijar un precio único que ya incluya el costo.'],
      ['¿Por qué no alcanza con sumar el 7,61 %?', 'Porque el descuento se aplica sobre el precio nuevo, que es más alto. Para recibir $ 100.000 hay que sumar 8,24 %.'],
      ['¿Qué forma de cobro uso para poner precios?', 'Si no sabés cómo te van a pagar, usá la más cara de las que aceptás. Así nunca perdés.']
    ]
  },
  'ar/mercado-pago-cobrar-ya-o-esperar': {
    meta: '¿Conviene recibir la plata de Mercado Pago al instante o esperar 10, 18 o 35 días? Compará comisiones y mirá qué plazo te conviene.',
    intro: [
      'Mercado Pago te deja elegir cuándo recibir la plata de tus ventas. Cuanto más esperás, menos comisión pagás.',
      'Cobrar en el momento es como pedir un préstamo corto: te adelantan la plata y te cobran por eso. La calculadora te muestra a qué tasa anual equivale, para que la compares con otras opciones.'
    ],
    pasos: ['Escribí el monto y elegí tu provincia.', 'Elegí si cobrás con link, QR o Point.', 'Poné cuánto vale tu plata por año: la tasa de un préstamo si te falta, o lo que te rinde si te sobra.', 'Mirá qué plazo te deja más.'],
    ejemplo: 'En Buenos Aires, por una venta de $ 100.000 con link de pago recibís $ 92.014 al instante o $ 98.112,40 a los 35 días. Son $ 6.098,40 de diferencia, que equivalen a una tasa del 69 % anual.',
    faq: [
      ['¿Cuándo conviene cobrar al instante?', 'Cuando necesitás la plata para reponer mercadería o pagar algo urgente y no tenés otra fuente más barata.'],
      ['¿Puedo cambiar el plazo?', 'Sí, se cambia desde “Costos” en tu cuenta. El cambio vale para las ventas nuevas.'],
      ['¿Y si la inflación es alta?', 'Cuanto más alta la inflación, más pierde valor la plata que esperás. Poné una tasa más alta en “cuánto vale tu plata” y mirá si el resultado cambia.']
    ]
  },
  'ar/mercado-pago-cuotas-sin-interes': {
    meta: 'Calculá cuánto te descuenta Mercado Pago por ofrecer 3, 6, 9, 12 o 18 cuotas sin interés y qué precio necesitás para no perder plata.',
    intro: [
      'Cuando ofrecés cuotas sin interés, el interés existe igual: lo pagás vos. Mercado Pago te lo descuenta de la venta, además de la comisión de siempre.',
      'Antes de ofrecerlas conviene saber cuánto te queda, porque en muchas cuotas el descuento puede ser más grande que tu ganancia.'
    ],
    pasos: ['Escribí el precio de venta y elegí tu provincia.', 'Elegí la cantidad de cuotas y cuándo recibís la plata.', 'Mirá cuánto te queda y qué precio necesitarías para recibir lo mismo que en un pago.'],
    ejemplo: 'En Buenos Aires, una venta de $ 100.000 con link de pago en 3 cuotas sin interés, cobrada al instante, te deja $ 79.321,10. En un pago te quedarían $ 92.014.',
    faq: [
      ['¿Quién paga las cuotas sin interés?', 'El vendedor. El cliente paga el precio dividido en cuotas iguales y a vos te descuentan el costo.'],
      ['¿Recibo la plata en cuotas?', 'No. Recibís el total junto, menos los descuentos, en el plazo que hayas elegido.'],
      ['¿Y si no ofrezco cuotas sin interés?', 'Tu cliente igual puede pagar en cuotas, pero el interés lo paga él. A vos te descuentan solo la comisión común.'],
      ['¿El costo de las cuotas lleva IVA?', 'Las tablas publicadas no coinciden. Por defecto lo sumamos para no quedarnos cortos. Podés sacarlo y compararlo con el detalle de una venta tuya.']
    ]
  },
  'ar/mercado-pago-costo-mensual': {
    meta: 'Sumá tus ventas con QR, débito, crédito y link y calculá cuánto le pagás a Mercado Pago por mes y por año, y cómo pagar menos.',
    intro: [
      'Una comisión sola parece poca plata, pero sumada en el mes puede ser uno de los gastos más grandes de un negocio chico.',
      'Repartí tus ventas según cómo te pagan y mirá el total. Después probá con “Esperando” para ver cuánto ahorrás si no recibís la plata en el momento.'
    ],
    pasos: ['Buscá en tu cuenta cuánto vendiste por cada medio de pago.', 'Escribí esos montos. Dejá en 0 los que no uses.', 'Mirá el costo por mes y por año.'],
    ejemplo: 'Un comercio de Buenos Aires que vende $ 4.000.000 por mes ($ 1.500.000 por QR, $ 1.000.000 con débito, $ 1.000.000 con crédito y $ 500.000 por link) paga $ 168.553 de comisiones. Si espera para recibir la plata, ahorra $ 56.386 por mes.',
    faq: [
      ['¿Cómo pago menos comisión?', 'Incentivá el pago por QR con dinero en cuenta y, si podés, esperá unos días para recibir lo que cobrás con tarjeta.'],
      ['¿Están incluidas las retenciones?', 'No. Las retenciones de Ingresos Brutos dependen de cada caso y son un pago a cuenta del impuesto, no una comisión.'],
      ['¿Las comisiones cuentan para el monotributo?', 'El monotributo mira lo que facturás, sin restar comisiones. Si vendés $ 100.000 y te quedan $ 92.000, cuentan los $ 100.000.']
    ]
  },
  'ar/mercado-pago-rendimiento': {
    meta: 'Calculá cuánto rinde tu plata en Mercado Pago por día y por mes, y comparala con otras billeteras, un plazo fijo y la inflación.',
    intro: [
      'La plata que dejás en Mercado Pago puede generar rendimientos todos los días si activás esa opción. Se invierte en un fondo común de dinero, y podés usarla cuando quieras.',
      'La tasa cambia todos los días. La TNA es lo que pagaría en un año sin sumar los rendimientos; como se suman día a día, terminás ganando un poco más.'
    ],
    pasos: ['Escribí cuánta plata dejás y por cuántos días.', 'Revisá la tasa del día en la app y cambiala si es otra.', 'Compará con las otras billeteras y con la inflación.'],
    ejemplo: '$ 500.000 durante 30 días, con una TNA del 19,74 %, ganan $ 8.176,27. El primer día son unos $ 270. Con una inflación del 2,2 % mensual harían falta $ 11.000 para no perder poder de compra.',
    faq: [
      ['¿Puedo perder plata?', 'El fondo invierte en instrumentos de bajo riesgo, pero el rendimiento no está garantizado. Lo más común es perder contra la inflación, no en pesos.'],
      ['¿Qué conviene más, Mercado Pago o un plazo fijo?', 'Depende de la tasa. La billetera te deja usar la plata cuando quieras; el plazo fijo la inmoviliza al menos 30 días, pero te asegura la tasa.'],
      ['¿Por qué otras billeteras pagan más?', 'Muchas pagan una tasa alta solo hasta cierto monto o si cumplís condiciones. Fijate siempre el tope.'],
      ['¿Cuánto rinde $ 1.000.000 en Mercado Pago?', 'Con una TNA del 19,74 %, unos $ 541 el primer día y $ 16.353 en 30 días.']
    ]
  },
  'ar/mercado-pago-prestamo': {
    meta: 'Calculá el costo real de un préstamo de Mercado Pago con el valor de la cuota: tasa efectiva anual y cuánto pagás de más.',
    intro: [
      'La app te muestra la cuota, y una cuota chica parece un buen negocio. Lo que importa es cuánto terminás devolviendo y a qué tasa.',
      'Con la plata que recibís, el valor de la cuota y la cantidad de cuotas alcanza para calcular la tasa real, sin leer la letra chica.'
    ],
    pasos: ['Entrá a la oferta del préstamo en la app, sin aceptarla.', 'Copiá la plata que recibís, el valor de la cuota y la cantidad.', 'Mirá el costo efectivo anual y comparalo con el de otro banco o billetera.'],
    ejemplo: 'Si te prestan $ 500.000 y pagás 12 cuotas de $ 75.000, devolvés $ 900.000: $ 400.000 de más. La tasa es del 10,45 % por mes, que equivale a un costo efectivo anual de 229,53 %. Son números de ejemplo, no una oferta de Mercado Pago.',
    faq: [
      ['¿Qué es el CFTEA?', 'El costo financiero total efectivo anual: incluye intereses, IVA, seguros y gastos. Es el número para comparar préstamos, y están obligados a informarlo.'],
      ['¿Conviene cancelar antes?', 'Suele convenir, porque dejás de pagar los intereses que faltan. Antes de hacerlo, mirá en la app cuánto te descuentan.'],
      ['¿Sirve para préstamos de otras empresas?', 'Sí. La cuenta es la misma para cualquier préstamo con cuotas fijas mensuales.']
    ]
  }
};
