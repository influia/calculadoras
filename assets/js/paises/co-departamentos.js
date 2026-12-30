/* Colombia por departamento: datos (cuota monetaria, gasolina, IVA) y calculadoras que dependen de ellos.
   ENERO: cuota monetaria nueva (Superintendencia del Subsidio Familiar) y precios de la gasolina de cada mes. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.co.util;
  const { $f, n, D, entero, pos, error, salida, R, din, num, op, siNo } = U;
  const REGIONES = { andina: { nombre: 'Andina', color: '#4fc1c6' }, caribe: { nombre: 'Caribe', color: '#f7e463' }, pacifica: { nombre: 'Pacífica', color: '#8c9bff' }, orinoquia: { nombre: 'Orinoquía', color: '#ff9f6b' }, amazonia: { nombre: 'Amazonía', color: '#7bd88f' } };
  const FUENTES = {
    cuota: { t: 'Cuota monetaria de 2026 por departamento (Resolución 0091 de 2026)', url: 'https://asocajas.org.co/estos-son-los-valores-de-la-cuota-monetaria-para-2026/' },
    gas: { t: 'Gasolina y ACPM en diciembre de 2026', url: 'https://www.portafolio.co/economia/gasolina-y-acpm-no-subiran-en-diciembre-de-2026-estos-son-los-precios-por-ciudad-en-colombia-507468' },
    iva: { t: 'DIAN: departamentos con exclusión de IVA', url: 'https://normograma.dian.gov.co/dian/compilacion/docs/oficio_dian_10877_2024.htm' }
  };
  /* id, nombre, capital, región, cuota monetaria 2026, [ciudad, gasolina, ACPM], IVA */
  const lista = [
    ['amazonas', 'Amazonas', 'Leticia', 'amazonia', 57051, null, 'parte'], ['antioquia', 'Antioquia', 'Medellín', 'andina', 73152, ['Medellín', 16251, 11641]], ['arauca', 'Arauca', 'Arauca', 'orinoquia', 74462], ['atlantico', 'Atlántico', 'Barranquilla', 'caribe', 58150, ['Barranquilla', 15964, 11291]],
    ['bogota', 'Bogotá', 'Bogotá', 'andina', 73085, ['Bogotá', 16331, 11616]], ['bolivar', 'Bolívar', 'Cartagena', 'caribe', 56583, ['Cartagena', 15921, 11256]], ['boyaca', 'Boyacá', 'Tunja', 'andina', 59987], ['caldas', 'Caldas', 'Manizales', 'andina', 68751, ['Manizales', 16304, 11688]],
    ['caqueta', 'Caquetá', 'Florencia', 'amazonia', 73734], ['casanare', 'Casanare', 'Yopal', 'orinoquia', 69874], ['cauca', 'Cauca', 'Popayán', 'pacifica', 70920], ['cesar', 'Cesar', 'Valledupar', 'caribe', 56888], ['choco', 'Chocó', 'Quibdó', 'pacifica', 64019],
    ['cordoba', 'Córdoba', 'Montería', 'caribe', 70466, ['Montería', 16171, 11506]], ['cundinamarca', 'Cundinamarca', 'Bogotá', 'andina', 73085], ['guainia', 'Guainía', 'Inírida', 'amazonia', 83990, null, 'basicos'], ['guaviare', 'Guaviare', 'San José del Guaviare', 'amazonia', 98335, null, 'basicos'], ['huila', 'Huila', 'Neiva', 'andina', 72042],
    ['la-guajira', 'La Guajira', 'Riohacha', 'caribe', 53493], ['magdalena', 'Magdalena', 'Santa Marta', 'caribe', 57290], ['meta', 'Meta', 'Villavicencio', 'orinoquia', 63321, ['Villavicencio', 16431, 11716]], ['narino', 'Nariño', 'Pasto', 'pacifica', 70581, ['Pasto', 13920, 10529]], ['norte-de-santander', 'Norte de Santander', 'Cúcuta', 'andina', 64661, ['Cúcuta', 14281, 9486]],
    ['putumayo', 'Putumayo', 'Mocoa', 'amazonia', 71739], ['quindio', 'Quindío', 'Armenia', 'andina', 70676], ['risaralda', 'Risaralda', 'Pereira', 'andina', 73832, ['Pereira', 16276, 11703]], ['san-andres', 'San Andrés y Providencia', 'San Andrés', 'caribe', 78192, null, 'total'], ['santander', 'Santander', 'Bucaramanga', 'andina', 64018, ['Bucaramanga', 16089, 11364]],
    ['sucre', 'Sucre', 'Sincelejo', 'caribe', 62407], ['tolima', 'Tolima', 'Ibagué', 'andina', 66916, ['Ibagué', 16245, 11607]], ['valle-del-cauca', 'Valle del Cauca', 'Cali', 'pacifica', 73657, ['Cali', 16339, 11763]], ['vaupes', 'Vaupés', 'Mitú', 'amazonia', 74149, null, 'basicos'], ['vichada', 'Vichada', 'Puerto Carreño', 'orinoquia', 99211, null, 'basicos']
  ].map(([id, nombre, capital, region, cuota, g, iva]) => ({ id, nombre, capital, region, cuota, gas: g ? { ciudad: g[0], c: g[1], a: g[2] } : null, iva: iva || '', calcs: ['co/cuota-monetaria', ...(g ? ['co/tanque-de-gasolina'] : []), 'co/gastos-de-escritura'] }));
  const IVA = { total: 'No se paga IVA en la isla', basicos: 'Sin IVA en alimentos, ropa, aseo, medicamentos y materiales de construcción', parte: 'Sin IVA en compras hechas bajo los convenios con Perú y Brasil' };
  const por = Object.fromEntries(lista.map(p => [p.id, p]));
  (C.zonas = C.zonas || {}).co = { lista, por, REGIONES, FUENTES, IVA };
  const s = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), url = q => 'co/departamentos.html#' + q.id;
  const buscar = (h, L) => { const p = L.slice().sort((a, b) => b.nombre.length - a.nombre.length).find(q => h.texto.includes(s(q.nombre)) || h.texto.includes(s(q.capital))); return p && p.id; };

  R({
    id: 'cuota-monetaria', cat: 'trabajo', prioridad: 11, titulo: 'Subsidio familiar: cuota monetaria', corto: 'Cuánto te paga la caja por cada hijo.',
    desc: 'Calcula la cuota monetaria que te paga tu caja de compensación por cada hijo o persona a cargo, según tu departamento.',
    fuentes: [FUENTES.cuota, { t: 'Requisitos de la cuota monetaria', url: 'https://canaltrece.com.co/noticias/cuota-monetaria-subsidio-familiar/' }], ayuda: `Valores de 2026: los de 2027 salen a finales de enero y se pagan desde ese mes. La reciben trabajadores que ganan hasta cuatro salarios mínimos (${$f(4 * D.sm)}), siempre que con su pareja no pasen de seis (${$f(6 * D.sm)}), y que trabajen al menos 96 horas al mes. Los hijos cuentan hasta los 18 años; de 12 en adelante deben estudiar. Por una persona con discapacidad se paga doble. En el sector agropecuario suma 15%.`,
    campos: [op('dep', 'Departamento donde trabajas', 'bogota', lista.map(p => [p.id, p.nombre])), num('h', 'Hijos o personas a cargo', 2), num('x', 'De ellos, con discapacidad', 0), din('s', 'Tu sueldo', 2500000), din('p', 'Sueldo de tu pareja', 0), siNo('ag', '¿Trabajas en el sector agropecuario?')],
    calcular(v) {
      const d = por[v.dep], h = entero(v.h); if (!h) return error('Escribe cuántas personas tienes a cargo.'); if (!(v.s > 0)) return error('Escribe tu sueldo.');
      const no = v.s > 4 * D.sm ? 'Ganas más de cuatro salarios mínimos.' : v.s + pos(v.p) > 6 * D.sm ? 'Entre los dos ganan más de seis salarios mínimos.' : '', c = d.cuota * (v.ag === 'si' ? 1.15 : 1), x = no ? 0 : c * (h + Math.min(h, entero(v.x)));
      return salida('Cuota monetaria al mes', x, [[`Por persona en ${d.nombre}`, c], ['En el año', x * 12]], no ? `<strong>No te toca</strong>: ${no.toLowerCase()} Puedes usar los demás servicios de la caja.` : `Tu caja te paga <strong>${$f(x)}</strong> al mes por ${h} persona${h > 1 ? 's' : ''}.`, { ranking: { titulo: 'Cuota por persona en cada departamento', filas: lista.map(q => ({ id: q.id, l: q.nombre, v: q.cuota, url: url(q) })), actual: d.id } });
    },
    claves: [/cuota monetaria|subsidio familiar|subsidio.*hijos?|caja de compensacion/], desdeTexto: h => ({ dep: buscar(h, lista), h: h.hijos || undefined, s: primero(h) })
  });
  function primero(h) { return h.montos[0]; }

  const G = lista.filter(p => p.gas);
  R({
    id: 'tanque-de-gasolina', cat: 'hogar', prioridad: 10, titulo: 'Llenar el tanque: gasolina por ciudad', corto: 'Precio del galón en 13 ciudades.',
    desc: 'Calcula cuánto cuesta llenar el tanque o hacer un viaje con el precio de la gasolina o el ACPM de tu ciudad.',
    fuentes: [FUENTES.gas], ayuda: 'Precios de referencia de diciembre de 2026 por galón. Cambian cada mes y cada estación puede variar. En 2027 el IVA de la gasolina sube de 5% a 19%, así que el precio puede aumentar: si tu estación ya cambió, escribe el nuevo.',
    campos: [op('dep', 'Ciudad', 'bogota', G.map(p => [p.id, p.gas.ciudad])), op('t', 'Combustible', 'c', [['c', 'Gasolina corriente'], ['a', 'ACPM (diésel)']]), num('g', 'Galones', 10, 'galones'), num('r', 'Rendimiento', 40, 'km por galón'), din('p', 'Precio de tu estación', 0, 'Opcional.')],
    calcular(v) {
      const d = por[v.dep]; if (!(v.g > 0)) return error('Escribe los galones.'); const p = v.p > 0 ? v.p : d.gas[v.t], x = p * v.g, km = v.g * pos(v.r), nom = v.t === 'c' ? 'gasolina' : 'ACPM';
      return salida('Pagas', x, [['Precio del galón', p], ['Precio por litro', p / 3.7854], km > 0 && ['Te alcanza para', km, 'entero', 'km'], km > 0 && ['Cada 100 km', p * 100 / v.r]], `Por ${n(v.g)} galones pagas <strong>${$f(x)}</strong> en ${d.gas.ciudad}.`, { ranking: { titulo: `Galón de ${nom} por ciudad`, filas: G.map(q => ({ id: q.id, l: q.gas.ciudad, v: q.gas[v.t], url: url(q) })), actual: d.id } });
    },
    claves: [/gasolina|acpm|diesel|tanque|galon/], desdeTexto: h => ({ dep: buscar(h, G), g: primero(h) < 200 ? primero(h) : undefined })
  });
})();
