/* Lo propio de cada provincia: un texto escrito para cada una, sus provincias cercanas y las comparaciones.
   Los números se toman de ar-provincias-datos.js, así que se actualizan solos al cambiar ese archivo.
   Al revisar las leyes de enero, releer también estos textos: explican por qué cada caso es distinto. */
'use strict';

module.exports = C => {
  const P = C.provincias, $f = n => C.fmt(n, 'dinero', 'ar').replace(/,00$/, ''), pct = P.pct;
  const mill = n => '$ ' + (n / 1e6).toLocaleString('es-AR', { maximumFractionDigits: 1 }) + ' millones';
  const pat = (p, v) => $f(P.patente(p, v).total);
  const casa = (p, v) => $f(P.sellosCasa(p, v).total);

  /* Limítrofes; donde hay una sola se suma otra de la región para poder comparar */
  const CERCA = {
    'buenos-aires': ['caba', 'santa-fe', 'cordoba', 'entre-rios', 'la-pampa', 'rio-negro'], caba: ['buenos-aires', 'santa-fe', 'cordoba', 'entre-rios'],
    catamarca: ['tucuman', 'la-rioja', 'salta', 'santiago-del-estero', 'cordoba'], chaco: ['corrientes', 'formosa', 'santa-fe', 'santiago-del-estero', 'salta'],
    chubut: ['rio-negro', 'santa-cruz', 'neuquen'], cordoba: ['santa-fe', 'buenos-aires', 'san-luis', 'la-pampa', 'santiago-del-estero', 'la-rioja', 'catamarca'],
    corrientes: ['misiones', 'chaco', 'entre-rios', 'santa-fe'], 'entre-rios': ['santa-fe', 'buenos-aires', 'corrientes'],
    formosa: ['chaco', 'salta', 'corrientes'], jujuy: ['salta', 'tucuman', 'catamarca'], 'la-pampa': ['buenos-aires', 'cordoba', 'san-luis', 'mendoza', 'rio-negro'],
    'la-rioja': ['catamarca', 'san-juan', 'cordoba', 'san-luis'], mendoza: ['san-juan', 'san-luis', 'neuquen', 'la-pampa'], misiones: ['corrientes', 'chaco', 'entre-rios'],
    neuquen: ['rio-negro', 'mendoza', 'chubut'], 'rio-negro': ['neuquen', 'chubut', 'la-pampa', 'buenos-aires'],
    salta: ['jujuy', 'tucuman', 'catamarca', 'santiago-del-estero', 'chaco', 'formosa'], 'san-juan': ['mendoza', 'san-luis', 'la-rioja'],
    'san-luis': ['mendoza', 'cordoba', 'san-juan', 'la-rioja', 'la-pampa'], 'santa-cruz': ['chubut', 'tierra-del-fuego', 'rio-negro'],
    'santa-fe': ['cordoba', 'entre-rios', 'buenos-aires', 'santiago-del-estero', 'chaco', 'corrientes'], 'santiago-del-estero': ['tucuman', 'santa-fe', 'cordoba', 'salta', 'catamarca', 'chaco'],
    'tierra-del-fuego': ['santa-cruz', 'chubut', 'neuquen'], tucuman: ['salta', 'catamarca', 'santiago-del-estero', 'jujuy']
  };

  const PERFIL = {
    'buenos-aires': p => [`Es la provincia con más calculadoras del sitio porque es la que más tributos propios tiene. Además de Ingresos Brutos, sellos y patente, cobra un impuesto a las herencias y donaciones que no aparece en ninguna otra de las que relevamos.`,
      `En Ingresos Brutos el tamaño pesa mucho: un comercio chico paga ${pct(P.tasaIIBB(p, 'com', 40e6))} y uno muy grande ${pct(P.tasaIIBB(p, 'com', 2e9))}. En la patente pasa algo parecido, porque la escala sube por tramos: un auto de $ 10 millones paga ${pat(p, 10e6)} al año y uno de $ 50 millones, ${pat(p, 50e6)}.`,
      `Al comprar una casa, ojo con la exención por vivienda única: se decide por la valuación fiscal, que suele ser bastante más baja que el precio. Pedísela al escribano antes de dar por hecho que pagás o que no.`],
    caba: p => [`La Ciudad tiene su propio organismo, AGIP, y reglas distintas de las del Gran Buenos Aires, aunque las separe una avenida. Lo que cuenta es dónde está radicado el auto, dónde está la propiedad y dónde trabajás.`,
      `Para vivienda es de lo más favorable: el contrato de alquiler no paga sellos y quien compra su única casa solo paga por lo que pasa de ${mill(p.casa.unica.tope)}. La contracara es la patente. Con la escala actual, un auto de $ 25 millones paga ${pat(p, 25e6)} al año, incluido el adicional para el subte.`,
      `Si iniciás un juicio en los tribunales nacionales con sede en la Ciudad, la tasa es del ${pct(p.justicia.a)} del reclamo, y la mitad en una sucesión.`],
    catamarca: p => [`Catamarca se distingue por lo que no cobra: ni la compraventa de inmuebles ni los contratos de alquiler pagan impuesto de sellos. En una casa de $ 100 millones, eso es plata que en otras provincias se va en el trámite.`,
      `El sello de los autos sí existe, aunque es bajo: ${pct(p.auto.u)}. La patente es pareja, ${pct(p.patente.a)} de la valuación, con una rebaja para híbridos y eléctricos y exención para los autos de más de 20 años.`,
      `Para comercio y servicios la alícuota de Ingresos Brutos es la misma, ${pct(p.iibb.act.com)}, así que no hay sorpresas si combinás las dos actividades.`],
    chaco: p => [`Lo que más se nota en Chaco es Ingresos Brutos. El ${pct(p.iibb.act.com)} que publicamos para comercio ya incluye el adicional provincial y corresponde a una empresa grande, así que un negocio chico debería buscar su alícuota exacta antes de armar los precios.`,
      `Al inscribir un auto hay una diferencia entre usado (${pct(p.auto.u)}) y 0 km (${pct(p.auto.n)}): en Chaco el nuevo paga menos sellos. En las casas, la referencia es ${pct(p.casa.a)}, y conviene pedirle al escribano que la confirme.`,
      `Por ahora no mostramos patente, alquiler ni tasa de justicia: no encontramos esos valores confirmados para 2026 y preferimos no publicar un número dudoso.`],
    chubut: p => [`En Chubut hay que mirar la ciudad, no solo la provincia. La patente la cobra cada municipio: la que calculamos es la de ${p.patente.ciudad}, ${pct(p.patente.a)} de la valuación. Si tu auto está radicado en Trelew, Puerto Madryn o Esquel, pedí la escala de tu municipio.`,
      `Comprar una casa sale caro en sellos: el ${pct(p.casa.a)} es de los valores más altos del país, unos ${casa(p, 100e6)} en una operación de $ 100 millones. En cambio, la provincia premia a los autos que contaminan menos, con sellos de 0,5 % para híbridos y 0,2 % para eléctricos.`,
      `Como en toda la Patagonia, los empleados tienen deducciones de Ganancias un 22 % más altas.`],
    cordoba: p => [`Córdoba cuida a los que recién arrancan: un comercio que factura hasta ${mill(p.iibb.act.com[0][0])} al año paga ${pct(p.iibb.act.com[0][1])} de Ingresos Brutos, bastante menos que el ${pct(p.iibb.act.com[1][1])} del tramo siguiente. Si estás cerca de ese límite, conviene hacer la cuenta antes de cerrar el año.`,
      `Comprar una propiedad es barato en comparación: ${pct(p.casa.a)} de sellos. Y los alquileres de hasta ${$f(p.alquiler.viv.exMes)} por mes directamente no pagan.`,
      `En la patente, los primeros ${mill(p.patente.t[0][0])} de valuación pagan ${pct(p.patente.t[0][2])} y solo lo que pasa de ahí paga más. Por eso un auto de $ 25 millones termina en ${pct(P.patente(p, 25e6).pct)} efectivo.`],
    corrientes: p => [`Corrientes tiene una de las estructuras más simples: comercio, profesionales y servicios pagan la misma alícuota de Ingresos Brutos, ${pct(p.iibb.act.com)}, sin tramos por facturación. La industria paga menos, ${pct(p.iibb.act.ind)}.`,
      `Transferir un auto cuesta ${pct(p.auto.u)} de sellos, tanto si es usado como si es 0 km. Con la patente se equilibra: el ${pct(p.patente.a)} anual está por encima de lo que cobran varias provincias cercanas. En un auto de $ 25 millones son ${pat(p, 25e6)} por año.`,
      `Para una casa, la última alícuota que encontramos es ${pct(p.casa.a)}. Es un dato para presupuestar, no para firmar: que lo confirme el escribano.`],
    'entre-rios': p => [`Si vendés autos o comprás en una agencia, en Entre Ríos importa un detalle: el sello del usado es ${pct(p.auto.u)}, pero sube a 2,5 % cuando vende un comercio que no figura en el Registro de Agencias de ATER. Vale la pena preguntarlo antes de señar.`,
      `La industria chica y mediana no paga Ingresos Brutos hasta ${mill(p.iibb.act.ind[0][0])} de facturación anual. El comercio arranca en ${pct(p.iibb.act.com[0][1])} y ese primer tramo es muy amplio, así que la mayoría de los negocios se queda ahí.`,
      `Los monotributistas tienen un importe fijo que en las primeras categorías es bajo (${$f(p.simplificado.m[0])} en la A) y crece fuerte desde la G. La patente todavía no la publicamos porque no encontramos la escala confirmada.`],
    formosa: p => [`En Formosa lo que cambia la cuenta es a quién le comprás el auto. Un usado entre particulares paga ${pct(p.auto.u)} de sellos y uno de agencia inscripta, ${pct(p.auto.ag)}. En los 0 km la alícuota es ${pct(p.auto.n)}, pero baja a la mitad si el concesionario está inscripto en la provincia.`,
      `Ingresos Brutos es de ${pct(p.iibb.act.com)} para comercio y servicios, sin escalas por facturación. Construcción e industria pagan menos.`,
      `La tasa de justicia es de las más bajas que relevamos: ${pct(p.justicia.a)} del reclamo y ${pct(p.justicia.suc)} en una sucesión.`],
    jujuy: p => [`En el régimen general, Jujuy cobra un mínimo mensual de Ingresos Brutos de $ 13.800, así que aunque un mes vendas poco, algo pagás. Por encima de ese piso, los profesionales tienen una de las alícuotas más bajas, ${pct(p.iibb.act.prof)}, contra el ${pct(p.iibb.act.serv)} del resto de los servicios.`,
      `El comercio va por tramos: ${pct(p.iibb.act.com[0][1])} hasta ${mill(p.iibb.act.com[0][0])} al año y ${pct(p.iibb.act.com[1][1])} después. En alquileres, los contratos de vivienda no pagan sellos y los comerciales pagan ${pct(p.alquiler.com.a)}.`,
      `Si vas a comprar un auto híbrido o eléctrico, el sello baja del ${pct(p.auto.u)} general a 1,5 % o 1 %.`],
    'la-pampa': p => [`Comprar un 0 km y radicarlo en La Pampa no paga sellos, y un usado paga apenas ${pct(p.auto.u)}. La patente compensa: la escala va del ${pct(p.patente.t[0][2])} al ${pct(p.patente.t[7][2])} según el valor, con descuentos de hasta 10 % para quien paga al día.`,
      `En los alquileres hay que moverse rápido. La alícuota es ${pct(p.alquiler.viv.a)} si se paga dentro de los 15 días hábiles de firmado el contrato; pasado ese plazo se duplica.`,
      `Aunque la agrupamos con la región pampeana, para Ganancias cuenta como zona patagónica: sus empleados tienen deducciones personales un 22 % más altas. La primera transferencia de una vivienda nueva puede quedar exenta de sellos.`],
    'la-rioja': p => [`Alquilar en La Rioja tiene un costo que conviene presupuestar: el sellado es ${pct(p.alquiler.viv.a)} de todo el contrato, para vivienda y para comercio. En dos años de alquiler a $ 600.000 por mes son ${$f(600000 * 24 * p.alquiler.viv.a / 100)} entre las dos partes.`,
      `Transferir un auto es más liviano, ${pct(p.auto.u)}, con un mínimo de $ 16.000 que afecta a los de menor valor. La patente es de ${pct(p.patente.a)}, y los híbridos y eléctricos no pagan el primer año.`,
      `La alícuota general de Ingresos Brutos es ${pct(p.iibb.general)}; la de comercio que mostramos, ${pct(p.iibb.act.com)}, es la que paga una empresa grande.`],
    mendoza: p => [`Mendoza ordena Ingresos Brutos en tres escalones que se repiten en casi todos los rubros: hasta ${mill(450e6)} al año, hasta ${mill(4500e6)} y más. Un comercio chico paga ${pct(p.iibb.act.com[0][1])}; un restaurante chico, ${pct(p.iibb.act.gas[0][1])}.`,
      `Para comprar un auto usado, la diferencia entre particular y agencia es grande: ${pct(p.auto.u)} contra ${pct(p.auto.ag)}, siempre que haya factura y el vendedor figure en el registro de ATM.`,
      `Los contratos de vivienda no pagan sellos y los comerciales solo pagan por lo que pasa de ${mill(p.alquiler.com.libreAnual)} al año. Si estás por escriturar y podés esperar, tené presente que la alícuota del ${pct(p.casa.a)} baja a 1,75 % en 2027.`],
    misiones: p => [`En Misiones los sellos pesan: ${pct(p.auto.u)} al inscribir un auto, usado o 0 km, y ${pct(p.casa.a)} al escriturar. En un auto de $ 15 millones son ${$f(15e6 * p.auto.u / 100)}, que hay que sumar al arancel del registro.`,
      `Para la vivienda única o económica la alícuota baja a ${pct(p.casa.unica.a)}. No es una exención, pero en una casa de $ 100 millones ahorra ${$f(1e6 * (p.casa.a - p.casa.unica.a))}.`,
      `El comercio paga ${pct(p.iibb.act.com)} de Ingresos Brutos si es una empresa grande. Con las provincias vecinas a pocos kilómetros, los negocios que venden de los dos lados suelen entrar en el Convenio Multilateral.`],
    neuquen: p => [`Neuquén separa mucho según el tamaño. La alícuota de comercio que publicamos es ${pct(p.iibb.act.com)}, pero los minoristas y las microempresas tienen reducidas de 2 % a 3,5 %, y la industria micro y pequeña no paga. Antes de tomar el número grande, fijate en qué grupo entrás.`,
      `La patente es municipal: calculamos la de la capital, ${pct(p.patente.a)}. En Cutral Có, San Martín de los Andes o Plottier puede ser otra.`,
      `Los sellos de autos y alquileres comparten la misma alícuota, ${pct(p.auto.u)}, algo poco común. Y quienes trabajan en la provincia tienen las deducciones de Ganancias aumentadas por zona patagónica.`],
    'rio-negro': p => [`En una escritura en Río Negro la clave es la valuación fiscal. Hasta ${mill(p.casa.t[0][0])} de valuación se paga ${pct(p.casa.t[0][1])} y por encima, ${pct(p.casa.t[1][1])}, siempre sobre toda la operación. Son valores bajos para la región.`,
      `La patente asusta más de lo que cobra: la alícuota de la ley es ${pct(p.patente.a)}, pero la provincia aplica topes y bonificaciones, y la mayoría de los autos paga menos. Tomá nuestro resultado como el máximo.`,
      `En los alquileres distingue el destino: ${pct(p.alquiler.viv.a)} para vivienda y ${pct(p.alquiler.com.a)} para comercio. Los empleados tienen el beneficio de zona patagónica en Ganancias.`],
    salta: p => [`Si producís, Salta es de las provincias que no cobran Ingresos Brutos a la industria. Si vendés, la cosa cambia: el comercio paga ${pct(p.iibb.act.com)}, mientras que los servicios pagan ${pct(p.iibb.act.serv)}. Un negocio que hace las dos cosas debería separar bien lo que factura por cada una.`,
      `Los monotributistas pueden pagar todo junto con el Monotributo Unificado. La parte provincial va de ${$f(p.simplificado.m[0])} en la categoría A a ${$f(p.simplificado.m[10])} en la K.`,
      `Al transferir un auto se paga ${pct(p.auto.u)} de sellos, bastante más que en Tucumán o Catamarca. La patente la administran los municipios.`],
    'san-juan': p => [`San Juan tiene uno de los sellos de autos más bajos del país: ${pct(p.auto.u)}, con el adicional incluido. En un usado de $ 15 millones son ${$f(15e6 * p.auto.u / 100)}. Eso sí, si el auto viene radicado de otra provincia se paga más.`,
      `Ese adicional del 20 % también se suma en las escrituras y los alquileres. Por eso la alícuota de ${pct(p.casa.a)} para una casa termina siendo ${pct(p.casa.a * 1.2)}, y la de ${pct(p.alquiler.viv.a)} para un contrato, ${pct(p.alquiler.viv.a * 1.2)}. Nuestras cuentas ya lo incluyen.`,
      `Comercio y servicios pagan lo mismo de Ingresos Brutos, ${pct(p.iibb.act.com)}, y la patente es ${pct(p.patente.a)} con un mínimo de $ 10.000.`],
    'san-luis': p => [`Comprar un auto dentro de San Luis o traerlo de afuera no es lo mismo: el sello es ${pct(p.auto.u)} si la compra se hace en la provincia y 1,5 % si se hace en otra. En un auto de $ 15 millones, la diferencia es ${$f(15e6 * .01)}.`,
      `La patente es la parte cara. Arranca en ${pct(p.patente.t[0][2])} y llega al ${pct(p.patente.t[8][2])} en los autos de más de $ 80 millones, y el porcentaje se aplica a todo el valor, no solo al excedente.`,
      `En Ingresos Brutos la alícuota general es ${pct(p.iibb.general)}, pero con los descuentos el comercio minorista termina cerca de 3,36 %. Pagar en término tiene premio.`],
    'santa-cruz': p => [`Santa Cruz comparte con Chubut los sellos más altos del país para una escritura, ${pct(p.casa.a)}. En una propiedad de $ 100 millones son ${casa(p, 100e6)}, así que conviene acordar desde el principio cuánto pone cada parte.`,
      `Inscribir un auto también está en la parte alta: ${pct(p.auto.u)}. El sellado de un alquiler es de ${pct(p.alquiler.viv.a)}, sin diferencia entre vivienda y comercio.`,
      `En Ingresos Brutos, el ${pct(p.iibb.act.com)} de comercio es para empresas grandes, y el mayorista paga 3 %. La patente depende de cada municipio y no la publicamos porque no encontramos una escala confirmada. Los sueldos tienen el beneficio de zona patagónica en Ganancias.`],
    'santa-fe': p => [`En Santa Fe la patente depende de la edad del auto y no solo de su valor: ${pct(p.patente.modelos[0][2])} para los modelos 2021 a 2026, ${pct(p.patente.modelos[1][2])} para los 2016 a 2020 y ${pct(p.patente.modelos[2][2])} para los 2011 a 2015. Los de más de 20 años no pagan.`,
      `Los monotributistas tienen un régimen simplificado con ocho categorías propias, que no coinciden con las letras nacionales. Podés ser categoría D para ARCA y tener otro número para la provincia: lo que manda es tu facturación anual.`,
      `Al alquilar, prestá atención al garante, porque su firma suma otro 0,5 %. Si es tu vivienda única y permanente, el sellado baja a ${pct(p.alquiler.viv.unica.a)}.`],
    'santiago-del-estero': p => [`Santiago del Estero tiene los números más parejos del norte: ${pct(p.iibb.act.com)} de Ingresos Brutos para comercio, profesionales, servicios y gastronomía, y un 10 % de descuento si pagás en término. Con ese descuento, la alícuota real queda en ${pct(p.iibb.act.com * .9)}.`,
      `Los sellos siguen la misma lógica: ${pct(p.auto.u)} al transferir un usado, ${pct(p.alquiler.viv.a)} al firmar un alquiler y ${pct(p.casa.a)} como última referencia para una escritura. Los 0 km no pagan.`,
      `No publicamos la patente porque no encontramos la escala 2026 confirmada. Podés pedirla en la DGR o verla en tu última boleta.`],
    'tierra-del-fuego': p => [`Tierra del Fuego es conocida por su régimen promocional, que libera de IVA y Ganancias a muchas operaciones dentro de la isla. Los impuestos provinciales van por otro carril y se pagan igual: son los que calculamos acá.`,
      `El comercio grande paga ${pct(p.iibb.act.com)} de Ingresos Brutos con los adicionales incluidos. Los sellos son bajos, ${pct(p.auto.u)} para un auto usado o 0 km y ${pct(p.casa.a)} como referencia para una casa.`,
      `La patente es municipal. La que mostramos es la de ${p.patente.ciudad}, ${pct(p.patente.a)}; en Ushuaia y Tolhuin hay que consultar al municipio.`],
    tucuman: p => [`En Tucumán conviene distinguir bien el uso del inmueble que alquilás: el contrato de vivienda paga ${pct(p.alquiler.viv.a)} y el comercial ${pct(p.alquiler.com.a)}, cuatro veces más.`,
      `Quien compra su única propiedad puede quedar exento de sellos, pero tiene que demostrar que no tiene otra. Sin ese beneficio, la alícuota es ${pct(p.casa.a)}, ${casa(p, 100e6)} en una casa de $ 100 millones.`,
      `Para iniciar un juicio la tasa es ${pct(p.justicia.a)}, y la mitad en una sucesión o un ejecutivo. Con los 0 km hay información cruzada: la ley dice ${pct(p.auto.n)} y algunos registros los dan por exentos, así que preguntá antes de pagar.`]
  };

  /* ---------- Comparaciones por tema ---------- */
  const grande = q => /empresa grande|alícuotas reducidas/.test(q.iibb.nota || ''); // no es comparable con un comercio chico
  const mono = C.paises.ar.datos.monotributo;
  const cuotaIIBB = (q, anual) => { const s = q.simplificado; if (!s) return null; if (s.topes) { const j = s.topes.findIndex(t => anual <= t); return j < 0 ? null : s.m[j]; } return s.m[mono.findIndex(m => anual <= m[1])]; };
  const sellado = (q, mes, tipo, meses = 24) => { const a = q.alquiler, z = a && a[tipo]; if (!a) return null; if (z.exMes && mes <= z.exMes) return 0; const libre = z.libreAnual ? z.libreAnual * meses / 12 : 0; return Math.max(0, mes * meses - libre) * z.a * (1 + (a.adicional || 0) / 100) / 100; };
  /* v: importe para comparar; casos: cuentas resueltas con varios montos */
  const CMP = {
    'ingresos-brutos': { que: 'Ingresos Brutos de un comercio que factura $ 5 millones por mes', v: q => 5e6 * P.tasaIIBB(q, 'com', 60e6) / 100, marca: grande, pie: 'Con asterisco, provincias donde solo confirmamos la alícuota de empresas grandes: un comercio chico puede pagar menos.', cabCasos: ['Facturación por mes', 'Ingresos Brutos por mes', 'En un año'], casos: q => [1.5e6, 3e6, 8e6, 20e6, 40e6].map(m => { const x = m * P.tasaIIBB(q, 'com', m * 12) / 100; return [$f(m), $f(x), $f(x * 12)]; }), titCasos: 'Un comercio, según lo que factura' },
    monotributo: { que: 'La parte provincial de un monotributista que factura $ 20 millones al año', v: q => cuotaIIBB(q, 20e6), pie: 'Importe mensual fijo de Ingresos Brutos, sin la cuota nacional.', cabCasos: ['Facturación anual', 'Parte provincial por mes', 'En un año'], casos: q => [8e6, 15e6, 30e6, 50e6, 80e6].map(m => [m, cuotaIIBB(q, m)]).filter(x => x[1] != null).map(([m, x]) => [$f(m), $f(x), $f(x * 12)]), titCasos: 'Cuánto suma la provincia, según tu facturación' },
    'sellos-escritura': { que: 'Sellos de una propiedad de $ 100 millones, sin beneficios', v: q => P.sellosCasa(q, 100e6).total, cabCasos: ['Precio', 'Sellos en total', 'Mitad de cada parte'], casos: q => [50e6, 80e6, 150e6, 300e6].map(m => { const x = P.sellosCasa(q, m).total; return [$f(m), $f(x), $f(x / 2)]; }), titCasos: 'Según el precio de la propiedad' },
    'transferencia-auto': { que: 'Sellos al transferir un auto usado de $ 15 millones', v: q => q.auto ? 15e6 * q.auto.u / 100 : null, cabCasos: ['Valor del auto', 'Usado', '0 km'], casos: q => [8e6, 15e6, 25e6, 40e6].map(m => [$f(m), $f(m * q.auto.u / 100), q.auto.n == null ? 'Sin dato' : $f(m * q.auto.n / 100)]), titCasos: 'Según el valor del auto' },
    'sellado-alquiler': { que: 'Sellado de un alquiler de vivienda de $ 600.000 por mes, a 24 meses', v: q => sellado(q, 600000, 'viv'), cabCasos: ['Alquiler por mes', 'Vivienda, 24 meses', 'Local u oficina, 24 meses'], casos: q => [400000, 800000, 1.5e6, 3e6].map(m => [$f(m), $f(sellado(q, m, 'viv')), $f(sellado(q, m, 'com'))]), titCasos: 'Según el alquiler mensual' },
    patente: { que: 'Patente anual de un auto de $ 25 millones', v: q => { const r = P.patente(q, 25e6); return r && r.total; }, marca: q => q.patente && q.patente.ciudad, pie: 'Con asterisco, patente municipal: tomamos una ciudad de referencia.', cabCasos: ['Valuación del auto', 'Por año', 'Equivale por mes'], casos: q => [7e6, 15e6, 35e6, 60e6].map(m => { const x = P.patente(q, m).total; return [$f(m), $f(x), $f(x / 12)]; }), titCasos: 'Cuánto es por mes' },
    'tasa-de-justicia': { que: 'Tasa de justicia para reclamar $ 10 millones', v: q => q.justicia ? 10e6 * q.justicia.a / 100 + (q.justicia.fijo || 0) : null, cabCasos: ['Reclamo', 'Tasa de justicia', 'Sobre el reclamo'], casos: q => [2e6, 5e6, 20e6, 50e6].map(m => { const j = q.justicia, x = Math.max(j.min || 0, m * j.a / 100) + (j.fijo || 0); return [$f(m), $f(x), pct(x / m * 100)]; }), titCasos: 'Según el monto que reclamás' }
  };
  const orden = tema => P.lista.map(q => ({ q, v: CMP[tema].v(q) })).filter(x => x.v != null).sort((a, b) => a.v - b.v);
  const cerca = (p, tema) => CERCA[p.id].map(id => P.por[id]).map(q => ({ q, v: CMP[tema].v(q) })).filter(x => x.v != null);
  /* Una lectura en palabras de cómo queda la provincia */
  function lectura(p, tema) {
    const sirve = x => tema !== 'ingresos-brutos' || !grande(x.q), mia = CMP[tema].v(p), l = cerca(p, tema).filter(sirve);
    if (mia == null || !l.length) return '';
    if (!sirve({ q: p })) return `La alícuota que confirmamos ${p.en || 'en ' + p.nombre} es la de empresas grandes. Por eso no la ponemos en un orden de más barata a más cara: un comercio chico puede pagar menos.`;
    const nom = q => q.de, Mia = p.de[0].toUpperCase() + p.de.slice(1), todas = orden(tema).filter(sirve), menos = todas.filter(x => x.v < mia - .5).length, mas = todas.filter(x => x.v > mia + .5).length;
    const barata = l.reduce((a, b) => b.v < a.v ? b : a), cara = l.reduce((a, b) => b.v > a.v ? b : a);
    const lugar = !menos ? `${Mia} está entre las más baratas de las ${todas.length} jurisdicciones con dato` : !mas ? `${Mia} está entre las más caras de las ${todas.length} jurisdicciones con dato` : `De las ${todas.length} jurisdicciones con dato, ${menos} ${menos > 1 ? 'cobran' : 'cobra'} menos que ${p.de} y ${mas} ${mas > 1 ? 'cobran' : 'cobra'} más`;
    const a = barata.v < mia - .5 ? ` Cerca, la más barata es ${nom(barata.q)}, con ${$f(mia - barata.v)} menos.` : ` Ninguna de las cercanas cobra menos.`;
    const b = cara.v > mia + .5 ? ` En ${nom(cara.q)} serían ${$f(cara.v - mia)} más.` : '';
    return lugar + '.' + a + b;
  }
  return { PERFIL, CMP, CERCA, orden, cerca, lectura, $f, pct };
};
