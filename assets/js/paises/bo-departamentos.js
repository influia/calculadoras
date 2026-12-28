/* Bolivia por departamento: datos, feriados y calculadoras propias de cada uno.
   Lo que es igual en todo el país está en bo.js. */
(function () {
  'use strict';
  const C = window.Calc, D = C.paises.bo.datos;
  const $f = n => C.fmt(n, 'dinero', 'bo');
  const REVISADO = '2026-12-25';
  const REGIONES = {
    altiplano: { nombre: 'Altiplano', color: '#c98d12' },
    valles: { nombre: 'Valles', color: '#119e6b' },
    llanos: { nombre: 'Llanos', color: '#3b58e4' }
  };
  const F = {
    ley843: { t: 'Ley 843, arts. 99 a 106 (transmisión gratuita de bienes)', url: 'https://www.lexivox.org/norms/BO-L-843R2.html' },
    feriados: { t: 'DS 2750: feriados nacionales', url: 'https://www.lexivox.org/norms/BO-DS-N2750.html' },
    lunes: { t: 'DS 5483: feriados en domingo', url: 'https://www.lexivox.org/norms/BO-DS-N5483.html' },
    f2026: { t: 'DS 5521: feriados de 2026', url: 'https://bolivia.infoleyes.com/norma/8569/decreto-supremo-5521' }
  };

  /* feriado: [mes, día, qué se recuerda]. ley: norma propia del impuesto a herencias y donaciones;
     donde no la encontramos se usan las mismas tasas de la ley nacional y se avisa. */
  const lista = [
    { id: 'la-paz', nombre: 'La Paz', capital: 'La Paz (Nuestra Señora de La Paz)', region: 'altiplano', limites: 'Perú y Chile', frontera: 'Desaguadero y Copacabana', feriado: [7, 16, 'la revolución del 16 de julio de 1809'],
      ley: { t: 'Ley Departamental 81 de La Paz, de 2015' } },
    { id: 'oruro', nombre: 'Oruro', capital: 'Oruro', region: 'altiplano', limites: 'Chile', frontera: 'Pisiga', feriado: [2, 10, 'la revolución del 10 de febrero de 1781'] },
    { id: 'potosi', nombre: 'Potosí', capital: 'Potosí', region: 'altiplano', limites: 'Chile y Argentina', frontera: 'Villazón', feriado: [11, 10, 'la revolución del 10 de noviembre de 1810'] },
    { id: 'cochabamba', nombre: 'Cochabamba', capital: 'Cochabamba', region: 'valles', limites: null, feriado: [9, 14, 'la revolución del 14 de septiembre de 1810'],
      ley: { t: 'Ley Departamental 1097 de Cochabamba, de 2023', pronto: 15, plazo: '30 días calendario' } },
    { id: 'chuquisaca', nombre: 'Chuquisaca', capital: 'Sucre', region: 'valles', limites: 'Paraguay', feriado: [5, 25, 'el primer grito libertario del 25 de mayo de 1809'],
      ley: { t: 'Ley Departamental 281 de Chuquisaca, de 2015' } },
    { id: 'tarija', nombre: 'Tarija', capital: 'Tarija', region: 'valles', limites: 'Argentina y Paraguay', frontera: 'Yacuiba y Bermejo', feriado: [4, 15, 'la batalla de La Tablada, de 1817'] },
    { id: 'santa-cruz', nombre: 'Santa Cruz', capital: 'Santa Cruz de la Sierra', region: 'llanos', limites: 'Brasil y Paraguay', frontera: 'Puerto Suárez, Puerto Quijarro y San Matías', feriado: [9, 24, 'la revolución del 24 de septiembre de 1810'],
      ley: { t: 'Ley Departamental 90 de Santa Cruz, de 2015', f: { t: 'Ley Departamental 90 de Santa Cruz', url: 'https://gacetaoficial.santacruz.gob.bo/verpdf/ley-departamental-90' } } },
    { id: 'beni', nombre: 'Beni', capital: 'Trinidad', region: 'llanos', limites: 'Brasil', frontera: 'Guayaramerín', feriado: [11, 18, 'la creación del departamento, en 1842'],
      ley: { t: 'Ley Departamental 48 del Beni, de 2015' } },
    { id: 'pando', nombre: 'Pando', capital: 'Cobija', region: 'llanos', limites: 'Brasil y Perú', frontera: 'Cobija', feriado: [9, 24, 'la creación del departamento, en 1938'] }
  ];
  const por = {};
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  for (const p of lista) { p.de = p.nombre; p.en = 'en ' + p.nombre; p.fecha = `${p.feriado[1]} de ${MESES[p.feriado[0] - 1]}`; por[p.id] = p; }

  /* ---------- Feriados ---------- */
  function pascua(a) {
    const g = a % 19, c = Math.floor(a / 100), h = (c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30;
    const i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11));
    const j = (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7, l = i - j, m = 3 + Math.floor((l + 40) / 44);
    return new Date(a, m - 1, l + 28 - 31 * Math.floor(m / 4));
  }
  const mas = (d, k) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + k);
  /* Feriados de un año en un departamento, ya trasladados: [{fecha, nombre, propio}] */
  function feriados(p, a) {
    const P = pascua(a), fijo = (m, d, nombre, propio) => { const f = new Date(a, m - 1, d); return { fecha: f.getDay() === 0 ? mas(f, 1) : f, nombre, propio: !!propio }; };
    const es2026 = a === 2026;
    const r = [
      fijo(1, 1, 'Año Nuevo'),
      es2026 ? { fecha: new Date(2026, 0, 23), nombre: 'Estado Plurinacional (trasladado)' } : fijo(1, 22, 'Estado Plurinacional'),
      { fecha: mas(P, -48), nombre: 'Lunes de Carnaval' }, { fecha: mas(P, -47), nombre: 'Martes de Carnaval' },
      { fecha: mas(P, -2), nombre: 'Viernes Santo' }, fijo(5, 1, 'Día del Trabajo'), { fecha: mas(P, 60), nombre: 'Corpus Christi' },
      fijo(6, 21, 'Año Nuevo Andino Amazónico'), fijo(8, 6, 'Día de la Independencia'), fijo(11, 2, 'Todos los Difuntos'), fijo(12, 25, 'Navidad'),
      fijo(p.feriado[0], p.feriado[1], 'Aniversario de ' + p.nombre, true)
    ];
    if (es2026) r.push({ fecha: new Date(2026, 5, 5), nombre: 'Feriado adicional de 2026' }, { fecha: new Date(2026, 7, 7), nombre: 'Feriado adicional de 2026' });
    return r.sort((x, y) => x.fecha - y.fecha);
  }

  const parse = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const larga = d => `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`;

  const normal = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const deTexto = h => (lista.find(p => normal(h.texto).includes(normal(p.nombre))) || {}).id;
  /* Las tasas y casi todos los feriados son iguales en los nueve: va una sola calculadora por tema, con el departamento para elegir */
  const DEPTO = { id: 'depto', label: 'Departamento', tipo: 'opciones', valor: 'la-paz', opciones: lista.map(p => [p.id, p.nombre]) };
  function nacional(id, d) { C.registrar(Object.assign({ pais: 'bo', id, actualizado: REVISADO, prioridad: 30 }, d)); for (const p of lista) p.calcs.push('bo/' + id); }
  function registrar(p, tema, d) {
    const id = `${p.id}/${tema}`;
    C.registrar(Object.assign({ pais: 'bo', id, tema, provincia: { id: p.id, nombre: p.nombre }, actualizado: REVISADO, prioridad: 30 }, d));
    p.calcs.push('bo/' + id);
  }

  /* ---------- Herencias y donaciones ---------- */
  const PARENTESCO = { directo: [1, 'Hijo, padre, madre, nieto, abuelo o cónyuge'], hermano: [10, 'Hermano o sobrino'], otro: [20, 'Otro pariente o sin parentesco'] };
  function herencias() {
    nacional('herencias', {
      cat: 'impuestos', titulo: 'Impuesto a herencias y donaciones en Bolivia', tituloCorto: 'Herencias y donaciones',
      corto: 'Cuánto se paga al heredar o recibir una casa, un auto u otros bienes.',
      desc: 'Calculá el impuesto departamental por recibir un bien en herencia o donación en cualquiera de los nueve departamentos: 1 %, 10 % o 20 % según el parentesco, más el 3 % de IT.',
      fuentes: [F.ley843, ...lista.filter(p => p.ley && p.ley.f).map(p => p.ley.f)],
      ayuda: 'Se paga sobre el valor del bien: 1 % entre padres, hijos y cónyuges, 10 % entre hermanos y sus descendientes, y 20 % en los demás casos. Aparte se paga el IT nacional, del 3 %. En Cochabamba el plazo es de 30 días calendario, con un 15 % de rebaja si pagás en los primeros 15. En Oruro, Potosí, Tarija y Pando no encontramos una ley propia publicada, así que usamos las tasas de la ley nacional: confirmalas en la Gobernación.',
      campos: [
        DEPTO,
        { id: 'valor', label: 'Valor de lo que recibís', tipo: 'dinero', valor: 300000, nota: 'En inmuebles y vehículos se usa el valor que figura en el impuesto anual.' },
        { id: 'quien', label: 'La persona que te lo deja es tu…', tipo: 'opciones', valor: 'directo', opciones: [['directo', 'Padre, madre, hijo, abuelo o cónyuge'], ['hermano', 'Hermano o tío'], ['otro', 'Otro pariente o amigo']] },
        { id: 'pronto', label: '¿Pagás en los primeros 15 días?', tipo: 'opciones', valor: 'no', opciones: [['no', 'No'], ['si', 'Sí']], nota: 'Solo cambia el resultado en Cochabamba, que da un 15 % de rebaja.' }
      ],
      calcular(v) {
        if (!(v.valor > 0)) return { error: 'Ingresá el valor del bien.' };
        const p = por[v.depto], L = p.ley || {}, t = PARENTESCO[v.quien][0], bruto = v.valor * t / 100, rebaja = L.pronto && v.pronto === 'si' ? bruto * L.pronto / 100 : 0, it = v.valor * D.it, tot = bruto - rebaja + it;
        return {
          principal: { l: 'Total de impuestos', v: tot },
          filas: [{ l: `Impuesto departamental (${t} %)`, v: bruto }, ...(rebaja ? [{ l: `Rebaja por pago rápido (${L.pronto} %)`, v: -rebaja }] : []), { l: 'IT nacional (3 %)', v: it }, { l: 'Te queda, descontando impuestos', v: v.valor - tot }],
          barra: [{ l: 'Te queda', v: v.valor - tot, c: '#4fc1c6' }, { l: 'Departamental', v: bruto - rebaja, c: '#e8452c' }, { l: 'IT', v: it, c: '#f7e463' }],
          explicacion: [`Por recibir ${$f(v.valor)} en ${p.nombre} pagás ${$f(bruto - rebaja)} a la Gobernación (${t} %) y ${$f(it)} de IT. En total, <strong>${$f(tot)}</strong>.`,
            v.quien === 'directo' ? 'Es la tasa más baja, para familiares directos.' : `Entre padres, hijos y cónyuges la tasa departamental es del 1 %: serían ${$f(v.valor * 0.01)}.`]
        };
      },
      claves: [/herenc|hered|donac|donar|sucesi/],
      desdeTexto(h) { return { depto: deTexto(h), valor: h.montos[0], quien: /herman|\btio|\btia/.test(h.texto) ? 'hermano' : /amig|primo/.test(h.texto) ? 'otro' : undefined }; }
    });
  }

  /* ---------- Días hábiles ---------- */
  function habiles() {
    nacional('dias-habiles', {
      cat: 'fechas', titulo: 'Días hábiles y feriados en Bolivia', tituloCorto: 'Días hábiles y feriados',
      corto: 'Contá días hábiles con los feriados nacionales y el de tu departamento.',
      desc: 'Contá los días hábiles entre dos fechas en cualquier departamento de Bolivia. Ya están cargados los feriados nacionales y el propio de cada uno.',
      fuentes: [F.feriados, F.lunes, F.f2026],
      ayuda: 'Contamos las dos fechas inclusive. Se descuentan los feriados nacionales y el del departamento que elijas. Si un feriado cae en domingo pasa al lunes. No incluye los feriados que el Gobierno agregue más adelante, las medias jornadas ni los asuetos municipales.',
      campos: [
        DEPTO,
        { id: 'a', label: 'Desde', tipo: 'fecha', valor: '2027-01-01' },
        { id: 'b', label: 'Hasta', tipo: 'fecha', valor: '2027-12-31' },
        { id: 'sab', label: '¿El sábado cuenta como hábil?', tipo: 'opciones', valor: 'no', opciones: [['no', 'No'], ['si', 'Sí']] }
      ],
      calcular(v) {
        const p = por[v.depto], a = parse(v.a), b = parse(v.b);
        if (!a || !b || b < a) return { error: 'Revisá las fechas: la segunda tiene que ser posterior.' };
        if (b.getFullYear() - a.getFullYear() > 20) return { error: 'Elegí un período de hasta 20 años.' };
        const fs = new Map();
        for (let y = a.getFullYear(); y <= b.getFullYear(); y++) for (const f of feriados(p, y)) if (f.fecha >= a && f.fecha <= b) fs.set(+f.fecha, f);
        let dias = 0, hab = 0; const caen = [];
        for (let d = new Date(a); d <= b; d = mas(d, 1)) {
          dias++;
          const w = d.getDay(); if (w === 0 || (w === 6 && v.sab !== 'si')) continue;
          const f = fs.get(+d); if (f) caen.push(f); else hab++;
        }
        const propio = caen.find(f => f.propio);
        return {
          principal: { l: 'Días hábiles', v: hab, f: 'entero', u: hab === 1 ? 'día' : 'días' },
          filas: [{ l: 'Días corridos', v: dias, f: 'entero' }, { l: 'Fines de semana', v: dias - hab - caen.length, f: 'entero' }, { l: 'Feriados en días hábiles', v: caen.length, f: 'entero' }, ...caen.slice(0, 14).map(f => ({ l: f.nombre, v: larga(f.fecha), f: 'texto' }))],
          explicacion: [`En ese período hay <strong>${hab} día${hab === 1 ? '' : 's'} hábil${hab === 1 ? '' : 'es'}</strong> ${p.en} y ${caen.length} feriado${caen.length === 1 ? '' : 's'} en días hábiles.`,
            propio ? `Uno es el ${larga(propio.fecha)}, que es feriado por el aniversario de ${p.nombre}.` : '',
            caen.length > 14 ? 'Mostramos los primeros 14 feriados.' : ''].filter(Boolean)
        };
      },
      claves: [/habil|feriado/],
      desdeTexto(h) { return { depto: deTexto(h) }; }
    });
  }

  /* ---------- Pando: Régimen Simplificado en la Zona Franca de Cobija ---------- */
  const COBIJA = [19, 36, 59, 63, 80, 140];
  function cobija(p) {
    const r = D.rts;
    registrar(p, 'regimen-simplificado', {
      cat: 'impuestos', titulo: 'Régimen Simplificado en la Zona Franca de Cobija', tituloCorto: 'Régimen Simplificado de Cobija',
      corto: 'La cuota bimestral con la rebaja de la zona franca.',
      desc: 'Los comerciantes, artesanos y vivanderos de Cobija pagan el 40 % de la cuota del Régimen Simplificado. Mirá tu categoría y cuánto te ahorrás.',
      fuentes: [{ t: 'SIN: Régimen Tributario Simplificado', url: 'https://siatinfo.impuestos.gob.bo/index.php/regimenes-tributarios/regimenes-especiales/regimen-tributario-simplificado' }, { t: 'Cuotas de la zona franca de Cobija', url: 'https://boliviaimpuestos.com/todo-lo-que-necesitas-saber/' }],
      ayuda: 'Vale solo para negocios dentro de la Zona Franca Comercial e Industrial de Cobija. Los límites son los mismos que en el resto del país: capital de hasta Bs 60.000 y ventas de hasta Bs 184.000 al año. Las cuotas de las categorías 2 a 5 salen de aplicar el 40 % a la tabla general: confirmalas en Impuestos Nacionales.',
      campos: [{ id: 'capital', label: 'Capital del negocio', tipo: 'dinero', valor: 20000 }, { id: 'ventas', label: 'Ventas por año', tipo: 'dinero', valor: 120000 }],
      calcular(v) {
        if (!(v.capital >= 0) || !(v.ventas >= 0)) return { error: 'Completá tu capital y tus ventas.' };
        if (v.capital > 60000 || v.ventas > r.ventas) return { error: `Superás los límites del régimen: capital de ${$f(60000)} o ventas de ${$f(r.ventas)} al año. Te corresponde el régimen general.` };
        if (v.capital < r.minimo) return { principal: { l: 'Cuota bimestral', v: 0 }, explicacion: [`Con un capital de hasta ${$f(r.minimo - 1)} <strong>no hace falta que te inscribas</strong>.`] };
        const c = r.categorias.find(x => v.capital < x[2] + 1), q = COBIJA[c[0] - 1];
        return { principal: { l: `Cuota cada dos meses · categoría ${c[0]}`, v: q }, filas: [{ l: 'Cuota en el resto del país', v: c[3] }, { l: 'Total por año (6 cuotas)', v: q * 6 }, { l: 'Ahorro por año', v: (c[3] - q) * 6 }],
          explicacion: [`En la zona franca de Cobija estás en la categoría ${c[0]} y pagás <strong>${$f(q)} cada dos meses</strong>. En el resto del país serían ${$f(c[3])}.`] };
      },
      claves: [{ test: t => /cobija|pando/.test(normal(t)) && /simplificado|\brts\b/.test(normal(t)) }],
      desdeTexto(h) { return { capital: h.montos[0] }; }
    });
  }

  C.zonas = Object.assign(C.zonas || {}, { bo: { lista, por, REGIONES, feriados, larga, PARENTESCO } });
  for (const p of lista) p.calcs = [];
  herencias(); habiles(); cobija(por.pando);
})();
