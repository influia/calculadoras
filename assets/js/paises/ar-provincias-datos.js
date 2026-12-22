/* Valores provinciales 2026. Las leyes impositivas cambian cada enero: revisar todo este archivo.
   Regla: solo entra un valor que se pudo confirmar en la ley, el organismo o un informe citado.
   Si no se confirmó, el campo se deja afuera y la calculadora no se publica para esa provincia.

   iibb.act      alícuota por rubro (com, prof, serv, gas, con, ind): número, o tramos [[facturación anual hasta, %], ...]
   simplificado  importe mensual de Ingresos Brutos por categoría A a K del monotributo (m servicios, venta comercio)
   casa          sellos en compraventa de inmuebles, total de ambas partes
   auto          sellos al inscribir: u usado, n 0 km, ag con factura de agencia
   alquiler      viv vivienda, com local u otro
   patente       a alícuota única; t tramos [[valor hasta, fijo, %]] (marginal: el % va sobre el excedente);
                 modelos opciones por antigüedad; ciudad si es municipal */
window.DatosProvincias = (function () {
  'use strict';
  const oo = Infinity;
  const REGIONES = {
    noa: { nombre: 'Noroeste', color: '#c98d12' },
    nea: { nombre: 'Noreste', color: '#119e6b' },
    cuyo: { nombre: 'Cuyo', color: '#964bae' },
    pampeana: { nombre: 'Pampeana', color: '#3b58e4' },
    patagonia: { nombre: 'Patagonia', color: '#ce2f26' }
  };
  const F = {
    cac: { t: 'IARAF y Cámara Argentina de Comercio, Ingresos Brutos del comercio por provincia (diciembre 2026)', url: 'https://www.iprofesional.com/impuestos/472383-ingresos-brutos-que-provincias-cobran-mas' },
    casa: { t: 'Comparativo de sellos inmobiliarios de las 24 jurisdicciones', url: 'https://www.holacasaclara.com/gastos-escritura' },
    auto: { t: 'Alícuotas de sellos en los registros del automotor, por provincia', url: 'https://habitualista.com.ar/rentas-impuesto-de-sellos/' },
    uade: { t: 'UADE, comparación de patentes por provincia (mayo 2026)', url: 'https://www.infobae.com/economia/2026/05/01/patentes-cuanto-se-paga-en-cada-provincia-y-cuales-son-los-autos-que-tienen-el-impuesto-mas-caro/' },
    patagonia: { t: 'ARCA, deducciones personales julio a diciembre 2026', url: 'https://www.afip.gob.ar/gananciasYBienes/ganancias/personas-humanas-sucesiones-indivisas/deducciones/documentos/Deducciones-personales-art-30-jul-dic-2026.pdf' }
  };
  const ley = (t, url) => ({ t, url });
  const GRANDE = 'La alícuota de comercio es la que paga una empresa grande según el informe de IARAF y la Cámara de Comercio: si facturás poco, puede ser menor.';
  const ANTES = 'Es la última alícuota publicada que encontramos: confirmala con el escribano antes de firmar.';

  const lista = [
    { id: 'buenos-aires', nombre: 'Buenos Aires', en: 'en la Provincia de Buenos Aires', alias: ['pba', 'gba', 'bonaerense'], region: 'pampeana', org: 'Impuestos a cargo de ARBA',
      ley: ley('Ley Impositiva 2026 de Buenos Aires (15.558)', 'https://normas.gba.gob.ar/ar-b/ley/2025/15558/554025'),
      iibb: { general: 3.5, act: { com: [[47034000, 2.5], [1222884000, 3.5], [oo, 5]], prof: [[15286053, 4], [917163000, 4.5], [oo, 5]], con: 2.5, ind: [[1834326000, 0], [oo, 1.5]] }, nota: 'La escala profesional es la de arquitectos e ingenieros.' },
      simplificado: { m: [11505, 18720, 29260, 40685, 53850, 76250, 103490, 179010, 229420, 302140, 420750], venta: [10010, 16275, 25450, 35380, 46820, 66300, 90000, 155660, 199505, 262730, 365870] },
      casa: { a: 2, unica: { tope: 1154400, porValuacion: true, nota: 'La exención mira la valuación fiscal, no el precio: completala arriba.' } },
      auto: { u: 3, n: 2.5, ag: 1 },
      alquiler: { viv: { a: 0.5, unica: { a: 0, label: '¿La valuación fiscal es de hasta $ 1.731.600?', motivo: 'por ser vivienda con valuación fiscal de hasta $ 1.731.600' } }, com: { a: 1.2 } },
      patente: { marginal: true, t: [[14100000, 0, 1], [18700000, 141000, 2], [26100000, 233000, 3], [53900000, 455000, 4], [oo, 1567000, 4.5]], cuotas: 5 },
      justicia: { a: 2.2, suc: 2.2, min: 2090 },
      herencia: { minimo: 23343337, t: [[10701413, 0, 1.603], [21402794, 171544, 1.633], [42805615, 346298, 1.693], [85611202, 708648, 1.813], [171222431, 1484713, 2.053], [342444836, 3242312, 2.534], [684889673, 7581088, 3.496], [1369779370, 19552960, 5.419], [2994578125, 56667133, 6.38], [5989156250, 160329294, 6.514], [11978312500, 355396113, 6.753], [oo, 759843835, 7.008]] },
      sellos: ley('Colegio de Escribanos de la Provincia, montos y alícuotas 2026', 'https://www.colescba.org.ar/portal/wp-content/uploads/2026/02/TABLA-DE-MONTOS-ALICUOTAS-ACTUALIZACION-AL-01.01.2026-SELLOS-CABA-Y-PBA-DATOS-ADICIONALES.pdf') },

    { id: 'caba', nombre: 'Ciudad de Buenos Aires', en: 'en la Ciudad de Buenos Aires', alias: ['caba', 'capital federal', 'capital', 'porten[oa]'], region: 'pampeana', org: 'Impuestos a cargo de AGIP',
      ley: ley('Ley Tarifaria 2026 de la Ciudad (6927)', 'https://documentosboletinoficial.buenosaires.gob.ar/publico/PL-LEY-LCABA-LCBA-6927-25-ANX.pdf'),
      iibb: { general: 3, act: { com: [[364000000, 3], [oo, 5]], serv: [[2004000000, 3], [oo, 5]], gas: [[2004000000, 3], [oo, 4.5]], con: 2, ind: 1 } },
      simplificado: { m: [30025, 43990, 61675, 76570, 90070, 112880, 134990, 204810, 229250, 262530, 316525] },
      casa: { t: [[226100000, 2.7], [oo, 3.5]], unica: { tope: 226100000, excedente: true } },
      auto: { u: 3, n: 3, ag: 1.5 },
      alquiler: { viv: { a: 0, motivo: 'por ser para vivienda' }, com: { a: 0.5 } },
      patente: { marginal: true, adicional: 10, tope: 6, t: [[7460000, 0, 1.6], [17155000, 119350, 4], [26850000, 507150, 4.5], [36550000, 943500, 5.5], [50350000, 1477000, 6.5], [73100000, 2374000, 7], [oo, 3965000, 8]], nota: 'Incluye el 10 % adicional para el subte. La escala 2027 es más baja.' },
      justicia: { a: 3, suc: 1.5 }, fuentes: { justicia: ley('Ley 23.898 de tasas judiciales', 'https://servicios.infoleg.gob.ar/infolegInternet/verNorma.do?id=298') } },

    { id: 'catamarca', nombre: 'Catamarca', region: 'noa', org: 'Impuestos a cargo de ARCAT',
      ley: ley('Ley Impositiva 2026 de Catamarca (5927)', 'https://dgrentas.arcat.gob.ar/leyes_Decretos/2025/legislacion_leyes%20y%20decretos_2025_ley5927.pdf'),
      iibb: { general: 3, act: { com: 3, prof: 3, serv: 3, con: 2.5, ind: 1.5 }, nota: 'Las empresas con ingresos anuales de más de $ 3.255 millones pagan alícuotas mayores.' },
      casa: { a: 0 }, auto: { u: 1, n: 1 },
      alquiler: { viv: { a: 0 }, com: { a: 0 } },
      patente: { a: 2, nota: 'Los híbridos y eléctricos pagan 1,5 % y los de más de 20 años están exentos.' },
      justicia: { a: 1, otros: [['eje', 'Ejecutivo', 0.6]] } },

    { id: 'chaco', nombre: 'Chaco', region: 'nea', org: 'Impuestos a cargo de ATP Chaco',
      ley: ley('Ley Tarifaria del Chaco', 'https://m-atp.chaco.gob.ar/documentos/legislativos/ley-tarifaria-provincial-antes-ley-2071-01-01-25.pdf'),
      iibb: { act: { com: 4.95 }, nota: GRANDE + ' Incluye el adicional provincial. El comercio mayorista paga menos.' },
      casa: { a: 2.5, nota: ANTES }, auto: { u: 1.5, n: 1 } },

    { id: 'chubut', nombre: 'Chubut', region: 'patagonia', patagonia: true, org: 'Impuestos a cargo de la DGR y los municipios',
      ley: ley('Ley de Obligaciones Tributarias 2026 de Chubut (XXIV-119)', 'https://leyes-ar.com/obligaciones_tributarias_para_el_ejercicio_2026_chubut/9.htm'),
      iibb: { act: { com: 5, gas: 4.5, con: 4 }, nota: 'En construcción es la alícuota de reparaciones y mantenimiento.' },
      casa: { a: 3.6 }, auto: { u: 2, n: 2, nota: 'Los híbridos pagan 0,5 % y los eléctricos 0,2 %.' },
      alquiler: { viv: { a: 1.2 }, com: { a: 1.2 } },
      patente: { a: 2.7, ciudad: 'Comodoro Rivadavia' } },

    { id: 'cordoba', nombre: 'Córdoba', region: 'pampeana', org: 'Impuestos a cargo de Rentas Córdoba',
      ley: ley('Ley Impositiva 2026 de Córdoba (11.090)', 'https://www.rentascordoba.gob.ar/cms/wp-content/uploads/2026/02/ley_n_11090_%E2%80%93_ley_impositiva_anual_2026.pdf'),
      iibb: { general: 4.75, act: { com: [[88100000, 2.5], [431800000, 4.75], [oo, 5]], prof: [[88100000, 3.5], [431800000, 4.75], [oo, 5.5]], gas: [[88100000, 3], [oo, 4]], con: [[88100000, 1.5], [oo, 2.5]], ind: 1.2 } },
      simplificado: { m: [12560, 21900, 29290, 43820, 59340, 75350, 91150, 143170, 171960, 202500, 230270] },
      casa: { a: 1 }, auto: { u: 1.5, n: 1.5 },
      alquiler: { viv: { a: 0.5, exMes: 1230000 }, com: { a: 0.5, exMes: 1230000 } },
      patente: { marginal: true, t: [[15785242, 0, 0.85], [24354374, 134174.56, 1.49], [32784734, 261854.62, 1.85], [oo, 417816.28, 2.1]] },
      justicia: { a: 2 } },

    { id: 'corrientes', nombre: 'Corrientes', region: 'nea', org: 'Impuestos a cargo de la DGR',
      ley: ley('Ley Tarifaria de Corrientes (6249)', 'https://www.dgrcorrientes.gov.ar/rentascorrientes/contenidos/archivos%20pdf/Ley%206249%20_modif%202705.pdf'),
      iibb: { general: 2.9, act: { com: 2.9, prof: 2.9, serv: 2.9, ind: 1.75 } },
      casa: { a: 2.5, nota: ANTES }, auto: { u: 1, n: 1 }, patente: { a: 2.5 }, fuentes: { patente: F.uade } },

    { id: 'entre-rios', nombre: 'Entre Ríos', region: 'pampeana', org: 'Impuestos a cargo de ATER',
      ley: ley('Ley Impositiva de Entre Ríos (9622, con los cambios 2026)', 'https://www.argentina.gob.ar/normativa/provincial/ley-9622-123456789-0abc-defg-226-9001evorpyel/actualizacion'),
      iibb: { general: 3.5, act: { com: [[1040000000, 3.5], [5200000000, 4], [oo, 5]], ind: [[1430000000, 0], [5200000000, 1], [oo, 1.5]] } },
      simplificado: { m: [10843, 16242, 22785, 28639, 39587, 51681, 97344, 159051, 310752, 355866, 429070] },
      casa: { a: 2.3 }, auto: { u: 1, n: 1.25, nota: 'Si un comercio vende y no está en el Registro de Agencias de ATER, se paga 2,5 %.' },
      alquiler: { viv: { a: 1 }, com: { a: 1 } },
      fuentes: { iibb: ley('Decreto 301/2026, topes de facturación de Entre Ríos', 'https://dosflorines.com.ar/ingresos-brutos-2026-en-entre-rios-actualizaron-los-montos-a-industria-agro-y-comercio/') } },

    { id: 'formosa', nombre: 'Formosa', region: 'nea', org: 'Impuestos a cargo de ATP Formosa',
      ley: ley('Ley Impositiva de Formosa (1590)', 'https://siap.blogdelcontador.com.ar/normativa/ley-formosa-1590/'),
      iibb: { general: 3, act: { com: 3, serv: 3, con: 2.5, ind: 1.5 } },
      casa: { a: 2, nota: ANTES }, auto: { u: 1.5, n: 3, ag: 0.75, agLabel: 'Usado, agencia inscripta', nota: 'El 0 km comprado a un concesionario inscripto en Formosa paga la mitad.' },
      patente: { a: 2 }, justicia: { a: 1.5, suc: 1.4 }, fuentes: { patente: F.uade, justicia: ley('Poder Judicial de Formosa, tasa judicial', 'https://jusformosa.gob.ar/fx/prensa/2024/PresentacionTasaJudicial122024.pdf') } },

    { id: 'jujuy', nombre: 'Jujuy', region: 'noa', org: 'Impuestos a cargo de Rentas Jujuy',
      ley: ley('Ley Impositiva 2026 de Jujuy (6492)', 'https://siap.blogdelcontador.com.ar/rubro_normativa/ley-impositiva-jujuy/'),
      iibb: { general: 3.5, act: { com: [[80000000, 2.5], [1236000000, 3.5], [oo, 4.5]], prof: 1.8, serv: 3.5 }, nota: 'Hay un mínimo mensual de $ 13.800.' },
      simplificado: { m: [18300, 30400, 42500, 55100, 73800, 93800, 136100, 238900, 267400, 306100, 369100] },
      casa: { a: 2 }, auto: { u: 2, n: 2, nota: 'Los híbridos pagan 1,5 % y los eléctricos 1 %.' },
      alquiler: { viv: { a: 0, motivo: 'por ser para vivienda' }, com: { a: 0.5 } }, patente: { a: 2 },
      fuentes: { patente: F.uade, simplificado: ley('Rentas Jujuy, Resolución General 1763/2026', 'https://rentasjujuy.gob.ar/wp-content/uploads/2026/07/RG-1763-2026-actualizacion-valores-SUT-AGO26.pdf') } },

    { id: 'la-pampa', nombre: 'La Pampa', region: 'pampeana', patagonia: true, org: 'Impuestos a cargo de la DGR',
      ley: ley('Ley Impositiva 2026 de La Pampa (3636)', 'https://dgr.lapampa.gob.ar/Documentacion/NOR_Ley_Impositiva_A%F1o_2026/Ley_3636_Impositiva_A%C3%B1o_2026.pdf'),
      iibb: { act: { com: 3.9 }, nota: GRANDE },
      casa: { a: 3, unica: { label: '¿Es la primera venta de una vivienda nueva?', que: 'la primera transferencia de una vivienda nueva', requisito: 'Confirmá las condiciones con el escribano.' } },
      auto: { u: 1, n: 0 },
      alquiler: { viv: { a: 0.5 }, com: { a: 0.5 }, nota: 'Es la alícuota para inmuebles urbanos si se paga dentro de los 15 días hábiles; después es 1 %.' },
      patente: { t: [[12914443, 0, 2], [15193462, 0, 2.3], [17874662, 0, 2.5], [21029014, 0, 2.6], [24740016, 0, 2.7], [29105901, 0, 2.8], [34242237, 0, 2.9], [oo, 0, 3]], nota: 'Es la escala de autos; las camionetas tienen otra. Hay descuentos de hasta 10 % por buen cumplimiento.' } },

    { id: 'la-rioja', nombre: 'La Rioja', region: 'noa', org: 'Impuestos a cargo de la DGIP',
      ley: ley('Ley Impositiva 2026 de La Rioja (10.852)', 'https://www.dgiplarioja.gob.ar/archivos/Legislacion/Leyes%20Impositivas/LEY%20IMPOSITIVA%202026.pdf'),
      iibb: { general: 3, act: { com: 4.25 }, nota: GRANDE },
      casa: { a: 2.5 }, auto: { u: 1, n: 1, nota: 'El mínimo es $ 16.000.' },
      alquiler: { viv: { a: 2 }, com: { a: 2 } }, patente: { a: 2.5, nota: 'Los híbridos y eléctricos no pagan el primer año.' } },

    { id: 'mendoza', nombre: 'Mendoza', region: 'cuyo', org: 'Impuestos a cargo de ATM',
      ley: ley('Ley Impositiva 2026 de Mendoza (9680)', 'https://atm.mendoza.gov.ar/wp-content/uploads/2025/12/Ley-Impositiva-2026.pdf'),
      iibb: { act: { com: [[450e6, 2.5], [4500e6, 3.5], [oo, 4.5]], prof: [[450e6, 3], [4500e6, 4], [oo, 5]], gas: [[450e6, 1.75], [4500e6, 2.75], [oo, 3.75]], con: 2, ind: [[450e6, 0.5], [4500e6, 1], [oo, 1.5]] } },
      simplificado: { m: [14227, 22332, 33402, 44059, 60974, 76414, 91381, 138645, 162949, 195491, 267838] },
      casa: { a: 2, nota: 'En 2027 baja a 1,75 %.' }, auto: { u: 1.5, n: 1.5, ag: 0.5, nota: 'La alícuota de agencia pide factura y que el vendedor figure en el registro de ATM.' },
      alquiler: { viv: { a: 0, motivo: 'por ser para vivienda' }, com: { a: 1, libreAnual: 62e6 } },
      patente: { t: [[7.1e6, 0, 1.5], [14.2e6, 0, 1.6], [23.7e6, 0, 1.7], [35.5e6, 0, 1.8], [47.3e6, 0, 2], [59.1e6, 0, 2.25], [87.5e6, 0, 2.5], [oo, 0, 3]] },
      justicia: { a: 3, suc: 3, min: 23100 } },

    { id: 'misiones', nombre: 'Misiones', region: 'nea', org: 'Impuestos a cargo de ATM Misiones',
      ley: ley('Misiones, alícuotas de Ingresos Brutos (Ley XXII-25)', 'https://atmisiones.gob.ar/wp-content/uploads/2024/02/alicuotas.pdf'),
      iibb: { act: { com: 4.5 }, nota: GRANDE },
      casa: { a: 3, unica: { a: 2.5, label: '¿Es vivienda única o económica?' } }, auto: { u: 3, n: 3 }, patente: { a: 2 },
      fuentes: { patente: F.uade, casa: ley('Misiones, alícuotas del impuesto de sellos (Ley VII-79)', 'https://mail.bolsacombblanca.com.ar/pdf/sellos/2024/misiones-vii-79.pdf') } },

    { id: 'neuquen', nombre: 'Neuquén', region: 'patagonia', patagonia: true, org: 'Impuestos a cargo de Rentas y los municipios',
      ley: ley('Ley Impositiva 2026 de Neuquén (3541)', 'https://siap.blogdelcontador.com.ar/numero/3541/'),
      iibb: { general: 3, act: { com: 5, prof: 4, serv: 5, gas: 4, con: 2.25, ind: 1.5 }, nota: 'Los comercios minoristas y las microempresas chicas tienen alícuotas reducidas, de 2 % a 3,5 %, y la industria micro y pequeña no paga.' },
      simplificado: { m: [13000, 19500, 27300, 37700, 42900, 53300, 65000, 88400, 117000, 130000, 149500] },
      casa: { a: 3 }, auto: { u: 1.4, n: 1.4 }, alquiler: { viv: { a: 1.4 }, com: { a: 1.4 } },
      patente: { a: 2, ciudad: 'Neuquén capital' } },

    { id: 'rio-negro', nombre: 'Río Negro', region: 'patagonia', patagonia: true, org: 'Impuestos a cargo de la Agencia de Recaudación',
      ley: ley('Ley Impositiva 2026 de Río Negro (5837)', 'https://siap.blogdelcontador.com.ar/organismo/legislatura-de-la-provincia-de-rio-negro/'),
      iibb: { act: { com: 5, prof: 5, gas: 4, con: 2, ind: 1 }, nota: 'La alícuota profesional es la de servicios jurídicos y contables.' },
      simplificado: { m: [20759.14, 30753.61, 40924.95, 61895.16, 82527.97, 102898.2, 122677.8, 198843.76, 230395.02, 270338.05, 304988.49] },
      casa: { t: [[55e6, 1], [oo, 1.5]], porValuacion: true, nota: 'Se paga 1 % si la valuación fiscal no pasa los $ 55 millones, y 1,5 % si los pasa. Si no la completás, usamos el precio.' },
      auto: { u: 2, n: 2 }, alquiler: { viv: { a: 0.75 }, com: { a: 1 } },
      patente: { a: 3.5, nota: 'La provincia aplica topes y bonificaciones: la mayoría de los autos paga menos.' }, fuentes: { patente: F.uade } },

    { id: 'salta', nombre: 'Salta', region: 'noa', org: 'Impuestos a cargo de la DGR y los municipios',
      ley: ley('Ley Impositiva de Salta (6611)', 'https://www.argentina.gob.ar/normativa/provincial/ley-6611-123456789-0abc-defg-116-6000avorpyel/actualizacion'),
      iibb: { general: 3, act: { com: 5, serv: 3, con: 2, ind: 0 } },
      simplificado: { m: [18080.34, 26503.98, 36232.69, 53170.87, 71905.09, 92126.12, 136117.41, 220613.72, 339179.8, 405729.03, 528330.46] },
      casa: { a: 2.5, nota: ANTES }, auto: { u: 2.5, n: 2.5 }, patente: { a: 2 },
      fuentes: { patente: F.uade, simplificado: ley('Monotributo Unificado de Salta, importes desde agosto 2026', 'https://tributosimple.com/valores-monotributo-unificado-salta/') } },

    { id: 'san-juan', nombre: 'San Juan', region: 'cuyo', org: 'Impuestos a cargo de la DGR',
      ley: ley('Ley Impositiva 2026 de San Juan', 'https://abc.dgrsj.gob.ar/uploads/pdfs/c5ff7198-7bb0-4594-9079-9ac7cae18c15.pdf'),
      iibb: { general: 3, act: { com: 3, serv: 3, con: 2, ind: 1.5 }, nota: 'En construcción es la alícuota para inscriptos.' },
      simplificado: { m: [11000, 29000, 43000, 61000, 76000, 90000, 112000, 134000, 204000, 229000, 262000] },
      casa: { a: 1.3, adicional: 20 }, auto: { u: 0.48, nota: 'Incluye el adicional del 20 %. Si el usado viene de otra provincia se paga más.' },
      alquiler: { viv: { a: 0.4 }, com: { a: 0.4 }, adicional: 20 }, patente: { a: 2, nota: 'El mínimo es $ 10.000.' }, justicia: { a: 3 } },

    { id: 'san-luis', nombre: 'San Luis', region: 'cuyo', org: 'Impuestos a cargo de Rentas San Luis',
      ley: ley('Ley Impositiva 2026 de San Luis (VIII-0254-2025)', 'https://siap.blogdelcontador.com.ar/normativa/ley-san-luis-viii-254-2025/'),
      iibb: { general: 4.2, act: { com: 4.2 }, nota: 'Es la alícuota general. Según el informe de la Cámara de Comercio, con los descuentos el comercio minorista termina pagando 3,36 %.' },
      casa: { a: 1.2 }, auto: { u: 0.5, n: 0.5, nota: 'Si lo comprás fuera de San Luis se paga 1,5 %.' }, alquiler: { viv: { a: 1.2 }, com: { a: 1.2 } },
      patente: { t: [[10e6, 0, 2.5], [20e6, 0, 2.75], [30e6, 0, 3], [40e6, 0, 3.5], [50e6, 0, 3.75], [60e6, 0, 4], [70e6, 0, 4.5], [80e6, 0, 4.75], [oo, 0, 5]], nota: 'El mínimo es $ 10.920.' },
      justicia: { a: 3, suc: 3, fijo: 11500 } },

    { id: 'santa-cruz', nombre: 'Santa Cruz', region: 'patagonia', patagonia: true, org: 'Impuestos a cargo de ASIP y los municipios',
      ley: ley('Ley Impositiva de Santa Cruz (3485)', 'https://www.dentrode.com.ar/tablas/provincias/santacruz.pdf'),
      iibb: { act: { com: 5 }, nota: GRANDE + ' El comercio mayorista paga 3 %.' },
      casa: { a: 3.6 }, auto: { u: 3, n: 3 }, alquiler: { viv: { a: 1.4 }, com: { a: 1.4 } },
      sellos: ley('Santa Cruz, alícuotas del impuesto de sellos vigentes en 2026', 'https://bcbb.com/pdf/sellos/2026/santa-cruz.pdf') },

    { id: 'santa-fe', nombre: 'Santa Fe', region: 'pampeana', org: 'Impuestos a cargo de API',
      ley: ley('Ley 14.426, cambios impositivos 2026 de Santa Fe', 'https://www.cpcesfe2.org.ar/wp-content/uploads/2026/01/Ley-Santa-Fe-14426.pdf'),
      iibb: { general: 4.5, act: { com: [[180e6, 2.5], [oo, 4.5]], prof: 4.5, serv: 4.5, con: 2, ind: [[1300e6, 0], [oo, 1.5]] }, nota: 'Los comercios que superan el tope de empresa mediana pagan 5 %.' },
      simplificado: { topes: [12009410.45, 24670494.31, 36028231.33, 45151659.41, 81924660.37, 91699761.9, 105012519.2, 126610838.75], m: [12269, 25122, 42882, 61344, 82376, 134373, 186953, 237197], nota: 'Santa Fe tiene sus propias ocho categorías, según la facturación anual.' },
      casa: { a: 2.5 }, auto: { u: 1.2, n: 1.2 },
      alquiler: { viv: { a: 0.5, unica: { a: 0.1, label: '¿Es vivienda única y permanente?' } }, com: { a: 0.5 }, nota: 'Si el contrato tiene garante, se suma otro 0,5 %.' },
      patente: { a: 2.3, modelos: [['n', 'Auto 2021 a 2026', 2.3], ['m', 'Auto 2016 a 2020', 2], ['v', 'Auto 2011 a 2015', 1.8], ['p', 'Pick up o furgón', 2]], nota: 'Los autos de más de 15 años pagan un mínimo fijo, y los de más de 20 están exentos.' },
      sellos: ley('Santa Fe, alícuotas del impuesto de sellos 2026', 'https://bcbb.com/pdf/sellos/2026/santa-fe.pdf'),
      fuentes: { patente: ley('Santa Fe, alícuotas de patente 2026', 'https://www.santafe.gov.ar/e-pt-cons-valua/ALICUOTAS-MT.pdf') } },

    { id: 'santiago-del-estero', nombre: 'Santiago del Estero', region: 'noa', org: 'Impuestos a cargo de la DGR',
      ley: ley('Ley Impositiva de Santiago del Estero (6793)', 'https://www.argentina.gob.ar/normativa/provincial/ley-6793-123456789-0abc-defg-397-6000gvorpyel/actualizacion'),
      iibb: { general: 3, act: { com: 3, prof: 3, serv: 3, gas: 3 }, nota: 'Si pagás en término hay un descuento del 10 %.' },
      casa: { a: 1, nota: ANTES }, auto: { u: 1, n: 0 }, alquiler: { viv: { a: 1 }, com: { a: 1 } } },

    { id: 'tierra-del-fuego', nombre: 'Tierra del Fuego', region: 'patagonia', patagonia: true, org: 'Impuestos a cargo de AREF y los municipios',
      ley: ley('Ley Impositiva de Tierra del Fuego (1075)', 'https://www.legistdf.gob.ar/lp/leyes/Provinciales/LEYP1075.pdf'),
      iibb: { act: { com: 4.72 }, nota: GRANDE + ' Incluye los adicionales provinciales.' },
      casa: { a: 1, nota: ANTES }, auto: { u: 1, n: 1 }, patente: { a: 2.5, ciudad: 'Río Grande' } },

    { id: 'tucuman', nombre: 'Tucumán', region: 'noa', org: 'Impuestos a cargo de Rentas Tucumán',
      ley: ley('Ley Impositiva de Tucumán (8467)', 'https://www.rentastucuman.gob.ar/nomina/rentastuc2/nwx1ut2pa3lo/leyimpositiva.pdf'),
      iibb: { act: { com: 5 }, nota: GRANDE },
      casa: { a: 2, unica: { requisito: 'Tenés que demostrar que no tenés otra propiedad.' } }, auto: { u: 1, n: 2, nota: 'Algunos registros informan que la inscripción de 0 km está exenta: confirmalo antes de pagar.' },
      alquiler: { viv: { a: 0.5 }, com: { a: 2 } }, patente: { a: 2 },
      justicia: { a: 2, suc: 1, otros: [['eje', 'Ejecutivo', 1]] } }
  ];
  /* Fuentes por tema cuando no alcanza con la ley de la provincia */
  for (const p of lista) {
    p.de = { caba: 'la Ciudad de Buenos Aires', 'buenos-aires': 'la Provincia de Buenos Aires' }[p.id] || p.nombre;
    const f = p.fuentes = p.fuentes || {};
    f.iibb = [f.iibb, p.ley, p.iibb.nota && p.iibb.nota.startsWith(GRANDE) || p.id === 'san-luis' ? F.cac : null].filter(Boolean);
    f.casa = [f.casa || p.sellos || p.ley, F.casa];
    f.auto = [p.sellos || p.ley, F.auto];
    f.alquiler = p.sellos || p.ley;
    if (p.herencia) f.herencia = p.sellos;
    if (p.patente && p.patente.ciudad) f.patente = F.uade;
    if (f.patente === F.uade) f.patente = [F.uade];
  }
  return { REGIONES, FUENTES: F, lista };
})();
