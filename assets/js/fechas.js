/* Fechas y tiempo: sirven en cualquier país. */
(function () {
  'use strict';
  const C = window.Calc;
  const n = (x, d = 0) => x.toLocaleString('es', { maximumFractionDigits: d });
  const R = d => C.registrar(Object.assign({ pais: 'general', cat: 'fechas' }, d));
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const hoy = () => iso(new Date());
  const fecha = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const larga = d => d.toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const diasEntre = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  const enUnAnio = () => { const d = new Date(); d.setFullYear(d.getFullYear() + 1); return iso(d); };

  R({
    id: 'edad', titulo: 'Calculadora de edad',
    corto: 'Tu edad exacta en años, meses y días.',
    desc: 'Ingresá tu fecha de nacimiento y calculamos tu edad exacta, cuántos días viviste y cuánto falta para tu próximo cumpleaños.',
    campos: [{ id: 'nac', label: 'Fecha de nacimiento', tipo: 'fecha', valor: '1990-05-15' }, { id: 'ref', label: 'Calcular al día', tipo: 'fecha', valor: hoy() }],
    calcular(v) {
      const a = fecha(v.nac), b = fecha(v.ref) || new Date();
      if (!a || b < a) return { error: 'Revisá las fechas.' };
      let y = b.getFullYear() - a.getFullYear(), m = b.getMonth() - a.getMonth(), d = b.getDate() - a.getDate();
      if (d < 0) { m--; d += new Date(b.getFullYear(), b.getMonth(), 0).getDate(); }
      if (m < 0) { y--; m += 12; }
      let prox = new Date(b.getFullYear(), a.getMonth(), a.getDate()); if (prox < b) prox.setFullYear(prox.getFullYear() + 1);
      return { principal: { l: 'Tu edad', v: `${y} años, ${m} meses y ${d} días`, f: 'texto' }, filas: [{ l: 'Días vividos', v: diasEntre(a, b), f: 'entero' }, { l: 'Días para tu próximo cumpleaños', v: diasEntre(b, prox), f: 'entero' }, { l: 'Naciste un', v: a.toLocaleDateString('es', { weekday: 'long' }), f: 'texto' }] };
    },
    claves: [/edad|cuantos anos tengo/]
  });

  R({
    id: 'dias-entre-fechas', titulo: 'Días entre dos fechas',
    corto: 'Cuántos días, semanas y meses hay entre dos fechas.',
    desc: 'Contá los días que hay entre dos fechas, o cuántos faltan para un evento.',
    ayuda: 'No se cuenta el día de inicio. Si querés incluir ambos días, sumá uno.',
    campos: [{ id: 'a', label: 'Desde', tipo: 'fecha', valor: hoy() }, { id: 'b', label: 'Hasta', tipo: 'fecha', valor: enUnAnio() }],
    calcular(v) {
      const a = fecha(v.a), b = fecha(v.b); if (!a || !b) return { error: 'Elegí las dos fechas.' };
      const d = diasEntre(a, b);
      return { principal: { l: 'Días', v: Math.abs(d), f: 'entero', u: 'días' }, filas: [{ l: 'Semanas', v: Math.abs(d) / 7, f: 'num' }, { l: 'Meses (aprox.)', v: Math.abs(d) / 30.4375, f: 'num' }, { l: 'Horas', v: Math.abs(d) * 24, f: 'entero' }] };
    },
    claves: [/dias entre|cuantos dias faltan|cuenta regresiva/]
  });

  R({
    id: 'sumar-dias', titulo: 'Sumar o restar días a una fecha',
    corto: 'Qué fecha será dentro de X días.',
    desc: 'Sumá o restá días, semanas o meses a una fecha. Útil para plazos, vencimientos y vacaciones.',
    campos: [{ id: 'a', label: 'Fecha', tipo: 'fecha', valor: hoy() }, { id: 'k', label: 'Cantidad', tipo: 'num', valor: 90 }, { id: 'u', label: 'Unidad', tipo: 'opciones', valor: 'd', opciones: [['d', 'Días'], ['s', 'Semanas'], ['m', 'Meses'], ['a', 'Años']] }, { id: 'op', label: 'Operación', tipo: 'opciones', valor: 1, opciones: [[1, 'Sumar'], [-1, 'Restar']] }],
    calcular(v) {
      const d = fecha(v.a); if (!d || !isFinite(v.k)) return { error: 'Completá la fecha y la cantidad.' };
      const k = v.k * v.op;
      if (v.u === 'd') d.setDate(d.getDate() + k); else if (v.u === 's') d.setDate(d.getDate() + 7 * k); else if (v.u === 'm') d.setMonth(d.getMonth() + k); else d.setFullYear(d.getFullYear() + k);
      return { principal: { l: 'Fecha resultante', v: larga(d), f: 'texto' } };
    },
    claves: [/sumar dias|dentro de \d+ dias|restar dias/]
  });

  R({
    id: 'dias-habiles', titulo: 'Calculadora de días hábiles',
    corto: 'Días de lunes a viernes entre dos fechas.',
    desc: 'Contá los días hábiles (lunes a viernes) entre dos fechas y restá los feriados que caigan en ese período.',
    ayuda: 'Contamos de lunes a viernes, incluyendo ambas fechas. Los feriados cambian por país y año: ingresá cuántos caen en días de semana.',
    campos: [{ id: 'a', label: 'Desde', tipo: 'fecha', valor: hoy() }, { id: 'b', label: 'Hasta', tipo: 'fecha', valor: enUnAnio() }, { id: 'fer', label: 'Feriados en días de semana', tipo: 'num', valor: 0 }],
    calcular(v) {
      const a = fecha(v.a), b = fecha(v.b); if (!a || !b || b < a) return { error: 'Revisá las fechas.' };
      let k = 0; for (const d = new Date(a); d <= b; d.setDate(d.getDate() + 1)) if (d.getDay() % 6) k++;
      const tot = diasEntre(a, b) + 1;
      return { principal: { l: 'Días hábiles', v: Math.max(0, k - (v.fer || 0)), f: 'entero', u: 'días' }, filas: [{ l: 'Días corridos', v: tot, f: 'entero' }, { l: 'Fines de semana', v: tot - k, f: 'entero' }] };
    },
    claves: [/dias habiles/]
  });

  R({
    id: 'dia-de-la-semana', titulo: '¿Qué día de la semana fue o será?',
    corto: 'El día de la semana de cualquier fecha.',
    desc: 'Elegí cualquier fecha, pasada o futura, y te decimos qué día de la semana es y qué número de semana del año.',
    campos: [{ id: 'a', label: 'Fecha', tipo: 'fecha', valor: '2000-01-01' }],
    calcular(v) {
      const d = fecha(v.a); if (!d) return { error: 'Elegí una fecha.' };
      const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
      const sem = Math.ceil(((t - Date.UTC(t.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7);
      return { principal: { l: 'Fue o será un', v: d.toLocaleDateString('es', { weekday: 'long' }), f: 'texto' }, filas: [{ l: 'Fecha completa', v: larga(d), f: 'texto' }, { l: 'Semana del año (ISO)', v: sem, f: 'entero' }, { l: 'Día del año', v: diasEntre(new Date(d.getFullYear(), 0, 1), d) + 1, f: 'entero' }] };
    },
    claves: [/que dia (fue|cae|sera)|dia de la semana/]
  });

  R({
    id: 'horas-trabajadas', titulo: 'Calculadora de horas trabajadas',
    corto: 'Horas entre la entrada y la salida, descontando el descanso.',
    desc: 'Calculá cuántas horas trabajaste en el día y en la semana a partir de la hora de entrada, la de salida y el descanso.',
    ayuda: 'Si la salida es antes que la entrada, se entiende que terminaste al día siguiente (turno noche).',
    campos: [{ id: 'e', label: 'Entrada', tipo: 'hora', valor: '09:00' }, { id: 's', label: 'Salida', tipo: 'hora', valor: '18:00' }, { id: 'desc', label: 'Descanso', tipo: 'num', u: 'minutos', valor: 60 }, { id: 'dias', label: 'Días por semana', tipo: 'num', valor: 5 }, { id: 'pago', label: 'Pago por hora (opcional)', tipo: 'dinero', valor: 0 }],
    calcular(v, x) {
      const p = s => { const m = /^(\d{2}):(\d{2})$/.exec(s || ''); return m ? +m[1] * 60 + +m[2] : null; };
      const a = p(v.e), b = p(v.s); if (a == null || b == null) return { error: 'Completá entrada y salida.' };
      const min = ((b - a + 1440) % 1440) - (v.desc || 0); if (min <= 0) return { error: 'El descanso es más largo que la jornada.' };
      const hh = m => `${Math.floor(m / 60)} h ${String(Math.round(m % 60)).padStart(2, '0')} min`;
      const filas = [{ l: 'En decimal', v: min / 60, f: 'num', u: 'h' }, { l: `Por semana (${v.dias || 0} días)`, v: hh(min * (v.dias || 0)), f: 'texto' }];
      if (v.pago > 0) filas.push({ l: 'Ganancia por día', v: min / 60 * v.pago, f: 'dinero' }, { l: 'Ganancia por semana', v: min / 60 * v.pago * (v.dias || 0), f: 'dinero' });
      return { principal: { l: 'Horas trabajadas en el día', v: hh(min), f: 'texto' }, filas };
    },
    claves: [/horas trabajadas|entrada y salida/]
  });

  R({
    id: 'anio-bisiesto', titulo: '¿Es año bisiesto?',
    corto: 'Si un año tiene 29 de febrero.',
    desc: 'Comprobá si un año es bisiesto y cuáles son los próximos.',
    ayuda: 'Un año es bisiesto si es divisible por 4, salvo los divisibles por 100 que no lo son por 400 (1900 no fue bisiesto, 2000 sí).',
    campos: [{ id: 'a', label: 'Año', tipo: 'num', valor: new Date().getFullYear() }],
    calcular(v) {
      const b = y => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0, y = Math.round(v.a);
      if (!isFinite(y)) return { error: 'Ingresá un año.' };
      const prox = []; for (let k = y + 1; prox.length < 3; k++) if (b(k)) prox.push(k);
      return { principal: { l: `¿${y} es bisiesto?`, v: b(y) ? 'Sí, tiene 366 días' : 'No, tiene 365 días', f: 'texto' }, filas: [{ l: 'Próximos bisiestos', v: prox.join(', '), f: 'texto' }] };
    },
    claves: [/bisiesto/]
  });

  R({
    id: 'semanas-y-meses', titulo: 'Conversor de días, semanas, meses y años',
    corto: 'Pasá una cantidad de tiempo a otras unidades.',
    desc: 'Convertí entre segundos, minutos, horas, días, semanas, meses y años.',
    ayuda: 'Usamos años de 365,25 días y meses de 30,44 días (promedio).',
    campos: [{ id: 'k', label: 'Cantidad', tipo: 'num', valor: 1000 }, { id: 'u', label: 'Unidad', tipo: 'opciones', valor: 86400, opciones: [[1, 'Segundos'], [60, 'Minutos'], [3600, 'Horas'], [86400, 'Días'], [604800, 'Semanas'], [2629800, 'Meses'], [31557600, 'Años']] }],
    calcular(v) {
      if (!isFinite(v.k)) return { error: 'Ingresá una cantidad.' };
      const s = v.k * v.u, U = [['Segundos', 1], ['Minutos', 60], ['Horas', 3600], ['Días', 86400], ['Semanas', 604800], ['Meses', 2629800], ['Años', 31557600]];
      return { principal: { l: 'En días', v: s / 86400, f: 'num', u: 'días' }, filas: U.map(([l, f]) => ({ l, v: s / f, f: 'num' })) };
    },
    claves: [/cuantas semanas|cuantos meses son|cuantas horas son/]
  });
})();
