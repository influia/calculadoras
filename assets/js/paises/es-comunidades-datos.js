/* España: lo que cambia en cada comunidad. Consultado el 28/12/2026.
   irpf: escala autonómica de 2026 [hasta, %] · itp: vivienda usada · ajd: vivienda nueva · coche: ITP de un coche usado
   isd: herencias de hijos, cónyuge y padres · fiestas: festivos propios de 2027 [mes, día, nombre]
   Si un dato no se pudo confirmar, no está. ENERO: leyes de presupuestos (en 2027 cambian Aragón, Castilla y León, Galicia y Navarra). */
(function () {
  'use strict';
  const C = window.Calc, I = Infinity;
  /* reg: general = p. ej. tramos que solo pagan lo que pasa; unico = el tipo se aplica a todo el precio */
  const REGIONES = {
    norte: { nombre: 'Norte', color: '#4fc1c6' }, centro: { nombre: 'Centro', color: '#f7e463' }, este: { nombre: 'Mediterráneo', color: '#ff9f6b' }, sur: { nombre: 'Sur', color: '#e8452c' }, islas: { nombre: 'Canarias', color: '#8c9bff' }
  };
  const SJ = [3, 19, 'San José'], JS = [3, 25, 'Jueves Santo'], LP = [3, 29, 'Lunes de Pascua'], AS = [8, 16, 'Lunes siguiente a la Asunción'];
  /* Reducidos: { id, n: quién, t: tipo o tramos, max: precio máximo, u: tipo según el precio total, ajd } */
  const L = [
    { id: 'andalucia', nombre: 'Andalucía', de: 'de Andalucía', en: 'en Andalucía', region: 'sur', capital: 'Sevilla',
      irpf: [[13000, 9.5], [21100, 12], [35200, 15], [60000, 18.5], [I, 22.5]],
      itp: [[I, 7]], ajd: 1.2, red: [
        { id: 'vh', n: 'Vivienda habitual de hasta 150.000 €', t: 6, max: 150000, ajd: 1 },
        { id: 'joven', n: 'Menor de 35 años, vivienda habitual de hasta 150.000 €', t: 3.5, max: 150000, ajd: 0.3 },
        { id: 'num', n: 'Familia numerosa o discapacidad desde el 33 %, hasta 250.000 €', t: 3.5, max: 250000, ajd: 0.1 }],
      coche: { t: 4, potente: 8 }, isd: { reduccion: 1000000, bonif: 99, tarifa: 'and' }, fiestas: [[3, 1, 'Día de Andalucía'], JS, AS] },
    { id: 'aragon', nombre: 'Aragón', de: 'de Aragón', en: 'en Aragón', region: 'norte', capital: 'Zaragoza',
      irpf: [[13072.5, 9.5], [21210, 12], [36960, 15], [52500, 18.5], [60000, 20.5], [80000, 23], [90000, 24], [130000, 25], [I, 25.5]],
      itp: [[400000, 8], [450000, 8.5], [500000, 9], [750000, 9.5], [I, 10]], ajd: 1.5, red: [
        { id: 'joven', n: 'Menor de 35 años o discapacidad desde el 65 %, hasta 100.000 €', b: 12.5, max: 100000, ajdB: 30 },
        { id: 'num', n: 'Familia numerosa con renta de hasta 35.000 €', b: 50, ajdB: 60 }],
      coche: { t: 4, viejo: 'Con 10 años o más, cuota fija de 0, 20 o 30 € según la cilindrada.' }, isd: { reduccion: 500000, menores: 3000000, bonif: 0, bonifI: 99, tarifa: 'est', nota: 'La bonificación del 99 % es solo para hijos menores de 21 años. Hay una ley en trámite que la ampliaría a los demás en 2027.' }, fiestas: [JS, [4, 23, 'San Jorge, Día de Aragón'], AS] },
    { id: 'asturias', nombre: 'Asturias', de: 'de Asturias', en: 'en Asturias', region: 'norte', capital: 'Oviedo',
      irpf: [[12450, 9], [17707.2, 12], [33007.2, 14], [53407.2, 19.2], [70000, 21.5], [90000, 22.5], [175000, 25], [I, 26]],
      itp: [[300000, 8], [500000, 9], [I, 10]], unico: true, ajd: 1.2, red: [
        { id: 'joven', n: 'Hasta 35 años, familia numerosa o monoparental, o zona rural', u: [[150000, 4], [I, 6]] }],
      coche: { t: 4, potente: 8 }, isd: { reduccion: 300000, bonif: 0, tarifa: 'ast', coefI: [0, 0.02, 0.03, 0.04] }, fiestas: [JS, AS, [9, 8, 'Día de Asturias']] },
    { id: 'baleares', nombre: 'Islas Baleares', corto: 'Baleares', de: 'de las Islas Baleares', en: 'en las Islas Baleares', region: 'este', capital: 'Palma',
      irpf: [[10000, 9], [18000, 11.25], [30000, 14.25], [48000, 17.5], [70000, 19], [90000, 21.75], [120000, 22.75], [175000, 23.75], [I, 24.75]],
      itp: [[400000, 8], [600000, 9], [1000000, 10], [2000000, 12], [I, 13]], ajd: 1.5, ajdCaro: [1000000, 2], red: [
        { id: 'vh', n: 'Vivienda habitual de hasta 331.859,70 € (378.211,68 € en Ibiza y Formentera)', t: [[270151.20, 4], [I, 8]], max: 378211.68, ajd: 1 },
        { id: 'joven', n: 'Menor de 36 años, familia numerosa o discapacidad, vivienda habitual', t: [[270151.20, 2], [I, 8]], max: 378211.68, ajd: 0.5 },
        { id: 'joven30', n: 'Menor de 30 años o discapacidad, con renta baja e hipoteca', t: 0, max: 378211.68, ajd: 0.5 }],
      coche: { t: 4, potente: 8 }, isd: { reduccion: 25000, bonif: 100, tarifa: 'est' }, fiestas: [[3, 1, 'Día de las Islas Baleares'], JS, LP] },
    { id: 'canarias', nombre: 'Canarias', de: 'de Canarias', en: 'en Canarias', region: 'islas', capital: 'Las Palmas de Gran Canaria y Santa Cruz de Tenerife',
      irpf: [[13748, 9], [19422, 11.5], [35924, 14], [57566, 18.5], [93268, 23.5], [123745, 25], [I, 26]],
      itp: [[I, 6.5]], ajd: 0.75, impuesto: 'IGIC', red: [
        { id: 'vh', n: 'Vivienda habitual de hasta 200.000 €', t: 5, max: 200000, ajd: 0.4 },
        { id: 'joven', n: 'Hasta 40 años, primera vivienda y renta de hasta 46.455 €', t: 4, ajd: 0.4 },
        { id: 'num', n: 'Familia numerosa o monoparental, o discapacidad desde el 65 %, con límite de renta', t: 1, ajd: 0.4 }],
      coche: { t: 5.5, viejo: 'Con 10 años o más, cuota fija de 40, 70 o 115 € según la cilindrada.' }, isd: { canarias: true, reduccion: 0, bonif: 99.9, tarifa: 'est' },
      fiestas: [JS, AS], notaFiestas: 'Además, cada isla tiene su propio festivo: 2 de febrero en Tenerife, 5 de agosto en La Palma, 8 de septiembre en Gran Canaria, 15 de septiembre en Lanzarote, 17 de septiembre en Fuerteventura, 24 de septiembre en El Hierro y 4 de octubre en La Gomera.' },
    { id: 'cantabria', nombre: 'Cantabria', de: 'de Cantabria', en: 'en Cantabria', region: 'norte', capital: 'Santander',
      irpf: [[13000, 8.5], [21000, 11], [35200, 14.5], [60000, 18], [90000, 22.5], [I, 24.5]],
      itp: [[I, 9]], ajd: 1.5, red: [
        { id: 'vh', n: 'Vivienda habitual', t: [[300000, 7], [I, 9]], ajd: 1 },
        { id: 'joven', n: 'Menor de 40 años, familia numerosa o monoparental, discapacidad del 33 % al 65 % o zona despoblada', t: [[300000, 4], [I, 9]], ajd: 0.1 },
        { id: 'disc', n: 'Discapacidad desde el 65 %', t: 3, ajd: 0.05 }],
      coche: { t: 6, viejo: 'Con 10 años o más, cuota fija de 45, 60 o 90 € según la cilindrada.' }, isd: { reduccion: 50000, bonif: 100, tarifa: 'est' }, fiestas: [JS, [7, 28, 'Día de las Instituciones'], [9, 15, 'La Bien Aparecida']] },
    { id: 'castilla-la-mancha', nombre: 'Castilla-La Mancha', de: 'de Castilla-La Mancha', en: 'en Castilla-La Mancha', region: 'centro', capital: 'Toledo',
      irpf: [[12450, 9.5], [20200, 12], [35200, 15], [60000, 18.5], [I, 22.5]],
      itp: [[I, 9]], ajd: 1.5, red: [
        { id: 'vh', n: 'Primera vivienda habitual de hasta 240.000 €, con hipoteca de más del 50 %', t: 6, max: 240000, ajd: 0.75 },
        { id: 'num', n: 'Familia numerosa o monoparental, o discapacidad desde el 65 %', t: 5, ajd: 0.5 },
        { id: 'joven', n: 'Menor de 36 años, vivienda habitual', t: 3, ajd: 0.25 }],
      coche: { t: 6 }, isd: { reduccion: null, bonifBase: [[175000, 100], [225000, 95], [275000, 90], [300000, 85], [I, 80]], tarifa: 'est' }, fiestas: [JS, [5, 27, 'Corpus Christi'], [5, 31, 'Día de Castilla-La Mancha']] },
    { id: 'castilla-y-leon', nombre: 'Castilla y León', de: 'de Castilla y León', en: 'en Castilla y León', region: 'centro', capital: 'Valladolid',
      irpf: [[12450, 9], [20200, 12], [35200, 14], [53407.2, 18.5], [I, 21.5]],
      itp: [[250000, 8], [I, 10]], ajd: 1.5, red: [
        { id: 'joven', n: 'Menor de 36 años, familia numerosa, discapacidad desde el 65 % o VPO, con límite de renta', t: 4, ajd: 0.5 },
        { id: 'rural', n: 'Menor de 36 años en un municipio rural, hasta 150.000 €', t: 0.01, max: 150000, ajd: 0.01 }],
      coche: { t: 5, potente: 8 }, isd: { reduccion: 400000, bonif: 99, tarifa: 'est' }, fiestas: [JS, [4, 23, 'Día de Castilla y León'], AS] },
    { id: 'cataluna', nombre: 'Cataluña', de: 'de Cataluña', en: 'en Cataluña', region: 'este', capital: 'Barcelona',
      irpf: [[12500, 9.5], [22000, 12.5], [33000, 16], [53000, 19], [90000, 21.5], [120000, 23.5], [175000, 24.5], [I, 25.5]],
      itp: [[600000, 10], [900000, 11], [1500000, 12], [I, 13]], ajd: 1.5, red: [
        { id: 'joven', n: 'Hasta 35 años, familia numerosa o monoparental, o discapacidad desde el 65 %, con renta de hasta 36.000 €', t: 5, ajd: 1.5, ajdNota: 'Hasta los 35 años hay además una bonificación del 100 % del AJD.' }],
      coche: { t: 5, viejo: 'Con 10 años o más está exento, salvo coches de más de 40.000 € o clásicos.' }, isd: { cataluna: true, tarifa: 'cat' }, fiestas: [LP, [6, 24, 'San Juan'], [9, 11, 'Diada de Cataluña']] },
    { id: 'comunidad-valenciana', nombre: 'Comunidad Valenciana', corto: 'C. Valenciana', de: 'de la Comunidad Valenciana', en: 'en la Comunidad Valenciana', region: 'este', capital: 'València',
      irpf: [[12000, 8.8], [22000, 11.7], [32000, 14.6], [42000, 17], [52000, 19.4], [62000, 21.9], [72000, 24.4], [100000, 26.1], [150000, 27.35], [200000, 28.35], [I, 29.35]],
      itp: [[1000000, 9], [I, 11]], unico: true, ajd: 1.4, red: [
        { id: 'joven', n: 'Menor de 35 años, primera vivienda habitual, con límite de renta', u: [[180000, 6], [I, 8]], ajd: 0.1 },
        { id: 'num', n: 'Familia numerosa o monoparental, o discapacidad, con límite de renta', u: [[180000, 3], [I, 4]], ajd: 0.1 },
        { id: 'vh', n: 'Vivienda nueva habitual (AJD reducido)', solo: 'nueva', ajd: 0.1 }],
      coche: { t: 6, viejo: 'Con más de 12 años, cuota fija de 40, 60 o 140 € según la cilindrada.' }, isd: { reduccion: 100000, menor: [8000, 156000], bonif: 99, tarifa: 'val' }, fiestas: [SJ, LP, [10, 9, 'Día de la Comunidad Valenciana']] },
    { id: 'extremadura', nombre: 'Extremadura', de: 'de Extremadura', en: 'en Extremadura', region: 'sur', capital: 'Mérida',
      irpf: [[12450, 7.75], [20200, 9.75], [24200, 16], [35200, 17.5], [60000, 21], [80200, 23.5], [99200, 24], [120200, 24.5], [I, 25]],
      itp: [[360000, 8], [600000, 10], [I, 11]], ajd: 1.5, red: [
        { id: 'vh', n: 'Vivienda habitual de hasta 200.000 € con límite de renta', t: 7, max: 200000, ajd: 0.5 },
        { id: 'joven', n: 'Lo anterior y menor de 36 años, familia numerosa, discapacidad desde el 65 % o municipio pequeño', t: 4, max: 200000, ajd: 0.5 }],
      coche: { t: 6 }, isd: { reduccion: 500000, bonif: 99, tarifa: 'est' }, fiestas: [JS, [9, 8, 'Día de Extremadura'], [10, 11, 'Festivo que sustituye al 15 de agosto']] },
    { id: 'galicia', nombre: 'Galicia', de: 'de Galicia', en: 'en Galicia', region: 'norte', capital: 'Santiago de Compostela',
      irpf: [[12985.35, 9], [21068.6, 11.65], [35200, 14.9], [60000, 18.4], [I, 22.5]],
      itp: [[I, 8]], ajd: 1.5, red: [
        { id: 'vh', n: 'Vivienda habitual, con patrimonio familiar de hasta 240.000 €', t: 7, ajd: 1 },
        { id: 'joven', n: 'Menor de 36 años o familia monoparental, con límite de patrimonio', t: 3, ajd: 0.5 },
        { id: 'num', n: 'Familia numerosa con límite de patrimonio, o discapacidad desde el 65 %', t: 3, ajd: 0.5 }],
      coche: { t: 3, viejo: 'Con 15 años o más, cuota fija de 22 o 38 € según la cilindrada.' }, isd: { reduccion: 1000000, menor: [100000, 1500000], bonif: 0, bonifI: 99, tarifa: 'gal' }, fiestas: [SJ, JS, [5, 17, 'Día de las Letras Gallegas']] },
    { id: 'madrid', nombre: 'Comunidad de Madrid', corto: 'Madrid', de: 'de la Comunidad de Madrid', en: 'en la Comunidad de Madrid', region: 'centro', capital: 'Madrid',
      irpf: [[13362.22, 8.5], [19004.63, 10.7], [35425.68, 12.8], [57320.4, 17.4], [I, 20.5]],
      itp: [[I, 6]], ajd: 0.75, ajdU: [[120000, 0.4], [180000, 0.5], [I, 0.75]], red: [
        { id: 'vh', n: 'Vivienda habitual de hasta 250.000 €', b: 10, max: 250000, ajdB: 10 },
        { id: 'num', n: 'Familia numerosa, vivienda habitual', t: 4 },
        { id: 'joven', n: 'Menor de 35 años en un municipio de menos de 2.500 habitantes, hasta 250.000 €', t: 0, max: 250000 }],
      coche: { t: 4 }, isd: { reduccion: 16000, menor: [4000, 48000], bonif: 99, tarifa: 'mad' }, fiestas: [SJ, JS, AS] },
    { id: 'murcia', nombre: 'Región de Murcia', corto: 'Murcia', de: 'de la Región de Murcia', en: 'en la Región de Murcia', region: 'este', capital: 'Murcia',
      irpf: [[12450, 9.5], [20200, 11.2], [34000, 13.3], [60000, 17.9], [I, 22.5]],
      itp: [[I, 7.75]], ajd: 1.5, red: [
        { id: 'joven', n: 'Hasta 40 años con renta menor de 40.000 €, vivienda habitual', t: 3, ajd: 0.1 },
        { id: 'num', n: 'Familia numerosa con renta menor de 44.000 €, o discapacidad desde el 65 %', t: 3, ajd: 0.1 }],
      coche: { t: 4, viejo: 'Con más de 12 años, cuota fija de 0, 30, 50 o 75 € según la cilindrada.' }, isd: { reduccion: null, bonif: 99, tarifa: 'mur' }, fiestas: [SJ, JS, [6, 9, 'Día de la Región de Murcia']] },
    { id: 'navarra', nombre: 'Navarra', de: 'de Navarra', en: 'en Navarra', region: 'norte', capital: 'Pamplona', foral: true,
      itp: [[I, 6]], ajd: 0.5, red: [
        { id: 'num', n: 'Vivienda habitual con dos o más hijos', t: [[180304, 5], [I, 6]] },
        { id: 'rural', n: 'Vivienda habitual en un municipio en riesgo de despoblación', t: 4 }],
      coche: { t: 4, viejo: 'Con 10 años o más está exento.' }, isd: { navarra: true }, fiestas: [SJ, JS, LP] },
    { id: 'pais-vasco', nombre: 'País Vasco', de: 'del País Vasco', en: 'en el País Vasco', region: 'norte', capital: 'Vitoria-Gasteiz', foral: true,
      itp: [[I, 4]], ajd: 0, red: [
        { id: 'vh', n: 'Vivienda habitual de hasta 120 m², o familia numerosa', t: 2.5 },
        { id: 'joven', n: 'Menor de 36 años en Álava, vivienda habitual', t: 1.75 }],
      coche: { t: 4 }, isd: { vasco: true }, fiestas: [JS, LP, [10, 7, 'Aniversario del primer Gobierno Vasco']] },
    { id: 'la-rioja', nombre: 'La Rioja', de: 'de La Rioja', en: 'en La Rioja', region: 'norte', capital: 'Logroño',
      irpf: [[12450, 8], [20200, 10.6], [35200, 13.6], [40000, 17.8], [50000, 18.3], [60000, 19], [120000, 24.5], [I, 27]],
      itp: [[I, 7]], ajd: 1, red: [
        { id: 'joven', n: 'Menor de 40 años, primera vivienda habitual', t: 4 },
        { id: 'rural', n: 'Menor de 40 años en uno de los municipios pequeños de la lista oficial', t: 3 },
        { id: 'num', n: 'Familia numerosa, discapacidad desde el 33 % o vivienda protegida', t: 5, ajd: 0.1 }],
      coche: { t: 4 }, isd: { reduccion: null, bonif: 99, tarifa: 'est' }, fiestas: [JS, LP, [6, 9, 'Día de La Rioja']] },
    { id: 'ceuta', nombre: 'Ceuta', de: 'de Ceuta', en: 'en Ceuta', region: 'sur', capital: 'Ceuta', ciudad: true, deduccion: 60,
      irpf: [[12450, 9.5], [20200, 12], [35200, 15], [60000, 18.5], [300000, 22.5], [I, 24.5]],
      itp: [[I, 3]], ajd: 0.5, red: [], impuesto: 'IPSI', coche: { t: 2 }, isd: { reduccion: null, bonif: 50, tarifa: 'est' }, fiestas: [JS, [5, 17, 'Fiesta del Sacrificio'], [8, 5, 'Nuestra Señora de África']] },
    { id: 'melilla', nombre: 'Melilla', de: 'de Melilla', en: 'en Melilla', region: 'sur', capital: 'Melilla', ciudad: true, deduccion: 60,
      irpf: [[12450, 9.5], [20200, 12], [35200, 15], [60000, 18.5], [300000, 22.5], [I, 24.5]],
      itp: [[I, 3]], ajd: 0.5, red: [], impuesto: 'IPSI', coche: { t: 2 }, isd: { reduccion: null, bonif: 50, tarifa: 'est' }, fiestas: [[3, 10, 'Fin del Ramadán'], JS, [5, 17, 'Fiesta del Sacrificio']] }
  ];

  /* ---------- Herencias ---------- */
  const EST = [[7993.46, 7.65], [15980.91, 8.5], [23968.36, 9.35], [31955.81, 10.2], [39943.26, 11.05], [47930.72, 11.9], [55918.17, 12.75], [63905.62, 13.6], [71893.07, 14.45], [79880.52, 15.3], [119757.67, 16.15], [159634.83, 18.7], [239389.13, 21.25], [398777.54, 25.5], [797555.08, 29.75], [I, 34]];
  const TARIFAS = {
    est: EST,
    mur: EST.slice(0, 14).concat([[797555.08, 31.75], [I, 36.5]]),
    and: [[8000, 7], [15000, 8], [30000, 10], [50000, 12], [70000, 14], [100000, 16], [150000, 18], [200000, 20], [400000, 22], [800000, 24], [I, 26]],
    ast: [[56000, 21.25], [216000, 25.5], [616000, 31.25], [I, 36.5]],
    cat: [[50000, 7], [150000, 11], [400000, 17], [800000, 24], [I, 32]],
    val: [[7993.46, 7.65], [15662.38, 8.5], [23493.56, 9.35], [31324.75, 10.2], [39155.94, 11.05], [46987.13, 11.9], [54818.31, 12.75], [62649.50, 13.6], [70480.69, 14.45], [78311.88, 15.3], [117407.71, 16.15], [156503.55, 18.7], [234695.23, 21.25], [390958.37, 25.5], [781916.75, 29.75], [I, 34]],
    gal: [[50000, 5], [125000, 7], [300000, 9], [800000, 11], [1600000, 15], [I, 18]],
    mad: [[8313.20, 7.65], [16001.35, 8.5], [24002.01, 9.35], [32002.70, 10.2], [40003.36, 11.05], [48004.04, 11.9], [56004.71, 12.75], [64005.39, 13.6], [72006.05, 14.45], [80006.73, 15.3], [119947.58, 16.15], [159888.45, 18.7], [239770.16, 21.25], [399408.59, 25.5], [798817.20, 29.75], [I, 34]]
  };
  const tramos = (v, t) => { let s = 0, de = 0; for (const [h, p] of t) { if (v <= de) break; s += (Math.min(v, h) - de) * p / 100; de = h; } return s; };
  const COEF = { est: [402678.11, 2007380.43, 4020770.98], val: [390657.87, 1965309.58, 3936629.28], mad: [403000, 2008000, 4021000], cat: [500000, 2000000, 4000000] };
  const nivel = (p, u) => u.findIndex(x => p <= x) < 0 ? 3 : u.findIndex(x => p <= x);
  /* Impuesto de una herencia para un hijo, cónyuge o padre: { base, reduccion, cuota, bonif, pagar } */
  function herencia(c, o) {
    const s = c.isd, b = Math.max(0, o.valor), hijo = o.quien === 'hijo', menor = hijo && o.edad < 21, falta = menor ? 21 - Math.max(0, Math.floor(o.edad)) : 0;
    if (s.vasco) { const l = Math.max(0, b - 400000); return { base: b, reduccion: 400000, cuota: l * 0.015, bonif: 0, pagar: l * 0.015 }; }
    if (s.navarra) {
      const t = o.quien === 'conyuge' ? [[250000, 0], [I, 0.8]] : [[250000, 0], [500000, 2], [1000000, 4], [1800000, 8], [3000000, 12], [I, 16]], q = tramos(b, t);
      return { base: b, reduccion: 0, cuota: q, bonif: 0, pagar: q };
    }
    if (s.cataluna) {
      if (menor) return null;
      const red = o.quien === 'padre' ? 30000 : 100000, q = tramos(Math.max(0, b - red), TARIFAS.cat) * [1, 1.1, 1.15, 1.2][nivel(o.patrimonio || 0, COEF.cat)];
      const B = [[100000, 60], [200000, 55], [300000, 50], [500000, 45], [750000, 40], [1000000, 35], [1500000, 30], [2000000, 25], [2500000, 20], [3000000, 10], [I, 0]];
      const bon = o.quien === 'conyuge' ? 99 : b ? tramos(b, B) * 100 / b : 0;
      return { base: b, reduccion: red, cuota: q, bonif: bon, pagar: q * (1 - bon / 100) };
    }
    let red = s.reduccion;
    if (s.canarias) red = menor ? (o.edad < 10 ? 138650 : o.edad < 15 ? 92150 : o.edad < 18 ? 57650 : 40400) : o.quien === 'conyuge' ? 40400 : hijo ? 23125 : 18500;
    else if (red == null) red = Math.min(47858.59, 15956.87 + falta * 3990.72);
    else if (menor && s.menores && o.edad < 18) red = s.menores;
    else if (menor && s.menor) red = Math.min(s.menor[1], red + falta * s.menor[0]);
    const l = Math.max(0, b - red), t = s.tarifa, i = nivel(o.patrimonio || 0, COEF[t] || COEF.est);
    const k = t === 'and' || t === 'gal' ? 1 : menor && s.coefI ? s.coefI[i] : [1, 1.05, 1.1, 1.2][i], q = tramos(l, TARIFAS[t]) * k;
    const bon = s.bonifBase ? s.bonifBase.find(x => l < x[0] || x[0] === I)[1] : menor && s.bonifI ? s.bonifI : s.bonif;
    return { base: b, reduccion: red, cuota: q, bonif: bon, pagar: q * (1 - bon / 100) };
  }

  /* ---------- Compra de vivienda ---------- */
  const unico = (v, t) => { const x = t.find(y => v <= y[0]); return v * x[1] / 100; };
  /* { impuesto, iva, ajd, tipo, nota } para un precio, vivienda 'usada' o 'nueva' y el reducido elegido */
  function compra(c, precio, nueva, id) {
    const r = (c.red || []).find(x => x.id === id && (!x.solo || (x.solo === 'nueva') === nueva)), pasa = r && r.max && precio > r.max, k = pasa ? null : r;
    if (nueva) {
      if (c.impuesto === 'IPSI') return null;
      let a = c.ajdCaro && precio >= c.ajdCaro[0] ? c.ajdCaro[1] : c.ajdU ? c.ajdU.find(x => precio <= x[0])[1] : c.ajd;
      if (k && k.ajd != null) a = k.ajd;
      if (k && k.ajdB) a = a * (1 - k.ajdB / 100);
      const iva = precio * (c.impuesto === 'IGIC' ? 7 : 10) / 100, ajd = precio * a / 100;
      return { iva, ajd, impuesto: iva + ajd, tipoAjd: a, pasa };
    }
    let i = c.unico ? unico(precio, c.itp) : tramos(precio, c.itp);
    if (k && k.b) i = i * (1 - k.b / 100);
    else if (k && k.u) i = unico(precio, k.u);
    else if (k && k.t != null) i = Array.isArray(k.t) ? tramos(precio, k.t) : precio * k.t / 100;
    return { impuesto: i, tipo: precio ? i / precio * 100 : 0, pasa };
  }

  const lista = L.map(c => Object.assign({ calcs: [] }, c)), por = {};
  lista.forEach(c => { por[c.id] = c; });
  C.zonas = C.zonas || {};
  C.zonas.es = { lista, por, REGIONES, tramos, herencia, compra, TARIFAS,
    opciones: f => lista.filter(f || (() => true)).slice().sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')).map(c => [c.id, c.nombre]),
    /* Última comunidad que eligió la persona */
    elegida: f => { const id = C.leer('comunidad', 'madrid'); return por[id] && (!f || f(por[id])) ? id : 'madrid'; } };
})();
