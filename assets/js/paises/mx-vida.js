/* México: luz, auto, renta, apoyos, RFC, CURP y fechas */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.mx.util;
  const { $f, n, D, F, neto, entero, pos, parse, mas, dias, fecha, festivos, error, salida, R, din, pct, dt, txt, num, op, siNo, COR } = U;
  const V = d => R(Object.assign({ cat: 'utiles' }, d)), H = d => R(Object.assign({ cat: 'hogar' }, d));
  const primero = h => h.montos[0];
  const FCFE = { t: 'Tarifas de CFE por kWh, diciembre de 2026', url: 'https://certificatuenergia.com/precio-kwh-cfe/' };
  const FRENTA = { t: 'Cuánto puede subir la renta en la CDMX en 2027', url: 'https://expansion.mx/finanzas-personales/2026/12/14/cuanto-puede-subir-renta-cdmx-2027' };
  const FBECAS = { t: 'Montos de las becas del Bienestar', url: 'https://mexicogob.com/aumento-becas-2027/' };
  const FCURP = { t: 'Instructivo para asignar la CURP (DOF)', url: 'https://dof.gob.mx/nota_detalle_popup.php?codigo=5526717' };
  const FRFC = { t: 'SAT: preinscripción en el RFC con CURP', url: 'https://www.sat.gob.mx/' };

  /* Límite mensual de consumo antes de pasar a tarifa DAC y kWh básicos e intermedios fuera de verano */
  const CFE = { '1': [250, 75, 65], '1A': [300, 75, 75], '1B': [400, 75, 100], '1C': [850, 75, 100], '1D': [1000, 75, 125], '1E': [2000, 75, 125], '1F': [2500, 75, 125] };
  const tarifas = Object.keys(CFE).map(k => [k, 'Tarifa ' + k]);

  H({
    id: 'recibo-luz-cfe', prioridad: 9, titulo: 'Calcular el recibo de luz de CFE', corto: 'Cuánto pagarás según tus kWh del bimestre.',
    desc: 'Estima tu recibo bimestral de CFE con consumo básico, intermedio y excedente, e IVA incluido.',
    fuentes: [FCFE], ayuda: `Precios de diciembre de 2026, sin IVA: básico ${$f(D.cfe.basico)}, intermedio ${$f(D.cfe.intermedio)} y excedente ${$f(D.cfe.excedente)} por kWh. Son los de fuera de verano. En los meses de calor las tarifas 1A a 1F tienen más kWh subsidiados y tu recibo baja. No incluye alumbrado público. Los precios suben un poco cada mes. Tu tarifa aparece en el recibo.`,
    campos: [num('k', 'Consumo del bimestre', 320, 'kWh'), op('t', 'Tu tarifa', '1', tarifas)],
    calcular(v) {
      if (!(v.k > 0)) return error('Escribe tus kWh del bimestre.');
      const [, b, i] = CFE[v.t], kb = Math.min(v.k, b * 2), ki = Math.min(v.k - kb, i * 2), ke = v.k - kb - ki, x = kb * D.cfe.basico, y = ki * D.cfe.intermedio, z = ke * D.cfe.excedente, s = x + y + z;
      return salida('Total aproximado del bimestre', s * 1.16, [[`Básico (${n(kb)} kWh)`, x], [`Intermedio (${n(ki)} kWh)`, y], [`Excedente (${n(ke)} kWh)`, z], ['IVA', s * 0.16], ['Costo por kWh', s * 1.16 / v.k]], [`Pagarías unos <strong>${$f(s * 1.16)}</strong>.`, ke > 0 ? `Los ${n(ke)} kWh excedentes son ${n(z / s * 100, 0)}% del recibo. Ahí es donde más ahorras.` : `Te quedan ${n((b + i) * 2 - v.k)} kWh antes de entrar en el excedente, que cuesta casi el triple.`], { barra: [['Básico', x, COR.a], ['Intermedio', y, COR.c], ['Excedente', z, COR.b]] });
    },
    claves: [/\bcfe\b|recibo de luz|\bluz\b|kwh/], desdeTexto: h => ({ k: primero(h) })
  });

  H({
    id: 'tarifa-dac', prioridad: 9, titulo: '¿Vas a caer en la tarifa DAC de CFE?', corto: 'Tu promedio del año contra el límite de tu tarifa.',
    desc: 'Mira si tu consumo de luz pasa del límite de alto consumo (DAC) y cuánto pagarías sin subsidio.',
    fuentes: [FCFE], ayuda: `CFE promedia tus últimos 12 meses. Si pasas del límite de tu tarifa, te cambia a DAC, sin subsidio. Los límites mensuales van de 250 kWh en la tarifa 1 a 2,500 en la 1F. Usamos el precio DAC de la región central de diciembre de 2026: ${$f(D.cfe.dac)} por kWh más ${$f(D.cfe.dacFijo)} al mes. En otras regiones cambia.`,
    campos: [op('t', 'Tu tarifa', '1', tarifas), num('k', 'Suma de tus últimos 6 recibos', 2700, 'kWh')],
    calcular(v) {
      if (!(v.k > 0)) return error('Escribe cuántos kWh suman tus últimos 6 recibos.');
      const [l, b, i] = CFE[v.t], m = v.k / 12, dac = (m * D.cfe.dac + D.cfe.dacFijo) * 2 * 1.16, kb = Math.min(m, b), ki = Math.min(m - kb, i), nor = (kb * D.cfe.basico + ki * D.cfe.intermedio + (m - kb - ki) * D.cfe.excedente) * 2 * 1.16, pasa = m > l;
      return salida('Tu promedio mensual', m, [['Límite de tu tarifa', l, 'num', 'kWh'], [pasa ? 'Te pasas por' : 'Te quedan', Math.abs(l - m), 'num', 'kWh al mes'], ['Recibo bimestral normal', nor], ['Recibo bimestral en DAC', dac]], pasa ? `<strong>Pasas el límite.</strong> En DAC pagarías unos ${$f(dac - nor)} más por bimestre. Para salir, tu promedio de 12 meses tiene que bajar de ${n(l)} kWh.` : `Estás a ${n(m / l * 100, 0)}% del límite. <strong>No caes en DAC</strong>.`, { f: 'num', u: 'kWh' });
    },
    claves: [/\bdac\b|alto consumo/], desdeTexto: h => ({ k: primero(h) })
  });

  H({
    id: 'aumento-renta', prioridad: 8, titulo: 'Cuánto me pueden subir la renta', corto: 'El tope de la CDMX y lo que dice tu contrato.',
    desc: 'Calcula tu nueva renta con el aumento de tu contrato y el tope de inflación que rige para vivienda en la Ciudad de México.',
    fuentes: [FRENTA], ayuda: `En la Ciudad de México la renta de vivienda no puede subir más que la inflación del año anterior que reporta Banxico (Código Civil, art. 2448 D), aunque el contrato diga otra cosa. Para 2027 se usa la inflación con la que cierre 2026, que se publica en enero: ponemos ${n(D.inflacion)}%, el último dato anual. No aplica a locales. En los demás estados manda lo que diga tu contrato y el código civil local.`,
    campos: [din('r', 'Renta actual', 9000), pct('a', 'Aumento que te piden', 10), pct('i', 'Inflación del año anterior', D.inflacion), siNo('c', '¿Vives en la Ciudad de México?', 'si')],
    calcular(v) {
      if (!(v.r > 0)) return error('Escribe tu renta.');
      const p = v.r * (1 + pos(v.a) / 100), t = v.r * (1 + pos(v.i) / 100), cd = v.c === 'si', x = cd ? Math.min(p, t) : p;
      return salida(cd ? 'Renta máxima' : 'Nueva renta', x, [['Con lo que te piden', p], ['Con la inflación', t], ['Aumento al mes', x - v.r], ['Aumento al año', (x - v.r) * 12]], cd && p > t ? `Lo que te piden pasa del tope por <strong>${$f(p - t)}</strong> al mes. La cláusula que pacta más que la inflación no vale.` : `Pagarías <strong>${$f(x - v.r)}</strong> más al mes.`);
    },
    claves: [/(aument|sub).*rent|rent.*(aument|sub)/], desdeTexto: h => ({ r: primero(h), a: h.pct || undefined })
  });

  H({
    id: 'costo-de-rentar', prioridad: 8, titulo: 'Cuánto necesito para rentar', corto: 'Depósito, póliza y si te alcanza con tu sueldo.',
    desc: 'Suma lo que pagas al firmar un contrato de renta y mira qué parte de tu ingreso se iría cada mes.',
    fuentes: [F.uma], fuentesTitulo: 'Referencia', ayuda: 'Lo habitual es pagar el primer mes, un mes de depósito y, si la piden, una póliza jurídica. Muchos arrendadores piden comprobar ingresos de tres veces la renta. Son costumbres del mercado: todo se puede cambiar abajo.',
    campos: [din('r', 'Renta mensual', 9000), num('d', 'Meses de depósito', 1, 'meses'), pct('p', 'Póliza jurídica (parte de un mes)', 40), din('m', 'Mudanza y otros', 4000), din('s', 'Servicios y mantenimiento al mes', 1500), din('i', 'Ingreso neto de tu hogar', 25000)],
    calcular(v) {
      if (!(v.r > 0)) return error('Escribe la renta.');
      const pz = v.r * pos(v.p) / 100, t = v.r * (1 + pos(v.d)) + pz + pos(v.m), q = v.r + pos(v.s), k = v.i > 0 ? q / v.i * 100 : null;
      return salida('Necesitas para entrar', t, [['Primer mes', v.r], ['Depósito', v.r * pos(v.d)], ['Póliza', pz], ['Gasto fijo al mes', q], k != null && ['Parte de tu ingreso', k, 'pct'], ['Ingreso que suelen pedir', v.r * 3]], [`Junta <strong>${$f(t)}</strong> antes de firmar.`, k > 35 ? 'Se te iría más de un tercio del ingreso: es una renta pesada.' : '']);
    },
    claves: [/cuanto.*(rentar|mudar)|deposito.*renta/], desdeTexto: h => ({ r: primero(h) })
  });

  H({
    id: 'costo-auto', prioridad: 8, titulo: 'Cuánto cuesta tener auto', corto: 'Gasolina, seguro, verificación y lo que pierde de valor.',
    desc: 'Calcula cuánto te cuesta tu auto al mes y por kilómetro, con gasolina, seguro, servicios, impuestos y depreciación.',
    fuentes: [{ t: 'Precios de gasolina (CRE y PROFECO)', url: 'https://www.gob.mx/profeco' }], ayuda: 'Sumamos lo que sale de tu bolsa y lo que el auto pierde de valor cada año. Todos los montos son ejemplos: pon los tuyos.',
    campos: [din('v', 'Valor del auto', 220000), num('km', 'Kilómetros al mes', 1000, 'km'), num('r', 'Rendimiento', 13, 'km por litro'), din('g', 'Precio por litro', 24), din('s', 'Seguro al año', 11000), din('t', 'Refrendo, verificación y tenencia al año', 2500), din('m', 'Servicios, llantas y reparaciones al año', 9000), din('e', 'Estacionamiento y casetas al mes', 500), pct('d', 'Pierde de valor al año', 10)],
    calcular(v) {
      if (!(v.km > 0) || !(v.r > 0)) return error('Completa kilómetros y rendimiento.');
      const g = v.km / v.r * pos(v.g), f = (pos(v.s) + pos(v.t)) / 12, m = pos(v.m) / 12, e = pos(v.e), d = pos(v.v) * pos(v.d) / 1200, t = g + f + m + e + d;
      return salida('Costo al mes', t, [['Gasolina', g], ['Seguro e impuestos', f], ['Servicios', m], ['Estacionamiento y casetas', e], ['Pérdida de valor', d], ['Costo por kilómetro', t / v.km], ['Al año', t * 12]], `Tu auto te cuesta <strong>${$f(t)}</strong> al mes; la gasolina es solo ${n(g / t * 100, 0)}%.`, { barra: [['Gasolina', g, COR.b], ['Seguro e impuestos', f, COR.a], ['Servicios', m, COR.c], ['Estacionamiento', e, COR.d], ['Pérdida de valor', d, COR.e]] });
    },
    claves: [/cuesta.*(tener|mantener).*(auto|carro|coche)|gasto.*(auto|carro|coche)/], desdeTexto: h => ({ v: primero(h) })
  });

  V({
    id: 'becas-bienestar', prioridad: 8, titulo: 'Becas del Bienestar: cuánto le toca a tu familia', corto: 'Rita Cetina, Benito Juárez y Jóvenes Escribiendo el Futuro.',
    desc: 'Suma lo que recibiría tu familia por las becas de primaria, secundaria, bachillerato y universidad del gobierno federal.',
    fuentes: [FBECAS], ayuda: 'Montos de 2026: secundaria, $1,900 por bimestre por familia más $700 por cada alumno adicional; primaria, un apoyo anual de $2,500 por alumno para útiles y uniforme; bachillerato público, $1,900 por bimestre por alumno; universidad, $5,800 por bimestre. Se pagan 5 bimestres por ciclo escolar. Al 28 de diciembre de 2026 no había montos nuevos anunciados. La universidad tiene cupo y requisitos.',
    campos: [num('p', 'Hijos en primaria pública', 1), num('s', 'Hijos en secundaria pública', 1), num('b', 'Hijos en bachillerato público', 0), num('u', 'Hijos con beca universitaria', 0)],
    calcular(v) {
      const p = entero(v.p), s = entero(v.s), b = entero(v.b), u = entero(v.u); if (!(p + s + b + u)) return error('Escribe cuántos hijos estudian en cada nivel.');
      const xs = s ? 1900 + 700 * (s - 1) : 0, xb = b * 1900, xu = u * 5800, bi = xs + xb + xu, a = bi * 5 + p * 2500;
      return salida('Total en el ciclo escolar', a, [p && ['Primaria, una vez al año', p * 2500], s && ['Secundaria por bimestre', xs], b && ['Bachillerato por bimestre', xb], u && ['Universidad por bimestre', xu], ['Recibes por bimestre', bi]], `Serían <strong>${$f(a)}</strong> por ciclo escolar si todos quedan inscritos.`);
    },
    claves: [/beca|rita cetina|benito juarez/]
  });

  V({
    id: 'jovenes-construyendo-el-futuro', prioridad: 9, titulo: 'Jóvenes Construyendo el Futuro 2027', corto: 'Apoyo mensual y total según los meses que te quedes.',
    desc: 'Calcula cuánto recibes en Jóvenes Construyendo el Futuro con el salario mínimo de 2027.',
    fuentes: [F.sm || FBECAS, FBECAS], ayuda: 'El apoyo mensual equivale a un salario mínimo general y se paga hasta por 12 meses, con seguro médico del IMSS. Es para personas de 18 a 29 años que no estudian ni trabajan. El programa redondea el monto y lo confirma al abrir cada convocatoria.',
    campos: [num('m', 'Meses de capacitación', 12, 'meses'), din('t', 'Tus gastos de transporte y comida al mes', 1800)],
    calcular(v) {
      const m = Math.min(12, entero(v.m)); if (!m) return error('Escribe los meses.');
      const x = U.SM_MES; return salida('Recibes en total', x * m, [['Apoyo mensual', x], ['Meses', m, 'entero'], ['Te queda al mes tras gastos', x - pos(v.t)]], `Unos <strong>${$f(x)}</strong> al mes durante ${m} meses.`);
    },
    claves: [/jovenes construyendo/], desdeTexto: h => ({ m: h.meses || undefined })
  });

  V({
    id: 'pension-alimenticia', prioridad: 8, titulo: 'Pensión alimenticia', corto: 'Una estimación según ingreso y número de hijos.',
    desc: 'Estima una pensión alimenticia a partir del ingreso y el porcentaje, y compárala con los gastos de los hijos.',
    fuentes: [{ t: 'Código Civil Federal, artículos 308 a 311', url: 'https://www.diputados.gob.mx/LeyesBiblio/ref/ccf.htm' }], ayuda: 'No hay un porcentaje fijo en la ley federal: el juez decide según las posibilidades de quien paga y las necesidades de quien recibe. El porcentaje de abajo es un supuesto para hacer cuentas, no una regla. Suele calcularse sobre el sueldo después de los descuentos de ley y también sobre aguinaldo y otras prestaciones.',
    campos: [din('i', 'Ingreso mensual después de impuestos', 14000), num('h', 'Hijos', 2), pct('p', 'Porcentaje por hijo (supuesto)', 15), din('g', 'Gastos mensuales de los hijos', 7000), din('o', 'Ingreso de quien los cuida', 9000)],
    calcular(v) {
      const h = entero(v.h); if (!(v.i > 0) || !h) return error('Completa ingreso e hijos.');
      const p = Math.min(100, h * pos(v.p)), x = v.i * p / 100, t = v.i + pos(v.o), prop = pos(v.g) * v.i / t;
      return salida('Pensión mensual estimada', x, [['Porcentaje total', p, 'pct'], ['Por hijo', x / h], ['Si se reparten los gastos según ingresos', prop], ['A quien paga le queda', v.i - x]], `Con ese porcentaje serían <strong>${$f(x)}</strong> al mes. Repartiendo los gastos según lo que gana cada quien, ${$f(prop)}. El monto final lo fija un juez o un convenio.`);
    },
    claves: [/pension alimenticia|manutencion/], desdeTexto: h => ({ i: primero(h), h: h.hijos || undefined })
  });

  /* ---------- RFC y CURP ---------- */
  const limpia = s => String(s || '').toUpperCase().normalize('NFD').replace(/N\u0303/g, 'Ñ').replace(/[\u0300-\u036f]/g, '').replace(/[^A-ZÑ& ]/g, ' ').replace(/\s+/g, ' ').trim();
  const PART = /^(DE|DEL|LA|LAS|LOS|EL|Y|MC|MAC|VON|VAN|MI)$/;
  const base = s => { const p = s.split(' ').filter(x => x && !PART.test(x)); return p[0] || s.split(' ').pop() || ''; };
  const nombreBase = s => { const p = s.split(' ').filter(x => x && !PART.test(x)); return p.length > 1 && /^(JOSE|J|MARIA|MA|M)$/.test(p[0]) ? p[1] : p[0] || ''; };
  const vocal = s => (s.slice(1).match(/[AEIOU]/) || [''])[0], conson = s => ((s.slice(1).match(/[BCDFGHJKLMNÑPQRSTVWXYZ]/) || ['X'])[0]).replace('Ñ', 'X');
  const FEAS_RFC = 'BUEI BUEY CACA CACO CAGA CAGO CAKA CAKO COGE COJA COJE COJI COJO CULO FETO GUEY JOTO KACA KACO KAGA KAGO KOGE KOJO KAKA KULO LOCA LOCO LOKA LOKO MAME MAMO MEAR MEAS MEON MION MOCO MULA PEDA PEDO PENE PUTA PUTO QULO RATA RUIN'.split(' ');
  const FEAS_CURP = FEAS_RFC.concat('BACA BAKA COGI COLA FALO GETA GUEI JETA KAKO KOGI KOJA KOJE KOJI KOLA LILO MIAR MOKO MULO NACA NACO PIPI PITO POPO ROBA ROBE ROBO SENO TETA VACA VAGA VAGO VAKA VUEI VUEY WUEI WUEY'.split(' '));
  const aammdd = d => String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
  function homoclave(completo, rfc) {
    const cod = c => c === ' ' ? '00' : c === '&' ? '10' : c === 'Ñ' ? '40' : (k => k < 9 ? '1' + (k + 1) : k < 18 ? '2' + (k - 8) : '3' + (k - 16))(c.charCodeAt(0) - 65);
    const s = '0' + [...completo].map(cod).join(''); let t = 0; for (let k = 0; k < s.length - 1; k++) t += +s.substr(k, 2) * +s[k + 1];
    const A = '123456789ABCDEFGHIJKLMNPQRSTUVWXYZ', r = t % 1000, h = A[Math.floor(r / 34)] + A[r % 34], B = '0123456789ABCDEFGHIJKLMN&OPQRSTUVWXYZ Ñ';
    const x = [...rfc + h].reduce((a, c, k) => a + B.indexOf(c) * (13 - k), 0) % 11; return h + (x === 0 ? '0' : x === 1 ? 'A' : 11 - x);
  }
  const PERSONA = [txt('nom', 'Nombre o nombres', 'Emma'), txt('pat', 'Primer apellido', 'Gómez'), txt('mat', 'Segundo apellido', 'Díaz'), dt('nac', 'Fecha de nacimiento', '1956-12-31')];

  V({
    id: 'rfc', prioridad: 10, titulo: 'Calcular RFC con homoclave', corto: 'Los 10 primeros caracteres y la homoclave probable.',
    desc: 'Calcula el RFC de una persona física con su nombre y fecha de nacimiento, y la homoclave probable según el método del SAT.',
    fuentes: [FRFC], ayuda: 'Se toman la primera letra y la primera vocal interna del primer apellido, la inicial del segundo, la del nombre y la fecha de nacimiento. La homoclave de 3 caracteres la asigna el SAT: aquí se calcula con su método conocido y casi siempre coincide, pero puede cambiar si ya existe otra igual. No sirve para facturar sin confirmarlo en tu Constancia de Situación Fiscal. Los datos no salen de tu dispositivo.',
    campos: PERSONA,
    calcular(v) {
      const no = limpia(v.nom), p = limpia(v.pat), m = limpia(v.mat), d = parse(v.nac); if (!no || !(p || m) || !d) return error('Escribe nombre, al menos un apellido y la fecha de nacimiento.');
      const P = base(p), M = base(m), N = nombreBase(no); let l;
      if (!P || !M) l = (P || M).slice(0, 2) + N.slice(0, 2); else if (P.length < 3) l = P[0] + M[0] + N.slice(0, 2); else l = P[0] + (vocal(P) || 'X') + M[0] + N[0];
      l = l.padEnd(4, 'X'); if (FEAS_RFC.includes(l)) l = l.slice(0, 3) + 'X';
      const r = l + aammdd(d), h = homoclave([p, m, no].filter(Boolean).join(' '), r);
      return salida('Tu RFC probable', r + h, [['Sin homoclave', r, 'texto'], ['Homoclave probable', h, 'texto']], `Los primeros 10 caracteres son <strong>${r}</strong>. Confirma la homoclave en el SAT antes de usarla.`, { f: 'texto' });
    },
    claves: [/\brfc\b|homoclave/]
  });

  const ENT = { AS: 'Aguascalientes', BC: 'Baja California', BS: 'Baja California Sur', CC: 'Campeche', CS: 'Chiapas', CH: 'Chihuahua', DF: 'Ciudad de México', CL: 'Coahuila', CM: 'Colima', DG: 'Durango', MC: 'Estado de México', GT: 'Guanajuato', GR: 'Guerrero', HG: 'Hidalgo', JC: 'Jalisco', MN: 'Michoacán', MS: 'Morelos', NT: 'Nayarit', NL: 'Nuevo León', OC: 'Oaxaca', PL: 'Puebla', QT: 'Querétaro', QR: 'Quintana Roo', SP: 'San Luis Potosí', SL: 'Sinaloa', SR: 'Sonora', TC: 'Tabasco', TS: 'Tamaulipas', TL: 'Tlaxcala', VZ: 'Veracruz', YN: 'Yucatán', ZS: 'Zacatecas', NE: 'Nacido en el extranjero' };
  V({
    id: 'curp', prioridad: 10, titulo: 'Calcular CURP', corto: 'Los 18 caracteres de tu clave, paso a paso.',
    desc: 'Calcula la CURP con el nombre, la fecha, el sexo y el estado de nacimiento, y entiende qué significa cada letra.',
    fuentes: [FCURP], ayuda: 'Se arma con letras de los apellidos y el nombre, fecha de nacimiento, sexo, estado y consonantes internas. Los dos últimos caracteres evitan duplicados y verifican la clave. El penúltimo lo asigna RENAPO: casi siempre es 0 para nacidos antes de 2000 y A desde ese año. Consulta la oficial en gob.mx/curp. Los datos no salen de tu dispositivo.',
    campos: [...PERSONA, op('sx', 'Sexo', 'M', [['M', 'Mujer'], ['H', 'Hombre'], ['X', 'No binario']]), op('ent', 'Estado de nacimiento', 'DF', Object.entries(ENT))],
    calcular(v) {
      const no = limpia(v.nom), p = limpia(v.pat), m = limpia(v.mat), d = parse(v.nac); if (!no || !p || !d) return error('Escribe nombre, primer apellido y fecha de nacimiento.');
      const P = base(p), M = base(m), N = nombreBase(no), x = c => (c || 'X').replace(/[Ñ&]/, 'X'); let l = x(P[0]) + (vocal(P) || 'X') + x(M[0]) + x(N[0]);
      if (FEAS_CURP.includes(l)) l = l[0] + 'X' + l.slice(2);
      const c = l + aammdd(d) + v.sx + v.ent + conson(P) + (M ? conson(M) : 'X') + conson(N) + (d.getFullYear() < 2000 ? '0' : 'A'), A = '0123456789ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';
      const s = [...c].reduce((a, q, k) => a + A.indexOf(q) * (18 - k), 0), t = c + (10 - s % 10) % 10;
      return salida('Tu CURP probable', t, [['Apellidos y nombre', t.slice(0, 4), 'texto'], ['Nacimiento', t.slice(4, 10), 'texto'], ['Sexo y estado', t.slice(10, 13), 'texto'], ['Consonantes internas', t.slice(13, 16), 'texto'], ['Asignados por RENAPO', t.slice(16), 'texto']], `Los primeros 16 caracteres salen de tus datos: <strong>${t.slice(0, 16)}</strong>. Confirma los dos últimos en gob.mx/curp.`, { f: 'texto' });
    },
    claves: [/\bcurp\b/]
  });

  /* ---------- Fechas ---------- */
  const F_ = o => R(Object.assign({ cat: 'fechas' }, o));
  const festivo = d => festivos(d.getFullYear()).find(x => dias(x[0], d) === 0);
  F_({
    id: 'dias-habiles', prioridad: 8, titulo: 'Días hábiles en México', corto: 'Entre dos fechas, sin domingos ni festivos de ley.',
    desc: 'Cuenta los días hábiles entre dos fechas en México, sin fines de semana ni descansos obligatorios de la Ley Federal del Trabajo.',
    fuentes: [F.lft], ayuda: 'Se cuentan las dos fechas. Se quitan los descansos obligatorios del artículo 74 de la Ley Federal del Trabajo. Los bancos, el SAT, las escuelas y los juzgados tienen además sus propios días inhábiles.',
    campos: [dt('a', 'Desde', '2027-01-01'), dt('b', 'Hasta', '2027-03-31'), op('s', 'Los sábados', 'no', [['no', 'No se trabajan'], ['si', 'Sí se trabajan']])],
    calcular(v) {
      const a = parse(v.a), b = parse(v.b); if (!a || !b || b < a) return error('Revisa las fechas.'); if (dias(a, b) > 7400) return error('Elige un periodo de hasta 20 años.');
      let k = 0, fs = []; for (let d = a; d <= b; d = mas(d, 1)) { const w = d.getDay(); if (w === 0 || (w === 6 && v.s === 'no')) continue; const f = festivo(d); if (f) fs.push(f); else k++; }
      return salida('Días hábiles', k, [['Días corridos', dias(a, b) + 1, 'entero'], ['Festivos que caen en día laboral', fs.length, 'entero'], ['Festivos', fs.slice(0, 8).map(f => f[1]).join(', ') || 'Ninguno', 'texto']], `Del ${fecha(a)} al ${fecha(b)} hay <strong>${n(k)} días hábiles</strong>.`, { f: 'entero' });
    },
    claves: [/dias habiles|dias laborales/]
  });

  F_({
    id: 'dias-festivos', prioridad: 8, titulo: 'Días festivos y puentes', corto: 'Los descansos obligatorios de cada año.',
    desc: 'Consulta los días festivos oficiales de México de cualquier año, cuáles hacen puente y cuánto falta para el próximo.',
    fuentes: [F.lft], ayuda: 'Los días de la Constitución, de Benito Juárez y de la Revolución se recorren al lunes, así que siempre hacen puente. Si trabajas en un festivo te deben pagar triple. Semana Santa, el 10 de mayo y el 2 de noviembre no son descansos obligatorios.',
    campos: [num('y', 'Año', 2027)],
    calcular(v) {
      const y = entero(v.y); if (y < 2007 || y > 2100) return error('Escribe un año entre 2007 y 2100.');
      const L = festivos(y), DS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'], pu = L.filter(x => [1, 5].includes(x[0].getDay())).length, hoy = new Date(), px = L.find(x => dias(hoy, x[0]) >= 0);
      return salida('Descansos obligatorios', L.length, L.map(([d, t]) => [t, `${DS[d.getDay()]} ${d.toLocaleDateString('es-MX', { day: 'numeric', month: 'long' })}`, 'texto']), [`En ${y} hay <strong>${pu} fines de semana largos</strong>.`, px ? `El próximo de ese año es ${px[1]}, el ${fecha(px[0])}.` : ''], { f: 'entero' });
    },
    claves: [/festivo|puente|dias de descanso/], desdeTexto: h => ({ y: (h.texto.match(/20\d\d/) || [])[0] * 1 || undefined })
  });

  R({
    id: 'pago-quincenal', cat: 'trabajo', prioridad: 7, titulo: 'Semanal, catorcenal, quincenal o mensual', corto: 'Convierte tu pago de un periodo a otro.',
    desc: 'Convierte un sueldo semanal, catorcenal, quincenal o mensual a los demás periodos y compara cuál paga más al año.',
    fuentes: [F.lft], ayuda: 'Una quincena son 24 pagos al año y una catorcena, 26. Por eso el mismo monto cada 14 días paga más al año que cada quincena. Trabajamos con 365 días al año.',
    campos: [din('m', 'Monto que te pagan', 6000), op('p', 'Cada cuánto', 'q', [['s', 'Semana'], ['c', 'Catorcena (14 días)'], ['q', 'Quincena (2 veces al mes)'], ['m', 'Mes']])],
    calcular(v) {
      if (!(v.m > 0)) return error('Escribe el monto.');
      const K = { s: 365 / 7, c: 365 / 14, q: 24, m: 12 }, a = v.m * K[v.p];
      return salida('Al mes', a / 12, [['Por día', a / 365], ['Por semana', a / K.s], ['Por catorcena', a / K.c], ['Por quincena', a / 24], ['Al año', a]], `Son <strong>${$f(a / 12)}</strong> al mes en promedio.${v.p === 'c' ? ` Con ese monto por quincena ganarías ${$f(a - v.m * 24)} menos al año.` : ''}`);
    },
    claves: [/quincena|catorcena|semanal/], desdeTexto: h => ({ m: primero(h), p: /catorcena/.test(h.texto) ? 'c' : /semana/.test(h.texto) ? 's' : undefined })
  });

  R({
    id: 'presupuesto-quincenal', cat: 'finanzas', prioridad: 8, titulo: 'Presupuesto por quincena', corto: 'Reparte tu quincena entre gastos, gustos y ahorro.',
    desc: 'Divide tu quincena con la regla 50/30/20 y mira cuánto te sobra o te falta después de tus gastos fijos.',
    fuentes: [{ t: 'CONDUSEF: presupuesto familiar', url: 'https://www.condusef.gob.mx/' }], ayuda: 'La regla 50/30/20 destina la mitad a lo necesario, 30% a gustos y 20% a ahorro o deudas. Es un punto de partida, no una obligación. Los gastos mensuales se dividen entre dos quincenas.',
    campos: [din('q', 'Tu quincena, ya con descuentos', 7000), din('r', 'Renta o hipoteca al mes', 3500), din('s', 'Luz, gas, internet y teléfono al mes', 1300), din('c', 'Comida y transporte por quincena', 2200), din('d', 'Pagos de deudas al mes', 800)],
    calcular(v) {
      if (!(v.q > 0)) return error('Escribe tu quincena.');
      const f = (pos(v.r) + pos(v.s)) / 2 + pos(v.c), d = pos(v.d) / 2, l = v.q - f - d;
      return salida('Te queda por quincena', l, [['Gastos necesarios', f], ['Parte de tu ingreso', f / v.q * 100, 'pct'], ['Lo sugerido para necesario (50%)', v.q * 0.5], ['Gustos (30%)', v.q * 0.3], ['Ahorro y deudas (20%)', v.q * 0.2], ['Deudas', d]], l < 0 ? `Te faltan <strong>${$f(-l)}</strong> cada quincena: tus gastos fijos pasan de lo que ganas.` : `Si guardas ${$f(Math.min(l, v.q * 0.2))} por quincena, en un año juntas <strong>${$f(Math.min(l, v.q * 0.2) * 24)}</strong>.`);
    },
    claves: [/presupuesto|administrar/], desdeTexto: h => ({ q: primero(h) })
  });
})();
