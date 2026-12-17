/* Finanzas personales: sirven en cualquier país. */
(function () {
  'use strict';
  const C = window.Calc;
  const n = (x, d = 2) => x.toLocaleString('es', { maximumFractionDigits: d });
  const R = d => C.registrar(Object.assign({ pais: 'general', cat: 'finanzas' }, d));

  R({
    id: 'interes-simple', titulo: 'Calculadora de interés simple',
    corto: 'Interés que genera un capital sin reinvertir.',
    desc: 'Calculá cuánto interés genera un capital a una tasa anual durante un tiempo, sin capitalizar los intereses.',
    ayuda: 'Interés = capital × tasa anual × días ÷ 365.',
    campos: [{ id: 'capital', label: 'Capital', tipo: 'dinero', valor: 1000000 }, { id: 'tasa', label: 'Tasa anual', tipo: 'pct', valor: 30 }, { id: 'dias', label: 'Plazo en días', tipo: 'num', valor: 180 }],
    calcular(v, x) {
      if (!(v.capital > 0 && v.dias > 0)) return { error: 'Completá capital y plazo.' };
      const i = v.capital * v.tasa / 100 * v.dias / 365;
      return { principal: { l: 'Interés generado', v: i }, filas: [{ l: 'Monto final', v: v.capital + i }],
        explicacion: [`En ${v.dias} días, ${x.fmt(v.capital, 'dinero')} al ${n(v.tasa)} % anual generan <strong>${x.fmt(i, 'dinero')}</strong>.`] };
    }
  });

  R({
    id: 'conversor-tasas', titulo: 'Conversor de tasas: TNA, TEA y mensual',
    corto: 'Pasá de tasa nominal a efectiva y mensual.',
    desc: 'Convertí una tasa nominal anual (TNA) en tasa efectiva anual (TEA) y tasa mensual, según cada cuánto se capitalizan los intereses.',
    ayuda: 'Tasa del período = TNA × días del período ÷ 365. TEA = (1 + tasa del período)^(365 ÷ días) − 1.',
    campos: [{ id: 'tna', label: 'Tasa nominal anual (TNA)', tipo: 'pct', valor: 40 }, { id: 'dias', label: 'Capitalización', tipo: 'opciones', valor: 30, opciones: [[30, 'Mensual (30 días)'], [1, 'Diaria'], [90, 'Trimestral'], [180, 'Semestral']] }],
    calcular(v) {
      const p = v.tna / 100 * v.dias / 365, tea = (Math.pow(1 + p, 365 / v.dias) - 1) * 100, mensual = (Math.pow(1 + tea / 100, 30 / 365) - 1) * 100;
      return { principal: { l: 'Tasa efectiva anual (TEA)', v: tea, f: 'pct' }, filas: [{ l: 'Tasa efectiva mensual', v: mensual, f: 'pct' }, { l: 'Tasa del período', v: p * 100, f: 'pct' }],
        explicacion: [`Una TNA de ${n(v.tna)} % que se capitaliza cada ${v.dias} día${v.dias > 1 ? 's' : ''} equivale a una TEA de <strong>${n(tea)} %</strong>. La TEA es la que sirve para comparar.`] };
    },
    claves: [/\btna\b|\btea\b|tasa efectiva|tasa nominal/]
  });

  R({
    id: 'inflacion-acumulada', titulo: 'Calculadora de inflación acumulada',
    corto: 'Sumá correctamente la inflación de varios meses.',
    desc: 'La inflación no se suma, se compone. Ingresá la inflación mensual promedio y la cantidad de meses, y mirá la inflación acumulada real.',
    ayuda: 'Inflación acumulada = (1 + inflación mensual)^meses − 1.',
    campos: [{ id: 'mensual', label: 'Inflación mensual promedio', tipo: 'pct', valor: 2.5 }, { id: 'meses', label: 'Cantidad de meses', tipo: 'num', valor: 12 }],
    calcular(v) {
      if (!(v.meses > 0)) return { error: 'Ingresá los meses.' };
      const acc = (Math.pow(1 + v.mensual / 100, v.meses) - 1) * 100;
      return { principal: { l: `Inflación acumulada en ${v.meses} meses`, v: acc, f: 'pct' }, filas: [{ l: 'Si se sumara (incorrecto)', v: v.mensual * v.meses, f: 'pct' }],
        explicacion: [`Un ${n(v.mensual)} % por mes durante ${v.meses} meses no es ${n(v.mensual * v.meses)} %, sino <strong>${n(acc)} %</strong>, porque cada mes los precios suben sobre los precios ya aumentados.`] };
    },
    claves: [/inflacion/]
  });

  R({
    id: 'poder-adquisitivo', titulo: 'Calculadora de poder adquisitivo',
    corto: '¿Tu sueldo le ganó a la inflación?',
    desc: 'Compará cuánto subió tu sueldo (o cualquier precio) con la inflación del mismo período y mirá si ganaste o perdiste poder de compra.',
    ayuda: 'Variación real = (1 + aumento) ÷ (1 + inflación) − 1.',
    campos: [{ id: 'antes', label: 'Sueldo anterior', tipo: 'dinero', valor: 800000 }, { id: 'ahora', label: 'Sueldo actual', tipo: 'dinero', valor: 1000000 }, { id: 'inf', label: 'Inflación del período', tipo: 'pct', valor: 30 }],
    calcular(v, x) {
      if (!(v.antes > 0 && v.ahora > 0)) return { error: 'Completá los dos sueldos.' };
      const aum = (v.ahora / v.antes - 1) * 100, real = ((1 + aum / 100) / (1 + v.inf / 100) - 1) * 100, necesario = v.antes * (1 + v.inf / 100);
      return { principal: { l: 'Variación real de tu poder de compra', v: real, f: 'pct' }, filas: [{ l: 'Aumento nominal', v: aum, f: 'pct' }, { l: 'Sueldo para empatar la inflación', v: necesario }, { l: 'Diferencia', v: v.ahora - necesario }],
        explicacion: [real >= 0 ? `Tu sueldo subió ${n(aum)} % y la inflación fue ${n(v.inf)} %: <strong>le ganaste por ${n(real)} %</strong>.` : `Tu sueldo subió ${n(aum)} % pero la inflación fue ${n(v.inf)} %: <strong>perdiste ${n(-real)} %</strong> de poder de compra. Para empatar necesitarías cobrar ${x.fmt(necesario, 'dinero')}.`] };
    },
    claves: [/poder adquisitivo|gane a la inflacion|le gano a la inflacion/]
  });

  R({
    id: 'cuotas-o-contado', titulo: '¿Conviene pagar en cuotas o de contado?',
    corto: 'Compará cuotas con el precio de contado según la inflación.',
    desc: 'Con inflación, unas cuotas fijas pueden salir más baratas que pagar todo hoy. Compará el valor real de las cuotas contra el precio de contado.',
    ayuda: 'Traemos cada cuota a valor de hoy dividiéndola por (1 + inflación mensual)^mes. Si la suma es menor al precio de contado, convienen las cuotas.',
    campos: [{ id: 'contado', label: 'Precio de contado', tipo: 'dinero', valor: 900000 }, { id: 'cuota', label: 'Valor de cada cuota', tipo: 'dinero', valor: 100000 }, { id: 'n', label: 'Cantidad de cuotas', tipo: 'num', valor: 12 }, { id: 'inf', label: 'Inflación mensual esperada', tipo: 'pct', valor: 2.5 }],
    calcular(v, x) {
      if (!(v.contado > 0 && v.cuota > 0 && v.n > 0)) return { error: 'Completá todos los datos.' };
      let vp = 0; const i = v.inf / 100;
      for (let k = 1; k <= v.n; k++) vp += v.cuota / Math.pow(1 + i, k);
      const dif = v.contado - vp;
      return { principal: { l: dif > 0 ? 'Convienen las cuotas: ahorrás' : 'Conviene el contado: ahorrás', v: Math.abs(dif) }, filas: [{ l: 'Total nominal en cuotas', v: v.cuota * v.n }, { l: 'Valor real de las cuotas hoy', v: vp }, { l: 'Precio de contado', v: v.contado }],
        explicacion: [`Las ${v.n} cuotas suman ${x.fmt(v.cuota * v.n, 'dinero')}, pero con una inflación de ${n(v.inf)} % mensual valen hoy ${x.fmt(vp, 'dinero')}. ${dif > 0 ? '<strong>Te conviene pagar en cuotas</strong>, siempre que el ingreso para pagarlas acompañe la inflación.' : '<strong>Te conviene pagar de contado</strong> (o pedir descuento por pago en efectivo).'}`] };
    },
    claves: [/cuotas o contado|contado o cuotas|conviene.*cuotas/], prioridad: 4
  });

  R({
    id: 'duplicar-dinero', titulo: '¿En cuánto tiempo se duplica tu dinero?',
    corto: 'La regla del 72, con el cálculo exacto.',
    desc: 'Calculá cuántos años tarda en duplicarse una inversión a una tasa anual.',
    ayuda: 'Años exactos = ln(2) ÷ ln(1 + tasa). Regla rápida del 72: 72 ÷ tasa.',
    campos: [{ id: 'tasa', label: 'Rendimiento anual', tipo: 'pct', valor: 8 }],
    calcular(v) {
      if (!(v.tasa > 0)) return { error: 'Ingresá una tasa mayor a cero.' };
      const a = Math.log(2) / Math.log(1 + v.tasa / 100);
      return { principal: { l: 'Años para duplicar', v: a, f: 'num', u: 'años' }, filas: [{ l: 'Regla del 72', v: 72 / v.tasa, f: 'num', u: 'años' }],
        explicacion: [`Al ${n(v.tasa)} % anual reinvirtiendo todo, tu dinero se duplica en unos <strong>${n(a, 1)} años</strong>.`] };
    }
  });

  R({
    id: 'ahorro-objetivo', titulo: 'Calculadora de meta de ahorro',
    corto: 'Cuánto tenés que ahorrar por mes para llegar a tu objetivo.',
    desc: 'Definí cuánto querés juntar y en cuánto tiempo, y te decimos cuánto ahorrar por mes según lo que rinda tu ahorro.',
    ayuda: 'Aporte mensual = (meta − ahorro actual × (1+i)^n) × i ÷ ((1+i)^n − 1), con i = tasa anual ÷ 12.',
    campos: [{ id: 'meta', label: 'Meta', tipo: 'dinero', valor: 10000000 }, { id: 'actual', label: 'Lo que ya tenés ahorrado', tipo: 'dinero', valor: 1000000 }, { id: 'meses', label: 'Plazo en meses', tipo: 'num', valor: 24 }, { id: 'tasa', label: 'Rendimiento anual', tipo: 'pct', valor: 20 }],
    calcular(v, x) {
      if (!(v.meta > 0 && v.meses > 0)) return { error: 'Completá la meta y el plazo.' };
      const i = v.tasa / 100 / 12, f = Math.pow(1 + i, v.meses), falta = v.meta - (v.actual || 0) * f;
      const ap = falta <= 0 ? 0 : i ? falta * i / (f - 1) : falta / v.meses;
      return { principal: { l: 'Ahorro mensual necesario', v: ap }, filas: [{ l: 'Total que vas a poner', v: ap * v.meses + (v.actual || 0) }, { l: 'Lo que aporta el rendimiento', v: v.meta - ap * v.meses - (v.actual || 0) }],
        explicacion: [falta <= 0 ? 'Con lo que ya tenés y el rendimiento, llegás a la meta sin ahorrar más.' : `Para juntar ${x.fmt(v.meta, 'dinero')} en ${v.meses} meses tenés que ahorrar <strong>${x.fmt(ap, 'dinero')} por mes</strong>.`] };
    },
    claves: [/meta de ahorro|juntar|cuanto ahorrar/], prioridad: 4
  });

  R({
    id: 'sistema-aleman', titulo: 'Préstamo: sistema francés vs. alemán',
    corto: 'Compará las dos formas de pagar un crédito.',
    desc: 'En el sistema francés la cuota es fija; en el alemán la cuota baja mes a mes y pagás menos intereses en total. Compará los dos.',
    ayuda: 'Alemán: amortización fija = monto ÷ cuotas, y el interés se calcula sobre el saldo. Francés: cuota fija = monto × i ÷ (1 − (1+i)^−n).',
    campos: [{ id: 'monto', label: 'Monto', tipo: 'dinero', valor: 5000000 }, { id: 'tna', label: 'TNA', tipo: 'pct', valor: 40 }, { id: 'n', label: 'Cuotas', tipo: 'num', valor: 36 }],
    calcular(v, x) {
      const i = v.tna / 100 / 12, N = Math.round(v.n);
      if (!(v.monto > 0 && N > 0)) return { error: 'Completá monto y cuotas.' };
      const cf = i ? v.monto * i / (1 - Math.pow(1 + i, -N)) : v.monto / N, totF = cf * N;
      const am = v.monto / N, primeraA = am + v.monto * i, ultimaA = am + am * i, totA = v.monto + i * am * N * (N + 1) / 2;
      return { principal: { l: 'Ahorro de intereses con el sistema alemán', v: totF - totA }, filas: [{ l: 'Francés: cuota fija', v: cf }, { l: 'Francés: total', v: totF }, { l: 'Alemán: primera cuota', v: primeraA }, { l: 'Alemán: última cuota', v: ultimaA }, { l: 'Alemán: total', v: totA }],
        explicacion: [`Con el sistema alemán pagás ${x.fmt(totF - totA, 'dinero')} menos de intereses, pero la primera cuota es más alta (${x.fmt(primeraA, 'dinero')} contra ${x.fmt(cf, 'dinero')}). Si al principio te cuesta pagar, el francés es más llevadero.`] };
    },
    claves: [/sistema aleman|frances/], prioridad: 4
  });

  R({
    id: 'hipoteca', titulo: 'Calculadora de crédito hipotecario',
    corto: 'Cuota, ingreso necesario y total a pagar de una hipoteca.',
    desc: 'Calculá la cuota de un crédito hipotecario a tasa fija y el ingreso mínimo que suelen pedir los bancos (la cuota no puede superar un porcentaje del sueldo).',
    ayuda: 'Cuota (sistema francés) = monto × i ÷ (1 − (1+i)^−n). En créditos ajustables por inflación (UVA) la cuota sube con la inflación: este cálculo muestra la cuota inicial.',
    campos: [{ id: 'precio', label: 'Precio de la propiedad', tipo: 'dinero', valor: 100000000 }, { id: 'pct', label: 'Porcentaje que financia el banco', tipo: 'pct', valor: 75 }, { id: 'tasa', label: 'Tasa anual', tipo: 'pct', valor: 5 }, { id: 'anios', label: 'Plazo en años', tipo: 'num', valor: 20 }, { id: 'rci', label: 'Cuota máxima sobre el ingreso', tipo: 'pct', valor: 25 }],
    calcular(v, x) {
      const P = v.precio * v.pct / 100, N = Math.round(v.anios * 12), i = v.tasa / 100 / 12;
      if (!(P > 0 && N > 0)) return { error: 'Completá precio, porcentaje y plazo.' };
      const c = i ? P * i / (1 - Math.pow(1 + i, -N)) : P / N;
      return { principal: { l: 'Cuota mensual inicial', v: c }, filas: [{ l: 'Monto del crédito', v: P }, { l: 'Ahorro necesario (anticipo)', v: v.precio - P }, { l: 'Ingreso mínimo del hogar', v: c / (v.rci / 100) }, { l: 'Total a devolver', v: c * N }],
        explicacion: [`Para un crédito de ${x.fmt(P, 'dinero')} a ${v.anios} años, la cuota inicial es <strong>${x.fmt(c, 'dinero')}</strong>. Necesitás ${x.fmt(v.precio - P, 'dinero')} ahorrados y un ingreso de al menos ${x.fmt(c / (v.rci / 100), 'dinero')} por mes.`] };
    },
    claves: [/hipotec|credito uva|comprar casa|departamento/], prioridad: 5
  });

  R({
    id: 'roi', titulo: 'Calculadora de ROI (retorno de inversión)',
    corto: 'Cuánto ganaste en porcentaje sobre lo invertido.',
    desc: 'Medí la rentabilidad de cualquier inversión: compraste a un precio, vendiste a otro y tuviste ingresos o gastos en el medio.',
    ayuda: 'ROI = (valor final + ingresos − inversión − gastos) ÷ inversión.',
    campos: [{ id: 'inv', label: 'Inversión inicial', tipo: 'dinero', valor: 1000000 }, { id: 'fin', label: 'Valor final o de venta', tipo: 'dinero', valor: 1300000 }, { id: 'extra', label: 'Ingresos en el medio (dividendos, alquileres)', tipo: 'dinero', valor: 0 }, { id: 'gastos', label: 'Gastos y comisiones', tipo: 'dinero', valor: 20000 }],
    calcular(v, x) {
      if (!(v.inv > 0)) return { error: 'Ingresá la inversión.' };
      const g = v.fin + (v.extra || 0) - v.inv - (v.gastos || 0);
      return { principal: { l: 'Retorno de la inversión', v: g / v.inv * 100, f: 'pct' }, filas: [{ l: 'Ganancia neta', v: g }],
        explicacion: [`Ganaste ${x.fmt(g, 'dinero')} sobre ${x.fmt(v.inv, 'dinero')} invertidos: un <strong>${n(g / v.inv * 100)} %</strong>. Para compararlo con otras opciones, mirá también cuánto tiempo pasó (calculadora de rentabilidad anual).`] };
    },
    claves: [/\broi\b|retorno/]
  });

  R({
    id: 'rentabilidad-anual', titulo: 'Calculadora de rentabilidad anual (CAGR)',
    corto: 'El rendimiento anual promedio de una inversión.',
    desc: 'Si una inversión pasó de un valor a otro en varios años, calculá cuánto rindió en promedio por año (tasa de crecimiento anual compuesta).',
    ayuda: 'CAGR = (valor final ÷ valor inicial)^(1 ÷ años) − 1.',
    campos: [{ id: 'ini', label: 'Valor inicial', tipo: 'dinero', valor: 1000000 }, { id: 'fin', label: 'Valor final', tipo: 'dinero', valor: 2500000 }, { id: 'anios', label: 'Años', tipo: 'num', valor: 4 }],
    calcular(v) {
      if (!(v.ini > 0 && v.fin > 0 && v.anios > 0)) return { error: 'Completá los tres datos.' };
      const c = (Math.pow(v.fin / v.ini, 1 / v.anios) - 1) * 100;
      return { principal: { l: 'Rendimiento anual promedio', v: c, f: 'pct' }, filas: [{ l: 'Rendimiento total', v: (v.fin / v.ini - 1) * 100, f: 'pct' }],
        explicacion: [`Es como si la inversión hubiera rendido <strong>${n(c)} % por año</strong> durante ${v.anios} años, reinvirtiendo todo.`] };
    },
    claves: [/cagr|rentabilidad anual/]
  });

  R({
    id: 'presupuesto-50-30-20', titulo: 'Presupuesto 50/30/20',
    corto: 'Repartí tu sueldo entre necesidades, gustos y ahorro.',
    desc: 'Una regla simple para ordenar tus finanzas: 50 % para gastos necesarios, 30 % para gustos y 20 % para ahorro o deudas.',
    ayuda: 'Podés cambiar los porcentajes si tu situación lo pide, pero la idea es que el ahorro nunca quede en cero.',
    campos: [{ id: 'ingreso', label: 'Ingreso mensual neto', tipo: 'dinero', valor: 1500000 }, { id: 'nec', label: 'Necesidades', tipo: 'pct', valor: 50 }, { id: 'gus', label: 'Gustos', tipo: 'pct', valor: 30 }],
    calcular(v, x) {
      if (!(v.ingreso > 0)) return { error: 'Ingresá tu ingreso.' };
      const a = v.ingreso * v.nec / 100, b = v.ingreso * v.gus / 100, c = v.ingreso - a - b;
      return { principal: { l: 'Para ahorro o deudas', v: c }, filas: [{ l: `Necesidades (${n(v.nec)} %)`, v: a }, { l: `Gustos (${n(v.gus)} %)`, v: b }, { l: `Ahorro (${n(100 - v.nec - v.gus)} %)`, v: c }],
        barra: [{ l: 'Necesidades', v: a, c: '#4fc1c6' }, { l: 'Gustos', v: b, c: '#f7e463' }, { l: 'Ahorro', v: c, c: '#8c9bff' }],
        explicacion: [`Alquiler, comida, servicios y transporte: hasta ${x.fmt(a, 'dinero')}. Salidas y compras: hasta ${x.fmt(b, 'dinero')}. Y separá <strong>${x.fmt(c, 'dinero')}</strong> apenas cobrás, antes de gastar.`] };
    },
    claves: [/presupuesto|50.?30.?20|organizar.*sueldo/]
  });

  R({
    id: 'tarjeta-pago-minimo', titulo: 'Tarjeta de crédito: ¿y si pago el mínimo?',
    corto: 'Cuánto tardás y cuánto pagás de más si solo pagás el mínimo.',
    desc: 'Pagar el mínimo de la tarjeta parece cómodo pero sale carísimo. Mirá cuántos meses tardarías en cancelar la deuda y cuánto pagarías de intereses.',
    ayuda: 'Simulamos mes a mes: se suma el interés (TNA ÷ 12, más IVA sobre intereses si lo indicás) y se paga el mínimo como porcentaje del saldo, con un piso. Sin nuevas compras.',
    campos: [{ id: 'deuda', label: 'Saldo de la tarjeta', tipo: 'dinero', valor: 500000 }, { id: 'tna', label: 'TNA de financiación', tipo: 'pct', valor: 80 }, { id: 'min', label: 'Pago mínimo sobre el saldo', tipo: 'pct', valor: 10 }, { id: 'iva', label: 'IVA sobre intereses', tipo: 'pct', valor: 21 }],
    calcular(v, x) {
      if (!(v.deuda > 0 && v.min > 0)) return { error: 'Completá saldo y pago mínimo.' };
      let s = v.deuda, meses = 0, pagado = 0; const i = v.tna / 100 / 12 * (1 + (v.iva || 0) / 100), piso = v.deuda * 0.02;
      while (s > 1 && meses < 600) { s *= 1 + i; const p = Math.min(s, Math.max(s * v.min / 100, piso)); s -= p; pagado += p; meses++; }
      if (meses >= 600) return { error: 'Con ese pago mínimo la deuda no baja nunca: los intereses son más altos que lo que pagás.' };
      return { principal: { l: 'Meses para cancelar la deuda', v: meses, f: 'entero', u: 'meses' }, filas: [{ l: 'Total pagado', v: pagado }, { l: 'Intereses pagados', v: pagado - v.deuda }],
        explicacion: [`Pagando solo el mínimo tardarías <strong>${meses} meses</strong> en cancelar ${x.fmt(v.deuda, 'dinero')} y pagarías ${x.fmt(pagado - v.deuda, 'dinero')} de intereses. Si podés, pagá el total o pasá la deuda a un préstamo personal más barato.`] };
    },
    claves: [/pago minimo|tarjeta/], prioridad: 4
  });

  R({
    id: 'fondo-emergencia', titulo: 'Calculadora de fondo de emergencia',
    corto: 'Cuánta plata tener guardada para imprevistos.',
    desc: 'Un fondo de emergencia cubre tus gastos si perdés el trabajo o surge un imprevisto. Calculá cuánto necesitás y en cuánto tiempo llegás.',
    ayuda: 'Lo habitual es cubrir de 3 a 6 meses de gastos fijos; más si tus ingresos son variables o sos independiente.',
    campos: [{ id: 'gastos', label: 'Gastos fijos por mes', tipo: 'dinero', valor: 900000 }, { id: 'meses', label: 'Meses a cubrir', tipo: 'opciones', valor: 6, opciones: [[3, '3 meses'], [6, '6 meses'], [9, '9 meses'], [12, '12 meses']] }, { id: 'ahorro', label: 'Cuánto podés ahorrar por mes', tipo: 'dinero', valor: 200000 }],
    calcular(v, x) {
      if (!(v.gastos > 0)) return { error: 'Ingresá tus gastos.' };
      const meta = v.gastos * v.meses, t = v.ahorro > 0 ? Math.ceil(meta / v.ahorro) : null;
      return { principal: { l: 'Tu fondo de emergencia', v: meta }, filas: t ? [{ l: 'Meses para juntarlo', v: t, f: 'entero', u: 'meses' }] : [],
        explicacion: [`Necesitás <strong>${x.fmt(meta, 'dinero')}</strong> en un lugar seguro y que puedas sacar rápido.${t ? ` Ahorrando ${x.fmt(v.ahorro, 'dinero')} por mes lo completás en ${t} meses.` : ''}`] };
    },
    claves: [/emergencia|imprevist/]
  });

  R({
    id: 'aumento-alquiler', titulo: 'Calculadora de aumento de alquiler',
    corto: 'Cuánto queda tu alquiler después del ajuste.',
    desc: 'Aplicá el porcentaje de ajuste de tu contrato (por inflación, por un índice o el que hayan pactado) y mirá cuánto pagás desde el próximo período.',
    ayuda: 'Nuevo alquiler = alquiler actual × (1 + ajuste). Si tu contrato ajusta por un índice, usá la variación del índice entre las fechas que indica el contrato.',
    campos: [{ id: 'actual', label: 'Alquiler actual', tipo: 'dinero', valor: 600000 }, { id: 'ajuste', label: 'Porcentaje de ajuste', tipo: 'pct', valor: 15 }],
    calcular(v, x) {
      if (!(v.actual > 0)) return { error: 'Ingresá tu alquiler.' };
      const nuevo = v.actual * (1 + v.ajuste / 100);
      return { principal: { l: 'Nuevo alquiler', v: nuevo }, filas: [{ l: 'Aumento por mes', v: nuevo - v.actual }],
        explicacion: [`Con un ajuste del ${n(v.ajuste)} %, el alquiler pasa de ${x.fmt(v.actual, 'dinero')} a <strong>${x.fmt(nuevo, 'dinero')}</strong>.`] };
    },
    claves: [/alquiler/], prioridad: 3
  });

  R({
    id: 'libertad-financiera', titulo: 'Calculadora de libertad financiera',
    corto: 'Cuánto capital necesitás para vivir de tus inversiones.',
    desc: 'La regla del 4 %: si retirás cada año el 4 % de tu capital, en general no se agota. Calculá cuánto necesitás y cuánto te falta.',
    ayuda: 'Capital necesario = gasto anual ÷ tasa de retiro. Años para llegar: simulamos aportes mensuales con un rendimiento real (por encima de la inflación).',
    campos: [{ id: 'gasto', label: 'Gasto mensual que querés cubrir', tipo: 'dinero', valor: 1000000 }, { id: 'retiro', label: 'Tasa de retiro anual', tipo: 'pct', valor: 4 }, { id: 'tengo', label: 'Lo que ya tenés invertido', tipo: 'dinero', valor: 5000000 }, { id: 'aporte', label: 'Aporte mensual', tipo: 'dinero', valor: 300000 }, { id: 'real', label: 'Rendimiento real anual', tipo: 'pct', valor: 5 }],
    calcular(v, x) {
      if (!(v.gasto > 0 && v.retiro > 0)) return { error: 'Completá gasto y tasa de retiro.' };
      const meta = v.gasto * 12 / (v.retiro / 100); let s = v.tengo || 0, m = 0; const i = v.real / 100 / 12;
      while (s < meta && m < 1200) { s = s * (1 + i) + (v.aporte || 0); m++; }
      return { principal: { l: 'Capital que necesitás', v: meta }, filas: [{ l: 'Te falta', v: Math.max(0, meta - (v.tengo || 0)) }, ...(m < 1200 ? [{ l: 'Años para llegar', v: m / 12, f: 'num', u: 'años' }] : [])],
        explicacion: [`Para retirar ${x.fmt(v.gasto, 'dinero')} por mes necesitás unos <strong>${x.fmt(meta, 'dinero')}</strong> invertidos.${m < 1200 ? ` Con tu ritmo de ahorro llegarías en ${n(m / 12, 1)} años.` : ' Con ese aporte no llegarías: probá aumentar el ahorro.'}`] };
    },
    claves: [/libertad financiera|vivir de rentas|\bfire\b/]
  });
})();
