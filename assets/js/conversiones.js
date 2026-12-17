/* Conversores de unidades: sirven en cualquier país. */
(function () {
  'use strict';
  const C = window.Calc;
  const n = (x) => x.toLocaleString('es', { maximumFractionDigits: Math.abs(x) < 1 && x !== 0 ? 6 : 4 });

  function conversor(id, titulo, corto, unidades, de, a, valor, claves, ayuda) {
    C.registrar({
      pais: 'general', cat: 'conversiones', id, titulo, corto, desc: corto + ' Elegí la unidad de origen y la de destino, y mirá también todas las equivalencias.', ayuda, claves,
      campos: [{ id: 'valor', label: 'Cantidad', tipo: 'num', valor }, { id: 'de', label: 'De', tipo: 'opciones', valor: de, opciones: unidades.map(u => [u[0], u[1]]) }, { id: 'a', label: 'A', tipo: 'opciones', valor: a, opciones: unidades.map(u => [u[0], u[1]]) }],
      calcular(v) {
        if (!isFinite(v.valor)) return { error: 'Ingresá una cantidad.' };
        const U = Object.fromEntries(unidades.map(u => [u[0], u]));
        const base = U[v.de][2](v.valor, true), conv = k => U[k][2](base, false);
        return { principal: { l: `${n(v.valor)} en ${U[v.de][1].toLowerCase()} equivale a`, v: conv(v.a), f: 'num', u: U[v.a][1].toLowerCase() },
          filas: unidades.filter(u => u[0] !== v.a && u[0] !== v.de).map(u => ({ l: u[1], v: conv(u[0]), f: 'num' })) };
      }
    });
  }
  /* Unidad lineal: factor respecto a la unidad base */
  const L = (k, nombre, f) => [k, nombre, (x, aBase) => aBase ? x * f : x / f];

  conversor('longitud', 'Conversor de longitud', 'Convertí entre milímetros, centímetros, metros, kilómetros, pulgadas, pies, yardas y millas.',
    [L('mm', 'Milímetros', 0.001), L('cm', 'Centímetros', 0.01), L('m', 'Metros', 1), L('km', 'Kilómetros', 1000), L('in', 'Pulgadas', 0.0254), L('ft', 'Pies', 0.3048), L('yd', 'Yardas', 0.9144), L('mi', 'Millas', 1609.344)],
    'in', 'cm', 32, [/pulgada|centimetro|metro|milla|pie\b/], '1 pulgada = 2,54 cm. 1 pie = 30,48 cm. 1 milla = 1,609 km.');
  conversor('peso', 'Conversor de peso', 'Convertí entre gramos, kilos, toneladas, onzas y libras.',
    [L('g', 'Gramos', 0.001), L('kg', 'Kilogramos', 1), L('t', 'Toneladas', 1000), L('oz', 'Onzas', 0.028349523), L('lb', 'Libras', 0.45359237)],
    'lb', 'kg', 10, [/libra|onza|kilo|gramo/], '1 libra = 0,4536 kg. 1 onza = 28,35 g.');
  conversor('volumen', 'Conversor de volumen y medidas de cocina', 'Convertí entre mililitros, litros, metros cúbicos, galones, tazas y cucharadas.',
    [L('ml', 'Mililitros', 0.001), L('l', 'Litros', 1), L('m3', 'Metros cúbicos', 1000), L('gal', 'Galones (EE. UU.)', 3.785411784), L('floz', 'Onzas líquidas', 0.0295735), L('taza', 'Tazas (240 ml)', 0.24), L('cda', 'Cucharadas (15 ml)', 0.015), L('cdta', 'Cucharaditas (5 ml)', 0.005)],
    'taza', 'ml', 2, [/litro|galon|taza|cuchar|mililitro/], 'Las medidas de cocina son aproximadas: 1 taza = 240 ml, 1 cucharada = 15 ml, 1 cucharadita = 5 ml.');
  conversor('superficie', 'Conversor de superficie', 'Convertí entre metros cuadrados, hectáreas, kilómetros cuadrados, pies cuadrados y acres.',
    [L('cm2', 'Centímetros cuadrados', 1e-4), L('m2', 'Metros cuadrados', 1), L('ha', 'Hectáreas', 1e4), L('km2', 'Kilómetros cuadrados', 1e6), L('ft2', 'Pies cuadrados', 0.09290304), L('acre', 'Acres', 4046.8564224)],
    'ha', 'm2', 1, [/hectarea|metros cuadrados|acre|superficie/], '1 hectárea = 10.000 m². 1 acre = 4.046,86 m².');
  conversor('velocidad', 'Conversor de velocidad', 'Convertí entre kilómetros por hora, metros por segundo, millas por hora y nudos.',
    [L('kmh', 'Km/h', 1), L('ms', 'Metros por segundo', 3.6), L('mph', 'Millas por hora', 1.609344), L('kn', 'Nudos', 1.852)],
    'mph', 'kmh', 60, [/km\/h|millas por hora|nudos|velocidad/]);
  conversor('temperatura', 'Conversor de temperatura', 'Pasá grados Celsius a Fahrenheit y Kelvin, y al revés.',
    [['c', 'Grados Celsius', (x, b) => x], ['f', 'Grados Fahrenheit', (x, b) => b ? (x - 32) * 5 / 9 : x * 9 / 5 + 32], ['k', 'Kelvin', (x, b) => b ? x - 273.15 : x + 273.15]],
    'f', 'c', 100, [/celsius|fahrenheit|kelvin|temperatura|grados/], '°F = °C × 9/5 + 32. K = °C + 273,15.');
  conversor('datos', 'Conversor de unidades de datos', 'Convertí entre bits, bytes, kilobytes, megas, gigas y teras.',
    [L('bit', 'Bits', 1 / 8), L('B', 'Bytes', 1), L('KB', 'Kilobytes', 1024), L('MB', 'Megabytes', 1024 ** 2), L('GB', 'Gigabytes', 1024 ** 3), L('TB', 'Terabytes', 1024 ** 4)],
    'GB', 'MB', 1, [/megas?|gigas?|gb|mb|tera|bytes?/], 'Usamos múltiplos de 1024 (como el sistema operativo). Los fabricantes de discos usan 1000, por eso un disco de 1 TB muestra unos 931 GB.');
  conversor('presion', 'Conversor de presión', 'Convertí entre PSI, bar, atmósferas y kilopascales, por ejemplo para inflar las cubiertas.',
    [L('psi', 'PSI (libras)', 0.0689476), L('bar', 'Bar', 1), L('atm', 'Atmósferas', 1.01325), L('kpa', 'Kilopascales', 0.01)],
    'psi', 'bar', 32, [/psi|presion|libras de aire|cubierta/]);
  conversor('energia', 'Conversor de energía', 'Convertí entre kilovatios hora, calorías, kilocalorías, julios y BTU.',
    [L('kwh', 'Kilovatios hora', 3.6e6), L('kcal', 'Kilocalorías', 4184), L('cal', 'Calorías', 4.184), L('kj', 'Kilojulios', 1000), L('j', 'Julios', 1), L('btu', 'BTU', 1055.06)],
    'kcal', 'kj', 2000, [/kwh|kilocaloria|julio|btu/], 'Ojo: en los envases, "calorías" casi siempre significa kilocalorías.');
  conversor('potencia', 'Conversor de potencia', 'Convertí entre vatios, kilovatios, caballos de fuerza (HP), caballos de vapor (CV) y frigorías por hora.',
    [L('w', 'Vatios', 1), L('kw', 'Kilovatios', 1000), L('hp', 'Caballos de fuerza (HP)', 745.7), L('cv', 'Caballos de vapor (CV)', 735.5), L('fg', 'Frigorías por hora', 1.163), L('btuh', 'BTU por hora', 0.29307)],
    'hp', 'kw', 100, [/watts?|vatios|caballos|\bhp\b|\bcv\b/]);
  conversor('angulos', 'Conversor de ángulos', 'Convertí entre grados, radianes y gradianes.',
    [L('deg', 'Grados', Math.PI / 180), L('rad', 'Radianes', 1), L('grad', 'Gradianes', Math.PI / 200)],
    'deg', 'rad', 180, [/radian|angulo/]);

  C.registrar({
    pais: 'general', cat: 'conversiones', id: 'consumo-combustible', titulo: 'Conversor de consumo de combustible',
    corto: 'Pasá de km por litro a litros cada 100 km y millas por galón.',
    desc: 'Convertí el consumo de un auto entre kilómetros por litro, litros cada 100 km y millas por galón.',
    ayuda: 'L/100 km = 100 ÷ km/l. MPG (EE. UU.) = km/l × 2,352.',
    campos: [{ id: 'valor', label: 'Consumo', tipo: 'num', valor: 12 }, { id: 'de', label: 'Unidad', tipo: 'opciones', valor: 'kml', opciones: [['kml', 'Km por litro'], ['l100', 'Litros cada 100 km'], ['mpg', 'Millas por galón']] }],
    calcular(v) {
      if (!(v.valor > 0)) return { error: 'Ingresá el consumo.' };
      const kml = v.de === 'kml' ? v.valor : v.de === 'l100' ? 100 / v.valor : v.valor / 2.352146;
      return { principal: { l: 'Litros cada 100 km', v: 100 / kml, f: 'num', u: 'L/100 km' }, filas: [{ l: 'Km por litro', v: kml, f: 'num' }, { l: 'Millas por galón (EE. UU.)', v: kml * 2.352146, f: 'num' }] };
    },
    claves: [/km por litro|litros cada 100|mpg|consumo del auto/]
  });
})();
