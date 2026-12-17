/* Calculadoras que sirven en cualquier país: usan la moneda del país elegido. */
(function () {
  'use strict';
  const C = window.Calc;

  /* ---------- Interés compuesto ---------- */
  C.registrar({
    pais: 'general', id: 'interes-compuesto', cat: 'finanzas', prioridad: 3,
    titulo: 'Calculadora de interés compuesto',
    corto: 'Cuánto crece tu ahorro si reinvertís los intereses.',
    desc: 'Mirá cuánto podés juntar ahorrando todos los meses y reinvirtiendo lo que ganás. Ideal para planificar un objetivo o comparar inversiones.',
    ayuda: 'Los intereses se capitalizan todos los meses: la tasa mensual es la tasa anual ÷ 12. Cada aporte se suma a fin de mes. No descuenta impuestos ni comisiones. Si la tasa es nominal en pesos y hay inflación, el poder de compra real crece menos.',
    campos: [
      { id: 'capital', label: 'Capital inicial', tipo: 'dinero', valor: 500000 },
      { id: 'aporte', label: 'Aporte mensual', tipo: 'dinero', valor: 100000 },
      { id: 'tasa', label: 'Tasa anual', tipo: 'pct', valor: 30 },
      { id: 'anios', label: 'Plazo en años', tipo: 'num', valor: 5 }
    ],
    calcular(v, ctx) {
      const n = Math.round((v.anios || 0) * 12), i = (v.tasa || 0) / 100 / 12;
      if (!(n > 0)) return { error: 'Ingresá un plazo mayor a cero.' };
      const cap = v.capital || 0, ap = v.aporte || 0;
      const f = Math.pow(1 + i, n);
      const final = cap * f + (i ? ap * (f - 1) / i : ap * n);
      const puesto = cap + ap * n, interes = final - puesto;
      return {
        principal: { l: `Total al cabo de ${v.anios} año${v.anios == 1 ? '' : 's'}`, v: final },
        filas: [{ l: 'Lo que pusiste vos', v: puesto }, { l: 'Lo que ganaste en intereses', v: interes }],
        barra: [{ l: 'Tus aportes', v: puesto, c: '#4fc1c6' }, { l: 'Intereses', v: interes, c: '#f7e463' }],
        explicacion: [`Poniendo ${ctx.fmt(puesto, 'dinero')} en total, terminás con <strong>${ctx.fmt(final, 'dinero')}</strong>. Los intereses aportan ${ctx.fmt(interes, 'dinero')}, el ${(interes / final * 100).toLocaleString('es', { maximumFractionDigits: 0 })} % del total: ese es el efecto de reinvertir lo que ganás.`]
      };
    },
    claves: [/interes compuesto|ahorr|invert|capitaliz/],
    desdeTexto(h) {
      return h.mensual ? { aporte: h.montos[0], capital: h.montos[1] ?? 0, tasa: h.pct ?? undefined, anios: h.anios ?? undefined }
        : { capital: h.montos[0], tasa: h.pct ?? undefined, anios: h.anios ?? undefined };
    }
  });

  /* ---------- Préstamo ---------- */
  C.registrar({
    pais: 'general', id: 'prestamo', cat: 'finanzas', prioridad: 3,
    titulo: 'Calculadora de préstamos y cuotas',
    corto: 'La cuota mensual y cuánto pagás de intereses en total.',
    desc: 'Calculá la cuota fija de un préstamo personal (sistema francés) y cuánto terminás devolviendo. Compará dos ofertas con el botón “¿Y si…?”.',
    ayuda: 'Sistema francés: todas las cuotas son iguales. Cuota = monto × i ÷ (1 − (1 + i)^−n), con i = TNA ÷ 12 y n = cantidad de cuotas. El costo real (CFTEA) suele ser más alto porque suma IVA sobre intereses, seguros y gastos: pedilo siempre antes de firmar.',
    campos: [
      { id: 'monto', label: 'Monto del préstamo', tipo: 'dinero', valor: 3000000 },
      { id: 'tna', label: 'Tasa nominal anual (TNA)', tipo: 'pct', valor: 50 },
      { id: 'cuotas', label: 'Cantidad de cuotas mensuales', tipo: 'num', valor: 24 }
    ],
    calcular(v, ctx) {
      const n = Math.round(v.cuotas || 0), i = (v.tna || 0) / 100 / 12, P = v.monto || 0;
      if (!(P > 0 && n > 0)) return { error: 'Ingresá el monto y la cantidad de cuotas.' };
      const cuota = i ? P * i / (1 - Math.pow(1 + i, -n)) : P / n;
      const total = cuota * n, intereses = total - P;
      const tea = (Math.pow(1 + i, 12) - 1) * 100;
      return {
        principal: { l: 'Cuota mensual', v: cuota },
        filas: [{ l: 'Total a devolver', v: total }, { l: 'Intereses', v: intereses }, { l: 'Tasa efectiva anual (TEA)', v: tea, f: 'pct' }],
        barra: [{ l: 'Capital', v: P, c: '#4fc1c6' }, { l: 'Intereses', v: intereses, c: '#e8452c' }],
        explicacion: [`Pedís ${ctx.fmt(P, 'dinero')} y pagás ${n} cuotas de <strong>${ctx.fmt(cuota, 'dinero')}</strong>. En total devolvés ${ctx.fmt(total, 'dinero')}: por cada $100 que te prestan, devolvés $${(total / P * 100).toLocaleString('es', { maximumFractionDigits: 0 })}.`,
          `La tasa efectiva anual es ${tea.toLocaleString('es', { maximumFractionDigits: 1 })} %, más alta que la nominal (${v.tna} %) porque los intereses se cobran mes a mes.`]
      };
    },
    claves: [/prestamo|credito|cuota|financ/],
    desdeTexto(h) { return { monto: h.montos[0], tna: h.pct ?? undefined, cuotas: h.meses ?? (h.anios ? h.anios * 12 : undefined) }; }
  });

  /* ---------- Plazo fijo ---------- */
  C.registrar({
    pais: 'general', id: 'plazo-fijo', cat: 'finanzas', prioridad: 6,
    titulo: 'Calculadora de plazo fijo',
    corto: 'Cuánto ganás en un plazo fijo y la tasa efectiva si lo renovás.',
    desc: 'Ingresá el monto, la tasa que te ofrece el banco y los días, y mirá cuánto cobrás al vencimiento.',
    ayuda: 'Interés = monto × TNA × días ÷ 365. La tasa efectiva anual (TEA) supone que renovás todo, capital más intereses, al mismo plazo y tasa durante un año.',
    campos: [
      { id: 'monto', label: 'Monto a invertir', tipo: 'dinero', valor: 1000000 },
      { id: 'tna', label: 'Tasa nominal anual (TNA)', tipo: 'pct', valor: 30 },
      { id: 'dias', label: 'Plazo en días', tipo: 'num', valor: 30 }
    ],
    calcular(v, ctx) {
      if (!(v.monto > 0 && v.dias > 0)) return { error: 'Ingresá el monto y los días.' };
      const int = v.monto * (v.tna || 0) / 100 * v.dias / 365;
      const tea = (Math.pow(1 + int / v.monto, 365 / v.dias) - 1) * 100;
      return {
        principal: { l: 'Ganancia al vencimiento', v: int },
        filas: [{ l: 'Total que cobrás', v: v.monto + int }, { l: 'Rendimiento del período', v: int / v.monto * 100, f: 'pct' }, { l: 'Tasa efectiva anual (TEA)', v: tea, f: 'pct' }],
        explicacion: [`Dejando ${ctx.fmt(v.monto, 'dinero')} durante ${v.dias} días ganás <strong>${ctx.fmt(int, 'dinero')}</strong>. Si renovás todo durante un año, el rendimiento efectivo es ${tea.toLocaleString('es', { maximumFractionDigits: 1 })} %. Comparalo con la inflación esperada para saber si le ganás.`]
      };
    },
    claves: [/plazo fijo/],
    desdeTexto(h) { return { monto: h.montos[0], tna: h.pct ?? undefined, dias: h.dias ?? (h.meses ? h.meses * 30 : undefined) }; }
  });

  /* ---------- Porcentajes ---------- */
  C.registrar({
    pais: 'general', id: 'porcentajes', cat: 'utiles', prioridad: 1,
    titulo: 'Calculadora de porcentajes',
    corto: 'Descuentos, aumentos y cuánto es un porcentaje de algo.',
    desc: 'Calculá un descuento, un aumento o qué porcentaje representa un número de otro.',
    campos: [
      { id: 'modo', label: '¿Qué querés calcular?', tipo: 'opciones', valor: 'descuento', opciones: [['descuento', 'Descuento'], ['aumento', 'Aumento'], ['parte', 'X % de un número']] },
      { id: 'valor', label: 'Monto', tipo: 'dinero', valor: 50000 },
      { id: 'pct', label: 'Porcentaje', tipo: 'pct', valor: 15 }
    ],
    calcular(v, ctx) {
      if (!isFinite(v.valor) || !isFinite(v.pct)) return { error: 'Completá el monto y el porcentaje.' };
      const parte = v.valor * v.pct / 100;
      if (v.modo === 'parte') return { principal: { l: `El ${v.pct} % de ${ctx.fmt(v.valor, 'dinero')}`, v: parte }, explicacion: [`Multiplicamos ${ctx.fmt(v.valor, 'dinero')} por ${v.pct} y dividimos por 100.`] };
      const fin = v.modo === 'descuento' ? v.valor - parte : v.valor + parte;
      return {
        principal: { l: v.modo === 'descuento' ? 'Precio con descuento' : 'Precio con aumento', v: fin },
        filas: [{ l: v.modo === 'descuento' ? 'Te ahorrás' : 'Aumenta', v: parte }],
        explicacion: [v.modo === 'descuento'
          ? `Con un ${v.pct} % de descuento pagás <strong>${ctx.fmt(fin, 'dinero')}</strong> en vez de ${ctx.fmt(v.valor, 'dinero')}.`
          : `Con un aumento del ${v.pct} %, ${ctx.fmt(v.valor, 'dinero')} pasa a <strong>${ctx.fmt(fin, 'dinero')}</strong>. Para volver al precio anterior haría falta un descuento del ${(parte / fin * 100).toLocaleString('es', { maximumFractionDigits: 1 })} %, no del ${v.pct} %.`]
      };
    },
    claves: [/porcentaje|%|por ciento|descuento|aumento/],
    desdeTexto(h) { return { valor: h.montos[0], pct: h.pct ?? undefined, modo: /aumento|sub/.test(h.texto) ? 'aumento' : /descuento|rebaja|off/.test(h.texto) ? 'descuento' : h.pct != null ? 'parte' : undefined }; }
  });
})();
