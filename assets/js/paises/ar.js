/* Argentina: cifras oficiales y calculadoras.
   Al actualizar una cifra, cambiá también "actualizado" en la calculadora que la usa. */
(function () {
  'use strict';
  const C = window.Calc;
  const $f = (n, f) => C.fmt(n, f || 'dinero', 'ar');

  /* ---------- Cifras vigentes ---------- */
  const D = {
    iva: { general: 21, reducida: 10.5, incrementada: 27 },

    /* ARCA, valores desde el 1/8/2026: [categoría, tope anual, imp. servicios, imp. venta, SIPA, obra social] */
    monotributo: [
      ['A', 12009410.45, 5585.77, 5585.77, 18246.86, 25694.55],
      ['B', 17595182.74, 10612.98, 10612.98, 20071.55, 25694.55],
      ['C', 24670494.31, 18246.86, 16757.32, 22078.71, 25694.55],
      ['D', 30628651.43, 29790.79, 27742.67, 24286.58, 30535.56],
      ['E', 36028231.33, 55857.73, 44313.79, 26715.24, 37238.48],
      ['F', 45151659.41, 78573.20, 57719.64, 29386.76, 42824.25],
      ['G', 53995798.87, 142995.76, 71497.87, 41141.46, 46175.72],
      ['H', 81924660.37, 409623.31, 204811.64, 57598.04, 55485.33],
      ['I', 91699761.90, 814591.79, 325836.71, 80637.26, 68518.81],
      ['J', 105012519.20, 977510.14, 391004.07, 112892.16, 76897.46],
      ['K', 126610838.75, 1368514.20, 456171.40, 158049.02, 87882.82]
    ],

    /* ARCA, deducciones art. 30 para la liquidación anual 2026 (valores jul-dic 2026, anuales) y escala art. 94 anual 2026 */
    ganancias: {
      noImponible: 6019671.36,
      especialEmpleado: 28894422.56,
      conyuge: 5669323.06,
      hijo: 2859060.31,
      escala: [ // [desde, cuota fija, % sobre el excedente]
        [0, 0, 5],
        [2336953.69, 116847.68, 9],
        [4673907.36, 327173.52, 12],
        [7010861.05, 607607.96, 15],
        [10516291.59, 1133422.54, 19],
        [21032583.18, 3131517.94, 23],
        [31548874.77, 5550265.01, 27],
        [47323312.16, 9809363.10, 31],
        [70984968.25, 17144476.49, 35]
      ]
    },

    /* ANSES, Res. 327/2026 (diciembre 2026) */
    sipa: { topeMensual: 4967183.95, jubilacion: 0.11, pami: 0.03, obraSocial: 0.03 },
    jubilacion: { minimo: 453796.70, maximo: 3053622.04, pbu: 207591.27, puam: 363037.36, bono: 70000, movilidad: 2.17 }
  };

  const FUENTES = {
    arcaMono: { t: 'ARCA — Categorías del monotributo', url: 'https://www.afip.gob.ar/monotributo/categorias.asp' },
    arcaEscala: { t: 'ARCA — Escala art. 94 (2026)', url: 'https://www.afip.gob.ar/gananciasYBienes/ganancias/personas-humanas-sucesiones-indivisas/declaracion-jurada/documentos/Tabla-Art-94-LIG-liquidacion-anual-y-final-2026.pdf' },
    arcaDed: { t: 'ARCA — Deducciones personales jul-dic 2026', url: 'https://www.afip.gob.ar/gananciasYBienes/ganancias/personas-humanas-sucesiones-indivisas/deducciones/documentos/Deducciones-personales-art-30-jul-dic-2026.pdf' },
    anses: { t: 'ANSES — Resolución 327/2026 (Boletín Oficial)', url: 'https://www.boletinoficial.gob.ar/' },
    ivaLey: { t: 'Ley de IVA (texto ordenado)', url: 'https://www.argentina.gob.ar/normativa/nacional/ley-23349-1997-42701/actualizacion' }
  };

  /* ---------- Funciones compartidas ---------- */
  function aportesMensuales(bruto) {
    const base = Math.min(bruto, D.sipa.topeMensual);
    return { jub: base * D.sipa.jubilacion, pami: base * D.sipa.pami, os: base * D.sipa.obraSocial, total: base * 0.17 };
  }

  function impuestoEscala(neta) {
    if (neta <= 0) return { imp: 0, tramo: null };
    let t = D.ganancias.escala[0];
    for (const e of D.ganancias.escala) if (neta > e[0]) t = e;
    return { imp: t[1] + (neta - t[0]) * t[2] / 100, tramo: t };
  }

  /* Ganancias anual de un empleado (sueldo mensual bruto, 13 sueldos con aguinaldo).
     zona: multiplica las deducciones; 1.22 en la zona patagónica */
  function ganancias(bruto, conyuge, hijos, zona) {
    const G = D.ganancias;
    const brutoAnual = bruto * 13;
    const aportes = aportesMensuales(bruto).total * 13;
    const deducciones = (G.noImponible + G.especialEmpleado + (conyuge ? G.conyuge : 0) + (hijos || 0) * G.hijo) * (zona || 1);
    const neta = brutoAnual - aportes - deducciones;
    const r = impuestoEscala(neta);
    return { brutoAnual, aportes, deducciones, neta, impuesto: r.imp, tramo: r.tramo };
  }

  function pisoGanancias(conyuge, hijos) {
    let lo = 0, hi = 1e9;
    for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (ganancias(m, conyuge, hijos).impuesto > 0) hi = m; else lo = m; }
    return hi;
  }

  /* ---------- Vencimientos y perfiles ---------- */
  const proxDia = (dia, mes) => hoy => {
    for (let k = 0; k < 24; k++) {
      const d = new Date(hoy.getFullYear(), hoy.getMonth() + k, dia);
      if (mes != null && d.getMonth() !== mes) continue;
      if (d >= hoy) return d;
    }
    return null;
  };
  const primera = (...fns) => hoy => fns.map(f => f(hoy)).filter(Boolean).sort((a, b) => a - b)[0];

  C.datosPais('ar', {
    datos: D,
    dolar: { url: 'https://dolarapi.com/v1/dolares', local: 'Pesos', tipos: [['oficial', 'Dólar oficial'], ['blue', 'Dólar blue'], ['bolsa', 'Dólar MEP']], ejemplo: 1450 },
    temas: 'IVA, sueldo, monotributo, préstamo, plazo fijo',
    notaVencimientos: 'Fechas generales. Algunas dependen de la terminación de tu CUIT o DNI: confirmalas en ARCA o ANSES.',
    ganancias, aportesMensuales,
    ejemplos: [
      'cuánto me queda si cobro 2 millones en relación de dependencia',
      'facturo 3 millones por mes, ¿qué categoría de monotributo?',
      '150 mil más IVA',
      'cobro 50 mil con QR de Mercado Pago, ¿cuánto me queda?',
      'préstamo de 5 millones en 24 cuotas al 45%'
    ],
    perfiles: {
      empleado: { nombre: 'Empleado en relación de dependencia', calcs: ['ar/sueldo-neto', 'ar/ganancias', 'ar/aguinaldo', 'ar/vacaciones', 'ar/horas-extra', 'ar/indemnizacion', 'general/poder-adquisitivo'] },
      monotributista: { nombre: 'Monotributista', calcs: ['ar/monotributo', 'ar/iva', 'ar/mercado-pago-comision', 'general/tarifa-freelance', 'general/recargo-tarjeta', 'general/porcentajes'] },
      emprendedor: { nombre: 'Emprendedor o comerciante', calcs: ['ar/iva', 'ar/monotributo', 'ar/mercado-pago-comision', 'ar/mercado-pago-costo-mensual', 'general/precio-de-venta', 'general/margen-ganancia', 'general/punto-de-equilibrio', 'general/recargo-tarjeta', 'general/prestamo'] },
      jubilado: { nombre: 'Jubilado o pensionado', calcs: ['ar/jubilacion', 'general/plazo-fijo'] },
      futuroJubilado: { nombre: 'Me quiero jubilar pronto', calcs: ['ar/jubilacion', 'ar/sueldo-neto'] },
      ahorrista: { nombre: 'Ahorro o invierto', calcs: ['general/plazo-fijo', 'ar/mercado-pago-rendimiento', 'general/interes-compuesto', 'general/conversor-tasas', 'general/inflacion-acumulada', 'ar/comparar-dolar', 'ar/conversor-dolar', 'general/libertad-financiera'] }
    },
    vencimientos: [
      { perfiles: ['monotributista', 'emprendedor'], titulo: 'Pago mensual del monotributo', detalle: 'Vence el día 20 de cada mes (si es feriado, pasa al siguiente día hábil).', proxima: proxDia(20) },
      { perfiles: ['monotributista', 'emprendedor'], titulo: 'Recategorización del monotributo', detalle: 'Se revisa lo facturado en los últimos 12 meses. Se hace dos veces por año: hasta el 5 de febrero y hasta el 5 de agosto (si es feriado o inhábil, pasa al siguiente día hábil).', proxima: primera(proxDia(5, 1), proxDia(5, 7)) },
      { perfiles: ['emprendedor'], titulo: 'Declaración y pago de IVA (responsables inscriptos)', detalle: 'Mensual, entre el 18 y el 24 según la terminación de tu CUIT.', cuando: 'Mitad de mes', proxima: () => null },
      { perfiles: ['empleado'], titulo: 'Aguinaldo: primera cuota', detalle: 'Se paga hasta el 30 de junio (con 4 días hábiles de tolerancia).', proxima: proxDia(30, 5) },
      { perfiles: ['empleado'], titulo: 'Aguinaldo: segunda cuota', detalle: 'Se paga hasta el 18 de diciembre.', proxima: proxDia(18, 11) },
      { perfiles: ['empleado'], titulo: 'Cargar deducciones de Ganancias (SiRADIG)', detalle: 'Hasta el 31 de marzo para las deducciones del año anterior: alquiler, prepaga, hijos, cónyuge.', proxima: proxDia(31, 2) },
      { perfiles: ['jubilado'], titulo: 'Cobro de haberes de ANSES', detalle: 'Todos los meses, en la fecha que corresponde a la terminación de tu DNI.', cuando: 'Cada mes', proxima: () => null },
      { perfiles: ['jubilado', 'futuroJubilado'], titulo: 'Aumento por movilidad', detalle: 'Las jubilaciones suben todos los meses según la inflación de dos meses antes. En diciembre 2026 fue de ' + D.jubilacion.movilidad.toLocaleString('es-AR') + ' %.', cuando: 'Cada mes', proxima: () => null }
    ]
  });

  /* ---------- IVA ---------- */
  C.registrar({
    pais: 'ar', id: 'iva', cat: 'impuestos', prioridad: 5,
    titulo: 'Calculadora de IVA',
    corto: 'Sumale o sacale el IVA a cualquier precio: 21 %, 10,5 % o 27 %.',
    desc: 'Agregá el IVA a un precio neto o descubrí cuánto IVA tiene un precio final. Sirve para facturar, presupuestar o revisar un ticket.',
    actualizado: '2026-12-17', fuentes: [FUENTES.ivaLey],
    ayuda: 'Para sumar el IVA se multiplica el neto por (1 + alícuota). Para sacarlo, se divide el precio final por (1 + alícuota). La alícuota general es 21 %; 10,5 % aplica a algunos alimentos, medicina prepaga, obras y bienes de capital; 27 % a servicios como luz, gas y teléfono para empresas.',
    campos: [
      { id: 'monto', label: 'Monto', tipo: 'dinero', valor: 100000 },
      { id: 'modo', label: '¿Qué querés hacer?', tipo: 'opciones', valor: 'sumar', opciones: [['sumar', 'Agregar IVA'], ['quitar', 'Quitar IVA']] },
      { id: 'alicuota', label: 'Alícuota', tipo: 'opciones', valor: 21, opciones: [[21, '21 %'], [10.5, '10,5 %'], [27, '27 %']] }
    ],
    calcular(v) {
      if (!(v.monto > 0)) return { error: 'Ingresá un monto mayor a cero.' };
      const a = v.alicuota / 100;
      const neto = v.modo === 'sumar' ? v.monto : v.monto / (1 + a);
      const iva = neto * a, total = neto + iva;
      const pct = v.alicuota.toLocaleString('es-AR');
      return {
        principal: v.modo === 'sumar' ? { l: 'Precio final con IVA', v: total } : { l: 'Precio sin IVA (neto)', v: neto },
        filas: [{ l: 'Neto', v: neto }, { l: `IVA ${pct} %`, v: iva }, { l: 'Total', v: total }],
        barra: [{ l: 'Neto', v: neto, c: '#4fc1c6' }, { l: 'IVA', v: iva, c: '#e8452c' }],
        explicacion: [v.modo === 'sumar'
          ? `A ${$f(neto)} le sumamos el ${pct} % de IVA (${$f(iva)}), así que el precio final queda en <strong>${$f(total)}</strong>.`
          : `De los ${$f(total)} que pagás, <strong>${$f(iva)}</strong> son IVA y ${$f(neto)} es el precio real del producto o servicio. Ojo: el IVA es el ${(iva / total * 100).toLocaleString('es-AR', { maximumFractionDigits: 1 })} % del precio final, no el ${pct} %.`]
      };
    },
    claves: [/\biva\b/],
    desdeTexto(h) {
      const t = h.texto;
      return {
        monto: h.montos[0],
        modo: /sin iva|quit|sac|incluid|con iva|final/.test(t) && !/mas iva|\+ ?iva|sum|agreg/.test(t) ? 'quitar' : 'sumar',
        alicuota: [21, 10.5, 27].includes(h.pct) ? h.pct : undefined
      };
    }
  });

  /* ---------- Monotributo ---------- */
  C.registrar({
    pais: 'ar', id: 'monotributo', cat: 'impuestos', prioridad: 4,
    titulo: 'Calculadora de monotributo',
    corto: 'Tu categoría según lo que facturás y cuánto pagás por mes.',
    desc: 'Ingresá lo que facturaste en los últimos 12 meses (o tu promedio mensual) y te decimos en qué categoría estás, cuánto pagás y cuánto margen te queda antes de subir.',
    actualizado: '2026-08-01', fuentes: [FUENTES.arcaMono],
    ayuda: 'La categoría se define por los ingresos brutos de los últimos 12 meses. También cuentan la superficie del local, la energía consumida y el alquiler: si alguno de esos supera el límite de tu categoría, te corresponde una más alta. La cuota suma el impuesto integrado, el aporte jubilatorio (SIPA) y la obra social. Si trabajás en relación de dependencia o ya aportás a otra caja, podés estar exento de alguno de los aportes.',
    campos: [
      { id: 'facturacion', label: 'Lo que facturás', tipo: 'dinero', valor: 20000000 },
      { id: 'periodo', label: 'Ese monto es…', tipo: 'opciones', valor: 'anual', opciones: [['anual', 'De los últimos 12 meses'], ['mensual', 'Por mes, en promedio']] },
      { id: 'actividad', label: 'Actividad', tipo: 'opciones', valor: 'servicios', opciones: [['servicios', 'Servicios'], ['venta', 'Venta de cosas']] }
    ],
    calcular(v) {
      if (!(v.facturacion >= 0)) return { error: 'Ingresá cuánto facturás.' };
      const anual = v.periodo === 'mensual' ? v.facturacion * 12 : v.facturacion;
      const idx = D.monotributo.findIndex(c => anual <= c[1]);
      if (idx < 0) {
        const k = D.monotributo[D.monotributo.length - 1];
        return { error: `Con ${$f(anual)} por año superás el tope de la categoría K (${$f(k[1])}). Tendrías que pasar al régimen general como responsable inscripto: conviene que lo veas con un contador.` };
      }
      const c = D.monotributo[idx], imp = v.actividad === 'venta' ? c[3] : c[2];
      const cuota = imp + c[4] + c[5];
      const sig = D.monotributo[idx + 1];
      const expl = [`Con ${$f(anual)} facturados por año estás en la <strong>categoría ${c[0]}</strong>, que permite facturar hasta ${$f(c[1])}. Pagás <strong>${$f(cuota)} por mes</strong>: ${$f(imp)} de impuesto, ${$f(c[4])} de jubilación y ${$f(c[5])} de obra social.`];
      if (sig) {
        const cuotaSig = (v.actividad === 'venta' ? sig[3] : sig[2]) + sig[4] + sig[5];
        expl.push(`Te quedan ${$f(c[1] - anual)} de margen en el año (unos ${$f((c[1] - anual) / 12)} por mes). Si los superás, pasás a la categoría ${sig[0]} y la cuota sube a ${$f(cuotaSig)} (${$f(cuotaSig - cuota)} más por mes).`);
      } else expl.push(`Es la categoría más alta. Si superás ${$f(c[1])} al año, quedás fuera del monotributo.`);
      return {
        principal: { l: `Cuota mensual · categoría ${c[0]}`, v: cuota },
        filas: [
          { l: 'Categoría', v: c[0], f: 'texto' },
          { l: 'Facturación anual considerada', v: anual },
          { l: 'Tope anual de la categoría', v: c[1] },
          { l: 'Impuesto integrado', v: imp },
          { l: 'Aporte jubilatorio (SIPA)', v: c[4] },
          { l: 'Obra social', v: c[5] },
          { l: 'Cuota anual', v: cuota * 12 }
        ],
        barra: [{ l: 'Impuesto', v: imp, c: '#e8452c' }, { l: 'Jubilación', v: c[4], c: '#f7e463' }, { l: 'Obra social', v: c[5], c: '#4fc1c6' }],
        explicacion: expl
      };
    },
    claves: [/monotribut|categoria|factur/],
    desdeTexto(h) {
      return {
        facturacion: h.montos[0],
        periodo: h.mensual ? 'mensual' : (h.montos[0] ? 'anual' : undefined),
        actividad: /vend|venta|comerci|product/.test(h.texto) ? 'venta' : /servicio/.test(h.texto) ? 'servicios' : undefined
      };
    }
  });

  /* ---------- Ganancias ---------- */
  const camposFamilia = [
    { id: 'conyuge', label: '¿Tenés cónyuge o conviviente a cargo?', tipo: 'opciones', valor: 'no', opciones: [['no', 'No'], ['si', 'Sí']], nota: 'Solo si no tiene ingresos propios por encima del mínimo.' },
    { id: 'hijos', label: 'Hijos menores a cargo', tipo: 'num', valor: 0 }
  ];
  C.registrar({
    pais: 'ar', id: 'ganancias', cat: 'impuestos', prioridad: 6,
    titulo: 'Calculadora de Ganancias para empleados',
    corto: 'Cuánto te retienen de Ganancias según tu sueldo bruto y tu familia.',
    desc: 'Estimá el impuesto a las Ganancias de un empleado en relación de dependencia para 2026, con las deducciones y la escala oficiales de ARCA.',
    actualizado: '2026-12-22', fuentes: [FUENTES.arcaDed, FUENTES.arcaEscala],
    ayuda: 'Tomamos 13 sueldos (12 + aguinaldo), restamos los aportes (17 % con tope), el mínimo no imponible, la deducción especial de empleados y las cargas de familia, y a lo que queda le aplicamos la escala progresiva del artículo 94 (del 5 % al 35 %). No incluye deducciones como alquiler, prepaga, intereses hipotecarios o servicio doméstico, que bajan el impuesto. No contempla la zona patagónica. Es una estimación del impuesto anual 2026: la retención mes a mes puede variar porque ARCA actualiza las deducciones cada semestre.',
    campos: [{ id: 'sueldo', label: 'Sueldo bruto mensual', tipo: 'dinero', valor: 4000000 }].concat(camposFamilia),
    calcular(v) {
      if (!(v.sueldo > 0)) return { error: 'Ingresá tu sueldo bruto.' };
      const con = v.conyuge === 'si', hijos = Math.max(0, Math.round(v.hijos || 0));
      const g = ganancias(v.sueldo, con, hijos), piso = pisoGanancias(con, hijos);
      if (g.impuesto <= 0) return {
        principal: { l: 'Ganancias por mes', v: 0 },
        filas: [{ l: 'Sueldo bruto desde el que pagarías', v: piso }],
        explicacion: [`Con un sueldo bruto de ${$f(v.sueldo)} <strong>no pagás Ganancias</strong>. Las deducciones (${$f(g.deducciones)} al año) cubren todo tu ingreso después de aportes.`,
          `Empezarías a pagar con un sueldo bruto mayor a unos <strong>${$f(piso)}</strong> por mes${con || hijos ? ', con tu situación familiar' : ''}.`]
      };
      const mensual = g.impuesto / 12, tasa = g.tramo[2];
      return {
        principal: { l: 'Ganancias por mes (promedio)', v: mensual },
        filas: [
          { l: 'Impuesto anual', v: g.impuesto },
          { l: 'Sueldo bruto anual (13 sueldos)', v: g.brutoAnual },
          { l: 'Aportes del año', v: g.aportes },
          { l: 'Deducciones personales', v: g.deducciones },
          { l: 'Ganancia sujeta a impuesto', v: g.neta },
          { l: 'Tu tramo de la escala', v: tasa, f: 'pct' },
          { l: 'Peso del impuesto sobre tu bruto', v: g.impuesto / g.brutoAnual * 100, f: 'pct' }
        ],
        barra: [{ l: 'Te queda', v: g.brutoAnual - g.aportes - g.impuesto, c: '#4fc1c6' }, { l: 'Aportes', v: g.aportes, c: '#f7e463' }, { l: 'Ganancias', v: g.impuesto, c: '#e8452c' }],
        explicacion: [
          `En el año cobrás ${$f(g.brutoAnual)} brutos con aguinaldo. Después de aportes y deducciones quedan <strong>${$f(g.neta)}</strong> alcanzados por el impuesto, que suma ${$f(g.impuesto)} al año: unos <strong>${$f(mensual)} por mes</strong>.`,
          `Estás en el tramo del ${tasa} %: de cada $1.000 brutos extra que ganes, unos $${Math.round(1000 * 0.83 * tasa / 100)} se van en Ganancias. El impuesto es el ${(g.impuesto / g.brutoAnual * 100).toLocaleString('es-AR', { maximumFractionDigits: 1 })} % de tu sueldo bruto, no el ${tasa} %, porque la escala es progresiva.`,
          `Con tu situación familiar, empezás a pagar a partir de unos ${$f(piso)} brutos por mes. Si pagás alquiler, prepaga o tenés empleada doméstica, cargalo en SiRADIG: baja el impuesto.`
        ]
      };
    },
    claves: [/ganancias|impuesto al sueldo|cuarta categoria/],
    desdeTexto(h) { return { sueldo: h.montos[0], conyuge: h.conyuge ? 'si' : undefined, hijos: h.hijos || undefined }; }
  });

  /* ---------- Sueldo neto ---------- */
  C.registrar({
    pais: 'ar', id: 'sueldo-neto', cat: 'trabajo', prioridad: 2,
    titulo: 'Sueldo neto: de bruto a en mano',
    corto: 'Cuánto cobrás en mano después de aportes y Ganancias.',
    desc: 'Pasá tu sueldo bruto a neto. Descontamos jubilación (11 %), PAMI (3 %), obra social (3 %), la cuota sindical si corresponde y una estimación de Ganancias.',
    actualizado: '2026-12-17', fuentes: [FUENTES.anses, FUENTES.arcaDed, FUENTES.arcaEscala],
    ayuda: `Los aportes se calculan sobre el sueldo bruto con un tope de ${$f(D.sipa.topeMensual)} por mes (base imponible máxima de diciembre 2026). La retención de Ganancias es el promedio mensual del impuesto anual; en la práctica tu empleador la ajusta mes a mes.`,
    campos: [
      { id: 'sueldo', label: 'Sueldo bruto mensual', tipo: 'dinero', valor: 2000000 },
      { id: 'sindicato', label: 'Cuota sindical', tipo: 'pct', valor: 0, nota: 'Suele estar entre 2 % y 3 %. Dejá 0 si no estás afiliado.' }
    ].concat(camposFamilia),
    calcular(v) {
      if (!(v.sueldo > 0)) return { error: 'Ingresá tu sueldo bruto.' };
      const a = aportesMensuales(v.sueldo);
      const sind = v.sueldo * (Math.max(0, v.sindicato || 0) / 100);
      const g = ganancias(v.sueldo, v.conyuge === 'si', Math.max(0, Math.round(v.hijos || 0)));
      const gan = g.impuesto / 12;
      const neto = v.sueldo - a.total - sind - gan;
      return {
        principal: { l: 'Sueldo en mano', v: neto },
        filas: [
          { l: 'Sueldo bruto', v: v.sueldo },
          { l: 'Jubilación (11 %)', v: -a.jub },
          { l: 'PAMI (3 %)', v: -a.pami },
          { l: 'Obra social (3 %)', v: -a.os },
          ...(sind ? [{ l: 'Cuota sindical', v: -sind }] : []),
          { l: 'Ganancias (estimado)', v: -gan },
          { l: 'Aguinaldo en mano (aprox.)', v: (v.sueldo / 2) - a.total / 2 }
        ],
        barra: [{ l: 'En mano', v: neto, c: '#4fc1c6' }, { l: 'Aportes', v: a.total + sind, c: '#f7e463' }, { l: 'Ganancias', v: gan, c: '#e8452c' }],
        explicacion: [
          `De tus ${$f(v.sueldo)} brutos, <strong>te quedan ${$f(neto)} en mano</strong> (el ${(neto / v.sueldo * 100).toLocaleString('es-AR', { maximumFractionDigits: 1 })} %).`,
          `${$f(a.total)} son aportes: van a tu futura jubilación, al PAMI y a tu obra social. ${gan > 0 ? `Además, se te retienen unos ${$f(gan)} por mes de Ganancias.` : 'Con este sueldo no pagás Ganancias.'}`
        ]
      };
    },
    claves: [/neto|en mano|me queda|relacion de dependencia|sueldo|cobro|bruto|recibo/],
    desdeTexto(h) { return { sueldo: h.montos[0], conyuge: h.conyuge ? 'si' : undefined, hijos: h.hijos || undefined }; }
  });

  /* ---------- Aguinaldo ---------- */
  C.registrar({
    pais: 'ar', id: 'aguinaldo', cat: 'trabajo', prioridad: 7,
    titulo: 'Calculadora de aguinaldo',
    corto: 'Tu medio aguinaldo, completo o proporcional.',
    desc: 'Calculá el sueldo anual complementario (SAC): la mitad del mejor sueldo del semestre, proporcional a los meses que trabajaste.',
    actualizado: '2026-12-17', fuentes: [{ t: 'Ley 23.041 (aguinaldo)', url: 'https://www.argentina.gob.ar/normativa/nacional/ley-23041-28838' }],
    ayuda: 'Aguinaldo = mejor sueldo bruto mensual del semestre ÷ 2 × meses trabajados ÷ 6. La primera cuota se paga hasta el 30 de junio y la segunda hasta el 18 de diciembre. Al aguinaldo se le descuentan los mismos aportes (17 %).',
    campos: [
      { id: 'sueldo', label: 'Mejor sueldo bruto del semestre', tipo: 'dinero', valor: 1500000 },
      { id: 'meses', label: 'Meses trabajados en el semestre', tipo: 'opciones', valor: 6, opciones: [[6, '6 (completo)'], [5, '5'], [4, '4'], [3, '3'], [2, '2'], [1, '1']] }
    ],
    calcular(v) {
      if (!(v.sueldo > 0)) return { error: 'Ingresá tu mejor sueldo del semestre.' };
      const bruto = v.sueldo / 2 * v.meses / 6;
      const ap = aportesMensuales(bruto).total;
      return {
        principal: { l: 'Aguinaldo bruto', v: bruto },
        filas: [{ l: 'Aportes (17 %)', v: -ap }, { l: 'Aguinaldo en mano (antes de Ganancias)', v: bruto - ap }],
        explicacion: [`Tu mejor sueldo del semestre fue ${$f(v.sueldo)}. La mitad es ${$f(v.sueldo / 2)}${v.meses < 6 ? `, y como trabajaste ${v.meses} de 6 meses te corresponde la parte proporcional: <strong>${$f(bruto)}</strong>` : `: ese es tu aguinaldo completo`}. En mano recibís unos ${$f(bruto - ap)}.`]
      };
    },
    claves: [/aguinaldo|\bsac\b/],
    desdeTexto(h) { return { sueldo: h.montos[0], meses: h.meses && h.meses <= 6 ? h.meses : undefined }; }
  });

  /* ---------- Jubilación ---------- */
  C.registrar({
    pais: 'ar', id: 'jubilacion', cat: 'jubilacion', prioridad: 5,
    titulo: 'Calculadora de jubilación',
    corto: 'Cuándo te podés jubilar y un estimado de tu haber.',
    desc: 'Estimá tu jubilación ordinaria de ANSES según tu edad, tus años de aportes y tu sueldo promedio. Usamos el haber mínimo, máximo y la PBU vigentes.',
    actualizado: '2026-12-01', fuentes: [FUENTES.anses],
    ayuda: `El haber se arma con la Prestación Básica Universal (PBU, ${$f(D.jubilacion.pbu)}) más 1,5 % del sueldo promedio por cada año de aportes (hasta 35), que es la suma de la compensatoria y la de permanencia. El resultado no puede ser menor al mínimo (${$f(D.jubilacion.minimo)}) ni mayor al máximo (${$f(D.jubilacion.maximo)}). ANSES usa el promedio de los últimos 120 sueldos actualizados, así que el resultado real puede variar. No incluye el bono de ${$f(D.jubilacion.bono)}.`,
    campos: [
      { id: 'genero', label: 'Sexo registrado', tipo: 'opciones', valor: 'mujer', opciones: [['mujer', 'Mujer'], ['varon', 'Varón']] },
      { id: 'edad', label: 'Edad actual', tipo: 'num', valor: 55 },
      { id: 'anios', label: 'Años de aportes que tenés', tipo: 'num', valor: 25 },
      { id: 'sueldo', label: 'Sueldo bruto promedio de los últimos 10 años (en valores de hoy)', tipo: 'dinero', valor: 1500000 }
    ],
    calcular(v) {
      const J = D.jubilacion;
      if (!(v.edad > 0) || !(v.anios >= 0)) return { error: 'Completá tu edad y tus años de aportes.' };
      const edadReq = v.genero === 'mujer' ? 60 : 65;
      const faltaEdad = Math.max(0, edadReq - v.edad);
      const aportesAlJubilarse = v.anios + faltaEdad;
      const faltaAportes = Math.max(0, 30 - aportesAlJubilarse);
      const anios = Math.min(35, aportesAlJubilarse);
      const calc = J.pbu + 0.015 * anios * (v.sueldo || 0);
      const haber = Math.min(J.maximo, Math.max(J.minimo, calc));
      const expl = [];
      expl.push(faltaEdad ? `Te podés jubilar a los ${edadReq} años: te faltan <strong>${faltaEdad} año${faltaEdad > 1 ? 's' : ''}</strong>. Si seguís aportando hasta entonces, llegarías con ${aportesAlJubilarse} años de aportes.`
        : `Ya tenés la edad para jubilarte (${edadReq} años).`);
      if (faltaAportes) expl.push(`<strong>Ojo:</strong> para la jubilación ordinaria se necesitan 30 años de aportes y llegarías con ${aportesAlJubilarse}. Te faltarían ${faltaAportes}. Sin moratoria vigente, la alternativa a los 65 es la PUAM (${$f(J.puam)} por mes) o seguir aportando como monotributista o autónomo.`);
      expl.push(`Con un sueldo promedio de ${$f(v.sueldo)} y ${anios} años de aportes, tu haber estimado es de <strong>${$f(haber)}</strong> por mes, es decir, el ${(haber / v.sueldo * 100).toLocaleString('es-AR', { maximumFractionDigits: 0 })} % de tu sueldo.${calc < J.minimo ? ' Como el cálculo da menos que el mínimo, cobrarías el haber mínimo.' : ''}${calc > J.maximo ? ' Como el cálculo supera el máximo, cobrarías el haber máximo.' : ''}`);
      return {
        principal: { l: faltaAportes ? 'Haber estimado (si completás 30 años de aportes)' : 'Haber jubilatorio estimado', v: haber },
        filas: [
          { l: 'Edad para jubilarte', v: edadReq + ' años', f: 'texto' },
          { l: 'Años que faltan', v: faltaEdad, f: 'num' },
          { l: 'Años de aportes al jubilarte', v: aportesAlJubilarse, f: 'num' },
          { l: 'PBU', v: J.pbu },
          { l: 'Compensatoria + permanencia', v: 0.015 * anios * (v.sueldo || 0) },
          { l: 'Haber mínimo vigente', v: J.minimo },
          { l: 'Haber máximo vigente', v: J.maximo }
        ],
        explicacion: expl
      };
    },
    claves: [/jubil|retir/],
    desdeTexto(h) { return { sueldo: h.montos[0], anios: h.anios || undefined, genero: /mujer/.test(h.texto) ? 'mujer' : /hombre|varon/.test(h.texto) ? 'varon' : undefined }; }
  });
})();

