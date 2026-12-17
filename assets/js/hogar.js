/* Hogar y vida diaria: sirven en cualquier país. */
(function () {
  'use strict';
  const C = window.Calc;
  const n = (x, d = 1) => x.toLocaleString('es', { maximumFractionDigits: d });
  const R = d => C.registrar(Object.assign({ pais: 'general', cat: 'hogar' }, d));

  R({
    id: 'propina', titulo: 'Calculadora de propina',
    corto: 'Propina y cuánto paga cada uno.',
    desc: 'Calculá la propina de la cuenta y cuánto le toca pagar a cada persona.',
    ayuda: 'En muchos países se deja entre 10 % y 15 % en restaurantes.',
    campos: [{ id: 'cuenta', label: 'Total de la cuenta', tipo: 'dinero', valor: 60000 }, { id: 'pct', label: 'Propina', tipo: 'opciones', valor: 10, opciones: [[0, 'Sin propina'], [10, '10 %'], [15, '15 %'], [20, '20 %']] }, { id: 'personas', label: 'Personas', tipo: 'num', valor: 4 }],
    calcular(v, x) {
      if (!(v.cuenta > 0 && v.personas >= 1)) return { error: 'Completá la cuenta y las personas.' };
      const p = v.cuenta * v.pct / 100, t = v.cuenta + p;
      return { principal: { l: 'Cada uno paga', v: t / v.personas }, filas: [{ l: 'Propina', v: p }, { l: 'Total con propina', v: t }] };
    },
    claves: [/propina/]
  });

  R({
    id: 'dividir-gastos', titulo: 'Dividir gastos entre amigos',
    corto: 'Quién le debe a quién después de una salida o un viaje.',
    desc: 'Anotá cuánto puso cada uno y te decimos cuánto le corresponde a cada persona y las transferencias para quedar a mano.',
    ayuda: 'Escribí cada persona con lo que pagó, separadas por punto y coma, por ejemplo: Ana 30000; Juan 0; Lu 15000. Calculamos la parte de cada uno y quién le paga a quién con la menor cantidad de transferencias.',
    campos: [{ id: 'lista', label: 'Personas y lo que pagó cada una', tipo: 'texto', valor: 'Ana 30000; Juan 0; Lu 15000; Pedro 5000', ph: 'Nombre monto; Nombre monto' }],
    calcular(v, x) {
      const ps = String(v.lista).split(';').map(s => s.trim()).filter(Boolean).map(s => { const m = s.match(/^(.*?)[\s:=]+([\d.,]+)$/); return m ? { nom: m[1].trim(), pago: C.leerNumero(m[2]) } : { nom: s, pago: 0 }; }).filter(p => p.nom);
      if (ps.length < 2) return { error: 'Escribí al menos dos personas, separadas por punto y coma.' };
      const tot = ps.reduce((a, p) => a + (p.pago || 0), 0), parte = tot / ps.length;
      const deu = ps.map(p => ({ nom: p.nom, s: (p.pago || 0) - parte }));
      const pos = deu.filter(d => d.s > 0.5).sort((a, b) => b.s - a.s), neg = deu.filter(d => d.s < -0.5).sort((a, b) => a.s - b.s), tr = [];
      let i = 0, j = 0;
      while (i < neg.length && j < pos.length) { const m = Math.min(-neg[i].s, pos[j].s); tr.push({ l: `${neg[i].nom} le paga a ${pos[j].nom}`, v: m }); neg[i].s += m; pos[j].s -= m; if (-neg[i].s < 0.5) i++; if (pos[j].s < 0.5) j++; }
      return { principal: { l: 'Le corresponde a cada uno', v: parte }, filas: [{ l: 'Total gastado', v: tot }, ...tr],
        explicacion: [tr.length ? `Con ${tr.length} transferencia${tr.length > 1 ? 's' : ''} quedan todos a mano.` : 'Ya están todos a mano.'] };
    },
    claves: [/dividir|gastos compartidos|quien le debe/]
  });

  R({
    id: 'consumo-electrico', titulo: 'Calculadora de consumo eléctrico',
    corto: 'Cuánto gasta un electrodoméstico por mes.',
    desc: 'Con la potencia del aparato, las horas de uso y el precio del kWh de tu factura, calculá cuánto consume y cuánto te cuesta.',
    ayuda: 'Consumo (kWh) = potencia (W) × horas ÷ 1000. La potencia figura en la etiqueta del aparato. El precio del kWh sale de tu factura (cargo variable).',
    campos: [{ id: 'w', label: 'Potencia', tipo: 'num', u: 'W', valor: 1500 }, { id: 'h', label: 'Horas de uso por día', tipo: 'num', valor: 4 }, { id: 'dias', label: 'Días de uso por mes', tipo: 'num', valor: 30 }, { id: 'precio', label: 'Precio del kWh', tipo: 'dinero', valor: 150 }],
    calcular(v, x) {
      if (!(v.w > 0 && v.h > 0)) return { error: 'Completá potencia y horas.' };
      const kwh = v.w * v.h * (v.dias || 30) / 1000;
      return { principal: { l: 'Costo por mes', v: kwh * (v.precio || 0) }, filas: [{ l: 'Consumo por mes', v: kwh, f: 'num', u: 'kWh' }, { l: 'Costo por hora de uso', v: v.w / 1000 * (v.precio || 0) }, { l: 'Costo por año', v: kwh * 12 * (v.precio || 0) }] };
    },
    claves: [/consumo electrico|cuanto gasta.*(aire|estufa|heladera)|kwh/], prioridad: 2
  });

  R({
    id: 'costo-viaje', titulo: 'Calculadora de costo de viaje en auto',
    corto: 'Cuánto sale el combustible de un viaje y cuánto paga cada uno.',
    desc: 'Ingresá la distancia, el consumo del auto y el precio del combustible, y sumá peajes para saber el costo total y por persona.',
    ayuda: 'Litros = km ÷ km por litro. Costo = litros × precio + peajes.',
    campos: [{ id: 'km', label: 'Distancia total (ida y vuelta)', tipo: 'num', u: 'km', valor: 800 }, { id: 'kml', label: 'Consumo del auto', tipo: 'num', u: 'km por litro', valor: 12 }, { id: 'precio', label: 'Precio del litro', tipo: 'dinero', valor: 1500 }, { id: 'peajes', label: 'Peajes', tipo: 'dinero', valor: 10000 }, { id: 'personas', label: 'Personas', tipo: 'num', valor: 3 }],
    calcular(v, x) {
      if (!(v.km > 0 && v.kml > 0)) return { error: 'Completá distancia y consumo.' };
      const l = v.km / v.kml, t = l * (v.precio || 0) + (v.peajes || 0);
      return { principal: { l: 'Costo total del viaje', v: t }, filas: [{ l: 'Litros necesarios', v: l, f: 'num', u: 'L' }, { l: 'Por persona', v: t / Math.max(1, v.personas || 1) }, { l: 'Por kilómetro', v: t / v.km }] };
    },
    claves: [/viaje|nafta|combustible|ruta/], prioridad: 3
  });

  R({
    id: 'pintura', titulo: 'Calculadora de pintura',
    corto: 'Cuántos litros de pintura comprar para una habitación.',
    desc: 'Calculá la superficie de las paredes, descontá puertas y ventanas y obtené cuántos litros de pintura necesitás.',
    ayuda: 'Superficie = perímetro × altura − aberturas. Una pintura látex rinde entre 8 y 12 m² por litro por mano (mirá la lata). Se suelen dar 2 manos.',
    campos: [{ id: 'largo', label: 'Largo del ambiente', tipo: 'num', u: 'm', valor: 4 }, { id: 'ancho', label: 'Ancho', tipo: 'num', u: 'm', valor: 3 }, { id: 'alto', label: 'Altura', tipo: 'num', u: 'm', valor: 2.6 }, { id: 'aberturas', label: 'Puertas y ventanas', tipo: 'num', u: 'm²', valor: 4 }, { id: 'techo', label: '¿Pintás el techo?', tipo: 'opciones', valor: 'no', opciones: [['no', 'No'], ['si', 'Sí']] }, { id: 'manos', label: 'Manos', tipo: 'num', valor: 2 }, { id: 'rinde', label: 'Rendimiento', tipo: 'num', u: 'm² por litro', valor: 10 }],
    calcular(v) {
      if (!(v.largo > 0 && v.ancho > 0 && v.alto > 0 && v.rinde > 0)) return { error: 'Completá las medidas.' };
      const sup = 2 * (v.largo + v.ancho) * v.alto - (v.aberturas || 0) + (v.techo === 'si' ? v.largo * v.ancho : 0), l = sup * (v.manos || 1) / v.rinde;
      return { principal: { l: 'Pintura necesaria', v: Math.ceil(l * 1.1), f: 'entero', u: 'litros' }, filas: [{ l: 'Superficie a pintar', v: sup, f: 'num', u: 'm²' }, { l: 'Litros exactos (sin margen)', v: l, f: 'num', u: 'L' }],
        explicacion: [`Son ${n(sup)} m² a ${v.manos} manos. Te recomendamos comprar <strong>${Math.ceil(l * 1.1)} litros</strong> (10 % de margen).`] };
    },
    claves: [/pintura|pintar/]
  });

  R({
    id: 'ceramicos', titulo: 'Calculadora de cerámicos y porcelanatos',
    corto: 'Cuántas cajas de piso comprar.',
    desc: 'Calculá cuántos metros cuadrados y cajas de cerámico o porcelanato necesitás, con el desperdicio por cortes.',
    ayuda: 'm² necesarios = largo × ancho × (1 + desperdicio). Colocación recta: 5 a 10 % de desperdicio; en diagonal: 15 %.',
    campos: [{ id: 'largo', label: 'Largo', tipo: 'num', u: 'm', valor: 4 }, { id: 'ancho', label: 'Ancho', tipo: 'num', u: 'm', valor: 3.5 }, { id: 'caja', label: 'm² por caja', tipo: 'num', valor: 2.2 }, { id: 'desp', label: 'Desperdicio', tipo: 'pct', valor: 10 }],
    calcular(v) {
      if (!(v.largo > 0 && v.ancho > 0 && v.caja > 0)) return { error: 'Completá las medidas.' };
      const m2 = v.largo * v.ancho, nec = m2 * (1 + (v.desp || 0) / 100), cajas = Math.ceil(nec / v.caja);
      return { principal: { l: 'Cajas a comprar', v: cajas, f: 'entero', u: 'cajas' }, filas: [{ l: 'Superficie', v: m2, f: 'num', u: 'm²' }, { l: 'Con desperdicio', v: nec, f: 'num', u: 'm²' }, { l: 'Total comprado', v: cajas * v.caja, f: 'num', u: 'm²' }] };
    },
    claves: [/ceramic|porcelanato|baldosa|piso/]
  });

  R({
    id: 'frigorias', titulo: 'Calculadora de frigorías para aire acondicionado',
    corto: 'Qué aire acondicionado necesitás según el ambiente.',
    desc: 'Estimá las frigorías que necesita un ambiente según sus metros cuadrados, la exposición al sol y la cantidad de personas.',
    ayuda: 'Referencia práctica: unas 50 frigorías por m³ (o unas 130 a 150 por m² con techo de 2,6 m), más extra por sol fuerte y por cada persona. Para casos especiales consultá con un instalador.',
    campos: [{ id: 'm2', label: 'Superficie', tipo: 'num', u: 'm²', valor: 16 }, { id: 'alto', label: 'Altura', tipo: 'num', u: 'm', valor: 2.6 }, { id: 'sol', label: 'Sol directo o último piso', tipo: 'opciones', valor: 'no', opciones: [['no', 'No'], ['si', 'Sí']] }, { id: 'pers', label: 'Personas habitualmente', tipo: 'num', valor: 2 }],
    calcular(v) {
      if (!(v.m2 > 0 && v.alto > 0)) return { error: 'Completá superficie y altura.' };
      const fg = v.m2 * v.alto * 50 * (v.sol === 'si' ? 1.15 : 1) + Math.max(0, (v.pers || 0) - 1) * 150;
      const eq = [2250, 3000, 4500, 5500, 6000, 7500, 9000].find(x => x >= fg);
      return { principal: { l: 'Frigorías necesarias', v: fg, f: 'entero', u: 'frigorías/h' }, filas: [{ l: 'Equipo comercial sugerido', v: eq ? `${n(eq, 0)} frigorías` : 'Más de un equipo', f: 'texto' }, { l: 'Equivale en BTU/h', v: fg * 3.968, f: 'entero' }] };
    },
    claves: [/frigoria|aire acondicionado/]
  });

  R({
    id: 'hormigon', titulo: 'Calculadora de hormigón para losas y contrapisos',
    corto: 'Metros cúbicos y bolsas de cemento para una losa o contrapiso.',
    desc: 'Calculá el volumen de hormigón y una estimación de cemento, arena y piedra para una losa o contrapiso.',
    ayuda: 'Volumen = largo × ancho × espesor. Para un hormigón común (proporción 1:3:3) se usan unas 7 bolsas de 50 kg de cemento, 0,5 m³ de arena y 0,6 m³ de piedra por m³. Son valores orientativos.',
    campos: [{ id: 'largo', label: 'Largo', tipo: 'num', u: 'm', valor: 5 }, { id: 'ancho', label: 'Ancho', tipo: 'num', u: 'm', valor: 4 }, { id: 'esp', label: 'Espesor', tipo: 'num', u: 'cm', valor: 10 }],
    calcular(v) {
      if (!(v.largo > 0 && v.ancho > 0 && v.esp > 0)) return { error: 'Completá las medidas.' };
      const m3 = v.largo * v.ancho * v.esp / 100 * 1.05;
      return { principal: { l: 'Hormigón necesario', v: m3, f: 'num', u: 'm³' }, filas: [{ l: 'Cemento (bolsas de 50 kg)', v: Math.ceil(m3 * 7), f: 'entero', u: 'bolsas' }, { l: 'Arena', v: m3 * 0.5, f: 'num', u: 'm³' }, { l: 'Piedra', v: m3 * 0.6, f: 'num', u: 'm³' }] };
    },
    claves: [/hormigon|cemento|losa|contrapiso/]
  });

  R({
    id: 'rendimiento-auto', titulo: 'Calculadora de consumo real del auto',
    corto: 'Cuántos km por litro hace tu auto de verdad.',
    desc: 'Llená el tanque, anotá los kilómetros y en la próxima carga calculá el consumo real y el costo por kilómetro.',
    ayuda: 'Consumo = km recorridos ÷ litros cargados para volver a llenar el tanque.',
    campos: [{ id: 'km', label: 'Km recorridos desde la última carga completa', tipo: 'num', valor: 450 }, { id: 'l', label: 'Litros cargados', tipo: 'num', valor: 38 }, { id: 'precio', label: 'Precio del litro', tipo: 'dinero', valor: 1500 }],
    calcular(v, x) {
      if (!(v.km > 0 && v.l > 0)) return { error: 'Completá km y litros.' };
      return { principal: { l: 'Consumo real', v: v.km / v.l, f: 'num', u: 'km por litro' }, filas: [{ l: 'Litros cada 100 km', v: v.l / v.km * 100, f: 'num' }, { l: 'Costo por km', v: v.l * (v.precio || 0) / v.km }, { l: 'Costo cada 100 km', v: v.l * (v.precio || 0) / v.km * 100 }] };
    },
    claves: [/cuanto consume mi auto|consumo real/]
  });

  R({
    id: 'edad-mascota', titulo: 'Edad de tu perro o gato en años humanos',
    corto: 'La edad de tu mascota en años de persona.',
    desc: 'La regla de "multiplicar por 7" no es exacta. Calculá la edad equivalente de tu perro (según su tamaño) o de tu gato.',
    ayuda: 'Los primeros dos años cuentan como unos 24 años humanos; después, cada año suma 4 (gatos y perros chicos), 5 (medianos) o 6 a 7 (grandes).',
    campos: [{ id: 'tipo', label: 'Mascota', tipo: 'opciones', valor: 'perro-m', opciones: [['gato', 'Gato'], ['perro-c', 'Perro chico'], ['perro-m', 'Perro mediano'], ['perro-g', 'Perro grande']] }, { id: 'anios', label: 'Edad', tipo: 'num', u: 'años', valor: 5 }],
    calcular(v) {
      if (!(v.anios >= 0)) return { error: 'Ingresá la edad.' };
      const extra = { gato: 4, 'perro-c': 4, 'perro-m': 5, 'perro-g': 6.5 }[v.tipo], a = v.anios;
      const h = a <= 1 ? a * 15 : a <= 2 ? 15 + (a - 1) * 9 : 24 + (a - 2) * extra;
      return { principal: { l: 'Edad en años humanos', v: h, f: 'entero', u: 'años' } };
    },
    claves: [/perro|gato|mascota/]
  });
})();
