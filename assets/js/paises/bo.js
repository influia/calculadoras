/* Bolivia: cifras oficiales y calculadoras nacionales.
   Al actualizar una cifra, cambiá también "actualizado" en la calculadora que la usa.
   Lo que depende del departamento está en bo-departamentos.js. */
(function () {
  'use strict';
  const C = window.Calc;
  const $f = (n, f) => C.fmt(n, f || 'dinero', 'bo');
  const n = (x, d = 2) => x.toLocaleString('es-BO', { maximumFractionDigits: d });
  const REVISADO = '2026-12-25';

  /* ---------- Cifras vigentes ---------- */
  const D = {
    smn: 3300, // DS 5516, desde enero de 2026
    iva: 0.13, it: 0.03,

    /* SIN: categorías del Régimen Tributario Simplificado [categoría, capital desde, capital hasta, cuota bimestral] */
    rts: {
      minimo: 12001, ventas: 184000,
      precio: { comerciante: 480, artesano: 640, vivandero: 148 },
      categorias: [[1, 12001, 15000, 47], [2, 15001, 18700, 90], [3, 18701, 23500, 147], [4, 23501, 29500, 158], [5, 29501, 37000, 200], [6, 37001, 60000, 350]]
    },

    /* RC-IVA dependientes: 2 SMN no imponibles y 13 % de 1 SMN de compensación (DS 5383, desde mayo de 2025) */
    rcIva: { alicuota: 0.13, noImponible: 2, compensacion: 1 },

    /* Descuentos al trabajador y aporte nacional solidario [desde, tasa sobre lo que excede] */
    aportes: { vejez: 0.10, riesgo: 0.0171, comision: 0.005, solidario: 0.005 },
    ans: [[13000, 0.0115], [25000, 0.0574], [35000, 0.1148]],
    patronal: { salud: 0.10, riesgo: 0.0171, vivienda: 0.02, solidario: 0.035 },

    /* DS 21060: [desde qué año de antigüedad, %] */
    antiguedad: [[25, 50], [20, 42], [15, 34], [11, 26], [8, 18], [5, 11], [2, 5], [0, 0]],

    /* Ley 1582: años de aportes → [límite inferior, límite superior, % referencial] */
    pensionSolidaria: {
      10: [720], 11: [784], 12: [848], 13: [912], 14: [976], 15: [1040],
      16: [1078, 1300, 56], 17: [1116, 1560, 57], 18: [1154, 1820, 58], 19: [1192, 2080, 59], 20: [1230, 2340, 60],
      21: [1288, 2466, 61], 22: [1346, 2592, 62], 23: [1404, 2718, 63], 24: [1462, 2844, 64], 25: [1520, 2970, 65],
      26: [1548, 3156, 66], 27: [1576, 3342, 67], 28: [1604, 3528, 68], 29: [1632, 3714, 69], 30: [1660, 3900, 70],
      31: [1688, 4160, 70], 32: [1716, 4420, 70], 33: [1744, 4680, 70], 34: [1772, 4940, 70], 35: [1800, 5200, 70]
    },
    rentaDignidad: { sinPension: 350, conPension: 300, pepe: 150, pepe2: 250 },

    /* Impuesto anual a vehículos, RS 30730: escala de la gestión 2024 [hasta, cuota fija, %, desde] */
    ipva: {
      gestion: 2024,
      escala: [[95654, 0, 1.5, 0], [286960, 1912, 2, 95654], [573923, 6695, 3, 286960], [1147847, 16738, 4, 573923], [Infinity, 42562, 5, 1147847]],
      residual: 0.107
    },

    /* Vivienda de interés social, DS 1842: [valor hasta en UFV, tasa máxima anual] y valor máximo por tipo */
    vivienda: { ufv: 3.40086, tasas: [[255000, 5.5], [380000, 6], [460000, 6.5]], tope: { casa: 460000, depto: 400000 } },
    subsidio: 2000
  };
  const APORTE = D.aportes.vejez + D.aportes.riesgo + D.aportes.comision + D.aportes.solidario; // 12,71 %
  const PATRONAL = D.patronal.salud + D.patronal.riesgo + D.patronal.vivienda + D.patronal.solidario; // 17,21 %

  const F = {
    ley843: { t: 'SIN: Ley 843 y decretos, texto ordenado', url: 'https://www.impuestos.gob.bo/wp-content/uploads/2026/08/1.-LEY-N%C2%B0-843-07-26-1.pdf' },
    f110: { t: 'SIN: guía del Formulario 110 para dependientes', url: 'https://www.impuestos.gob.bo/wp-content/uploads/2026/11/TEXTO-F-110-DEPENDIENTES-1.pdf' },
    retenciones: { t: 'SIN: guía de retenciones', url: 'https://www.impuestos.gob.bo/wp-content/uploads/2025/10/TEXTO-RETENCIONES-25.pdf' },
    rts: { t: 'SIN: Régimen Tributario Simplificado', url: 'https://siatinfo.impuestos.gob.bo/index.php/regimenes-tributarios/regimenes-especiales/regimen-tributario-simplificado' },
    smn: { t: 'DS 5516: salario mínimo 2026', url: 'https://s1.boliviaimpuestos.com/img/2026/01/24154524/Decreto_Supremo_5516.pdf' },
    derechos: { t: 'Ministerio de Trabajo: derechos laborales', url: 'https://mintrabajo.gob.bo/wp-content/uploads/2025/10/GRANDES-DERECHOS-LABORALES-WEB.pdf' },
    pensiones: { t: 'Ministerio de Economía: ABC de pensiones', url: 'https://www.economiayfinanzas.gob.bo/sites/default/files/2025-07/ABC%20Pensiones%206ta%20edicion.pdf' },
    ley065: { t: 'Ley 065 de Pensiones', url: 'https://www.bcb.gob.bo/webdocs/MesaDePartes/files/Ley-065-Pensiones.pdf' },
    aportes: { t: 'Tabla de aportes 2026', url: 'https://misalariobo.com/tabla-aportes-gestora-bolivia/' },
    ds21137: { t: 'DS 21137 (antigüedad y frontera)', url: 'https://www.lexivox.org/norms/BO-DS-21137.html' },
    ds522: { t: 'DS 0522 (quinquenio)', url: 'https://bolivia.infoleyes.com/norma/1734/decreto-supremo-0522' },
    ipva: { t: 'Resolución Suprema 30730 (escala del impuesto a vehículos)', url: 'https://economiayfinanzas.gob.bo/index.php/node/14309' },
    transferencias: { t: 'Ley 843, art. 107 (transferencias)', url: 'https://www.lexivox.org/norms/BO-L-843R2.html' },
    asfi: { t: 'ASFI: tasas máximas de vivienda social', url: 'https://www.asfi.gob.bo/sites/default/files/2026-09/SECTORES%20PRIORIZADOS%20AGOSTO%202026.pdf' },
    abi: { t: 'ABI: Renta Dignidad y bonos PEPE', url: 'https://abi.bo/adultos-mayores-recibiran-hasta-bs-1-100-en-diciembre-por-la-renta-dignidad-y-los-bonos-pepe/' },
    bcb: { t: 'Banco Central de Bolivia', url: 'https://www.bcb.gob.bo/' }
  };

  /* ---------- Cuentas compartidas ---------- */
  const aporteSolidario = tg => D.ans.reduce((s, [desde, t]) => s + Math.max(0, tg - desde) * t, 0);
  const pctAntiguedad = anios => D.antiguedad.find(e => anios >= e[0])[1];
  /* RC-IVA mensual de un dependiente. neto: total ganado menos aportes. facturas: compras con factura a su nombre */
  function rcIva(neto, facturas) {
    const minimo = D.rcIva.noImponible * D.smn, base = Math.max(0, neto - minimo);
    const impuesto = base * D.rcIva.alicuota, compensa = D.rcIva.compensacion * D.smn * D.rcIva.alicuota;
    const credito = Math.max(0, facturas || 0) * D.rcIva.alicuota;
    const aPagar = Math.max(0, impuesto - compensa - credito);
    return { minimo, base, impuesto, compensa, credito, aPagar, faltan: Math.max(0, impuesto - compensa) / D.rcIva.alicuota };
  }
  function descuentos(tg) {
    const a = D.aportes, ley = tg * APORTE, ans = aporteSolidario(tg);
    return { vejez: tg * a.vejez, riesgo: tg * a.riesgo, comision: tg * a.comision, solidario: tg * a.solidario, ley, ans, total: ley + ans };
  }
  /* Sueldo desde el que se empieza a pagar RC-IVA sin presentar facturas */
  const PISO_RCIVA = (D.rcIva.noImponible + D.rcIva.compensacion) * D.smn / (1 - APORTE);

  function ipva(base, publico) {
    const t = D.ipva.escala.find(e => base <= e[0]), k = publico ? 0.5 : 1;
    return { total: (t[1] + (base - t[3]) * t[2] / 100) * k, alic: t[2] * k };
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

  C.datosPais('bo', {
    datos: D,
    dolar: { url: 'https://bo.dolarapi.com/v1/dolares', local: 'Bolivianos', tipos: [['oficial', 'Dólar oficial'], ['binance', 'Dólar paralelo (Binance)']], ejemplo: '11,68' },
    temas: 'IVA, sueldo, aguinaldo, finiquito, jubilación, préstamo',
    notaVencimientos: 'Fechas generales. Las declaraciones mensuales de IVA e IT dependen del último dígito de tu NIT: confirmalas en Impuestos Nacionales.',
    descuentos, rcIva, ipva, pctAntiguedad,
    /* Las calculadoras generales vienen con montos argentinos: 1.000.000 de pesos pasa a 10.000 bolivianos */
    escalaMontos: 0.01,
    valoresGenerales: {
      'general/interes-compuesto': { tasa: 5 }, 'general/interes-simple': { tasa: 5 }, 'general/prestamo': { tna: 15 }, 'general/plazo-fijo': { tna: 4 },
      'general/conversor-tasas': { tna: 15 }, 'general/inflacion-acumulada': { mensual: 1 }, 'general/poder-adquisitivo': { inf: 12 },
      'general/cuotas-o-contado': { inf: 1 }, 'general/ahorro-objetivo': { tasa: 4 }, 'general/sistema-aleman': { tna: 12 },
      'general/tarjeta-pago-minimo': { tna: 24, iva: 0 }, 'general/recargo-tarjeta': { com: 3, iva: 0 }, 'general/crecimiento-ventas': { inf: 12 }, 'general/ganancia-por-venta': { imp: 16 },
      'general/costo-viaje': { precio: 7 }, 'general/rendimiento-auto': { precio: 7 }, 'general/consumo-electrico': { precio: 0.9 }
    },
    ejemplos: [
      'cuánto me queda si gano 8000 al mes',
      'factura de 1500 bolivianos, ¿cuánto es el IVA?',
      'aguinaldo con un sueldo de 5000',
      'me despidieron y ganaba 6000',
      'préstamo de 50 mil en 24 cuotas al 15%'
    ],
    perfiles: {
      empleado: { nombre: 'Trabajo en relación de dependencia', calcs: ['bo/sueldo-liquido', 'bo/rc-iva', 'bo/aguinaldo', 'bo/bono-antiguedad', 'bo/vacaciones', 'bo/horas-extra', 'bo/finiquito', 'bo/quinquenio'] },
      independiente: { nombre: 'Trabajo por cuenta propia', calcs: ['bo/impuestos-factura', 'bo/retenciones', 'bo/iva', 'general/tarifa-freelance'] },
      emprendedor: { nombre: 'Emprendedor o comerciante', calcs: ['bo/regimen-simplificado', 'bo/impuestos-factura', 'bo/iva', 'bo/costo-laboral', 'general/precio-de-venta', 'general/margen-ganancia', 'general/punto-de-equilibrio', 'general/prestamo'] },
      jubilado: { nombre: 'Jubilado o adulto mayor', calcs: ['bo/renta-dignidad', 'bo/jubilacion', 'general/plazo-fijo'] },
      futuroJubilado: { nombre: 'Me quiero jubilar pronto', calcs: ['bo/jubilacion', 'bo/renta-dignidad', 'bo/quinquenio'] },
      ahorrista: { nombre: 'Ahorro o quiero comprar casa', calcs: ['bo/vivienda-social', 'bo/compra-casa', 'bo/conversor-dolar', 'general/plazo-fijo', 'general/interes-compuesto', 'general/ahorro-objetivo'] }
    },
    vencimientos: [
      { perfiles: ['empleado'], titulo: 'Formulario 110 (facturas para el RC-IVA)', detalle: 'Se presenta del 1 al 20 de cada mes si tu sueldo paga RC-IVA.', proxima: proxDia(20) },
      { perfiles: ['empleado'], titulo: 'Aguinaldo de Navidad', detalle: 'El empleador lo paga hasta el 20 de diciembre. Si se atrasa, en el sector privado corresponde el doble.', proxima: proxDia(20, 11) },
      { perfiles: ['emprendedor'], titulo: 'Cuota del Régimen Simplificado', detalle: 'Se paga cada dos meses, hasta el día 10 de marzo, mayo, julio, septiembre, noviembre y enero.', proxima: primera(proxDia(10, 0), proxDia(10, 2), proxDia(10, 4), proxDia(10, 6), proxDia(10, 8), proxDia(10, 10)) },
      { perfiles: ['independiente', 'emprendedor'], titulo: 'Declaración mensual de IVA e IT', detalle: 'Cada mes, en la fecha que corresponde al último dígito de tu NIT.', cuando: 'Cada mes', proxima: () => null },
      { perfiles: ['independiente'], titulo: 'RC-IVA trimestral (Formulario 610)', detalle: 'Del 1 al 20 del mes siguiente a cada trimestre.', proxima: primera(proxDia(20, 0), proxDia(20, 3), proxDia(20, 6), proxDia(20, 9)) },
      { perfiles: ['jubilado'], titulo: 'Cobro de la Renta Dignidad', detalle: 'Todos los meses, desde el día de tu cumpleaños.', cuando: 'Cada mes', proxima: () => null }
    ]
  });

  const R = d => C.registrar(Object.assign({ pais: 'bo', actualizado: REVISADO, fuentesTitulo: 'Fuentes' }, d));
  const siNo = [['no', 'No'], ['si', 'Sí']];

  /* ==================== IMPUESTOS ==================== */
  R({
    id: 'iva', cat: 'impuestos', prioridad: 5,
    titulo: 'Calculadora de IVA en Bolivia', corto: 'Cuánto IVA tiene una factura o cuánto cobrar para cubrirlo.',
    desc: 'En Bolivia el IVA es del 13 % y ya está dentro del precio facturado. Calculá cuánto IVA tiene una factura o qué precio facturar para no perder.',
    fuentes: [F.ley843],
    ayuda: 'El 13 % se calcula sobre el total de la factura, con el impuesto adentro. Por eso, para pasar de un precio sin IVA a uno con IVA se divide por 0,87, y el recargo real es del 14,94 % (la tasa efectiva).',
    campos: [
      { id: 'monto', label: 'Monto', tipo: 'dinero', valor: 1000 },
      { id: 'modo', label: '¿Qué querés hacer?', tipo: 'opciones', valor: 'quitar', opciones: [['quitar', 'Ver el IVA de una factura'], ['sumar', 'Agregar IVA a un precio']] }
    ],
    calcular(v) {
      if (!(v.monto > 0)) return { error: 'Ingresá un monto mayor a cero.' };
      const total = v.modo === 'sumar' ? v.monto / (1 - D.iva) : v.monto, iva = total * D.iva, neto = total - iva;
      return {
        principal: v.modo === 'sumar' ? { l: 'Precio a facturar', v: total } : { l: 'IVA de la factura', v: iva },
        filas: [{ l: 'Precio sin IVA', v: neto }, { l: 'IVA (13 % del total)', v: iva }, { l: 'Total de la factura', v: total }],
        barra: [{ l: 'Sin IVA', v: neto, c: '#4fc1c6' }, { l: 'IVA', v: iva, c: '#e8452c' }],
        explicacion: [v.modo === 'sumar'
          ? `Para que te queden ${$f(neto)} después del IVA tenés que facturar <strong>${$f(total)}</strong>. Si solo sumaras el 13 % cobrarías ${$f(neto * 1.13)} y te faltarían ${$f(total - neto * 1.13)}.`
          : `De los ${$f(total)} de la factura, <strong>${$f(iva)}</strong> son IVA y ${$f(neto)} es el precio sin impuesto.`]
      };
    },
    claves: [/\biva\b/],
    desdeTexto(h) { return { monto: h.montos[0], modo: /mas iva|\+ ?iva|sum|agreg/.test(h.texto) ? 'sumar' : 'quitar' }; }
  });

  R({
    id: 'impuestos-factura', cat: 'impuestos', prioridad: 6,
    titulo: 'Impuestos por facturar: IVA e IT', corto: 'Cuánto te queda de una factura después del IVA y el IT.',
    desc: 'Cuando facturás en el régimen general pagás 13 % de IVA y 3 % de IT. Calculá cuánto te queda o cuánto facturar para recibir lo que querés.',
    fuentes: [F.ley843],
    ayuda: 'IVA a pagar = 13 % de lo que vendés − 13 % de lo que comprás con factura. IT = 3 % del total facturado, sin descontar compras. No incluye el impuesto anual a las utilidades (IUE) ni el RC-IVA de los independientes.',
    campos: [
      { id: 'monto', label: 'Monto', tipo: 'dinero', valor: 5000 },
      { id: 'modo', label: 'Ese monto es…', tipo: 'opciones', valor: 'factura', opciones: [['factura', 'Lo que facturo'], ['neto', 'Lo que quiero que me quede']] },
      { id: 'compras', label: 'Compras con factura del mismo mes', tipo: 'dinero', valor: 0, nota: 'Solo las de tu actividad y a nombre de tu NIT.' }
    ],
    calcular(v) {
      if (!(v.monto > 0)) return { error: 'Ingresá un monto mayor a cero.' };
      const c = Math.max(0, v.compras || 0);
      let p = v.monto;
      if (v.modo === 'neto') { p = (v.monto - D.iva * c) / (1 - D.iva - D.it); if (p < c) p = v.monto / (1 - D.it); }
      const debito = p * D.iva, credito = Math.min(debito, c * D.iva), iva = debito - credito, it = p * D.it, queda = p - iva - it;
      return {
        principal: v.modo === 'neto' ? { l: 'Tenés que facturar', v: p } : { l: 'Te queda después de impuestos', v: queda },
        filas: [{ l: 'Total facturado', v: p }, { l: 'IVA de la venta (13 %)', v: debito }, ...(credito ? [{ l: 'IVA de tus compras', v: -credito }] : []), { l: 'IVA a pagar', v: iva }, { l: 'IT (3 %)', v: it }, { l: 'Te queda', v: queda }],
        barra: [{ l: 'Te queda', v: queda, c: '#4fc1c6' }, { l: 'IVA', v: iva, c: '#e8452c' }, { l: 'IT', v: it, c: '#f7e463' }],
        explicacion: [v.modo === 'neto'
          ? `Para que te queden ${$f(v.monto)} tenés que facturar <strong>${$f(p)}</strong>: ${$f(iva)} se van en IVA y ${$f(it)} en IT.`
          : `De ${$f(p)} facturados pagás ${$f(iva)} de IVA y ${$f(it)} de IT. Te quedan <strong>${$f(queda)}</strong>, el ${n(queda / p * 100, 1)} %.`,
          c ? `Tus compras con factura te ahorraron ${$f(credito)} de IVA.` : 'Si tenés compras de tu actividad con factura, cargalas: el 13 % de esas compras se descuenta del IVA.']
      };
    },
    claves: [{ test: t => /factur|\bit\b|transacciones/.test(t) && !(/\biva\b/.test(t) && !/\bit\b/.test(t)) }],
    desdeTexto(h) { return { monto: h.montos[0], modo: /quede|recibir|limpio/.test(h.texto) ? 'neto' : 'factura' }; }
  });

  R({
    id: 'regimen-simplificado', cat: 'impuestos', prioridad: 7,
    titulo: 'Régimen Simplificado: categoría y cuota', corto: 'Tu categoría según tu capital y cuánto pagás cada dos meses.',
    desc: 'Si sos comerciante minorista, artesano o vivandero, mirá si podés estar en el Régimen Tributario Simplificado, en qué categoría y cuánto pagás.',
    fuentes: [F.rts, { t: 'Límites de ventas y precios del RTS', url: 'https://www.vision360.bo/noticias/2024/10/18/13715-que-es-el-regimen-simplificado-y-quienes-deben-pagar-este-tributo' }],
    ayuda: 'La categoría depende del capital invertido: mercadería, muebles y herramientas. Además, no podés vender más de Bs 184.000 al año ni superar el precio unitario máximo de tu rubro (Bs 480 comerciantes, Bs 640 artesanos, Bs 148 vivanderos). En este régimen no se emiten facturas.',
    campos: [
      { id: 'rubro', label: 'Actividad', tipo: 'opciones', valor: 'comerciante', opciones: [['comerciante', 'Comerciante minorista'], ['artesano', 'Artesano'], ['vivandero', 'Vivandero (comida y bebida)']] },
      { id: 'capital', label: 'Capital del negocio', tipo: 'dinero', valor: 20000 },
      { id: 'ventas', label: 'Ventas por año', tipo: 'dinero', valor: 120000 },
      { id: 'precio', label: 'Precio del producto más caro que vendés', tipo: 'dinero', valor: 200 }
    ],
    calcular(v) {
      const r = D.rts, max = r.precio[v.rubro], tope = r.categorias[5][2];
      if (!(v.capital >= 0) || !(v.ventas >= 0)) return { error: 'Completá tu capital y tus ventas.' };
      const motivos = [];
      if (v.capital > tope) motivos.push(`tu capital supera los ${$f(tope)}`);
      if (v.ventas > r.ventas) motivos.push(`vendés más de ${$f(r.ventas)} al año`);
      if (v.precio > max) motivos.push(`vendés productos de más de ${$f(max)} por unidad`);
      if (motivos.length) return { error: `No podés estar en el Régimen Simplificado porque ${motivos.join(' y ')}. Te corresponde el régimen general, con factura, IVA e IT.` };
      if (v.capital < r.minimo) return { principal: { l: 'Cuota bimestral', v: 0 }, explicacion: [`Con un capital de hasta ${$f(r.minimo - 1)} y ventas de hasta ${$f(r.ventas)} al año <strong>no hace falta que te inscribas</strong> en este régimen.`] };
      const c = r.categorias.find(x => v.capital < x[2] + 1), sig = r.categorias[c[0]];
      return {
        principal: { l: `Cuota cada dos meses · categoría ${c[0]}`, v: c[3] },
        filas: [{ l: 'Categoría', v: c[0], f: 'entero' }, { l: 'Capital de la categoría', v: `${$f(c[1])} a ${$f(c[2])}`, f: 'texto' }, { l: 'Total por año (6 cuotas)', v: c[3] * 6 }, { l: 'Margen de ventas que te queda en el año', v: r.ventas - v.ventas }],
        explicacion: [`Con un capital de ${$f(v.capital)} estás en la <strong>categoría ${c[0]}</strong> y pagás <strong>${$f(c[3])} cada dos meses</strong>, o ${$f(c[3] * 6)} al año.`,
          sig ? `Si tu capital pasa de ${$f(c[2])}, subís a la categoría ${sig[0]} y la cuota es de ${$f(sig[3])}.` : `Es la categoría más alta. Si tu capital pasa de ${$f(c[2])}, tenés que ir al régimen general.`]
      };
    },
    claves: [/simplificado|\brts\b|gremialista/],
    desdeTexto(h) { return { capital: h.montos[0], rubro: /artesan/.test(h.texto) ? 'artesano' : /comida|vivander/.test(h.texto) ? 'vivandero' : undefined }; }
  });

  R({
    id: 'rc-iva', cat: 'impuestos', prioridad: 7,
    titulo: 'Calculadora de RC-IVA para dependientes', corto: 'Si tu sueldo paga RC-IVA y cuántas facturas necesitás.',
    desc: 'Calculá el RC-IVA que te retienen del sueldo y cuánto tenés que presentar en facturas para no pagarlo.',
    fuentes: [F.f110, F.smn, { t: 'DS 5383: compensación de un salario mínimo', url: 'https://boliviaimpuestos.com/calculadora-para-dependientes-2025/' }],
    ayuda: `Se resta del total ganado el 12,71 % de aportes y dos salarios mínimos (${$f(2 * D.smn)}). Sobre el resto se aplica el 13 %. A ese impuesto se le descuenta el 13 % de un salario mínimo (${$f(D.smn * 0.13)}) y el 13 % de tus facturas. No incluye saldos a favor de meses anteriores.`,
    campos: [
      { id: 'sueldo', label: 'Total ganado en el mes', tipo: 'dinero', valor: 15000, nota: 'Sueldo básico más bonos, antes de descuentos.' },
      { id: 'facturas', label: 'Facturas que vas a presentar (suma)', tipo: 'dinero', valor: 0, nota: 'A tu nombre y con hasta 120 días de antigüedad.' }
    ],
    calcular(v) {
      if (!(v.sueldo > 0)) return { error: 'Ingresá tu total ganado.' };
      const d = descuentos(v.sueldo), r = rcIva(v.sueldo - d.total, v.facturas);
      const favor = Math.max(0, r.compensa + r.credito - r.impuesto);
      if (r.faltan <= 0) return {
        principal: { l: 'RC-IVA del mes', v: 0 }, filas: [{ l: 'Sueldo desde el que pagarías', v: PISO_RCIVA }],
        explicacion: [`Con ${$f(v.sueldo)} <strong>no pagás RC-IVA</strong> y no necesitás presentar facturas. Se empieza a pagar con un total ganado de unos ${$f(PISO_RCIVA)}.`]
      };
      return {
        principal: { l: 'RC-IVA que te retienen', v: r.aPagar },
        filas: [{ l: 'Sueldo después de aportes', v: v.sueldo - d.total }, { l: 'Dos salarios mínimos no imponibles', v: -r.minimo }, { l: 'Base del impuesto', v: r.base }, { l: 'Impuesto (13 %)', v: r.impuesto }, { l: '13 % de un salario mínimo', v: -r.compensa }, { l: '13 % de tus facturas', v: 0 - r.credito }, { l: 'Facturas necesarias para no pagar', v: r.faltan }],
        explicacion: [r.aPagar > 0
          ? `Te retienen <strong>${$f(r.aPagar)}</strong> este mes. Para no pagar nada tenés que presentar facturas por <strong>${$f(r.faltan)}</strong> en total${v.facturas > 0 ? `: te faltan ${$f(r.faltan - v.facturas)}` : ''}.`
          : `Con esas facturas <strong>no te retienen RC-IVA</strong>.${favor > 0.5 ? ` Además te queda un saldo a favor de unos ${$f(favor)} para el mes siguiente.` : ''}`,
          'Las facturas se cargan en el Formulario 110 y se presentan hasta el 20 de cada mes.']
      };
    },
    claves: [/rc ?-? ?iva|formulario 110/], prioridad: 9,
    desdeTexto(h) { return { sueldo: h.montos[0] }; }
  });

  const RET = { servicio: [['RC-IVA', 13], ['IT', 3]], bien: [['IUE', 5], ['IT', 3]], alquiler: [['RC-IVA', 13], ['IT', 3]] };
  R({
    id: 'retenciones', cat: 'impuestos', prioridad: 7,
    titulo: 'Calculadora de retenciones por pagos sin factura', corto: 'Cuánto retener o te retienen cuando no hay factura.',
    desc: 'Si cobrás o pagás un servicio, un bien o un alquiler sin factura, la empresa retiene impuestos. Calculá la retención o el monto total para que el otro reciba lo acordado.',
    fuentes: [F.retenciones],
    ayuda: 'Servicios y alquileres: 13 % de RC-IVA más 3 % de IT (16 %). Compra de bienes: 5 % de IUE más 3 % de IT (8 %). Desde 2023, por la Ley 1448, los servicios de personas particulares retienen RC-IVA en lugar del 12,5 % de IUE que se usaba antes. En la Zona Franca de Cobija no se retiene el IT.',
    campos: [
      { id: 'monto', label: 'Monto acordado', tipo: 'dinero', valor: 3000 },
      { id: 'tipo', label: '¿Qué se paga?', tipo: 'opciones', valor: 'servicio', opciones: [['servicio', 'Un servicio'], ['bien', 'Un bien o producto'], ['alquiler', 'Un alquiler']] },
      { id: 'modo', label: 'Ese monto es…', tipo: 'opciones', valor: 'total', opciones: [['total', 'Antes de la retención'], ['liquido', 'Lo que se recibe en mano']] }
    ],
    calcular(v) {
      if (!(v.monto > 0)) return { error: 'Ingresá el monto acordado.' };
      const ts = RET[v.tipo], t = ts.reduce((s, x) => s + x[1], 0) / 100;
      const bruto = v.modo === 'liquido' ? v.monto / (1 - t) : v.monto, ret = bruto * t;
      return {
        principal: v.modo === 'liquido' ? { l: 'Costo total del pago', v: bruto } : { l: 'Se recibe en mano', v: bruto - ret },
        filas: [{ l: 'Monto total', v: bruto }, ...ts.map(([l, p]) => ({ l: `${l} (${p} %)`, v: -bruto * p / 100 })), { l: 'Retención total', v: ret }, { l: 'En mano', v: bruto - ret }],
        barra: [{ l: 'En mano', v: bruto - ret, c: '#4fc1c6' }, { l: 'Impuestos', v: ret, c: '#e8452c' }],
        explicacion: [v.modo === 'liquido'
          ? `Para que la otra persona reciba ${$f(v.monto)} en mano, el pago total es de <strong>${$f(bruto)}</strong> y ${$f(ret)} van a impuestos.`
          : `De ${$f(bruto)} se retiene el ${n(t * 100)} %: ${$f(ret)}. En mano quedan <strong>${$f(bruto - ret)}</strong>.`,
          'Quien paga hace la retención y la deposita en Impuestos Nacionales.']
      };
    },
    claves: [/retenc|retien|sin factura/], prioridad: 8,
    desdeTexto(h) { return { monto: h.montos[0], tipo: /alquiler/.test(h.texto) ? 'alquiler' : /producto|bien|compr/.test(h.texto) ? 'bien' : 'servicio' }; }
  });

  R({
    id: 'impuesto-vehiculo', cat: 'impuestos', prioridad: 7,
    titulo: 'Impuesto anual de vehículos', corto: 'Cuánto se paga por año por un auto, una vagoneta o una moto.',
    desc: 'Estimá el impuesto anual a la propiedad de vehículos (IPVA) según el valor del vehículo y su modelo.',
    fuentes: [F.ipva, { t: 'Ley Municipal 12 de La Paz', url: 'https://www.lexivox.org/norms/BO_LPZ-LM-12.html' }],
    ayuda: `La base no es el precio de venta: es el valor del vehículo nuevo según las tablas oficiales, con una rebaja del 20 % por cada año, hasta un mínimo del 10,7 %. Sobre esa base se aplica una escala del 1,5 % al 5 %. Usamos la escala nacional de la gestión ${D.ipva.gestion}. Se actualiza cada año y las alcaldías con ley propia pueden tener montos algo distintos, así que tomalo como una estimación y confirmá el monto en el RUAT.`,
    campos: [
      { id: 'valor', label: 'Valor del vehículo cuando era nuevo', tipo: 'dinero', valor: 150000 },
      { id: 'modelo', label: 'Año del modelo', tipo: 'num', valor: 2018 },
      { id: 'gestion', label: 'Gestión que se paga', tipo: 'num', valor: 2025, nota: 'En 2026 se paga la gestión 2025.' },
      { id: 'uso', label: 'Uso', tipo: 'opciones', valor: 'particular', opciones: [['particular', 'Particular'], ['publico', 'Transporte público autorizado']] }
    ],
    calcular(v) {
      if (!(v.valor > 0) || !(v.modelo > 1900) || !(v.gestion > 1990)) return { error: 'Completá el valor, el modelo y la gestión.' };
      const anios = Math.max(0, Math.round(v.gestion - v.modelo)), factor = Math.max(D.ipva.residual, Math.pow(0.8, anios));
      const base = v.valor * factor, r = ipva(base, v.uso === 'publico');
      return {
        principal: { l: 'Impuesto anual estimado', v: r.total },
        filas: [{ l: 'Antigüedad', v: anios, f: 'entero', u: anios === 1 ? 'año' : 'años' }, { l: 'Valor que queda después de la rebaja', v: factor * 100, f: 'pct' }, { l: 'Base del impuesto', v: base }, { l: 'Tramo de la escala', v: r.alic, f: 'pct' }, { l: 'Pagando con 10 % de descuento', v: r.total * 0.9 }],
        explicacion: [`Un vehículo de ${$f(v.valor)} con ${anios} año${anios === 1 ? '' : 's'} tiene una base de ${$f(base)}. El impuesto ronda los <strong>${$f(r.total)}</strong> por año.`,
          'Las alcaldías suelen dar un descuento por pagar en los primeros meses. El monto exacto está en la página del RUAT, con tu placa.'],
      };
    },
    claves: [/vehiculo|\bauto\b|vagoneta|moto\b|ruat|ipva/],
    desdeTexto(h) { return { valor: h.montos[0] }; }
  });

  R({
    id: 'transferencia-vehiculo', cat: 'impuestos', prioridad: 8,
    titulo: 'Costo de transferir un vehículo usado', corto: 'El impuesto del 3 % y los gastos al pasar un auto a tu nombre.',
    desc: 'Calculá el impuesto municipal a las transferencias que se paga al comprar o vender un vehículo usado.',
    fuentes: [F.transferencias, { t: 'Ley Municipal 4 de Santa Cruz', url: 'https://dat.bo/pdf/Normativas_Legales/LEY-0042011.pdf' }],
    ayuda: 'El impuesto es el 3 % del precio de venta o de la base que usa la alcaldía para el impuesto anual, lo que sea mayor. Se paga en el municipio donde está registrado el vehículo. Antes de transferir tienen que estar pagados los impuestos anuales.',
    campos: [
      { id: 'precio', label: 'Precio de venta', tipo: 'dinero', valor: 60000 },
      { id: 'base', label: 'Base del impuesto anual', tipo: 'dinero', valor: 0, nota: 'Figura en la boleta del RUAT. Dejala en 0 si no la sabés.' },
      { id: 'gastos', label: 'Notaría y trámites', tipo: 'dinero', valor: 0, nota: 'Pedí presupuesto y escribilo acá.' }
    ],
    calcular(v) {
      if (!(v.precio > 0)) return { error: 'Ingresá el precio de venta.' };
      const base = Math.max(v.precio, v.base || 0), imp = base * 0.03, g = Math.max(0, v.gastos || 0);
      return {
        principal: { l: 'Costo de la transferencia', v: imp + g },
        filas: [{ l: 'Impuesto a la transferencia (3 %)', v: imp }, { l: 'Notaría y trámites', v: g }, { l: 'Total con el vehículo', v: v.precio + imp + g }],
        explicacion: [`El impuesto es el 3 % de ${$f(base)}: <strong>${$f(imp)}</strong>.${base > v.precio ? ' Se usa la base de la alcaldía porque es mayor que el precio de venta.' : ''} Acuerden por escrito quién lo paga.`]
      };
    },
    claves: [/transfer.*(auto|vehiculo|moto|vagoneta)|(auto|vehiculo|moto|vagoneta).*(transfer|usad|compr|vend)/],
    desdeTexto(h) { return { precio: h.montos[0] }; }
  });

  R({
    id: 'compra-casa', cat: 'impuestos', prioridad: 8,
    titulo: 'Gastos de comprar una casa o un departamento', corto: 'Impuesto, Derechos Reales y trámites, además del precio.',
    desc: 'Además del precio, al comprar un inmueble en Bolivia se paga el impuesto a la transferencia, la inscripción en Derechos Reales y los trámites. Calculá el total.',
    fuentes: [F.transferencias, { t: 'Costos de compra de un inmueble', url: 'https://casasenbolivia.com/cuanto-cuesta-comprar-una-casa-en-bolivia-todos-los-detalles/' }, { t: 'Requisitos y arancel notarial', url: 'https://abogado.bolivia.bo/compra-y-venta-de-un-inmueble-en-bolivia-guia-completa-de-requisitos-2025/' }],
    ayuda: 'Impuesto a la transferencia: 3 % del precio o del valor catastral, el que sea mayor. Inscripción en Derechos Reales: 5 por mil (0,5 %). Los trámites incluyen minuta, notaría, certificado catastral y abogado: el valor inicial es una referencia y varía según la ciudad.',
    campos: [
      { id: 'precio', label: 'Precio del inmueble', tipo: 'dinero', valor: 700000 },
      { id: 'catastral', label: 'Valor catastral', tipo: 'dinero', valor: 0, nota: 'Está en la boleta del impuesto anual. Dejalo en 0 si no lo sabés.' },
      { id: 'tramites', label: 'Minuta, notaría, catastro y abogado', tipo: 'dinero', valor: 1500 },
      { id: 'comision', label: 'Comisión inmobiliaria a tu cargo', tipo: 'pct', valor: 0 }
    ],
    calcular(v) {
      if (!(v.precio > 0)) return { error: 'Ingresá el precio del inmueble.' };
      const base = Math.max(v.precio, v.catastral || 0), imt = base * 0.03, ddrr = base * 0.005, tr = Math.max(0, v.tramites || 0), com = v.precio * Math.max(0, v.comision || 0) / 100;
      const g = imt + ddrr + tr + com;
      return {
        principal: { l: 'Gastos además del precio', v: g },
        filas: [{ l: 'Impuesto a la transferencia (3 %)', v: imt }, { l: 'Derechos Reales (0,5 %)', v: ddrr }, { l: 'Trámites', v: tr }, ...(com ? [{ l: 'Comisión inmobiliaria', v: com }] : []), { l: 'Total con el inmueble', v: v.precio + g }],
        explicacion: [`Para comprar un inmueble de ${$f(v.precio)} calculá unos <strong>${$f(g)}</strong> más, el ${n(g / v.precio * 100, 1)} % del precio.${base > v.precio ? ' Los impuestos se calculan sobre el valor catastral porque es mayor que el precio.' : ''}`,
          'Lo habitual es que estos gastos los pague quien compra, pero se puede negociar.']
      };
    },
    claves: [/compr.*(casa|depart|terreno|inmueble|lote)|derechos reales|\bimt\b/],
    desdeTexto(h) { return { precio: h.montos[0] }; }
  });

  /* ==================== TRABAJO ==================== */
  R({
    id: 'sueldo-liquido', cat: 'trabajo', prioridad: 2,
    titulo: 'Sueldo líquido: de total ganado a líquido pagable', corto: 'Cuánto cobrás en mano después de los descuentos.',
    desc: 'Pasá tu sueldo a líquido pagable. Sumamos el bono de antigüedad y descontamos el 12,71 % de aportes, el aporte solidario y el RC-IVA si corresponde.',
    fuentes: [F.aportes, F.f110, F.smn],
    ayuda: 'Descuentos de ley: 10 % para tu cuenta de vejez, 1,71 % de riesgo común, 0,5 % de comisión de la Gestora y 0,5 % de aporte solidario. Los sueldos de más de Bs 13.000 pagan además el Aporte Nacional Solidario (1,15 %, 5,74 % y 11,48 % sobre lo que pasa de Bs 13.000, 25.000 y 35.000). No incluye anticipos, préstamos ni cuotas sindicales.',
    campos: [
      { id: 'sueldo', label: 'Sueldo básico', tipo: 'dinero', valor: 5000 },
      { id: 'anios', label: 'Años de antigüedad', tipo: 'num', valor: 0, nota: 'Desde los 2 años suma el bono de antigüedad.' },
      { id: 'otros', label: 'Otros ingresos del mes', tipo: 'dinero', valor: 0, nota: 'Horas extra, comisiones y otros bonos.' },
      { id: 'facturas', label: 'Facturas que presentás para el RC-IVA', tipo: 'dinero', valor: 0 }
    ],
    calcular(v) {
      if (!(v.sueldo > 0)) return { error: 'Ingresá tu sueldo básico.' };
      const bono = 3 * D.smn * pctAntiguedad(v.anios || 0) / 100, tg = v.sueldo + bono + Math.max(0, v.otros || 0);
      const d = descuentos(tg), r = rcIva(tg - d.total, v.facturas), liq = tg - d.total - r.aPagar;
      return {
        principal: { l: 'Líquido pagable', v: liq },
        filas: [{ l: 'Total ganado', v: tg }, ...(bono ? [{ l: 'Incluye bono de antigüedad', v: bono }] : []), { l: 'Cuenta de vejez (10 %)', v: -d.vejez }, { l: 'Riesgo común (1,71 %)', v: -d.riesgo }, { l: 'Comisión (0,5 %)', v: -d.comision }, { l: 'Aporte solidario (0,5 %)', v: -d.solidario }, ...(d.ans ? [{ l: 'Aporte Nacional Solidario', v: -d.ans }] : []), { l: 'RC-IVA', v: 0 - r.aPagar }],
        barra: [{ l: 'En mano', v: liq, c: '#4fc1c6' }, { l: 'Aportes', v: d.total, c: '#f7e463' }, { l: 'RC-IVA', v: r.aPagar, c: '#e8452c' }],
        explicacion: [`De ${$f(tg)} de total ganado <strong>te quedan ${$f(liq)}</strong> en mano, el ${n(liq / tg * 100, 1)} %. ${$f(d.total)} son aportes a la Gestora.`,
          r.aPagar > 0 ? `También te retienen ${$f(r.aPagar)} de RC-IVA. Presentando facturas a tu nombre por ${$f(r.faltan)} no pagarías nada.` : r.faltan > 0 ? 'Con tus facturas no te retienen RC-IVA.' : 'Con este sueldo no pagás RC-IVA.',
          v.sueldo < D.smn ? `Ojo: el salario mínimo es de ${$f(D.smn)} por jornada completa.` : ''].filter(Boolean)
      };
    },
    claves: [/liquido|en mano|me queda|sueldo|salario|cobro|gano|boleta/],
    desdeTexto(h) { return { sueldo: h.montos[0], anios: h.anios || undefined }; }
  });

  R({
    id: 'aguinaldo', cat: 'trabajo', prioridad: 8,
    titulo: 'Calculadora de aguinaldo en Bolivia', corto: 'Tu aguinaldo completo o por duodécimas.',
    desc: 'Calculá tu aguinaldo de Navidad con el promedio de los últimos tres meses, completo o proporcional al tiempo que trabajaste en el año.',
    fuentes: [{ t: 'Aguinaldo 2026: plazos y cálculo (El Deber)', url: 'https://eldeber.com.bo/economia/debes-saber-aguinaldo-2026-gobierno-fija-plazos-advierte-pago-doble_1795090318' }, F.derechos],
    ayuda: 'Aguinaldo = promedio del total ganado de los últimos tres meses × meses trabajados en el año ÷ 12. Corresponde desde los tres meses de trabajo. No se le descuentan aportes ni impuestos. El segundo aguinaldo "Esfuerzo por Bolivia" solo se paga si la economía crece más del 4,5 %.',
    campos: [
      { id: 'm1', label: 'Total ganado del último mes', tipo: 'dinero', valor: 5000 },
      { id: 'm2', label: 'Total ganado del mes anterior', tipo: 'dinero', valor: 5000 },
      { id: 'm3', label: 'Total ganado de hace dos meses', tipo: 'dinero', valor: 5000 },
      { id: 'meses', label: 'Meses trabajados en el año', tipo: 'num', valor: 12 },
      { id: 'dias', label: 'Días sueltos además de esos meses', tipo: 'num', valor: 0 }
    ],
    calcular(v) {
      const ms = [v.m1, v.m2, v.m3].filter(x => x > 0);
      if (!ms.length) return { error: 'Ingresá tus últimos sueldos.' };
      const prom = ms.reduce((a, b) => a + b, 0) / ms.length, t = Math.min(12, Math.max(0, v.meses || 0) + Math.max(0, v.dias || 0) / 30);
      if (t < 3) return { error: 'El aguinaldo corresponde desde los tres meses de trabajo en el año.' };
      const a = prom * t / 12;
      return {
        principal: { l: t < 12 ? 'Aguinaldo por duodécimas' : 'Aguinaldo completo', v: a },
        filas: [{ l: 'Promedio de los últimos tres meses', v: prom }, { l: 'Tiempo trabajado en el año', v: t, f: 'num', u: 'meses' }, { l: 'Si te lo pagan fuera de plazo (doble)', v: a * 2 }],
        explicacion: [t < 12 ? `Tu promedio es ${$f(prom)}. Como trabajaste ${n(t)} de 12 meses te tocan <strong>${$f(a)}</strong>.` : `Trabajaste todo el año, así que cobrás un sueldo promedio completo: <strong>${$f(a)}</strong>.`,
          'Se paga hasta el 20 de diciembre, en dinero y sin descuentos. En el sector privado, si no te pagan a tiempo corresponde el doble.']
      };
    },
    claves: [/aguinaldo/],
    desdeTexto(h) { const m = h.montos[0]; return { m1: m, m2: m, m3: m, meses: h.meses && h.meses <= 12 ? h.meses : undefined }; }
  });

  R({
    id: 'bono-antiguedad', cat: 'trabajo', prioridad: 8,
    titulo: 'Calculadora del bono de antigüedad', corto: 'Cuánto se suma a tu sueldo según tus años de trabajo.',
    desc: 'Desde los dos años de antigüedad te corresponde un bono mensual. Calculalo con el salario mínimo vigente.',
    fuentes: [F.ds21137, F.smn, { t: 'Escala del bono de antigüedad 2026', url: 'https://yo-facturo.com/blog/bono-antiguedad-como-se-calcula-en-bolivia-2026/' }],
    ayuda: 'Bono = salario mínimo × 3 × porcentaje de la escala en las empresas productivas y de servicios. En algunas entidades, como las que no tienen fines de lucro, se calcula sobre un solo salario mínimo. No depende de tu sueldo.',
    campos: [
      { id: 'anios', label: 'Años cumplidos en la empresa', tipo: 'num', valor: 5 },
      { id: 'base', label: 'Tipo de empleador', tipo: 'opciones', valor: 3, opciones: [[3, 'Empresa (3 salarios mínimos)'], [1, 'Otras entidades (1 salario mínimo)']] }
    ],
    calcular(v) {
      if (!(v.anios >= 0)) return { error: 'Ingresá tus años de antigüedad.' };
      const p = pctAntiguedad(v.anios), b = v.base * D.smn * p / 100;
      const sig = D.antiguedad.slice().reverse().find(e => e[0] > v.anios);
      return {
        principal: { l: 'Bono por mes', v: b },
        filas: [{ l: 'Porcentaje de la escala', v: p, f: 'pct' }, { l: 'Base de cálculo', v: v.base * D.smn }, { l: 'Bono en un año', v: b * 12 }],
        explicacion: [p ? `Con ${n(v.anios)} años te corresponde el ${p} % de ${$f(v.base * D.smn)}: <strong>${$f(b)} por mes</strong>.` : 'El bono empieza a los dos años de antigüedad.',
          sig ? `Al cumplir ${sig[0]} años sube al ${sig[1]} %: ${$f(v.base * D.smn * sig[1] / 100)} por mes.` : 'Ya estás en el porcentaje más alto.']
      };
    },
    claves: [/antiguedad/],
    desdeTexto(h) { return { anios: h.anios ?? undefined }; }
  });

  const hoyISO = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const fecha = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  /* Tiempo de servicio en años, meses y días de 30 (como en el formulario de finiquito) */
  function servicio(a, b) {
    let t = (b.getFullYear() - a.getFullYear()) * 360 + (b.getMonth() - a.getMonth()) * 30 + Math.min(30, b.getDate()) - Math.min(30, a.getDate()) + 1;
    t = Math.max(0, t);
    return { total: t, anios: Math.floor(t / 360), meses: Math.floor(t % 360 / 30), dias: t % 30 };
  }
  function beneficios(v, despido) {
    const a = fecha(v.ingreso), b = fecha(v.egreso);
    if (!a || !b || b < a) return { error: 'Revisá las fechas de ingreso y de retiro.' };
    if (!(v.sueldo > 0)) return { error: 'Ingresá tu promedio de los últimos tres meses.' };
    const s = servicio(a, b), quinq = Math.min(Math.floor(s.anios / 5), Math.max(0, Math.round(v.quinquenios || 0)));
    const indem = s.total > 90 ? v.sueldo * (s.total / 360 - quinq * 5) : 0;
    const desahucio = despido ? v.sueldo * 3 : 0;
    const inicio = new Date(b.getFullYear(), 0, 1), anio = Math.min(360, servicio(a > inicio ? a : inicio, b).total);
    const agui = s.total >= 90 && v.aguinaldo !== 'si' ? v.sueldo * anio / 360 : 0;
    const vac = Math.max(0, v.vacacion || 0) * v.sueldo / 30, mes = Math.max(0, v.diasMes || 0) * v.sueldo / 30;
    const total = indem + desahucio + agui + vac + mes;
    const tiempo = `${s.anios} año${s.anios === 1 ? '' : 's'}, ${s.meses} mes${s.meses === 1 ? '' : 'es'} y ${s.dias} día${s.dias === 1 ? '' : 's'}`;
    return {
      total, indem, desahucio, tiempo, s, quinq,
      filas: [{ l: 'Tiempo de servicio', v: tiempo, f: 'texto' }, { l: 'Indemnización', v: indem }, ...(despido ? [{ l: 'Desahucio (3 sueldos)', v: desahucio }] : []), { l: 'Aguinaldo por duodécimas', v: agui }, { l: 'Vacaciones pendientes', v: vac }, { l: 'Días trabajados del mes', v: mes }, { l: 'Si pagan después de 15 días (30 % más)', v: total * 1.3 }],
      barra: [{ l: 'Indemnización', v: indem, c: '#e8452c' }, ...(despido ? [{ l: 'Desahucio', v: desahucio, c: '#f7e463' }] : []), { l: 'Lo demás', v: agui + vac + mes, c: '#4fc1c6' }]
    };
  }
  const camposFiniquito = (egreso) => [
    { id: 'ingreso', label: 'Fecha de ingreso', tipo: 'fecha', valor: '2022-03-01' },
    { id: 'egreso', label: egreso, tipo: 'fecha', valor: hoyISO() },
    { id: 'sueldo', label: 'Promedio del total ganado de los últimos tres meses', tipo: 'dinero', valor: 5000, nota: 'Con bono de antigüedad, comisiones y horas extra.' },
    { id: 'vacacion', label: 'Días de vacaciones pendientes', tipo: 'num', valor: 0 },
    { id: 'diasMes', label: 'Días trabajados del último mes sin cobrar', tipo: 'num', valor: 0 },
    { id: 'quinquenios', label: 'Quinquenios que ya cobraste', tipo: 'num', valor: 0 },
    { id: 'aguinaldo', label: '¿Ya cobraste el aguinaldo de este año?', tipo: 'opciones', valor: 'no', opciones: siNo }
  ];
  const FIN = [F.derechos, { t: 'Finiquito 2026 paso a paso', url: 'https://yo-facturo.com/blog/como-se-calcula-el-finiquito-en-bolivia-2026/' }];

  R({
    id: 'finiquito', cat: 'trabajo', prioridad: 8,
    titulo: 'Calculadora de finiquito por despido', corto: 'Indemnización, desahucio y todo lo que te corresponde si te despiden.',
    desc: 'Si te despiden sin causa justificada te corresponden la indemnización, tres sueldos de desahucio, el aguinaldo por duodécimas y las vacaciones pendientes.',
    fuentes: FIN,
    ayuda: 'Indemnización: un sueldo promedio por año trabajado, y lo proporcional por meses y días, desde los 90 días. Desahucio: tres sueldos si te despiden sin causa. Vacaciones y días pendientes: promedio ÷ 30 por día. El empleador tiene 15 días calendario para pagar; si no, se suma una multa del 30 % y la actualización por UFV. Es una estimación: algunos despidos con causa justificada cambian lo que corresponde.',
    campos: camposFiniquito('Fecha de despido'),
    calcular(v) {
      const r = beneficios(v, true);
      if (r.error) return r;
      return { principal: { l: 'Finiquito estimado', v: r.total }, filas: r.filas, barra: r.barra,
        explicacion: [`Trabajaste ${r.tiempo}. ${r.indem ? `La indemnización es de ${$f(r.indem)}${r.quinq ? ', descontando los quinquenios que ya cobraste' : ''}` : 'Con menos de 90 días no hay indemnización'}, y el desahucio, de ${$f(r.desahucio)}. En total son unos <strong>${$f(r.total)}</strong>.`,
          'Antes de firmar el finiquito, pedí que lo revise gratis un inspector del Ministerio de Trabajo.'] };
    },
    claves: [/finiquito|despid|despidieron|desahucio|indemniz|echaron/],
    desdeTexto(h) { return { sueldo: h.montos[0] }; }
  });

  R({
    id: 'renuncia', cat: 'trabajo', prioridad: 9,
    titulo: 'Finiquito por renuncia (retiro voluntario)', corto: 'Lo que te tienen que pagar si renunciás.',
    desc: 'En Bolivia, si renunciás después de 90 días de trabajo también cobrás la indemnización. Calculá tu finiquito por retiro voluntario.',
    fuentes: FIN,
    ayuda: 'Se paga lo mismo que en un despido, menos el desahucio: indemnización de un sueldo promedio por año (desde los 90 días, DS 110), aguinaldo por duodécimas, vacaciones pendientes y días trabajados. El plazo de pago también es de 15 días calendario.',
    campos: camposFiniquito('Último día de trabajo'),
    calcular(v) {
      const r = beneficios(v, false);
      if (r.error) return r;
      return { principal: { l: 'Finiquito estimado', v: r.total }, filas: r.filas, barra: r.barra,
        explicacion: [`Trabajaste ${r.tiempo}. ${r.indem ? `Aunque renuncies te corresponde la indemnización: ${$f(r.indem)}.` : 'Con menos de 90 días no hay indemnización.'} En total son unos <strong>${$f(r.total)}</strong>.`,
          `Si te despidieran sin causa cobrarías además ${$f(v.sueldo * 3)} de desahucio.`] };
    },
    claves: [/renunci|retiro voluntario/],
    desdeTexto(h) { return { sueldo: h.montos[0] }; }
  });

  R({
    id: 'quinquenio', cat: 'trabajo', prioridad: 8,
    titulo: 'Calculadora de quinquenio', corto: 'Cuánto cobrás al cumplir cinco años de trabajo.',
    desc: 'Cada cinco años de trabajo continuo podés pedir el pago de la indemnización acumulada sin dejar tu empleo. Calculá cuánto te corresponde.',
    fuentes: [F.ds522, F.derechos],
    ayuda: 'Quinquenio = promedio del total ganado de los tres meses anteriores al pedido × 5. Se pide por escrito. Si no te lo pagan a tiempo, se actualiza por UFV y se suma una multa del 30 %.',
    campos: [
      { id: 'sueldo', label: 'Promedio del total ganado de los últimos tres meses', tipo: 'dinero', valor: 6000 },
      { id: 'anios', label: 'Años continuos en la empresa', tipo: 'num', valor: 5 },
      { id: 'cobrados', label: 'Quinquenios que ya cobraste', tipo: 'num', valor: 0 }
    ],
    calcular(v) {
      if (!(v.sueldo > 0) || !(v.anios >= 0)) return { error: 'Completá tu promedio y tus años de trabajo.' };
      const q = Math.floor(v.anios / 5) - Math.max(0, Math.round(v.cobrados || 0));
      if (q < 1) { const f = 5 - v.anios % 5; return { error: `Todavía no tenés un quinquenio para cobrar. Te faltan ${n(f, 1)} año${f === 1 ? '' : 's'}.` }; }
      const t = v.sueldo * 5 * q;
      return { principal: { l: q > 1 ? `Total por ${q} quinquenios` : 'Quinquenio', v: t }, filas: [{ l: 'Quinquenios pendientes', v: q, f: 'entero' }, { l: 'Cada quinquenio (5 sueldos)', v: v.sueldo * 5 }, { l: 'Con la multa del 30 %, si no pagan a tiempo', v: t * 1.3 }],
        explicacion: [`Te corresponden cinco sueldos promedio por quinquenio: <strong>${$f(t)}</strong>. Al cobrarlo seguís trabajando, y esos años ya no se pagan de nuevo en tu finiquito.`] };
    },
    claves: [/quinquenio/],
    desdeTexto(h) { return { sueldo: h.montos[0], anios: h.anios || undefined }; }
  });

  R({
    id: 'vacaciones', cat: 'trabajo', prioridad: 7,
    titulo: 'Calculadora de vacaciones en Bolivia', corto: 'Cuántos días hábiles te tocan y cuánto valen.',
    desc: 'Según tu antigüedad te corresponden 15, 20 o 30 días hábiles de vacaciones por año. Calculá cuántos te tocan y cuánto valen si te vas de la empresa.',
    fuentes: [F.derechos],
    ayuda: 'De 1 a 5 años de trabajo: 15 días hábiles. De 5 a 10 años: 20 días hábiles. Desde los 10 años: 30 días hábiles. Se pagan con el 100 % del sueldo. Si dejás el trabajo después del primer año, los días no tomados se pagan, también por duodécimas.',
    campos: [
      { id: 'anios', label: 'Años cumplidos en la empresa', tipo: 'num', valor: 3 },
      { id: 'meses', label: 'Meses desde tu último aniversario', tipo: 'num', valor: 0 },
      { id: 'pend', label: 'Días pendientes de años anteriores', tipo: 'num', valor: 0 },
      { id: 'sueldo', label: 'Sueldo promedio', tipo: 'dinero', valor: 5000 }
    ],
    calcular(v) {
      if (!(v.anios >= 0) || !(v.sueldo > 0)) return { error: 'Completá tus años de trabajo y tu sueldo.' };
      if (v.anios < 1) return { error: 'Las vacaciones se ganan al cumplir el primer año de trabajo.' };
      const de = a => a >= 10 ? 30 : a >= 5 ? 20 : 15, d = de(v.anios), prop = d * Math.min(12, Math.max(0, v.meses || 0)) / 12, pend = Math.max(0, v.pend || 0);
      const dia = v.sueldo / 30, tot = pend + prop;
      return {
        principal: { l: 'Vacaciones por año', v: d, f: 'entero', u: 'días hábiles' },
        filas: [{ l: 'Días acumulados desde tu aniversario', v: prop, f: 'num' }, { l: 'Días pendientes de antes', v: pend, f: 'num' }, { l: 'Valor de cada día (sueldo ÷ 30)', v: dia }, { l: 'Si te vas hoy, por vacaciones te pagan', v: tot * dia }],
        explicacion: [`Con ${n(v.anios)} año${v.anios === 1 ? '' : 's'} de trabajo te tocan <strong>${d} días hábiles</strong>. No cuentan sábados no laborables, domingos ni feriados.`,
          tot > 0 ? `Si dejaras la empresa hoy, te pagarían ${n(tot, 1)} días: ${$f(tot * dia)}.` : 'Mientras las tomás cobrás tu sueldo normal.']
      };
    },
    claves: [/vacacion/],
    desdeTexto(h) { return { sueldo: h.montos[0], anios: h.anios || undefined }; }
  });

  R({
    id: 'horas-extra', cat: 'trabajo', prioridad: 8,
    titulo: 'Horas extra, recargo nocturno y domingos', corto: 'Cuánto vale tu hora extra, nocturna o de domingo.',
    desc: 'Las horas extra se pagan el doble. Calculá cuánto te deben por horas extra, trabajo nocturno y domingos trabajados.',
    fuentes: [F.derechos, { t: 'Horas extra: cálculo', url: 'https://misalariobo.com/como-calcular-horas-extra-bolivia/' }, { t: 'Recargo nocturno', url: 'https://skilio.com/calculadoras/recargo-nocturno-bolivia/' }],
    ayuda: 'Hora normal = sueldo ÷ 30 ÷ 8. Hora extra = hora normal × 2. Trabajo nocturno (de 20:00 a 6:00): recargo del 25 % en comercio y oficinas, 30 % en industrias, 40 % para mujeres y menores de 18 años, y 50 % en trabajos peligrosos después de la medianoche. El domingo trabajado se paga triple: contamos tres días de sueldo por cada domingo.',
    campos: [
      { id: 'sueldo', label: 'Sueldo mensual', tipo: 'dinero', valor: 4800 },
      { id: 'extra', label: 'Horas extra en el mes', tipo: 'num', valor: 10 },
      { id: 'noche', label: 'Horas nocturnas en el mes', tipo: 'num', valor: 0 },
      { id: 'recargo', label: 'Recargo nocturno', tipo: 'opciones', valor: 25, opciones: [[25, '25 %'], [30, '30 %'], [40, '40 %'], [50, '50 %']] },
      { id: 'domingos', label: 'Domingos trabajados', tipo: 'num', valor: 0 }
    ],
    calcular(v) {
      if (!(v.sueldo > 0)) return { error: 'Ingresá tu sueldo mensual.' };
      const hora = v.sueldo / 240, e = hora * 2 * (v.extra || 0), no = hora * v.recargo / 100 * (v.noche || 0), dom = v.sueldo / 30 * 3 * (v.domingos || 0), t = e + no + dom;
      return {
        principal: { l: 'Total a sumar a tu sueldo', v: t },
        filas: [{ l: 'Tu hora normal', v: hora }, { l: 'Tu hora extra', v: hora * 2 }, { l: 'Horas extra', v: e }, { l: `Recargo nocturno (${v.recargo} %)`, v: no }, { l: 'Domingos (triple)', v: dom }, { l: 'Total del mes', v: v.sueldo + t }],
        explicacion: [`Tu hora normal vale ${$f(hora)} y la extra, <strong>${$f(hora * 2)}</strong>. Este mes te corresponden ${$f(t)} además del sueldo.`]
      };
    },
    claves: [/horas? extra|nocturn|domingo/],
    desdeTexto(h) { return { sueldo: h.montos[0] }; }
  });

  R({
    id: 'subsidio-frontera', cat: 'trabajo', prioridad: 8,
    titulo: 'Calculadora del subsidio de frontera', corto: 'El 20 % extra si trabajás a menos de 50 km de la frontera.',
    desc: 'Si tu lugar de trabajo está a 50 kilómetros o menos de una frontera internacional, te corresponde un 20 % más de sueldo. Calculá cuánto es por mes y cuánto te deben.',
    fuentes: [F.ds21137],
    ayuda: 'El artículo 12 del DS 21137 fija el subsidio en el 20 % del salario mensual, para trabajadores públicos y privados cuyo lugar de trabajo esté dentro de los 50 kilómetros lineales de la frontera. Cuenta el lugar donde trabajás, no donde vivís ni la sede de la empresa.',
    campos: [{ id: 'sueldo', label: 'Sueldo mensual', tipo: 'dinero', valor: 4000 }, { id: 'meses', label: 'Meses que no te lo pagaron', tipo: 'num', valor: 0 }],
    calcular(v) {
      if (!(v.sueldo > 0)) return { error: 'Ingresá tu sueldo mensual.' };
      const s = v.sueldo * 0.2, m = Math.max(0, v.meses || 0);
      return { principal: { l: 'Subsidio de frontera por mes', v: s }, filas: [{ l: 'Sueldo con el subsidio', v: v.sueldo + s }, { l: 'En un año', v: s * 12 }, ...(m ? [{ l: `Pendiente por ${n(m)} meses`, v: s * m }] : [])],
        explicacion: [`Con un sueldo de ${$f(v.sueldo)} te corresponden <strong>${$f(s)} más por mes</strong>.${m ? ` Por los ${n(m)} meses sin pagar te deben ${$f(s * m)}.` : ''} Vale para lugares como Cobija, Guayaramerín, Villazón, Yacuiba, Bermejo o Puerto Suárez.`] };
    },
    claves: [/frontera/],
    desdeTexto(h) { return { sueldo: h.montos[0], meses: h.meses || undefined }; }
  });

  R({
    id: 'subsidio-lactancia', cat: 'trabajo', prioridad: 8,
    titulo: 'Subsidio prenatal, de natalidad y de lactancia', corto: 'Cuántos paquetes y cuánto valen durante el embarazo y el primer año.',
    desc: 'Mirá cuánto suman los subsidios que paga el empleador desde el quinto mes de embarazo hasta que el bebé cumple un año.',
    fuentes: [{ t: 'SEDEM: valor del subsidio 2026', url: 'https://www.sedem.gob.bo/nota_prensa/sedem-incrementa-a-bs-700-el-monto-para-productos-frescos-y-pone-en-marcha-la-transformacion-del-subsidio-2026/' }, { t: 'Quiénes reciben el subsidio', url: 'https://www.reduno.com.bo/noticias/guia-rapida-quienes-reciben-subsidio-y-cuando-pueden-recogerlo-202621392437' }, { t: 'Subsidio de natalidad', url: 'https://skilio.com/calculadoras/subsidios-cns-bolivia/' }],
    ayuda: 'Prenatal: un paquete por mes desde el quinto mes de embarazo hasta el nacimiento. Natalidad: un pago único de un salario mínimo por cada hijo. Lactancia: un paquete por mes durante 12 meses. El paquete vale Bs 2.000 y se entrega en productos, no en efectivo. Lo reciben las trabajadoras aseguradas y las parejas de trabajadores asegurados.',
    campos: [
      { id: 'mes', label: 'Mes de embarazo en el que empezás a recibirlo', tipo: 'opciones', valor: 5, opciones: [[5, '5.º'], [6, '6.º'], [7, '7.º'], [8, '8.º'], [9, '9.º']] },
      { id: 'hijos', label: 'Bebés', tipo: 'opciones', valor: 1, opciones: [[1, 'Uno'], [2, 'Mellizos']] }
    ],
    calcular(v) {
      const pre = (10 - v.mes) * D.subsidio, nat = D.smn * v.hijos, lac = 12 * D.subsidio * v.hijos, t = pre + nat + lac;
      return { principal: { l: 'Valor total de los subsidios', v: t }, filas: [{ l: `Prenatal: ${10 - v.mes} paquete${v.mes === 9 ? '' : 's'}`, v: pre }, { l: 'Natalidad, en efectivo', v: nat }, { l: `Lactancia: ${12 * v.hijos} paquetes`, v: lac }],
        explicacion: [`Desde el ${v.mes}.º mes hasta el primer año recibís productos por ${$f(pre + lac)} y ${$f(nat)} en efectivo. En total, <strong>${$f(t)}</strong>.`, v.hijos === 2 ? 'Para la lactancia contamos un paquete por cada bebé: confirmalo en tu caja de salud.' : 'Si no tenés seguro médico, existe el Subsidio Universal Prenatal: cuatro paquetes de unos Bs 300.'] };
    },
    claves: [/subsidio|lactancia|prenatal|embaraz|natalidad/]
  });

  R({
    id: 'costo-laboral', cat: 'trabajo', prioridad: 7,
    titulo: 'Cuánto cuesta contratar a un trabajador', corto: 'El costo real para la empresa, con aportes y beneficios.',
    desc: 'Además del sueldo, el empleador paga aportes y tiene que guardar para el aguinaldo y la indemnización. Calculá el costo mensual completo.',
    fuentes: [F.aportes, { t: 'Costo de un trabajador', url: 'https://skilio.com/calculadoras/costo-trabajador-bolivia/' }],
    ayuda: 'Aportes del empleador: 10 % a la caja de salud, 1,71 % de riesgo profesional, 2 % de vivienda y 3,5 % de aporte solidario (17,21 % en total). Se suma un doceavo de sueldo por mes para el aguinaldo y otro para la indemnización. No incluye la prima anual por utilidades ni el reemplazo de vacaciones.',
    campos: [
      { id: 'sueldo', label: 'Sueldo básico', tipo: 'dinero', valor: 4000 },
      { id: 'anios', label: 'Años de antigüedad', tipo: 'num', valor: 0 }
    ],
    calcular(v) {
      if (!(v.sueldo > 0)) return { error: 'Ingresá el sueldo.' };
      const tg = v.sueldo + 3 * D.smn * pctAntiguedad(v.anios || 0) / 100, ap = tg * PATRONAL, prov = tg / 12, t = tg + ap + 2 * prov;
      return {
        principal: { l: 'Costo mensual para la empresa', v: t },
        filas: [{ l: 'Total ganado', v: tg }, { l: 'Caja de salud (10 %)', v: tg * D.patronal.salud }, { l: 'Riesgo, vivienda y solidario (7,21 %)', v: ap - tg * D.patronal.salud }, { l: 'Reserva para aguinaldo', v: prov }, { l: 'Reserva para indemnización', v: prov }, { l: 'Costo anual', v: t * 12 }],
        barra: [{ l: 'Sueldo', v: tg, c: '#4fc1c6' }, { l: 'Aportes', v: ap, c: '#e8452c' }, { l: 'Reservas', v: prov * 2, c: '#f7e463' }],
        explicacion: [`Un trabajador con ${$f(tg)} de total ganado le cuesta a la empresa <strong>${$f(t)} por mes</strong>, un ${n((t / tg - 1) * 100, 1)} % más. En mano recibe ${$f(tg - descuentos(tg).total)}, antes de RC-IVA.`]
      };
    },
    claves: [/contratar|costo laboral|aportes? patronal|empleador/],
    desdeTexto(h) { return { sueldo: h.montos[0] }; }
  });

  /* ==================== JUBILACIÓN ==================== */
  R({
    id: 'jubilacion', cat: 'jubilacion', prioridad: 7,
    titulo: 'Calculadora de jubilación en Bolivia', corto: 'Cuándo te podés jubilar y cuánto sería tu pensión solidaria.',
    desc: 'Estimá a qué edad te podés jubilar y tu Pensión Solidaria de Vejez, según tus años de aportes y tu sueldo promedio de los últimos dos años.',
    fuentes: [F.pensiones, F.ley065],
    ayuda: 'La pensión solidaria se pide desde los 58 años, con al menos 10 años de aportes (120 cuotas). Se toma un porcentaje del promedio de tus últimos 24 sueldos (del 56 % con 16 años al 70 % desde los 30), entre un mínimo y un máximo que fija la Ley 1582. Con 10 a 15 años se paga un monto fijo. Las mujeres pueden adelantar un año por hijo, hasta tres. Si lo que ahorraste en tu cuenta alcanza para una pensión mayor, cobrás esa: la Gestora hace el cálculo final.',
    campos: [
      { id: 'genero', label: 'Sexo registrado', tipo: 'opciones', valor: 'mujer', opciones: [['mujer', 'Mujer'], ['varon', 'Varón']] },
      { id: 'hijos', label: 'Hijos nacidos vivos', tipo: 'num', valor: 0, nota: 'Solo cuenta para las mujeres.' },
      { id: 'edad', label: 'Edad actual', tipo: 'num', valor: 50 },
      { id: 'anios', label: 'Años de aportes que tenés', tipo: 'num', valor: 20 },
      { id: 'sueldo', label: 'Promedio de tus últimos 24 sueldos', tipo: 'dinero', valor: 5000 }
    ],
    calcular(v) {
      if (!(v.edad > 0) || !(v.anios >= 0) || !(v.sueldo > 0)) return { error: 'Completá tu edad, tus años de aportes y tu sueldo.' };
      const menos = v.genero === 'mujer' ? Math.min(3, Math.max(0, Math.round(v.hijos || 0))) : 0, edad = 58 - menos, falta = Math.max(0, edad - v.edad);
      const total = v.anios + falta, a = Math.min(35, Math.floor(total));
      const cuando = falta ? `Te podés jubilar a los ${edad} años: te faltan <strong>${n(falta, 1)}</strong>. Si seguís aportando hasta entonces, llegás con ${n(total, 1)} años de aportes.` : `Ya tenés la edad para jubilarte (${edad} años).`;
      if (a < 10) return { principal: { l: 'Años de aportes que te faltan', v: 10 - total, f: 'num', u: 'años' }, filas: [{ l: 'Edad para jubilarte', v: edad + ' años', f: 'texto' }, { l: 'Aportes al llegar a esa edad', v: total, f: 'num', u: 'años' }],
        explicacion: [cuando, 'Para la pensión solidaria se necesitan <strong>al menos 10 años de aportes</strong>. Podés seguir aportando después de esa edad. Además, desde los 60 años existe la Renta Dignidad.'] };
      const e = D.pensionSolidaria[a], ref = e[2] ? v.sueldo * e[2] / 100 : null, p = ref == null ? e[0] : Math.min(e[1], Math.max(e[0], ref));
      const sig = D.pensionSolidaria[a + 1], pSig = sig && (sig[2] ? Math.min(sig[1], Math.max(sig[0], v.sueldo * sig[2] / 100)) : sig[0]);
      return {
        principal: { l: 'Pensión solidaria estimada', v: p },
        filas: [{ l: 'Edad para jubilarte', v: edad + ' años', f: 'texto' }, { l: 'Años que faltan', v: falta, f: 'num' }, { l: 'Años de aportes al jubilarte', v: total, f: 'num' }, ...(ref != null ? [{ l: `${e[2]} % de tu sueldo promedio`, v: ref }, { l: 'Mínimo con esos aportes', v: e[0] }, { l: 'Máximo con esos aportes', v: e[1] }] : []), { l: 'Con la Renta Dignidad, desde los 60', v: p + D.rentaDignidad.conPension }],
        explicacion: [cuando,
          `Tu pensión solidaria sería de unos <strong>${$f(p)} por mes</strong>, el ${n(p / v.sueldo * 100, 0)} % de tu sueldo.${ref != null && ref > e[1] ? ' Llegás al máximo que permite la ley con esos años.' : ref != null && ref < e[0] ? ' Se aplica el mínimo que garantiza la ley.' : ref == null ? ' Con 10 a 15 años de aportes es un monto fijo.' : ''}`,
          pSig > p ? `Con un año más de aportes subiría a ${$f(pSig)}.` : '',
          'Si lo ahorrado en tu cuenta personal alcanza para una pensión más alta, cobrás esa. Pedí tu extracto en la Gestora para saberlo.'].filter(Boolean)
      };
    },
    claves: [/jubil|pension|retirarme/],
    desdeTexto(h) { return { sueldo: h.montos[0], anios: h.anios || undefined, genero: /mujer/.test(h.texto) ? 'mujer' : /hombre|varon/.test(h.texto) ? 'varon' : undefined, hijos: h.hijos || undefined }; }
  });

  R({
    id: 'renta-dignidad', cat: 'jubilacion', prioridad: 9,
    titulo: 'Calculadora de Renta Dignidad', corto: 'Cuánto te corresponde por mes y por año desde los 60.',
    desc: 'Mirá cuánto cobrás de Renta Dignidad según tengas o no una jubilación, con el aguinaldo y el bono PEPE.',
    fuentes: [F.abi, { t: 'Requisitos y montos (Red Uno)', url: 'https://www.reduno.com.bo/noticias/quienes-pueden-cobrar-la-renta-dignidad-en-bolivia-conozca-los-requisitos-y-montos-vigentes-2026691100' }, { t: 'PEPE II hasta abril de 2027 (Visión 360)', url: 'https://www.vision360.bo/noticias/2026/11/23/78615-beneficiarios-de-la-renta-dignidad-recibiran-bs-250-adicionales-cada-dos-meses-con-el-bono-pepe-ii-hasta-abril-de-2027' }],
    ayuda: 'Sin jubilación: Bs 350 por mes. Con jubilación o renta: Bs 300. Se pagan 13 cuotas por año, contando el aguinaldo. El bono PEPE suma Bs 150 por mes a quienes no tienen jubilación. El PEPE II suma Bs 250 cada dos meses hasta abril de 2027. Los bonos PEPE son temporales: el Gobierno define si continúan.',
    campos: [
      { id: 'edad', label: 'Edad', tipo: 'num', valor: 62 },
      { id: 'pension', label: '¿Cobrás una jubilación o renta?', tipo: 'opciones', valor: 'no', opciones: siNo },
      { id: 'pepe', label: '¿Cobrás el bono PEPE?', tipo: 'opciones', valor: 'si', opciones: siNo, nota: 'Solo para quienes no tienen jubilación.' }
    ],
    calcular(v) {
      if (!(v.edad > 0)) return { error: 'Ingresá la edad.' };
      if (v.edad < 60) return { error: `La Renta Dignidad se cobra desde los 60 años. Te falta${60 - v.edad > 1 ? 'n' : ''} ${n(60 - v.edad, 1)} año${60 - v.edad > 1 ? 's' : ''}.` };
      const con = v.pension === 'si', m = con ? D.rentaDignidad.conPension : D.rentaDignidad.sinPension, pepe = !con && v.pepe === 'si' ? D.rentaDignidad.pepe : 0;
      return { principal: { l: 'Cobrás por mes', v: m + pepe }, filas: [{ l: 'Renta Dignidad', v: m }, ...(pepe ? [{ l: 'Bono PEPE', v: pepe }, { l: 'PEPE II, cada dos meses hasta abril de 2027', v: D.rentaDignidad.pepe2 }] : []), { l: 'Aguinaldo', v: m }, { l: 'Renta Dignidad en un año, con aguinaldo', v: m * 13 }],
        explicacion: [`Te corresponden <strong>${$f(m)} por mes</strong> de Renta Dignidad${pepe ? ` y ${$f(pepe)} del bono PEPE` : ''}. Con el aguinaldo, la Renta Dignidad suma ${$f(m * 13)} al año.`, 'Se cobra con la cédula de identidad en los bancos autorizados, desde el día de tu cumpleaños de cada mes.'] };
    },
    claves: [/renta dignidad|dignidad|\bpepe\b|adulto mayor/]
  });

  /* ==================== FINANZAS ==================== */
  R({
    id: 'vivienda-social', cat: 'finanzas', prioridad: 8,
    titulo: 'Crédito de vivienda social', corto: 'Tu cuota con las tasas reguladas del 5,5 % al 6,5 %.',
    desc: 'Los créditos de vivienda de interés social tienen una tasa máxima fijada por decreto. Calculá la tasa que te toca, la cuota y si la vivienda entra en el límite.',
    fuentes: [F.asfi, { t: 'Topes por tipo de vivienda (La Primera)', url: 'https://www.laprimeraefv.com/productos-y-servicios/credito-hipotecario-de-vivienda-de-interes-social' }, F.bcb],
    ayuda: 'La tasa máxima depende del valor de la vivienda en UFV: 5,5 % hasta 255.000 UFV, 6 % hasta 380.000 y 6,5 % hasta 460.000. El límite es de 460.000 UFV para casas y 400.000 para departamentos. Es para tu única vivienda y puede financiar hasta el 100 %. La cuota es fija (sistema francés) y no incluye los seguros.',
    campos: [
      { id: 'valor', label: 'Valor de la vivienda', tipo: 'dinero', valor: 700000 },
      { id: 'tipo', label: 'Tipo', tipo: 'opciones', valor: 'casa', opciones: [['casa', 'Casa'], ['depto', 'Departamento']] },
      { id: 'aporte', label: 'Lo que ponés vos', tipo: 'dinero', valor: 0 },
      { id: 'anios', label: 'Plazo en años', tipo: 'num', valor: 20 },
      { id: 'ufv', label: 'Valor de la UFV', tipo: 'num', valor: D.vivienda.ufv, nota: 'Del 25 de diciembre de 2026. El valor del día está en la página del Banco Central.' }
    ],
    calcular(v) {
      if (!(v.valor > 0) || !(v.anios > 0) || !(v.ufv > 0)) return { error: 'Completá el valor, el plazo y la UFV.' };
      const u = v.valor / v.ufv, tope = D.vivienda.tope[v.tipo], P = v.valor - Math.max(0, v.aporte || 0);
      if (u > tope) return { error: `Esa vivienda vale ${n(u, 0)} UFV y supera el límite de ${n(tope, 0)} UFV (${$f(tope * v.ufv)}). No entra en vivienda social: consultá un crédito hipotecario común.` };
      if (P <= 0) return { error: 'Con ese aporte no necesitás crédito.' };
      const t = D.vivienda.tasas.find(x => u <= x[0])[1], i = t / 1200, m = Math.round(v.anios * 12), c = P * i / (1 - Math.pow(1 + i, -m));
      return {
        principal: { l: 'Cuota por mes', v: c },
        filas: [{ l: 'Tasa máxima anual', v: t, f: 'pct' }, { l: 'Valor en UFV', v: u, f: 'entero' }, { l: 'Monto del crédito', v: P }, { l: 'Total que devolvés', v: c * m }, { l: 'Intereses', v: c * m - P }, { l: 'Límite para este tipo de vivienda', v: tope * v.ufv }],
        barra: [{ l: 'Capital', v: P, c: '#4fc1c6' }, { l: 'Intereses', v: c * m - P, c: '#e8452c' }],
        explicacion: [`La vivienda vale ${n(u, 0)} UFV, así que la tasa máxima es del <strong>${n(t)} %</strong>. Por ${$f(P)} a ${n(v.anios)} años pagarías <strong>${$f(c)} por mes</strong>, más los seguros.`, v.anios > 25 ? 'Ojo: los bancos que revisamos dan hasta 25 años de plazo.' : '']
          .filter(Boolean)
      };
    },
    claves: [/vivienda|credito.*(casa|depart)|(casa|depart).*credito/],
    desdeTexto(h) { return { valor: h.montos[0], anios: h.anios || undefined, tipo: /depart/.test(h.texto) ? 'depto' : undefined }; }
  });

  const cache = C.leer('dolar:bo', null), cot = cache && cache.v && (cache.v.oficial || {}).venta;
  R({
    id: 'conversor-dolar', cat: 'finanzas', prioridad: 5,
    titulo: 'Conversor de bolivianos a dólares', corto: 'Con el dólar oficial del día, el paralelo o el que vos escribas.',
    desc: 'Convertí bolivianos a dólares o dólares a bolivianos. Podés usar la cotización oficial, la del dólar paralelo o escribir la que te ofrecen.',
    fuentes: [F.bcb, { t: 'DolarApi Bolivia', url: 'https://bo.dolarapi.com/v1/dolares' }],
    ayuda: 'La cotización se toma sola cuando hay conexión (DolarApi, que publica el tipo de cambio oficial del Banco Central y el precio del dólar digital en Binance). El oficial ya no es fijo en 6,96: ahora cambia a diario. Si no aparece, escribí la cotización que te ofrezcan.',
    campos: [
      { id: 'monto', label: 'Monto', tipo: 'num', valor: 1000 },
      { id: 'dir', label: 'Convertir', tipo: 'opciones', valor: 'bob-usd', opciones: [['bob-usd', 'Bolivianos a dólares'], ['usd-bob', 'Dólares a bolivianos']] },
      { id: 'tipo', label: 'Cotización', tipo: 'opciones', valor: 'oficial', opciones: [['oficial', 'Oficial'], ['binance', 'Paralelo'], ['propia', 'La escribo yo']] },
      { id: 'cot', label: 'Bolivianos por dólar, si la escribís vos', tipo: 'num', valor: cot || 11.68 }
    ],
    calcular(v) {
      if (!(v.monto > 0)) return { error: 'Ingresá un monto.' };
      const c = C.leer('dolar:bo', null), auto = v.tipo !== 'propia' && c && c.v && c.v[v.tipo] && c.v[v.tipo].venta, k = auto || v.cot;
      if (!(k > 0)) return { error: 'Escribí la cotización del dólar.' };
      const usd = v.dir === 'bob-usd', r = usd ? v.monto / k : v.monto * k;
      return {
        principal: usd ? { l: `${$f(v.monto)} son`, v: r, f: 'usd' } : { l: `US$ ${n(v.monto)} son`, v: r },
        filas: [{ l: 'Bolivianos por dólar', v: k, f: 'num' }],
        explicacion: [(usd ? `Dividimos ${$f(v.monto)} por ${n(k)}.` : `Multiplicamos US$ ${n(v.monto)} por ${n(k)}.`) + (v.tipo !== 'propia' && !auto ? ' No pudimos leer la cotización del día, así que usamos la que está escrita abajo.' : '')]
      };
    },
    claves: [/dolar|dolares|usd/],
    desdeTexto(h) { return { monto: h.montos[0], dir: /a bolivianos|en bolivianos|cuantos bolivianos/.test(h.texto) ? 'usd-bob' : undefined, tipo: /paralelo|blue|binance/.test(h.texto) ? 'binance' : undefined }; }
  });
})();
