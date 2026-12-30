/* Puerto Rico: empleados, IVU, patente, corporaciones y precios de un negocio */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.pr.util;
  const { $f, n, D, F, entero, pos, porTabla, contribucion, exencion, cheque, cuentaPropia, patronal, pago, litro, error, salida, R, din, pct, num, op, siNo, COR, primero } = U;
  const T = d => R(Object.assign({ cat: 'negocios' }, d));
  const corp = x => x > 0 ? x * D.corp / 100 + (x > 25000 ? porTabla(x - 25000, D.corpAdicional).x : 0) : 0;

  T({
    id: 'costo-empleado', prioridad: 12, titulo: 'Cuánto cuesta un empleado en Puerto Rico', tituloCorto: 'Costo de un empleado', corto: 'Sueldo más aportaciones, bono y licencias.',
    desc: 'Calcula lo que te cuesta un empleado al año con Seguro Social, desempleo, SINOT, Fondo, bono y vacaciones.',
    fuentes: [F.nomina, F.bono], ayuda: 'Sumamos Seguro Social y Medicare (7.65%), FUTA, desempleo estatal sobre los primeros $7,000, SINOT, póliza del Fondo del Seguro y bono de Navidad. La tasa de desempleo depende de tu experiencia y la del Fondo, del riesgo del trabajo: cámbialas por las tuyas.',
    campos: [din('s', 'Pago por hora', 12), num('h', 'Horas por semana', 40, 'horas'), pct('d', 'Tu tasa de desempleo estatal', 3.4), pct('f', 'Póliza del Fondo', 2), op('t', 'Empleados en el negocio', '300', [['300', '20 o menos'], ['600', 'Más de 20']]), din('m', 'Plan médico que pagas por mes', 0)],
    calcular(v) { if (!(v.s > 0 && v.h > 0)) return error('Completa el pago y las horas.'); const a = v.s * v.h * 52, p = patronal(a), de = Math.min(a, 7000) * (pos(v.d) + 1) / 100, fo = a * pos(v.f) / 100, b = v.h * 52 >= 1350 ? Math.min(a * 0.02, +v.t) : 0, t = a + p.fica + p.sinot + p.futa + de + fo + b * 1.0765 + pos(v.m) * 12; return salida('Costo en el año', t, [['Sueldo', a], ['Seguro Social y Medicare', p.fica], ['Desempleo estatal y federal', de + p.futa], ['SINOT', p.sinot], ['Póliza del Fondo', fo], b && ['Bono de Navidad', b], ['Costo por mes', t / 12], ['Costo real por hora pagada', t / 52 / v.h]], `Por cada $100 de sueldo pagas <strong>${$f(t / a * 100)}</strong>. Las vacaciones y los días por enfermedad ya están dentro del sueldo, pero son horas que pagas sin que trabajen.`, { barra: [['Sueldo', a, COR.a], ['Aportaciones y pólizas', t - a - b - pos(v.m) * 12, COR.b], ['Bono', b, COR.c], ['Plan médico', pos(v.m) * 12, COR.d]] }); },
    claves: [/cost.*empleado|contratar|patronal/], desdeTexto: h => ({ s: h.montos.find(x => x < 200), h: h.horas })
  });

  T({
    id: 'depositos-de-nomina', prioridad: 17, titulo: 'Cuánto depositar por tu nómina cada mes', tituloCorto: 'Depósitos de nómina', corto: 'Lo que retienes más lo que pones tú.',
    desc: 'Calcula lo que tienes que enviar al IRS, a Hacienda y al Departamento del Trabajo por tu nómina del mes.',
    fuentes: [F.nomina], ayuda: 'Lo que le retienes al empleado no es tuyo: hay que depositarlo. El IRS recibe Seguro Social y Medicare de las dos partes; Hacienda, la contribución retenida; Trabajo, el SINOT y el desempleo. Suponemos sueldos parecidos entre empleados.',
    campos: [num('e', 'Empleados', 4), din('s', 'Sueldo promedio por mes', 2100), pct('d', 'Tu tasa de desempleo estatal', 3.4)],
    calcular(v) { const k = entero(v.e); if (!k || !(v.s > 0)) return error('Completa los empleados y el sueldo.'); const a = v.s * 12, c = cheque(a), p = patronal(a), i = (c.fica + p.fica) * k / 12, h = c.contrib * k / 12, t = (c.sinot + p.sinot + Math.min(a, 7000) * (pos(v.d) + 1) / 100) * k / 12, u = p.futa * k / 12; return salida('Separa por mes', i + h + t + u, [['IRS: Seguro Social y Medicare', i], ['Hacienda: contribución retenida', h], ['Trabajo: SINOT y desempleo', t], ['IRS: FUTA', u], ['Pagas a tus empleados', c.neto * k / 12]], `Además de los cheques, aparta <strong>${$f(i + h + t + u)}</strong> por mes.`); },
    claves: [/nomina/], desdeTexto: h => ({ s: primero(h) })
  });

  T({
    id: 'ivu-del-negocio', prioridad: 14, titulo: 'IVU del mes: cuánto enviar a Hacienda', tituloCorto: 'IVU del negocio', corto: 'Estatal y municipal, hasta el día 20.',
    desc: 'Calcula el IVU que cobraste en el mes y cuánto va al gobierno central y cuánto al municipio.',
    fuentes: [F.ivu, F.otros], ayuda: 'El IVU se rinde por SURI hasta el día 20 del mes siguiente. El 1% municipal se paga al municipio o a su portal. Los comercios grandes además adelantan pagos quincenales. El IVU que pagaste por mercancía para revender se puede reclamar como crédito.',
    campos: [din('v', 'Ventas que pagan 11.5%', 14000), din('c', 'Comida preparada al 7%', 0), din('b', 'Servicios a empresas al 4%', 0), din('k', 'IVU estatal pagado en mercancía para revender', 420)],
    calcular(v) { const a = pos(v.v), c = pos(v.c), b = pos(v.b); if (!(a + b + c)) return error('Escribe tus ventas del mes.'); const est = a * 0.105 + c * 0.06 + b * 0.04, mun = (a + c) * 0.01, x = pos(est - pos(v.k)); return salida('Envías en total', x + mun, [['IVU cobrado', est + mun], ['A Hacienda, después del crédito', x], ['Al municipio', mun]], `Ese dinero no es ganancia: sepáralo en otra cuenta. Rinde hasta el <strong>día 20</strong>.`); },
    claves: [/ivu.*(negocio|mes|enviar|rendir)/], desdeTexto: h => ({ v: primero(h) })
  });

  T({
    id: 'patente-municipal', prioridad: 14, titulo: 'Patente municipal: cuánto pagas', tituloCorto: 'Patente municipal', corto: 'Sobre tu volumen de ventas, no la ganancia.',
    desc: 'Calcula la patente municipal según tu volumen de negocio y el descuento por pagar completo.',
    fuentes: [F.patente], ayuda: 'Cada municipio fija su tasa, con un máximo de 0.50% del volumen de negocio (1.50% en negocios financieros) y un mínimo de $25. La declaración se rinde hasta cinco días laborables después del 15 de abril: en 2027, el 22 de abril. Si pagas todo al rendir, hay 5% de descuento; si no, dos pagos, en julio y enero.',
    campos: [din('v', 'Volumen de negocio del año', 180000), pct('t', 'Tasa de tu municipio', 0.5), siNo('p', '¿Pagas completo al rendir?', 'si')],
    calcular(v) { if (!(v.v > 0)) return error('Escribe tu volumen de negocio.'); const x = Math.max(25, v.v * pos(v.t) / 100), d = v.p === 'si' ? x * 0.05 : 0; return salida('Pagas de patente', x - d, [['Patente del año', x], d && ['Descuento', d], !d && ['Cada semestre', x / 2], ['Por mes', (x - d) / 12]], d ? `Pagar completo te ahorra <strong>${$f(d)}</strong>.` : `Si pagas completo al rendir te ahorras ${$f(x * 0.05)}.`); },
    claves: [/patente/], desdeTexto: h => ({ v: primero(h) })
  });

  T({
    id: 'corporacion', prioridad: 15, titulo: 'Contribución de una corporación', tituloCorto: 'Corporación', corto: 'De 18.5% a 37.5%.',
    desc: 'Calcula la contribución sobre ingresos de una corporación en Puerto Rico según su ganancia.',
    fuentes: [F.corp], ayuda: 'Se paga 18.5% sobre toda la ganancia neta y, sobre lo que pasa de $25,000, una contribución adicional de 5% a 19%. También existe una contribución alterna mínima, que no está en esta cuenta.',
    campos: [din('g', 'Ganancia neta del año', 90000)],
    calcular(v) { if (!(v.g > 0)) return error('Escribe la ganancia.'); const x = corp(v.g), n1 = v.g * D.corp / 100; return salida('Contribución de la corporación', x, [['18.5% sobre todo', n1], ['Contribución adicional', x - n1], ['Tasa promedio', x / v.g * 100, 'pct'], ['Queda en la corporación', v.g - x], ['Si repartes todo, 15% de dividendos', (v.g - x) * 0.15]], `La corporación paga <strong>${$f(x)}</strong>, ${n(x / v.g * 100, 1)}% de la ganancia.`); },
    claves: [/corporacion|\binc\b/], desdeTexto: h => ({ g: primero(h) })
  });

  T({
    id: 'incorporarse-o-no', prioridad: 16, titulo: '¿Conviene incorporarse o seguir por tu cuenta?', tituloCorto: '¿Incorporarse?', corto: 'Compara lo que te queda.',
    desc: 'Compara lo que te queda de tu negocio como individuo y como corporación que te paga sueldo y dividendos.',
    fuentes: [F.corp, F.tasas, F.nomina], ayuda: 'Como individuo pagas Seguro Social por cuenta propia y la tabla de individuos. Como corporación, te pagas un sueldo con sus aportaciones, la corporación paga sobre el resto y al repartir dividendos hay 15% más. No contamos contador, registro ni informe anual: suma eso aparte.',
    campos: [din('g', 'Ganancia antes de pagarte', 90000), din('s', 'Sueldo que te pagarías', 45000), din('c', 'Costo extra de tener corporación por año', 2500)],
    calcular(v) { if (!(v.g > 0)) return error('Escribe la ganancia.'); const ss = cuentaPropia(v.g), a = v.g - ss - contribucion(pos(v.g - ss / 2 - exencion(false, 0)), v.g).x, s = Math.min(pos(v.s), v.g / 1.0765), p = patronal(s), c = cheque(s), r = pos(v.g - s - p.fica - p.sinot - pos(v.c)), x = corp(r), b = c.neto + (r - x) * 0.85, d = b - a; return salida(d > 0 ? 'Te deja más la corporación' : 'Te deja más seguir por tu cuenta', Math.abs(d), [['Te queda por tu cuenta', a], ['Te queda con la corporación', b], ['Contribución de la corporación', x]], Math.abs(d) < 1500 ? 'La diferencia es chica: pesa más la protección de tus bienes que el impuesto.' : `Con estos números te conviene <strong>${d > 0 ? 'incorporarte' : 'seguir como individuo'}</strong>. Confírmalo con un CPA.`); },
    claves: [/incorporar|\bllc\b/], desdeTexto: h => ({ g: h.montos[0], s: h.montos[1] })
  });

  T({
    id: 'precio-de-venta', prioridad: 14, titulo: 'Precio de venta con ganancia e IVU', tituloCorto: 'Precio de venta', corto: 'Del costo al precio en góndola.',
    desc: 'Calcula a cuánto vender un producto para ganar el margen que quieres, con IVU y comisión de tarjeta.',
    fuentes: [F.ivu], ayuda: 'El margen se calcula sobre el precio de venta, no sobre el costo: con 40% de margen, de cada $100 de venta $40 son para ti y para tus gastos. La comisión del cobro se aplica también al IVU.',
    campos: [din('c', 'Costo del producto', 12), pct('m', 'Margen sobre la venta', 40), pct('k', 'Comisión por cobrar', 2.9), pct('i', 'IVU', 11.5)],
    calcular(v) { const q = pos(v.m) / 100 + pos(v.k) / 100 * (1 + pos(v.i) / 100); if (!(v.c > 0)) return error('Escribe el costo.'); if (q >= 1) return error('El margen y la comisión juntos no pueden llegar a 100%.'); const p = v.c / (1 - q), f = p * (1 + pos(v.i) / 100); return salida('Precio con IVU', f, [['Precio sin IVU', p], ['Ganancia por unidad', p * pos(v.m) / 100], ['Comisión del cobro', f * pos(v.k) / 100], ['IVU', f - p], ['Recargo sobre el costo', (p / v.c - 1) * 100, 'pct']], `Véndelo a <strong>${$f(p)}</strong> más IVU.`); },
    claves: [/precio de venta|a cuanto vend/], desdeTexto: h => ({ c: primero(h), m: h.pct })
  });

  T({
    id: 'comision-ath-tarjetas', prioridad: 15, titulo: 'Comisión por cobrar con ATH Móvil o tarjeta', tituloCorto: 'Comisión de cobro', corto: 'Cuánto te llega de cada venta.',
    desc: 'Calcula cuánto te queda de una venta después de la comisión de ATH Business, terminal o tarjeta.',
    fuentes: [{ t: 'Banco Popular: ATH Móvil para negocios', url: 'https://resourcecenter.popular.com/en/help/business/collection-services/ath-movil/' }], ayuda: 'Pon la comisión que aparece en tu contrato: cambia según el procesador y el tipo de tarjeta. La comisión se cobra sobre el total, con IVU incluido.',
    campos: [din('m', 'Venta con IVU', 75), pct('p', 'Comisión', 2.25), din('f', 'Cargo fijo por transacción', 0), num('n', 'Ventas como esta al mes', 200)],
    calcular(v) { if (!(v.m > 0)) return error('Escribe la venta.'); const c = v.m * pos(v.p) / 100 + pos(v.f); return salida('Te llega', v.m - c, [['Comisión', c], ['De verdad pagas', c / v.m * 100, 'pct'], ['Comisiones del mes', c * pos(v.n)], ['Comisiones del año', c * pos(v.n) * 12]], `Pagas <strong>${$f(c)}</strong> por esta venta.`); },
    claves: [/ath|comision.*(tarjeta|cobr)/], desdeTexto: h => ({ m: primero(h), p: h.pct })
  });

  T({
    id: 'tarifa-por-hora', prioridad: 14, titulo: 'Cuánto cobrar por hora si trabajas por tu cuenta', tituloCorto: 'Tarifa por hora', corto: 'Para que te quede lo que quieres.',
    desc: 'Calcula tu tarifa por hora según lo que quieres ganar, tus gastos y los impuestos de Puerto Rico.',
    fuentes: [F.irs1040, F.tasas], ayuda: 'Buscamos cuánto facturar para que, después de gastos, Seguro Social federal y contribución de Hacienda, te quede lo que pediste. Las horas que cobras son menos que las que trabajas: hay que buscar clientes, cotizar y cobrar.',
    campos: [din('q', 'Quiero ganar limpio por mes', 2500), din('g', 'Gastos del negocio por mes', 400), num('h', 'Horas que puedes facturar por semana', 25, 'horas'), num('w', 'Semanas de trabajo al año', 46, 'semanas')],
    calcular(v) { if (!(v.q > 0 && v.h > 0 && v.w > 0)) return error('Completa lo que quieres ganar, las horas y las semanas.'); const limpio = x => { const ss = cuentaPropia(x); return x - ss - contribucion(pos(x - ss / 2 - D.exPersonal), x).x; }; let a = 0, b = v.q * 48 + 1000; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (limpio(m) < v.q * 12) a = m; else b = m; } const f = b + pos(v.g) * 12, x = f / v.h / v.w; return salida('Cobra por hora', x, [['Facturas en el año', f], ['Gastos', pos(v.g) * 12], ['Impuestos', b - v.q * 12], ['Un trabajo de 8 horas', x * 8]], `Cobra al menos <strong>${$f(x)}</strong> la hora.`); },
    claves: [/tarifa|cuanto cobrar|cobrar por hora/], desdeTexto: h => ({ q: primero(h), h: h.horas })
  });

  T({
    id: 'nomina-o-contratista', prioridad: 16, titulo: 'Nómina o contratista: qué te conviene', tituloCorto: 'Nómina o contratista', corto: 'Un pago mayor puede dejarte menos.',
    desc: 'Compara un empleo en nómina con un contrato por servicios profesionales, después de impuestos y beneficios.',
    fuentes: [F.nomina, F.irs1040, F.bono], ayuda: 'Como contratista pagas las dos partes del Seguro Social y no tienes vacaciones, bono, desempleo ni SINOT. Sumamos al empleo el bono, las vacaciones y los días por enfermedad.',
    campos: [din('s', 'Sueldo en nómina por año', 34000), din('c', 'Pago como contratista por año', 40000), din('m', 'Lo que vale el plan médico del empleo por mes', 150)],
    calcular(v) { if (!(v.s > 0 && v.c > 0)) return error('Escribe los dos pagos.'); const b = Math.min(v.s * 0.02, 600), a = cheque(v.s).neto + b * 0.9 + pos(v.m) * 12, ss = cuentaPropia(v.c), x = v.c - ss - contribucion(pos(v.c - ss / 2 - D.exPersonal), v.c).x, lib = v.s / 260 * 21, d = a + lib - x; return salida(d > 0 ? 'La nómina vale más por' : 'El contrato vale más por', Math.abs(d), [['Nómina: te queda, con bono y plan', a], ['Nómina: valor de 21 días libres pagados', lib], ['Contratista: te queda', x], ['Seguro Social que pagas como contratista', ss]], `Para igualar la nómina, el contrato tendría que pagar cerca de <strong>${$f(v.c + d / 0.78)}</strong>.`); },
    claves: [/nomina o|contratista o|w-?2.*(480|1099)/], desdeTexto: h => ({ s: h.montos[0], c: h.montos[1] })
  });

  T({
    id: 'cuanto-tengo-que-vender', prioridad: 16, titulo: 'Cuánto tienes que vender para no perder', tituloCorto: 'Punto de equilibrio', corto: 'Las ventas que cubren tus gastos.',
    desc: 'Calcula cuántas ventas al mes necesitas para cubrir los gastos fijos de tu negocio.',
    fuentes: [F.patente], ayuda: 'Cada venta deja la diferencia entre el precio y lo que cuesta el producto. Con eso se pagan renta, luz, nómina y lo demás. Usa precios sin IVU: ese dinero no es tuyo.',
    campos: [din('f', 'Gastos fijos por mes', 4200), din('p', 'Precio promedio de venta, sin IVU', 25), din('c', 'Costo de cada unidad', 11), num('d', 'Días que abres al mes', 26, 'días')],
    calcular(v) { const m = pos(v.p) - pos(v.c); if (!(v.f > 0 && m > 0)) return error('El precio tiene que ser mayor que el costo.'); const u = Math.ceil(v.f / m); return salida('Tienes que vender', u, [['Ventas por mes', u * v.p], v.d > 0 && ['Por día', u / v.d, 'num', 'unidades'], ['Deja cada venta', m]], `A partir de la unidad <strong>${n(u)}</strong> empiezas a ganar.`, { f: 'entero', u: 'unidades por mes' }); },
    claves: [/punto de equilibrio|cuanto.*vender/], desdeTexto: h => ({ f: h.montos[0], p: h.montos[1], c: h.montos[2] })
  });

  T({
    id: 'ganancia-uber', prioridad: 15, titulo: 'Cuánto ganas con Uber o entregas', tituloCorto: 'Uber y entregas', corto: 'Después de gasolina, carro e impuestos.',
    desc: 'Calcula tu ganancia real por hora con Uber, Uber Eats o DoorDash en Puerto Rico.',
    fuentes: [F.daco, F.irs1040], ayuda: `Restamos gasolina, mantenimiento y Seguro Social por cuenta propia. La gasolina arranca con el promedio de las marcas que publica DACO: ${n(litro() * 100, 1)} centavos por litro. Pon lo que te deposita la aplicación, no lo que paga el cliente.`,
    campos: [din('s', 'Te depositan por semana', 550), num('h', 'Horas por semana', 35, 'horas'), num('m', 'Millas por semana', 450, 'millas'), num('r', 'Rendimiento del carro', 30, 'mi/gal'), din('g', 'Gasolina, por litro', Math.round(litro() * 1000) / 1000), din('d', 'Gomas, aceite y desgaste por milla', 0.1)],
    calcular(v) { if (!(v.s > 0 && v.h > 0 && v.r > 0)) return error('Completa el depósito, las horas y el rendimiento.'); const g = pos(v.m) / v.r * D.galon * pos(v.g), d = pos(v.m) * pos(v.d), x = v.s - g - d, ss = cuentaPropia(x * 52) / 52, q = x - ss; return salida('Ganas por hora', q / v.h, [['Gasolina', g], ['Desgaste del carro', d], ['Seguro Social y Medicare', ss], ['Te queda por semana', q], ['Te queda por mes', q * 52 / 12]], q / v.h < D.minimo ? `Es menos que el salario mínimo de ${$f(D.minimo)}, y sin beneficios.` : `Te quedan <strong>${$f(q)}</strong> por semana, antes de la contribución de Hacienda.`); },
    claves: [/uber|doordash|entregas|delivery/], desdeTexto: h => ({ s: primero(h), h: h.horas })
  });
})();
