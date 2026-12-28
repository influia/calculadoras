/* México: calculadoras que cambian según el estado */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.mx.util, Z = C.zonas.mx;
  const { $f, n, pos, entero, error, salida, R, din, pct, num, op } = U;
  const opciones = l => l.map(p => [p.id, p.nombre]);
  const buscar = (h, l) => (l.find(p => h.texto.includes(p.id.replace(/-/g, ' '))) || (/cdmx/.test(h.texto) ? { id: 'ciudad-de-mexico' } : /cancun/.test(h.texto) ? { id: 'quintana-roo' } : {})).id;
  const url = p => '../mx/estados.html#' + p.id;
  R({
    id: 'impuesto-nomina', cat: 'negocios', prioridad: 9, titulo: 'Impuesto sobre nómina por estado', tituloCorto: 'Impuesto sobre nómina', corto: 'Lo que paga la empresa en los 32 estados.',
    desc: 'Calcula el impuesto estatal sobre nóminas (ISN) que paga el patrón en cada estado de México y compara los 32.',
    fuentes: Z.FUENTES.isn, ayuda: 'Se aplica la tasa del estado al total de sueldos y prestaciones. Lo paga la empresa: no se descuenta al trabajador. Son las tasas generales de 2026 (Aguascalientes, 2.95% desde 2027). Algunos estados tienen sobretasas, partes exentas o estímulos por generar empleo que no están incluidos.',
    campos: [op('estado', 'Estado', 'ciudad-de-mexico', opciones(Z.lista)), num('e', 'Empleados', 5), din('s', 'Sueldo mensual promedio', 14000)],
    calcular(v) {
      const p = Z.por[v.estado], b = entero(v.e) * pos(v.s); if (!b) return error('Completa empleados y sueldo.');
      const x = b * p.isn / 100;
      return salida('Impuesto al mes', x, [['Nómina mensual', b], ['Tasa', p.isn, 'pct'], ['Al año, sin aguinaldo', x * 12], ['Por empleado al mes', x / entero(v.e)]], [`En ${p.nombre} pagas <strong>${$f(x)}</strong> al mes.`, p.isnNota || ''], { ranking: { titulo: 'La misma nómina en cada estado', filas: Z.lista.map(q => ({ id: q.id, l: q.nombre, v: b * q.isn / 100, url: url(q) })), actual: p.id } });
    },
    claves: [/impuesto.*nomina|\bisn\b/], desdeTexto: h => ({ estado: buscar(h, Z.lista), s: h.montos[0] })
  });

  const H = Z.lista.filter(p => p.hos != null);
  R({
    id: 'impuesto-hospedaje', cat: 'impuestos', prioridad: 9, titulo: 'Impuesto sobre hospedaje por estado', tituloCorto: 'Impuesto sobre hospedaje', corto: 'Cuánto suma a tu hotel o Airbnb.',
    desc: 'Calcula el impuesto estatal sobre hospedaje y el IVA de un hotel o Airbnb en los estados donde la tasa está confirmada.',
    fuentes: Z.FUENTES.hos, ayuda: `Se aplica sobre el precio sin IVA y se suma al 16% de IVA. Solo están los ${H.length} estados donde dos fuentes coinciden en la tasa. Los otros también suelen cobrarlo: revisa la ley de hacienda local. Algunos municipios agregan un derecho ambiental o de saneamiento.`,
    campos: [op('estado', 'Estado', 'quintana-roo', opciones(H)), din('p', 'Precio por noche, sin impuestos', 1500), num('k', 'Noches', 4), op('c', 'Reservas en', 'h', [['h', 'Hotel'], ['a', 'Airbnb u otra plataforma']])],
    calcular(v) {
      const p = Z.por[v.estado], b = pos(v.p) * entero(v.k); if (!b) return error('Completa precio y noches.');
      const tasa = q => v.c === 'a' && q.plat ? q.plat : q.hos, t = tasa(p), x = b * t / 100;
      return salida('Impuesto sobre hospedaje', x, [['Hospedaje', b], ['Tasa', t, 'pct'], ['IVA (16%)', b * 0.16], ['Total que pagas', b + x + b * 0.16]], `En ${p.nombre} tu estancia de ${$f(b)} termina en <strong>${$f(b * 1.16 + x)}</strong>.`, { ranking: { titulo: 'La misma estancia en otros estados', filas: H.map(q => ({ id: q.id, l: q.nombre, v: b * tasa(q) / 100, url: url(q) })), actual: p.id } });
    },
    claves: [/hospedaje|hotel/], desdeTexto: h => ({ estado: buscar(h, H), p: h.montos[0] })
  });
})();
