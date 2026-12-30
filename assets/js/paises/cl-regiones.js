/* Chile: calculadora que cambia según la región */
(function () {
  'use strict';
  const C = window.Calc, Z = C.zonas.cl;
  const { $f, n, D, pos, error, salida, R, din, op, m0 } = C.paises.cl.util;
  const plano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  R({ id: 'ingreso-en-tu-region', cat: 'trabajo', prioridad: 6, titulo: 'Tu ingreso comparado con tu región', corto: 'Las 16 regiones', desc: 'Compara lo que ganas con el ingreso medio de tu región y del resto del país.', fuentes: [...Z.FUENTES.ingresos, ...Z.FUENTES.desempleo],
    ayuda: ['El INE mide lo que reciben al mes las personas ocupadas, con contrato o por cuenta propia. Las cifras son de 2025, en pesos de octubre de ese año.', 'El ingreso medio sube por los sueldos muy altos. Por eso la mitad del país gana menos de $680.000, aunque el promedio sea mucho mayor.'],
    campos: [op('region', 'Tu región', 'metropolitana', Z.lista.map(p => [p.id, p.nombre])), din('ing', 'Tu ingreso líquido al mes', 750000)],
    calcular(v) {
      const p = Z.por[v.region]; if (!p || !(v.ing > 0)) return error('Elige tu región y escribe tu ingreso.');
      const d = (v.ing / p.ing - 1) * 100;
      return salida(d >= 0 ? 'Ganas más que el promedio de tu región' : 'Ganas menos que el promedio de tu región', Math.abs(d), [['Ingreso medio de tu región', p.ing], ['Ingreso medio de Chile', Z.PAIS.ing], ['La mitad de los ocupados de Chile gana hasta', Z.PAIS.mediana], ['Tu ingreso en sueldos mínimos', v.ing / D.imm, 'num'], ['Desempleo en tu región', p.des, 'pct']],
        [`En ${p.nombre} el ingreso medio es de <strong>${$f(p.ing)}</strong>.`, v.ing > Z.PAIS.mediana ? 'Estás en la mitad del país que más gana.' : 'Estás en la mitad del país que menos gana.'],
        { f: 'pct', ranking: { titulo: 'Ingreso medio en las 16 regiones', filas: Z.lista.map(q => ({ id: q.id, l: q.nombre, v: q.ing, url: 'cl/regiones.html#' + q.id })), actual: p.id } });
    },
    claves: [/(gano|sueldo|ingreso).*(region|regiones)/, /promedio de (chile|mi region)/, /sueldo promedio/], desdeTexto: h => Object.assign({}, m0(h) ? { ing: m0(h) } : {}, (p => p ? { region: p.id } : {})(Z.lista.find(p => plano(h.texto).includes(plano(p.ab)) && p.ab !== 'RM'))) });
})();
