/* Negocios y ventas: sirven en cualquier país. */
(function () {
  'use strict';
  const C = window.Calc;
  const n = (x, d = 2) => x.toLocaleString('es', { maximumFractionDigits: d });
  const R = d => C.registrar(Object.assign({ pais: 'general', cat: 'negocios' }, d));

  R({
    id: 'margen-ganancia', titulo: 'Calculadora de margen de ganancia',
    corto: 'Qué porcentaje del precio de venta es ganancia.',
    desc: 'Ingresá cuánto te cuesta un producto y a cuánto lo vendés, y mirá tu margen y tu recargo (markup). No son lo mismo.',
    ayuda: 'Margen = (precio − costo) ÷ precio. Markup = (precio − costo) ÷ costo.',
    campos: [{ id: 'costo', label: 'Costo', tipo: 'dinero', valor: 6000 }, { id: 'precio', label: 'Precio de venta', tipo: 'dinero', valor: 10000 }],
    calcular(v, x) {
      if (!(v.precio > 0 && v.costo >= 0)) return { error: 'Completá costo y precio.' };
      const g = v.precio - v.costo;
      return { principal: { l: 'Margen sobre el precio', v: g / v.precio * 100, f: 'pct' }, filas: [{ l: 'Ganancia por unidad', v: g }, { l: 'Markup sobre el costo', v: v.costo ? g / v.costo * 100 : 0, f: 'pct' }],
        explicacion: [`Ganás ${x.fmt(g, 'dinero')} por unidad: es el <strong>${n(g / v.precio * 100)} %</strong> del precio de venta, o un ${n(v.costo ? g / v.costo * 100 : 0)} % sobre lo que te costó.`] };
    },
    claves: [/margen/]
  });

  R({
    id: 'precio-de-venta', titulo: 'Calculadora de precio de venta',
    corto: 'A cuánto vender para ganar el margen que querés.',
    desc: 'Poné el costo y el margen que querés ganar, y te decimos el precio. Evitá el error común de sumar el porcentaje al costo.',
    ayuda: 'Precio = costo ÷ (1 − margen). Si sumás el 30 % al costo no ganás un 30 % del precio, sino un 23 %.',
    campos: [{ id: 'costo', label: 'Costo', tipo: 'dinero', valor: 6000 }, { id: 'margen', label: 'Margen deseado sobre el precio', tipo: 'pct', valor: 30 }, { id: 'iva', label: 'Impuesto a sumar al final (0 si no aplica)', tipo: 'pct', valor: 0 }],
    calcular(v, x) {
      if (!(v.costo > 0 && v.margen < 100)) return { error: 'Revisá costo y margen (menor a 100 %).' };
      const p = v.costo / (1 - v.margen / 100), fin = p * (1 + (v.iva || 0) / 100);
      return { principal: { l: 'Precio de venta', v: fin }, filas: [{ l: 'Precio sin impuesto', v: p }, { l: 'Ganancia por unidad', v: p - v.costo }, { l: 'Si sumaras el % al costo', v: v.costo * (1 + v.margen / 100) }],
        explicacion: [`Para ganar el ${n(v.margen)} % del precio, tenés que vender a <strong>${x.fmt(p, 'dinero')}</strong>${v.iva ? ` (${x.fmt(fin, 'dinero')} con impuestos)` : ''}. Si solo le sumaras el ${n(v.margen)} % al costo, venderías a ${x.fmt(v.costo * (1 + v.margen / 100), 'dinero')} y ganarías menos de lo que creés.`] };
    },
    claves: [/precio de venta|a cuanto vend|markup/]
  });

  R({
    id: 'punto-de-equilibrio', titulo: 'Calculadora de punto de equilibrio',
    corto: 'Cuánto tenés que vender para no perder plata.',
    desc: 'Calculá cuántas unidades y cuánta facturación necesitás por mes para cubrir tus costos fijos.',
    ayuda: 'Punto de equilibrio en unidades = costos fijos ÷ (precio − costo variable por unidad).',
    campos: [{ id: 'fijos', label: 'Costos fijos por mes', tipo: 'dinero', valor: 1500000 }, { id: 'precio', label: 'Precio por unidad', tipo: 'dinero', valor: 10000 }, { id: 'var', label: 'Costo variable por unidad', tipo: 'dinero', valor: 6000 }],
    calcular(v, x) {
      const cm = v.precio - v.var;
      if (!(cm > 0)) return { error: 'El precio tiene que ser mayor al costo variable.' };
      const u = Math.ceil(v.fijos / cm);
      return { principal: { l: 'Unidades a vender por mes', v: u, f: 'entero', u: 'unidades' }, filas: [{ l: 'Facturación mínima', v: u * v.precio }, { l: 'Ganancia por unidad (contribución)', v: cm }, { l: 'Por día (30 días)', v: u / 30, f: 'num', u: 'unidades' }],
        explicacion: [`Cada venta deja ${x.fmt(cm, 'dinero')} para cubrir costos fijos. Necesitás vender <strong>${n(u, 0)} unidades por mes</strong> (${x.fmt(u * v.precio, 'dinero')}) para no perder. Desde la unidad ${n(u + 1, 0)}, ganás.`] };
    },
    claves: [/punto de equilibrio|cuanto tengo que vender/]
  });

  R({
    id: 'descuentos-sucesivos', titulo: 'Calculadora de descuentos sucesivos',
    corto: '20 % + 10 % no es 30 %: el descuento real.',
    desc: 'Cuando se aplican dos descuentos uno sobre otro, el total es menor que la suma. Calculá el precio final y el descuento real.',
    ayuda: 'Precio final = precio × (1 − d1) × (1 − d2) × (1 − d3).',
    campos: [{ id: 'precio', label: 'Precio', tipo: 'dinero', valor: 100000 }, { id: 'd1', label: 'Primer descuento', tipo: 'pct', valor: 20 }, { id: 'd2', label: 'Segundo descuento', tipo: 'pct', valor: 10 }, { id: 'd3', label: 'Tercer descuento', tipo: 'pct', valor: 0 }],
    calcular(v, x) {
      if (!(v.precio > 0)) return { error: 'Ingresá el precio.' };
      const f = (1 - (v.d1 || 0) / 100) * (1 - (v.d2 || 0) / 100) * (1 - (v.d3 || 0) / 100), fin = v.precio * f;
      return { principal: { l: 'Precio final', v: fin }, filas: [{ l: 'Descuento real total', v: (1 - f) * 100, f: 'pct' }, { l: 'Ahorro', v: v.precio - fin }],
        explicacion: [`Los descuentos encadenados equivalen a un <strong>${n((1 - f) * 100)} %</strong>, no al ${n((v.d1 || 0) + (v.d2 || 0) + (v.d3 || 0))} % que da sumarlos.`] };
    },
    claves: [/descuentos? sucesivos|doble descuento/], prioridad: 2
  });

  R({
    id: 'comision-ventas', titulo: 'Calculadora de comisión por ventas',
    corto: 'Cuánto cobrás de comisión según lo que vendés.',
    desc: 'Calculá tu comisión con un porcentaje fijo o con un porcentaje extra al superar un objetivo.',
    ayuda: 'Comisión = ventas × % base, más el % extra sobre lo que supere el objetivo.',
    campos: [{ id: 'ventas', label: 'Ventas del período', tipo: 'dinero', valor: 5000000 }, { id: 'base', label: 'Comisión base', tipo: 'pct', valor: 5 }, { id: 'obj', label: 'Objetivo (0 si no hay)', tipo: 'dinero', valor: 4000000 }, { id: 'extra', label: 'Comisión extra sobre lo que supere el objetivo', tipo: 'pct', valor: 3 }],
    calcular(v, x) {
      if (!(v.ventas >= 0)) return { error: 'Ingresá tus ventas.' };
      const b = v.ventas * v.base / 100, e = v.obj > 0 && v.ventas > v.obj ? (v.ventas - v.obj) * (v.extra || 0) / 100 : 0;
      return { principal: { l: 'Comisión total', v: b + e }, filas: [{ l: 'Comisión base', v: b }, { l: 'Extra por superar el objetivo', v: e }],
        explicacion: [`Por vender ${x.fmt(v.ventas, 'dinero')} cobrás <strong>${x.fmt(b + e, 'dinero')}</strong>${e ? `, de los cuales ${x.fmt(e, 'dinero')} son por superar el objetivo` : ''}.`] };
    },
    claves: [/comision/]
  });

  R({
    id: 'tarifa-freelance', titulo: 'Calculadora de tarifa por hora para freelancers',
    corto: 'Cuánto cobrar por hora para ganar lo que necesitás.',
    desc: 'Partiendo de lo que querés ganar por mes, tus gastos e impuestos, calculá la tarifa mínima por hora.',
    ayuda: 'Tarifa = (ingreso deseado + gastos) ÷ (1 − impuestos) ÷ horas facturables. Solo una parte de tus horas es facturable: el resto es administración, ventas y aprendizaje.',
    campos: [{ id: 'deseado', label: 'Ingreso neto que querés por mes', tipo: 'dinero', valor: 1500000 }, { id: 'gastos', label: 'Gastos del trabajo por mes', tipo: 'dinero', valor: 200000 }, { id: 'imp', label: 'Impuestos y aportes', tipo: 'pct', valor: 15 }, { id: 'horas', label: 'Horas facturables por mes', tipo: 'num', valor: 100 }],
    calcular(v, x) {
      if (!(v.horas > 0 && v.imp < 100)) return { error: 'Completá las horas facturables.' };
      const bruto = (v.deseado + (v.gastos || 0)) / (1 - v.imp / 100), t = bruto / v.horas;
      return { principal: { l: 'Tarifa mínima por hora', v: t }, filas: [{ l: 'Facturación mensual necesaria', v: bruto }, { l: 'Por día de 8 horas facturables', v: t * 8 }],
        explicacion: [`Para quedarte con ${x.fmt(v.deseado, 'dinero')} por mes tenés que facturar ${x.fmt(bruto, 'dinero')}, o sea cobrar al menos <strong>${x.fmt(t, 'dinero')} por hora</strong>.`] };
    },
    claves: [/freelanc|cuanto cobrar|tarifa/]
  });

  R({
    id: 'recargo-tarjeta', titulo: 'Calculadora de recargo por cobro con tarjeta',
    corto: 'Cuánto cobrar para recibir el neto que querés.',
    desc: 'Si la plataforma de cobro o la tarjeta te descuenta un porcentaje, calculá cuánto cobrar para que te quede el monto que buscás.',
    ayuda: 'Precio a cobrar = neto deseado ÷ (1 − comisión × (1 + IVA sobre la comisión)). Ojo: sumar el porcentaje al precio no alcanza.',
    campos: [{ id: 'neto', label: 'Lo que querés recibir', tipo: 'dinero', valor: 100000 }, { id: 'com', label: 'Comisión de la plataforma', tipo: 'pct', valor: 6 }, { id: 'iva', label: 'IVA sobre la comisión', tipo: 'pct', valor: 21 }],
    calcular(v, x) {
      const c = v.com / 100 * (1 + (v.iva || 0) / 100);
      if (!(v.neto > 0) || c >= 1) return { error: 'Revisá los datos.' };
      const p = v.neto / (1 - c);
      return { principal: { l: 'Precio a cobrar', v: p }, filas: [{ l: 'Te descuentan', v: p - v.neto }, { l: 'Recargo a aplicar', v: (p / v.neto - 1) * 100, f: 'pct' }],
        explicacion: [`Para recibir ${x.fmt(v.neto, 'dinero')} limpios tenés que cobrar <strong>${x.fmt(p, 'dinero')}</strong>, un recargo del ${n((p / v.neto - 1) * 100)} %.`] };
    },
    claves: [/recargo|mercado ?pago|cobrar con tarjeta|posnet/], prioridad: 3
  });

  R({
    id: 'costo-unitario', titulo: 'Calculadora de costo por unidad',
    corto: 'Cuánto te cuesta realmente cada unidad que producís.',
    desc: 'Sumá materiales, mano de obra y una parte de los gastos fijos para saber el costo real de cada producto.',
    ayuda: 'Costo unitario = (materiales + mano de obra + gastos fijos) ÷ unidades producidas.',
    campos: [{ id: 'mat', label: 'Materiales del lote', tipo: 'dinero', valor: 300000 }, { id: 'mo', label: 'Mano de obra del lote', tipo: 'dinero', valor: 200000 }, { id: 'fijos', label: 'Gastos fijos asignados', tipo: 'dinero', valor: 100000 }, { id: 'u', label: 'Unidades producidas', tipo: 'num', valor: 120 }],
    calcular(v, x) {
      if (!(v.u > 0)) return { error: 'Ingresá las unidades.' };
      const t = (v.mat || 0) + (v.mo || 0) + (v.fijos || 0);
      return { principal: { l: 'Costo por unidad', v: t / v.u }, filas: [{ l: 'Costo total del lote', v: t }],
        barra: [{ l: 'Materiales', v: v.mat || 0, c: '#4fc1c6' }, { l: 'Mano de obra', v: v.mo || 0, c: '#f7e463' }, { l: 'Fijos', v: v.fijos || 0, c: '#e8452c' }],
        explicacion: [`Cada unidad te cuesta <strong>${x.fmt(t / v.u, 'dinero')}</strong>. Vender por debajo de eso es perder plata, aunque entre efectivo.`] };
    },
    claves: [/costo por unidad|costo unitario/]
  });

  R({
    id: 'ganancia-por-venta', titulo: 'Cuánto te queda de cada venta',
    corto: 'Precio menos costo, comisiones, envío e impuestos.',
    desc: 'Ideal para vender online: descontá del precio el costo del producto, la comisión de la plataforma, el envío y los impuestos, y mirá la ganancia real.',
    ayuda: 'Ganancia = precio − costo − precio × comisión − envío − precio × impuestos.',
    campos: [{ id: 'precio', label: 'Precio de venta', tipo: 'dinero', valor: 25000 }, { id: 'costo', label: 'Costo del producto', tipo: 'dinero', valor: 12000 }, { id: 'com', label: 'Comisión de la plataforma', tipo: 'pct', valor: 13 }, { id: 'envio', label: 'Envío a tu cargo', tipo: 'dinero', valor: 2000 }, { id: 'imp', label: 'Impuestos sobre la venta', tipo: 'pct', valor: 3 }],
    calcular(v, x) {
      if (!(v.precio > 0)) return { error: 'Ingresá el precio.' };
      const com = v.precio * (v.com || 0) / 100, imp = v.precio * (v.imp || 0) / 100, g = v.precio - (v.costo || 0) - com - (v.envio || 0) - imp;
      return { principal: { l: 'Ganancia real por venta', v: g }, filas: [{ l: 'Comisión', v: -com }, { l: 'Impuestos', v: -imp }, { l: 'Margen real', v: g / v.precio * 100, f: 'pct' }],
        barra: [{ l: 'Ganancia', v: Math.max(0, g), c: '#4fc1c6' }, { l: 'Costo', v: v.costo || 0, c: '#8c9bff' }, { l: 'Comisión, envío e impuestos', v: com + imp + (v.envio || 0), c: '#e8452c' }],
        explicacion: [g > 0 ? `De cada venta de ${x.fmt(v.precio, 'dinero')} te quedan <strong>${x.fmt(g, 'dinero')}</strong> (${n(g / v.precio * 100)} %).` : `<strong>Estás perdiendo ${x.fmt(-g, 'dinero')} por venta.</strong> Subí el precio o bajá costos.`] };
    },
    claves: [/vender online|cuanto me queda.*venta|mercado ?libre/], prioridad: 3
  });

  R({
    id: 'roas', titulo: 'Calculadora de ROAS y costo por venta',
    corto: 'Si tu publicidad paga o pierde plata.',
    desc: 'Medí el retorno de tu inversión en publicidad (ROAS) y el costo de conseguir cada venta.',
    ayuda: 'ROAS = ventas generadas ÷ gasto en publicidad. Costo por venta = gasto ÷ cantidad de ventas. Para no perder, la ganancia por venta tiene que superar el costo por venta.',
    campos: [{ id: 'gasto', label: 'Gasto en publicidad', tipo: 'dinero', valor: 200000 }, { id: 'ventas', label: 'Ventas generadas', tipo: 'dinero', valor: 900000 }, { id: 'cant', label: 'Cantidad de ventas', tipo: 'num', valor: 30 }, { id: 'margen', label: 'Tu margen de ganancia', tipo: 'pct', valor: 35 }],
    calcular(v, x) {
      if (!(v.gasto > 0)) return { error: 'Ingresá el gasto.' };
      const roas = v.ventas / v.gasto, cpa = v.cant > 0 ? v.gasto / v.cant : 0, gan = v.ventas * v.margen / 100 - v.gasto;
      return { principal: { l: 'ROAS', v: roas, f: 'num', u: 'x' }, filas: [{ l: 'Costo por venta', v: cpa }, { l: 'Ganancia después de la publicidad', v: gan }, { l: 'ROAS mínimo para no perder', v: 100 / v.margen, f: 'num', u: 'x' }],
        explicacion: [`Por cada 1 que pusiste en publicidad entraron ${n(roas)} en ventas. ${gan >= 0 ? `Con tu margen, la campaña <strong>deja ${x.fmt(gan, 'dinero')}</strong>.` : `Con tu margen, la campaña <strong>pierde ${x.fmt(-gan, 'dinero')}</strong>: necesitás un ROAS de al menos ${n(100 / v.margen)}.`}`] };
    },
    claves: [/roas|publicidad|anuncios/]
  });

  R({
    id: 'tasa-conversion', titulo: 'Calculadora de tasa de conversión',
    corto: 'Qué porcentaje de visitas termina en venta.',
    desc: 'Calculá tu tasa de conversión y cuántas visitas necesitás para llegar a un objetivo de ventas.',
    ayuda: 'Tasa de conversión = ventas ÷ visitas.',
    campos: [{ id: 'visitas', label: 'Visitas o consultas', tipo: 'num', valor: 2000 }, { id: 'ventas', label: 'Ventas', tipo: 'num', valor: 40 }, { id: 'obj', label: 'Objetivo de ventas', tipo: 'num', valor: 60 }],
    calcular(v) {
      if (!(v.visitas > 0)) return { error: 'Ingresá las visitas.' };
      const t = v.ventas / v.visitas;
      return { principal: { l: 'Tasa de conversión', v: t * 100, f: 'pct' }, filas: t > 0 ? [{ l: 'Visitas necesarias para el objetivo', v: Math.ceil(v.obj / t), f: 'entero' }] : [],
        explicacion: [`De cada 100 visitas, ${n(t * 100)} compran.${t > 0 ? ` Para llegar a ${v.obj} ventas necesitás unas ${n(Math.ceil(v.obj / t), 0)} visitas, o mejorar la conversión.` : ''}`] };
    },
    claves: [/conversion/]
  });

  R({
    id: 'crecimiento-ventas', titulo: 'Calculadora de crecimiento de ventas',
    corto: 'Cuánto crecieron tus ventas, en nominal y en real.',
    desc: 'Compará las ventas de dos períodos y descontá la inflación para saber si creciste de verdad.',
    ayuda: 'Crecimiento real = (ventas nuevas ÷ ventas anteriores) ÷ (1 + inflación) − 1.',
    campos: [{ id: 'antes', label: 'Ventas del período anterior', tipo: 'dinero', valor: 3000000 }, { id: 'ahora', label: 'Ventas del período actual', tipo: 'dinero', valor: 3900000 }, { id: 'inf', label: 'Inflación entre ambos períodos', tipo: 'pct', valor: 20 }],
    calcular(v) {
      if (!(v.antes > 0)) return { error: 'Ingresá las ventas anteriores.' };
      const nom = (v.ahora / v.antes - 1) * 100, real = (v.ahora / v.antes / (1 + (v.inf || 0) / 100) - 1) * 100;
      return { principal: { l: 'Crecimiento real', v: real, f: 'pct' }, filas: [{ l: 'Crecimiento nominal', v: nom, f: 'pct' }],
        explicacion: [`Las ventas crecieron ${n(nom)} %, pero descontando la inflación el crecimiento real es <strong>${n(real)} %</strong>.${real < 0 ? ' Facturás más, pero vendés menos unidades de lo que creés.' : ''}`] };
    },
    claves: [/crecimiento de ventas|crecieron las ventas/]
  });
})();
