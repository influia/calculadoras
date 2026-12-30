/* Venezuela: IVSS, pensión, reposos y maternidad */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.ve.util;
  const { $f, us, n, D, F, entero, pos, cotiza, parse, mas, masMeses, dias, fecha, tiempo, error, salida, R, din, pct, dt, num, op, siNo, dol, sal, tasa, primero } = U;
  const J = d => R(Object.assign({ cat: 'jubilacion' }, d));
  const F_IVSS = { t: 'IVSS', url: 'http://www.ivss.gov.ve/' };
  const SEXO = op('g', 'Sexo', 'm', [['m', 'Mujer'], ['h', 'Hombre']]);

  J({
    id: 'edad-pension', prioridad: 1, titulo: 'Cuándo me puedo pensionar por el IVSS', tituloCorto: 'Edad para pensionarte', corto: 'Edad y 750 semanas.',
    desc: 'Calcula cuándo cumples la edad y las semanas para la pensión de vejez del IVSS.',
    fuentes: [F_IVSS, F.nomina], ayuda: 'Se piden 750 semanas cotizadas, y 55 años las mujeres o 60 los hombres. Hay que cumplir las dos cosas. Si tienes la edad pero te faltan semanas, puedes seguir cotizando como trabajador independiente.',
    campos: [dt('d', 'Fecha de nacimiento', '1974-06-10'), SEXO, num('s', 'Semanas cotizadas', 610, 'semanas', 'Aparecen en tu cuenta individual, en la página del IVSS.'), siNo('c', '¿Sigues cotizando?', 'si'), dt('h', 'Fecha de la consulta', '2026-12-30')],
    calcular(v) { const d = parse(v.d), h = parse(v.h); if (!d || !h) return error('Completa las fechas.'); const e = masMeses(d, (v.g === 'm' ? 55 : 60) * 12), f = Math.max(0, 750 - entero(v.s)), s = f && v.c === 'si' ? mas(h, f * 7) : f ? null : h; if (!s) return salida('Te faltan', f, [['Cumples la edad el', fecha(e), 'texto']], 'Si no sigues cotizando no llegas a las 750 semanas. Puedes inscribirte como trabajador independiente.', { f: 'num', u: 'semanas' }); const x = e > s ? e : s, m = Math.max(0, dias(h, x) / 30.4375); return salida('Puedes pedirla desde', x <= h ? 'Ahora' : fecha(x), [['Cumples la edad el', fecha(e), 'texto'], ['Semanas que te faltan', f, 'num'], ['Llegas a 750 semanas', f ? fecha(s) : 'Ya las tienes', 'texto']], x <= h ? 'Ya cumples las dos condiciones. Inicia el trámite en el IVSS.' : `Te faltan cerca de <strong>${tiempo(m)}</strong>.`, { f: 'texto' }); },
    claves: [/cuando.*(pension|jubil)|edad.*(pension|jubil)/], desdeTexto: h => ({ g: /hombre/.test(h.texto) ? 'h' : undefined })
  });

  J({
    id: 'pension-ivss', prioridad: 2, titulo: 'Cuánto es la pensión del IVSS', tituloCorto: 'Pensión del IVSS', corto: 'El salario mínimo más el bono.',
    desc: 'Mira cuánto suman la pensión del seguro social y el bono, en bolívares y en dólares, y qué parte de la comida cubre.',
    fuentes: [F.minimo, F.canasta], ayuda: `La pensión es igual al salario mínimo, ${$f(D.pension)}, para todos, sin importar cuánto cotizaste. A eso se suma un bono por el Sistema Patria, cercano a US$${D.bonoPension} por mes a fines de 2026. El bono lo decide el Gobierno y puede cambiar.`,
    campos: [num('k', 'Pensiones en tu casa', 1), dol('o', 'Bono por mes', D.bonoPension), dol('y', 'Otra ayuda por mes, como remesas', 0), tasa()],
    calcular(v) { const k = entero(v.k); if (!(k && v.b > 0)) return error('Completa los datos.'); const t = (D.pension + pos(v.o) * v.b) * k + pos(v.y) * v.b; return salida('Entra por mes', t, [['Pensiones', D.pension * k], ['Bonos', pos(v.o) * v.b * k], v.y > 0 && ['Otra ayuda', v.y * v.b], ['En dólares', us(t / v.b), 'texto'], ['Parte de la canasta alimentaria', t / v.b / D.canasta * 100, 'pct']], `La pensión sola vale <strong>${us(D.pension / v.b)}</strong>. Casi todo lo que entra es el bono.`); },
    claves: [/pension(?!.*alimenta)|ivss/], desdeTexto: () => ({})
  });

  J({
    id: 'semanas-cotizadas', prioridad: 3, titulo: 'Semanas cotizadas: cuántas tienes', tituloCorto: 'Semanas cotizadas', corto: 'Según tus años de trabajo.',
    desc: 'Estima tus semanas cotizadas al IVSS con los años que trabajaste y cuánto falta para 750.',
    fuentes: [F_IVSS], ayuda: 'Un año de trabajo con cotización suma 52 semanas. 750 semanas son 14 años y 5 meses. Es un estimado: lo que vale es tu cuenta individual en el IVSS, que a veces no tiene todo porque alguna empresa no pagó. Guarda tus recibos y constancias 14-02 y 14-100.',
    campos: [num('y', 'Años trabajados con seguro', 9, 'años'), num('m', 'Meses extra', 4, 'meses'), num('x', 'Semanas que no aparecen en tu cuenta', 0, 'semanas')],
    calcular(v) { const s = Math.max(0, Math.round((pos(v.y) * 12 + pos(v.m)) * 52 / 12) - entero(v.x)), f = Math.max(0, 750 - s); return salida('Semanas cotizadas', s, [['Faltan para 750', f, 'num', 'semanas'], ['En tiempo', f ? tiempo(f / 52 * 12) : 'Ya llegaste', 'texto'], ['Avance', Math.min(100, s / 7.5), 'pct']], f ? `Te faltan <strong>${f} semanas</strong> de cotización.` : 'Ya tienes las semanas: falta cumplir la edad.', { f: 'num', u: 'semanas' }); },
    claves: [/semanas? cotizad|cotizacion/], desdeTexto: h => ({ y: h.anios })
  });

  J({
    id: 'aportes-nomina', prioridad: 5, titulo: 'Aportes de nómina: IVSS, FAOV, paro e INCES', tituloCorto: 'Aportes de nómina', corto: 'Lo del trabajador y lo de la empresa.',
    desc: 'Calcula las cotizaciones de un mes: lo que se descuenta al trabajador y lo que pone la empresa.',
    fuentes: [F.nomina, F.deloitte], ayuda: `La base semanal es el salario por 12 entre 52, y se multiplica por los lunes del mes. Seguro social: 4% el trabajador y 9%, 10% u 11% la empresa, con tope de ${$f(D.minimo * 5)}. Paro forzoso: 0,5% y 2%, con tope de ${$f(D.minimo * 10)}. FAOV: 1% y 2% del salario integral. INCES: 2% la empresa con 5 trabajadores o más.`,
    campos: [sal(), num('l', 'Lunes que tiene el mes', 4), op('r', 'Riesgo de la empresa', '9', [['9', 'Mínimo'], ['10', 'Medio'], ['11', 'Máximo']]), siNo('i', '¿Tiene 5 trabajadores o más?', 'si')],
    calcular(v) { if (!(v.sal > 0 && v.l > 0)) return error('Completa el salario y los lunes.'); const c = cotiza(v.sal, entero(v.l), U.integralDia(v.sal) * 30), p = c.patrono, s = p.sso * v.r / 100, i = v.i === 'si' ? p.inces : 0, t = s + p.rpe + p.faov + i; return salida('Aporte de la empresa', t, [['Seguro social', s], ['Paro forzoso', p.rpe], ['FAOV', p.faov], i && ['INCES', i], ['Se descuenta al trabajador', c.total]], `Entre los dos se pagan <strong>${$f(t + c.total)}</strong>. Aparte va la contribución de 9% para las pensiones.`); },
    claves: [/aportes?|inces|cotizaciones de nomina/], desdeTexto: h => ({ sal: primero(h) })
  });

  J({
    id: 'contribucion-pensiones', prioridad: 6, titulo: 'Contribución para las pensiones: el 9%', tituloCorto: 'Contribución de 9%', corto: 'Lo que paga la empresa por cada trabajador.',
    desc: 'Calcula la contribución especial de las empresas para proteger las pensiones, con su base mínima.',
    fuentes: [F.deloitte, F.nomina], ayuda: `La empresa privada paga cada mes 9% de todo lo que recibe el trabajador, salario y bonos. Por cada uno se calcula sobre el ingreso mínimo integral, US$${D.integral}, como mínimo. No se le descuenta al trabajador. Se declara al SENIAT.`,
    campos: [num('k', 'Trabajadores', 5), dol('m', 'Pago promedio por mes, con bonos', 300), tasa()],
    calcular(v) { const k = entero(v.k); if (!(k && v.b > 0)) return error('Completa los datos.'); const b = Math.max(D.integral, pos(v.m)), x = b * 0.09 * k * v.b; return salida('Contribución del mes', x, [['Base por trabajador', us(b), 'texto'], ['Por trabajador', x / k], ['En dólares', us(x / v.b), 'texto']], [`La empresa paga <strong>${$f(x)}</strong> este mes.`, v.m < D.integral ? 'Se usó la base mínima, porque el pago promedio es menor.' : '']); },
    claves: [/contribucion.*pension/], desdeTexto: () => ({})
  });

  J({
    id: 'reposo-medico', prioridad: 7, titulo: 'Reposo médico: quién te paga y cuánto', tituloCorto: 'Reposo médico', corto: 'Tres días la empresa y después el IVSS.',
    desc: 'Calcula lo que recibes durante un reposo: los primeros días los paga la empresa y el resto el seguro social.',
    fuentes: [F_IVSS, F.lottt], ayuda: `La empresa paga los tres primeros días. Desde el cuarto, el IVSS cubre 66,66% del salario por el que cotizas, hasta 52 semanas. Como ese salario tiene un tope de ${$f(D.minimo * 5)}, el pago del IVSS es muy pequeño. Muchas empresas completan la diferencia por contrato: pregunta. El cestaticket se sigue pagando.`,
    campos: [sal(), num('k', 'Días de reposo', 15, 'días'), siNo('c', '¿Tu empresa completa la diferencia?')],
    calcular(v) { const k = entero(v.k); if (!(v.sal > 0 && k)) return error('Completa el salario y los días.'); const d = v.sal / 30, a = d * Math.min(3, k), r = Math.max(0, k - 3), i = Math.min(v.sal, D.minimo * 5) / 30 * 0.6666 * r, e = v.c === 'si' ? d * r - i : 0; return salida('Recibes', a + i + e, [['Paga la empresa', a + e], ['Paga el IVSS', i], ['Tu salario normal de esos días', d * k], ['Dejas de recibir', Math.max(0, d * k - a - i - e)]], v.c === 'si' ? 'Si la empresa completa, no pierdes salario.' : `Por ${k} días de reposo recibes <strong>${$f(a + i)}</strong>.`); },
    claves: [/reposo|incapacidad|enferm/], desdeTexto: h => ({ sal: primero(h), k: h.dias })
  });

  J({
    id: 'paro-forzoso', prioridad: 8, titulo: 'Paro forzoso: cuánto te toca si pierdes el empleo', tituloCorto: 'Paro forzoso', corto: '60% del salario, hasta 5 meses.',
    desc: 'Calcula la prestación por perder el empleo y hasta qué día puedes pedirla.',
    fuentes: [F.nomina], ayuda: `Paga 60% del salario por el que cotizaste, hasta 5 meses. Hay que tener 12 meses cotizados en los últimos 24 y pedirla en los 60 días siguientes. Como la base tiene un tope de 10 salarios mínimos (${$f(D.minimo * 10)}), hoy el monto es muy bajo. No aplica si renunciaste.`,
    campos: [sal(), dt('f', 'Día en que perdiste el empleo', '2026-12-15'), num('m', 'Meses sin trabajo', 5, 'meses')],
    calcular(v) { const f = parse(v.f); if (!(v.sal > 0 && f)) return error('Completa el salario y la fecha.'); const x = Math.min(v.sal, D.minimo * 10) * 0.6, k = Math.min(5, entero(v.m)); return salida('Por mes', x, [['En total', x * k], ['Último día para pedirla', fecha(mas(f, 60)), 'texto']], `El monto es bajo, pero el trámite también deja constancia de tu cotización. Puedes pedirlo hasta el <strong>${fecha(mas(f, 60))}</strong>.`); },
    claves: [/paro forzoso|desemple/], desdeTexto: h => ({ sal: primero(h) })
  });

  J({
    id: 'permiso-maternidad', prioridad: 4, titulo: 'Permiso de maternidad: fechas de pre y postnatal', tituloCorto: 'Pre y postnatal', corto: '6 semanas antes y 20 después.',
    desc: 'Calcula cuándo empieza tu permiso prenatal, cuándo vuelves al trabajo y hasta cuándo no te pueden despedir.',
    fuentes: [F.lottt], ayuda: 'Son 6 semanas antes del parto y 20 después. Los días que no uses antes se suman después. El IVSS paga el permiso, y si no estás asegurada lo paga la empresa. El papá tiene 14 días continuos desde el nacimiento. Los dos tienen inamovilidad por 2 años.',
    campos: [dt('f', 'Fecha probable de parto', '2027-05-20'), num('w', 'Semanas que vas a tomar antes', 6, 'semanas')],
    calcular(v) { const f = parse(v.f); if (!f) return error('Escribe la fecha.'); const w = Math.min(6, pos(v.w)), a = mas(f, -Math.round(w * 7)), b = mas(f, Math.round((26 - w) * 7)); return salida('Vuelves al trabajo el', fecha(b), [['Empieza el prenatal', fecha(a), 'texto'], ['Permiso del papá, hasta', fecha(mas(f, 13)), 'texto'], ['Protección contra el despido, hasta', fecha(masMeses(f, 24)), 'texto']], `Tu permiso va del ${fecha(a)} al <strong>${fecha(mas(b, -1))}</strong>.`, { f: 'texto' }); },
    claves: [/maternidad|prenatal|postnatal|embaraz|parto/], desdeTexto: () => ({})
  });

  J({
    id: 'ahorro-retiro', prioridad: 9, titulo: 'Cuánto ahorrar para completar la pensión', tituloCorto: 'Ahorro para el retiro', corto: 'En dólares, con los años que faltan.',
    desc: 'Calcula cuánto apartar por mes, en dólares, para tener un ingreso extra cuando te retires.',
    fuentes: [], ayuda: 'Hace la cuenta en dólares, porque un ahorro en bolívares pierde valor muy rápido. Pon 0% de ganancia si los guardas en efectivo. No es una recomendación de inversión.',
    campos: [dol('q', 'Ingreso extra que quieres por mes', 200), num('y', 'Años que faltan para retirarte', 15, 'años'), num('z', 'Años que quieres que dure', 20, 'años'), pct('r', 'Ganancia por año', 3), dol('t', 'Ya tienes ahorrado', 0)],
    calcular(v) { const a = entero(v.y * 12), b = entero(v.z * 12), i = pos(v.r) / 1200; if (!(v.q > 0 && a && b)) return error('Completa los datos.'); const m = i ? v.q * (1 - Math.pow(1 + i, -b)) / i : v.q * b, f = Math.max(0, m - pos(v.t) * Math.pow(1 + i, a)), c = i ? f * i / (Math.pow(1 + i, a) - 1) : f / a; return salida('Aparta por mes', c, [['Ahorro que necesitas al retirarte', m, 'usd'], ['Pones en total', c * a + pos(v.t), 'usd']], `Con <strong>${us(c)}</strong> por mes tendrías ${us(v.q)} extra durante ${n(v.z)} años.`, { f: 'usd' }); },
    claves: [/ahorr.*(retiro|vejez|jubil)/], desdeTexto: h => ({ q: primero(h), y: h.anios })
  });
})();