/* ---------- Trabajo: despido, vacaciones, horas extra, renuncia, dólar ---------- */
(function () {
  'use strict';
  const C = window.Calc;
  const $f = n => C.fmt(n, 'dinero', 'ar');
  const hoyISO = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const fecha = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const mesesEntre = (a, b) => { let m = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth(); if (b.getDate() < a.getDate()) m--; return Math.max(0, m); };
  const diasVacaciones = anios => anios < 5 ? 14 : anios < 10 ? 21 : anios < 20 ? 28 : 35;
  const LCT = { t: 'Ley de Contrato de Trabajo 20.744', url: 'https://www.argentina.gob.ar/normativa/nacional/ley-20744-25552/actualizacion' };
  const L27802 = { t: 'Ley 27.802 de Modernización Laboral (Boletín Oficial)', url: 'https://www.boletinoficial.gob.ar/' };

  function proporcionales(sueldo, ingreso, egreso) {
    const inicioAnio = new Date(egreso.getFullYear(), 0, 1);
    const desde = ingreso > inicioAnio ? ingreso : inicioAnio;
    const diasAnio = Math.max(0, (egreso - desde) / 864e5 + 1);
    const anios = mesesEntre(ingreso, new Date(egreso.getFullYear(), 11, 31)) / 12;
    const vac = diasVacaciones(anios) * diasAnio / 365 * sueldo / 25;
    const inicioSem = new Date(egreso.getFullYear(), egreso.getMonth() < 6 ? 0 : 6, 1);
    const desdeS = ingreso > inicioSem ? ingreso : inicioSem;
    const diasSem = Math.max(0, (egreso - desdeS) / 864e5 + 1);
    const sac = sueldo / 2 * diasSem / (egreso.getMonth() < 6 ? 181 : 184);
    const diasMes = egreso.getDate();
    const mes = sueldo / 30 * diasMes;
    return { vac: vac * (1 + 1 / 12), sac, mes, diasMes };
  }

  C.registrar({
    pais: 'ar', id: 'indemnizacion', cat: 'trabajo', prioridad: 7,
    titulo: 'Calculadora de indemnización por despido',
    corto: 'Cuánto te corresponde si te despiden sin causa.',
    desc: 'Estimá la indemnización por antigüedad, el preaviso y lo proporcional de aguinaldo y vacaciones si te despiden sin causa, con las reglas de la Ley de Modernización Laboral.',
    actualizado: '2026-12-17', fuentes: [LCT, L27802],
    ayuda: 'Indemnización por antigüedad: un mes de la mejor remuneración mensual, normal y habitual del último año por cada año trabajado o fracción mayor a 3 meses, nunca menos de un sueldo. Desde la Ley 27.802 no entran en la base el aguinaldo, las vacaciones ni los premios no mensuales. Si hay tope de convenio (3 veces el salario promedio), la base no puede bajar más de un 33 %. Preaviso: 1 mes con menos de 5 años de antigüedad y 2 meses con 5 o más; en período de prueba no corresponde. No incluimos la integración del mes de despido ni multas: hay planteos judiciales sobre la reforma, así que ante un despido real consultá con un abogado laboralista.',
    campos: [
      { id: 'ingreso', label: 'Fecha de ingreso', tipo: 'fecha', valor: '2020-03-01' },
      { id: 'egreso', label: 'Fecha de despido', tipo: 'fecha', valor: hoyISO() },
      { id: 'sueldo', label: 'Mejor sueldo bruto mensual del último año', tipo: 'dinero', valor: 1500000, nota: 'Sin aguinaldo, vacaciones ni premios que no sean mensuales.' },
      { id: 'tope', label: 'Tope del convenio', tipo: 'dinero', valor: 0, nota: 'Dejalo en 0 si no estás en convenio o no lo sabés.' },
      { id: 'prueba', label: '¿Estás en período de prueba?', tipo: 'opciones', valor: 'no', opciones: [['no', 'No'], ['si', 'Sí']] }
    ],
    calcular(v) {
      const a = fecha(v.ingreso), b = fecha(v.egreso);
      if (!a || !b || b < a) return { error: 'Revisá las fechas de ingreso y de despido.' };
      if (!(v.sueldo > 0)) return { error: 'Ingresá tu mejor sueldo mensual.' };
      const meses = mesesEntre(a, b), anios = Math.floor(meses / 12), resto = meses % 12;
      const periodos = Math.max(1, anios + (resto > 3 ? 1 : 0));
      let base = v.sueldo;
      if (v.tope > 0 && v.tope < v.sueldo) base = Math.max(v.tope, v.sueldo * 0.67);
      const prueba = v.prueba === 'si';
      const indem = prueba ? 0 : Math.max(base * periodos, v.sueldo);
      const preaviso = prueba ? 0 : v.sueldo * (anios >= 5 ? 2 : 1);
      const sacPre = preaviso / 12;
      const p = proporcionales(v.sueldo, a, b);
      const total = indem + preaviso + sacPre + p.sac + p.vac + p.mes;
      return {
        principal: { l: 'Total estimado a cobrar', v: total },
        filas: [
          { l: `Antigüedad: ${anios} año${anios === 1 ? '' : 's'} y ${resto} mes${resto === 1 ? '' : 'es'}`, v: indem },
          { l: `Preaviso (${prueba ? 'no corresponde' : anios >= 5 ? '2 meses' : '1 mes'})`, v: preaviso },
          { l: 'Aguinaldo sobre el preaviso', v: sacPre },
          { l: 'Aguinaldo proporcional', v: p.sac },
          { l: 'Vacaciones no gozadas (con aguinaldo)', v: p.vac },
          { l: `Días trabajados del mes (${p.diasMes})`, v: p.mes }
        ],
        barra: [{ l: 'Antigüedad', v: indem, c: '#e8452c' }, { l: 'Preaviso', v: preaviso + sacPre, c: '#f7e463' }, { l: 'Proporcionales', v: p.sac + p.vac + p.mes, c: '#4fc1c6' }],
        explicacion: prueba
          ? ['En período de prueba no corresponde indemnización por antigüedad ni preaviso. Igual te tienen que pagar los días trabajados, el aguinaldo y las vacaciones proporcionales.']
          : [`Trabajaste ${anios} año${anios === 1 ? '' : 's'} y ${resto} mes${resto === 1 ? '' : 'es'}: eso cuenta como <strong>${periodos} período${periodos > 1 ? 's' : ''}</strong>${resto > 3 ? ' (la fracción de más de 3 meses suma un año)' : ''}. Por eso la indemnización por antigüedad es de ${$f(indem)}.`,
            `Si no te avisaron con anticipación, te deben además ${$f(preaviso)} de preaviso. Sumando aguinaldo, vacaciones y días del mes, el total ronda <strong>${$f(total)}</strong>. Pedí que te lo detallen por escrito en la liquidación final.`]
      };
    },
    claves: [/indemniz|despid|echaron|echan/],
    desdeTexto(h) { return { sueldo: h.montos[0] }; }
  });

  C.registrar({
    pais: 'ar', id: 'renuncia', cat: 'trabajo', prioridad: 6,
    titulo: 'Liquidación final por renuncia',
    corto: 'Lo que te tienen que pagar si renunciás.',
    desc: 'Si renunciás no hay indemnización, pero sí te corresponden los días trabajados del mes, el aguinaldo proporcional y las vacaciones no tomadas.',
    actualizado: '2026-12-17', fuentes: [LCT],
    ayuda: 'Días del mes = sueldo ÷ 30 × días trabajados. Aguinaldo proporcional = medio sueldo × días del semestre ÷ días del semestre completo. Vacaciones no gozadas = días que te corresponden según antigüedad × proporción del año trabajado × sueldo ÷ 25, más su aguinaldo.',
    campos: [
      { id: 'ingreso', label: 'Fecha de ingreso', tipo: 'fecha', valor: '2022-05-01' },
      { id: 'egreso', label: 'Último día de trabajo', tipo: 'fecha', valor: hoyISO() },
      { id: 'sueldo', label: 'Sueldo bruto mensual', tipo: 'dinero', valor: 1200000 }
    ],
    calcular(v) {
      const a = fecha(v.ingreso), b = fecha(v.egreso);
      if (!a || !b || b < a) return { error: 'Revisá las fechas.' };
      if (!(v.sueldo > 0)) return { error: 'Ingresá tu sueldo.' };
      const p = proporcionales(v.sueldo, a, b), total = p.mes + p.sac + p.vac;
      return {
        principal: { l: 'Liquidación final bruta', v: total },
        filas: [{ l: `Días trabajados del mes (${p.diasMes})`, v: p.mes }, { l: 'Aguinaldo proporcional', v: p.sac }, { l: 'Vacaciones no gozadas (con aguinaldo)', v: p.vac }, { l: 'En mano aprox. (menos 17 % de aportes)', v: total * 0.83 }],
        explicacion: [`Al renunciar no cobrás indemnización, pero sí <strong>${$f(total)}</strong> brutos por lo que ya generaste. Acordate de enviar el telegrama de renuncia (es gratuito) y pedir el certificado de trabajo.`]
      };
    },
    claves: [/renunci/]
  });

  C.registrar({
    pais: 'ar', id: 'vacaciones', cat: 'trabajo', prioridad: 6,
    titulo: 'Calculadora de vacaciones',
    corto: 'Cuántos días te tocan y cuánto cobrás por ellos.',
    desc: 'Según tu antigüedad te corresponden 14, 21, 28 o 35 días corridos. Calculá cuántos te tocan y el plus vacacional, que se calcula dividiendo el sueldo por 25.',
    actualizado: '2026-12-17', fuentes: [LCT],
    ayuda: 'Hasta 5 años de antigüedad: 14 días; de 5 a 10: 21 días; de 10 a 20: 28 días; más de 20: 35 días. La antigüedad se cuenta al 31 de diciembre. El día de vacaciones vale sueldo ÷ 25 (no ÷ 30), por eso cobrás un poco más que en un mes normal. Si trabajaste menos de medio año, te toca 1 día cada 20 trabajados.',
    campos: [
      { id: 'sueldo', label: 'Sueldo bruto mensual', tipo: 'dinero', valor: 1200000 },
      { id: 'anios', label: 'Años de antigüedad al 31 de diciembre', tipo: 'num', valor: 3 }
    ],
    calcular(v) {
      if (!(v.sueldo > 0) || !(v.anios >= 0)) return { error: 'Completá sueldo y antigüedad.' };
      const dias = diasVacaciones(v.anios), porDia = v.sueldo / 25, total = porDia * dias, normal = v.sueldo / 30 * dias;
      return {
        principal: { l: `Pago por ${dias} días de vacaciones`, v: total },
        filas: [{ l: 'Días que te corresponden', v: dias, f: 'entero', u: 'días' }, { l: 'Valor de cada día (sueldo ÷ 25)', v: porDia }, { l: 'Plus vacacional frente a días comunes', v: total - normal }],
        explicacion: [`Con ${v.anios} año${v.anios == 1 ? '' : 's'} de antigüedad te tocan <strong>${dias} días corridos</strong>. Cada día se paga ${$f(porDia)}, así que por las vacaciones cobrás ${$f(total)}: ${$f(total - normal)} más que si hubieras trabajado esos días.`]
      };
    },
    claves: [/vacacion/],
    desdeTexto(h) { return { sueldo: h.montos[0], anios: h.anios ?? undefined }; }
  });

  C.registrar({
    pais: 'ar', id: 'horas-extra', cat: 'trabajo', prioridad: 6,
    titulo: 'Calculadora de horas extra',
    corto: 'Cuánto cobrás por horas extra al 50 % y al 100 %.',
    desc: 'Calculá el valor de tu hora y cuánto te tienen que pagar por las horas extra de días hábiles (50 % más) y de sábados después de las 13, domingos y feriados (100 % más).',
    actualizado: '2026-12-17', fuentes: [LCT, { t: 'Ley 11.544 de jornada de trabajo', url: 'https://www.argentina.gob.ar/normativa/nacional/ley-11544-63368' }],
    ayuda: 'Valor hora = sueldo mensual ÷ horas que trabajás por mes (por ejemplo 200 para 48 horas semanales; muchos convenios usan ese divisor). Horas al 50 %: valor hora × 1,5. Horas al 100 %: valor hora × 2. Si tu convenio tiene un banco de horas, las horas extra pueden compensarse con francos.',
    campos: [
      { id: 'sueldo', label: 'Sueldo bruto mensual', tipo: 'dinero', valor: 1200000 },
      { id: 'horas', label: 'Horas normales por mes', tipo: 'num', valor: 200 },
      { id: 'h50', label: 'Horas extra al 50 %', tipo: 'num', valor: 10 },
      { id: 'h100', label: 'Horas extra al 100 %', tipo: 'num', valor: 4 }
    ],
    calcular(v) {
      if (!(v.sueldo > 0 && v.horas > 0)) return { error: 'Completá sueldo y horas por mes.' };
      const hora = v.sueldo / v.horas, a = hora * 1.5 * (v.h50 || 0), b = hora * 2 * (v.h100 || 0);
      return {
        principal: { l: 'Total por horas extra', v: a + b },
        filas: [{ l: 'Valor de tu hora normal', v: hora }, { l: 'Hora al 50 %', v: hora * 1.5 }, { l: 'Hora al 100 %', v: hora * 2 }, { l: 'Sueldo con horas extra', v: v.sueldo + a + b }],
        explicacion: [`Tu hora normal vale ${$f(hora)}. Las ${v.h50 || 0} horas al 50 % suman ${$f(a)} y las ${v.h100 || 0} al 100 % suman ${$f(b)}: en total <strong>${$f(a + b)}</strong> extra este mes.`]
      };
    },
    claves: [/horas? extra/],
    desdeTexto(h) { return { sueldo: h.montos[0] }; }
  });

  const cache = C.leer('dolar', null);
  const cot = cache && cache.v && (cache.v.oficial || {}).venta;
  C.registrar({
    pais: 'ar', id: 'conversor-dolar', cat: 'finanzas', prioridad: 5,
    titulo: 'Conversor de pesos a dólares',
    corto: 'Pasá de pesos a dólares y al revés con la cotización que elijas.',
    desc: 'Convertí pesos a dólares o dólares a pesos. Podés usar la cotización oficial, blue o MEP del día, o escribir la tuya.',
    actualizado: '2026-12-17', fuentes: [{ t: 'BCRA — Tipo de cambio', url: 'https://www.bcra.gob.ar/' }],
    ayuda: 'La cotización del día se toma automáticamente cuando hay conexión (fuente: DolarApi, que replica cotizaciones públicas). Si no aparece, escribí la cotización de venta que te ofrezcan.',
    campos: [
      { id: 'monto', label: 'Monto', tipo: 'num', valor: 100000 },
      { id: 'dir', label: 'Convertir', tipo: 'opciones', valor: 'ars-usd', opciones: [['ars-usd', 'Pesos a dólares'], ['usd-ars', 'Dólares a pesos']] },
      { id: 'cot', label: 'Cotización del dólar en pesos', tipo: 'num', valor: cot || '', nota: 'Precio de venta. Arriba podés ver los montos con cada tipo de dólar.' }
    ],
    calcular(v) {
      if (!(v.monto > 0)) return { error: 'Ingresá un monto.' };
      if (!(v.cot > 0)) { const c = C.leer('dolar', null); v.cot = c && c.v && c.v.oficial && c.v.oficial.venta; }
      if (!(v.cot > 0)) return { error: 'Escribí la cotización del dólar (precio de venta).' };
      const usd = v.dir === 'ars-usd';
      const r = usd ? v.monto / v.cot : v.monto * v.cot;
      return {
        principal: usd ? { l: `${C.fmt(v.monto, 'dinero', 'ar')} son`, v: r, f: 'usd' } : { l: `US$ ${v.monto.toLocaleString('es-AR')} son`, v: r, f: 'dinero' },
        filas: [{ l: 'Cotización usada', v: v.cot }],
        explicacion: [usd ? `Dividimos ${C.fmt(v.monto, 'dinero', 'ar')} por ${C.fmt(v.cot, 'dinero', 'ar')}.` : `Multiplicamos US$ ${v.monto.toLocaleString('es-AR')} por ${C.fmt(v.cot, 'dinero', 'ar')}.`]
      };
    },
    claves: [/dolar|dolares|usd/],
    desdeTexto(h) { return { monto: h.montos[0], dir: /a pesos|en pesos/.test(h.texto) ? 'usd-ars' : undefined }; }
  });

  /* ---------- Comparador de dólar ----------
     Tipos de dólar: DolarApi. Bancos y casas: CriptoYa, que a veces deja de seguir a una entidad y repite
     un precio de hace meses: por eso se muestra solo lo que tiene menos de DIAS_VIGENTE días. */
  const DIAS_VIGENTE = 5;
  const TIPOS_DOLAR = [
    ['blue', 'Dólar blue', 'Mercado informal'],
    ['bolsa', 'Dólar MEP', 'Con bonos, desde una cuenta de inversión'],
    ['contadoconliqui', 'Contado con liquidación', 'Con bonos, para tener los dólares afuera'],
    ['cripto', 'Dólar cripto', 'Con criptomonedas'],
    ['tarjeta', 'Dólar tarjeta', 'Consumos en el exterior, con la percepción incluida', 'compra'],
    ['mayorista', 'Dólar mayorista', 'Solo bancos y empresas', 'referencia']
  ];
  const BANCOS = [
    ['bna', 'Banco Nación', 'https://www.bna.com.ar/'], ['galicia', 'Banco Galicia', 'https://www.galicia.ar/'],
    ['santander', 'Banco Santander', 'https://www.santander.com.ar/'], ['bbva', 'BBVA', 'https://www.bbva.com.ar/'],
    ['macro', 'Banco Macro', 'https://www.macro.com.ar/'], ['bapro', 'Banco Provincia', 'https://www.bancoprovincia.com.ar/'],
    ['ciudad', 'Banco Ciudad', 'https://www.bancociudad.com.ar/'], ['icbc', 'ICBC', 'https://www.icbc.com.ar/'],
    ['supervielle', 'Banco Supervielle', 'https://www.supervielle.com.ar/'], ['patagonia', 'Banco Patagonia', 'https://www.bancopatagonia.com.ar/'],
    ['credicoop', 'Banco Credicoop', 'https://www.bancocredicoop.coop/'], ['hipotecario', 'Banco Hipotecario', 'https://www.hipotecario.com.ar/'],
    ['comafi', 'Banco Comafi', 'https://www.comafi.com.ar/'], ['columbia', 'Banco Columbia'],
    ['piano', 'Banco Piano'], ['mariva', 'Banco Mariva'],
    ['brubank', 'Brubank', 'https://www.brubank.com/']
  ];
  const CASAS = [['pluscambio', 'Plus Cambio'], ['plazacambio', 'Plaza Cambio'], ['triacambio', 'Tria Cambio'], ['prex', 'Prex']];
  const DIARIOS = [
    ['Infobae', 'https://www.infobae.com/economia/divisas/dolar-hoy/'], ['La Nación', 'https://www.lanacion.com.ar/dolar-hoy/'],
    ['Clarín', 'https://www.clarin.com/economia/'], ['El Cronista', 'https://www.cronista.com/MercadosOnline/dolar.html'],
    ['Ámbito', 'https://www.ambito.com/contenidos/dolar.html']
  ];
  const vivo = { tipos: null, bancos: null, listo: false };
  const traer = (clave, url, armar) => {
    const g = C.leer(clave, null);
    if (g && Date.now() - g.t < 600e3) return Promise.resolve(g.v);
    return fetch(url).then(r => r.ok ? r.json() : Promise.reject()).then(j => { const v = armar(j); C.guardar(clave, { t: Date.now(), v }); return v; }).catch(() => g && g.v);
  };
  const vigente = q => q && q.compra > 0 && q.venta > 0 && Date.now() - q.t < DIAS_VIGENTE * 864e5;
  C.registrar({
    pais: 'ar', id: 'comparar-dolar', cat: 'finanzas', prioridad: 5,
    titulo: 'Comparador de dólar: bancos, blue y MEP',
    corto: 'Poné un monto y mirá cuánto te dan en cada banco y con cada tipo de dólar.',
    desc: 'Convertí pesos a dólares, o al revés, y compará lado a lado los bancos, el blue, el MEP, el cripto y el tarjeta con los últimos precios.',
    actualizado: '2026-12-28', fuentesTitulo: 'De dónde salen los precios',
    fuentes: [{ t: 'DolarApi (tipos de dólar)', url: 'https://dolarapi.com/' }, { t: 'CriptoYa (bancos y casas de cambio)', url: 'https://criptoya.com/' }],
    ayuda: `Para comprar dólares usamos el precio de venta de cada lugar, y para vender, el de compra. Mostramos solo precios de los últimos ${DIAS_VIGENTE} días, cada uno con su fecha. Son orientativos: el que vale es el que te confirma el banco al momento de operar.`,
    campos: [
      { id: 'monto', label: 'Monto', tipo: 'num', valor: 100000, nota: 'En pesos si querés comprar dólares, o en dólares si querés venderlos.' },
      { id: 'dir', label: 'Convertir', tipo: 'opciones', valor: 'ars-usd', opciones: [['ars-usd', 'Pesos a dólares'], ['usd-ars', 'Dólares a pesos']] },
      { id: 'propio', label: '¿Viste otro precio? (opcional)', tipo: 'num', valor: '', ph: 'ej. 1.650', nota: 'El de un diario, tu banco o una casa de cambio. Lo sumamos a la comparación.' }
    ],
    cargar() {
      return Promise.all([
        traer('comparar:tipos', 'https://dolarapi.com/v1/dolares', l => Object.fromEntries(l.map(d => [d.casa, { compra: +d.compra, venta: +d.venta, t: Date.parse(d.fechaActualizacion) }]))),
        traer('comparar:bancos', 'https://criptoya.com/api/bancostodos', o => Object.fromEntries(Object.entries(o).map(([k, d]) => [k, { compra: +d.totalBid, venta: +d.totalAsk, t: d.time * 1000 }])))
      ]).then(([t, b]) => { vivo.tipos = t || null; vivo.bancos = b || null; vivo.listo = true; });
    },
    calcular(v) {
      if (!(v.monto > 0)) return { error: 'Ingresá un monto.' };
      if (!vivo.listo) return { error: 'Buscando los precios de hoy…' };
      const compro = v.dir === 'ars-usd', f = compro ? 'usd' : 'dinero';
      const cuenta = p => compro ? v.monto / p : v.monto * p;
      const pesos = n => C.fmt(n, 'dinero', 'ar');
      const fila = (l, q, nota, web) => ({ l, nota, web, p: compro ? q.venta : q.compra, t: q.t });
      const orden = l => l.sort((a, b) => compro ? a.p - b.p : b.p - a.p);
      const deVivo = (lista, datos) => orden(lista.filter(([k]) => vigente((datos || {})[k])).map(([k, l, x]) => fila(l, datos[k], '', x)));
      const bancos = deVivo(BANCOS, vivo.bancos), casas = deVivo(CASAS, vivo.bancos);
      const deTipo = TIPOS_DOLAR.filter(([k, , , uso]) => vigente((vivo.tipos || {})[k]) && (compro || uso !== 'compra'));
      const tipos = orden(deTipo.filter(x => x[3] !== 'referencia').map(([k, l, n]) => fila(l, vivo.tipos[k], n)))
        .concat(deTipo.filter(x => x[3] === 'referencia').map(([k, l, n]) => fila(l, vivo.tipos[k], n)));
      const propio = v.propio > 0 ? { l: 'El precio que viste', p: v.propio } : null;
      if (!bancos.length && !tipos.length && !propio) return { error: 'No pudimos traer los precios de hoy. Probá en un rato, o escribí un precio que hayas visto para hacer la cuenta.' };

      const cuando = t => t ? new Date(t).toLocaleString('es-AR', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Argentina/Buenos_Aires' }) : '';
      const tabla = (titulo, filas, aviso) => filas.length ? `<h3>${titulo}</h3><div class="tabla-ancha cotizaciones"><table><thead><tr><th scope="col">Dónde</th><th scope="col">${compro ? 'Te venden a' : 'Te compran a'}</th><th scope="col">${compro ? 'Te dan' : 'Recibís'}</th></tr></thead><tbody>${filas.map(x =>
        `<tr><th scope="row">${x.web ? `<a href="${x.web}" target="_blank" rel="noopener">${x.l}</a>` : x.l}<small>${[x.nota, cuando(x.t)].filter(Boolean).join(' · ')}</small></th><td>${pesos(x.p)}</td><td><strong>${C.fmt(cuenta(x.p), f, 'ar')}</strong></td></tr>`).join('')}</tbody></table></div>${aviso ? `<p class="aviso">${aviso}</p>` : ''}` : '';
      const enlaces = l => l.map(([t, u]) => u ? `<a href="${u}" target="_blank" rel="noopener">${t}</a>` : t).join(' · ');
      const sinPrecio = BANCOS.filter(([k]) => !vigente((vivo.bancos || {})[k])).map(([, l, u]) => [l, u]);

      const mejor = bancos[0] || propio || tipos[0], peor = bancos[bancos.length - 1];
      const filas = [{ l: compro ? 'Precio de venta' : 'Precio de compra', v: mejor.p }];
      if (bancos.length > 1) filas.push({ l: `Diferencia con el banco menos conveniente (${peor.l})`, v: Math.abs(cuenta(mejor.p) - cuenta(peor.p)), f });
      if (propio && mejor !== propio) filas.push({ l: 'Con el precio que viste', v: cuenta(propio.p), f });
      const blue = tipos.find(x => x.l === 'Dólar blue'), mep = tipos.find(x => x.l === 'Dólar MEP');
      if (blue && mejor !== blue) filas.push({ l: 'Con el dólar blue', v: cuenta(blue.p), f });
      if (mep && mejor !== mep) filas.push({ l: 'Con el dólar MEP', v: cuenta(mep.p), f });
      const montoTxt = compro ? pesos(v.monto) : 'US$ ' + v.monto.toLocaleString('es-AR');
      return {
        principal: { l: `${montoTxt} ${bancos.length ? `en ${mejor.l}, el banco más conveniente entre los que tienen precio reciente` : mejor === propio ? 'con el precio que viste' : 'con ' + mejor.l.toLowerCase().replace(/mep$/, 'MEP')}`, v: cuenta(mejor.p), f },
        filas,
        html: `<section class="comparador">${propio ? tabla('Tu precio', [propio]) : ''}${tabla('Bancos', bancos, 'Para operar necesitás una cuenta en ese banco. Algunos no atienden al público en general.')}
          ${sinPrecio.length ? `<p class="aviso">Sin precio reciente en nuestra fuente. Miralo en la web de cada uno y escribilo arriba: ${enlaces(sinPrecio)}.</p>` : ''}
          ${tabla('Otros tipos de dólar', tipos)}${tabla('Casas de cambio y billeteras', casas)}
          <h3>Lo que publican los diarios</h3><p>Abrí la cotización de cada uno: ${enlaces(DIARIOS)}. Si ves un precio distinto, escribilo arriba y lo comparamos.</p></section>`
      };
    },
    claves: [/compar\w* (el )?dolar|dolar (en|por) banco|que banco/],
    desdeTexto(h) { return { monto: h.montos[0] }; }
  });
})();
