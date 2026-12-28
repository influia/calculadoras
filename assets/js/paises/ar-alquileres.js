/* Alquileres e inflación en Argentina: próximo aumento, inflación entre fechas y las partes con datos
   de ar/alquileres.html (gráfico y tablas). La inflación se pide desde el navegador.
   El ICL lo escribe la persona: el BCRA no permite usar sus contenidos con fines comerciales sin autorización. */
(function () {
  'use strict';
  const C = window.Calc;
  const vivo = { ipc: null, listo: false };
  /* Misma clave y formato que ar-dolar.js: [['2026-11', 1.5], …] */
  const CLAVE = 'dolar:inflacion';
  let pedido;
  const cargar = () => pedido || (pedido = (() => {
    const g = C.leer(CLAVE, null);
    if (g && g.v && Date.now() - g.t < 720 * 6e4) return Promise.resolve(g.v);
    return fetch('https://api.argentinadatos.com/v1/finanzas/indices/inflacion').then(r => r.ok ? r.json() : Promise.reject())
      .then(l => { const v = l.slice(-240).map(d => [d.fecha.slice(0, 7), d.valor]); C.guardar(CLAVE, { t: Date.now(), v }); return v; })
      .catch(() => (g && g.v) || null);
  })().then(v => { vivo.ipc = v; vivo.listo = true; }));

  const pct = n => C.fmt(n, 'pct', 'ar'), pesos = n => C.fmt(n, 'dinero', 'ar');
  const hoyISO = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' });
  /* Suma meses a 'AAAA-MM' */
  const mas = (ym, n) => { const t = +ym.slice(0, 4) * 12 + +ym.slice(5, 7) - 1 + n; return `${Math.floor(t / 12)}-${String(t % 12 + 1).padStart(2, '0')}`; };
  /* Suma meses a una fecha; si el mes no tiene ese día, toma el último */
  const masFecha = (f, n) => { const m = mas(f, n), u = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7), 0)).getUTCDate(); return `${m}-${String(Math.min(+f.slice(8, 10), u)).padStart(2, '0')}`; };
  const mes = (ym, op = { month: 'long', year: 'numeric' }) => new Date(ym + '-15T12:00:00').toLocaleDateString('es-AR', op);
  const dia = f => new Date(f + 'T12:00:00').toLocaleDateString('es-AR', { day: 'numeric', month: 'long', year: 'numeric' });
  const acumular = l => (l.reduce((a, x) => a * (1 + x[1] / 100), 1) - 1) * 100;
  const entre = (a, b) => (vivo.ipc || []).filter(([m]) => m >= a && m <= b);
  const lista = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' y ' + l[l.length - 1] : l[0];

  /* Aumento por IPC de un ajuste en el mes `ajuste`: los `n` meses que terminan `atraso` meses antes.
     Los que el INDEC todavía no publicó se completan con el promedio de los últimos tres. */
  function porIPC(ajuste, n, atraso) {
    const ipc = vivo.ipc, ultimo = ipc[ipc.length - 1][0], desde = mas(ajuste, -atraso - n + 1);
    if (desde < ipc[0][0]) return null;
    const prom = ipc.slice(-3).reduce((a, x) => a + x[1], 0) / 3;
    const meses = [...Array(n)].map((_, i) => { const m = mas(desde, i), d = m <= ultimo && ipc.find(x => x[0] === m); return d ? [m, d[1]] : [m, prom, true]; });
    return { meses, pct: acumular(meses), faltan: meses.filter(x => x[2]).length };
  }

  const ESPERA = { error: 'Buscando los datos de inflación…' }, SIN = { error: 'No pudimos traer la inflación. Probá en un rato, o elegí "Porcentaje fijo" y escribí el aumento.' };
  const INDEC = { t: 'INDEC: índice de precios al consumidor', url: 'https://www.indec.gob.ar/indec/web/Nivel4-Tema-3-5-31' };
  const DATOS = { t: 'ArgentinaDatos (serie mensual)', url: 'https://argentinadatos.com/' };
  C.ipcAR = { vivo, cargar, mas, mes, acumular, entre, hoyISO, INDEC, DATOS }; // lo usa ar-sueldo-inflacion.js
  const base = { pais: 'ar', cat: 'finanzas', actualizado: '2026-12-28', fuentesTitulo: 'De dónde salen los datos', cargar };

  C.registrar({ ...base, id: 'alquileres', prioridad: 6, despues: 'Calc.paginaAlquileres()',
    dibujo: ['assets/img/alquileres.webp', 'Una calculadora con una llave dorada en la mano, al lado de una casa'],
    titulo: 'Alquileres e inflación: calculá tu próximo aumento',
    corto: 'Poné tu contrato y mirá cuánto vas a pagar desde el próximo aumento, por IPC, ICL o porcentaje fijo.',
    desc: 'Poné tu alquiler, desde cuándo pagás ese monto y cada cuánto aumenta. Te decimos la fecha del próximo aumento y cuánto vas a pagar.',
    fuentes: [INDEC, DATOS, { t: 'Decreto 70/2023 (reglas de los contratos)', url: 'https://www.argentina.gob.ar/normativa/nacional/decreto-70-2023-395521' }],
    ayuda: 'Con IPC juntamos la inflación de los meses que toca y la aplicamos a tu alquiler. Con ICL dividimos el índice del día del aumento por el del aumento anterior. Tu contrato manda: si dice otra cosa, vale lo que dice el contrato.',
    campos: [
      { id: 'actual', label: 'Alquiler que pagás hoy', tipo: 'dinero', valor: 600000 },
      { id: 'desde', label: '¿Desde cuándo pagás ese monto?', tipo: 'fecha', valor: masFecha(hoyISO().slice(0, 8) + '01', -2), nota: 'La fecha del último aumento, o la del inicio si todavía no tuviste ninguno.' },
      { id: 'cada', label: '¿Cada cuánto aumenta?', tipo: 'opciones', valor: '3', opciones: [['1', 'Todos los meses'], ['2', 'Cada 2 meses'], ['3', 'Cada 3 meses'], ['4', 'Cada 4 meses'], ['6', 'Cada 6 meses'], ['12', 'Una vez por año']] },
      { id: 'indice', label: '¿Con qué aumenta?', tipo: 'opciones', valor: 'ipc', opciones: [['ipc', 'IPC (inflación)'], ['icl', 'ICL'], ['fijo', 'Porcentaje fijo']] },
      { id: 'atraso', label: '¿Qué meses de inflación se cuentan?', tipo: 'opciones', valor: '2', cuando: v => v.indice === 'ipc', opciones: [['2', 'Los últimos publicados'], ['1', 'Hasta el mes anterior']], nota: 'La inflación de un mes se conoce a mediados del siguiente. Por eso lo más común es usar los últimos meses publicados. Fijate qué dice tu contrato.' },
      { id: 'icl0', label: 'ICL del último aumento', tipo: 'num', valor: '', cuando: v => v.indice === 'icl' },
      { id: 'icl1', label: 'ICL del próximo aumento', tipo: 'num', valor: '', cuando: v => v.indice === 'icl' },
      { id: 'fijo', label: 'Porcentaje de aumento', tipo: 'pct', valor: 10, cuando: v => v.indice === 'fijo' }
    ],
    calcular(v) {
      if (!(v.actual > 0)) return { error: 'Ingresá cuánto pagás de alquiler.' };
      if (!/^\d{4}-\d\d-\d\d$/.test(v.desde) || v.desde < '2000') return { error: 'Elegí desde qué fecha pagás ese monto.' };
      const n = +v.cada, proximo = masFecha(v.desde, n), hoy = hoyISO(), exp = [];
      let p, aprox = false, filasExtra = [], html = '';
      if (v.indice === 'ipc') {
        if (!vivo.listo) return ESPERA;
        if (!vivo.ipc || !vivo.ipc.length) return SIN;
        const r = porIPC(proximo.slice(0, 7), n, +v.atraso);
        if (!r) return { error: `Tenemos datos de inflación desde ${mes(vivo.ipc[0][0])}. Elegí una fecha más cercana.` };
        p = r.pct; aprox = r.faltan > 0;
        html = `<div class="tabla-ancha cotizaciones"><table><thead><tr><th scope="col">Inflación que se cuenta</th><th scope="col">Dato</th></tr></thead><tbody>${r.meses.map(([m, x, e]) => `<tr><th scope="row">${mes(m)}${e ? '<small>Todavía no se publicó: usamos el promedio de los últimos tres meses</small>' : ''}</th><td>${pct(x)}</td></tr>`).join('')}</tbody></table></div>`;
        if (aprox) exp.push(`<strong>Es una estimación:</strong> ${r.faltan === 1 ? 'falta que se publique un mes' : `falta que se publiquen ${r.faltan} meses`} de inflación. Volvé más cerca de la fecha y vas a ver el número definitivo.`);
      } else if (v.indice === 'icl') {
        if (!(v.icl0 > 0 && v.icl1 > 0)) return { error: `Buscá en la web del <a href="https://www.bcra.gob.ar/" target="_blank" rel="noopener">Banco Central</a> el ICL del <strong>${dia(v.desde)}</strong> y el del <strong>${dia(proximo)}</strong>, y escribilos arriba. El Banco Central lo publica por adelantado, pero solo hasta mediados del mes siguiente.` };
        p = (v.icl1 / v.icl0 - 1) * 100;
      } else {
        if (!(v.fijo >= 0)) return { error: 'Ingresá el porcentaje de aumento.' };
        p = v.fijo;
      }
      const nuevo = v.actual * (1 + p / 100), paso = proximo <= hoy;
      filasExtra = [{ l: 'Porcentaje de aumento', v: p, f: 'pct' }, { l: p < 0 ? 'Pagás menos por mes' : 'Pagás más por mes', v: Math.abs(nuevo - v.actual) }, { l: 'Fecha del aumento', v: dia(proximo), f: 'texto' }, { l: 'El aumento siguiente', v: dia(masFecha(v.desde, n * 2)), f: 'texto' }];
      if (paso) exp.push(`Ese aumento ya pasó. Si ya pagás el monto nuevo, escribilo arriba y poné ${dia(proximo)} como fecha para ver el que viene.`);
      return { principal: { l: `${paso ? 'Desde el' : 'A partir del'} ${dia(proximo)} ${paso ? 'te corresponde pagar' : 'vas a pagar'}${aprox ? ', aproximadamente' : ''}`, v: nuevo }, filas: filasExtra, html, explicacion: exp };
    },
    claves: [/alquiler|inquilin|\bicl\b/],
    desdeTexto(h) {
      const n = h.meses || (/cuatrimestral/.test(h.texto) ? 4 : /trimestral/.test(h.texto) ? 3 : /semestral/.test(h.texto) ? 6 : /anual/.test(h.texto) ? 12 : 0);
      return { actual: h.montos[0], cada: [1, 2, 3, 4, 6, 12].includes(n) ? String(n) : undefined, indice: h.pct ? 'fijo' : /\bicl\b/.test(h.texto) ? 'icl' : 'ipc', fijo: h.pct || undefined };
    }
  });

  C.registrar({ ...base, id: 'inflacion-entre-fechas', prioridad: 5,
    titulo: 'Calculadora de inflación entre dos fechas',
    corto: 'Cuánta inflación hubo entre dos meses y cuánto valdría hoy un monto de antes.',
    desc: 'Elegí dos fechas y mirá cuánta inflación hubo en el medio y cuánta plata necesitás para comprar lo mismo que antes.',
    fuentes: [INDEC, DATOS],
    ayuda: 'Multiplicamos la inflación de cada mes, desde el siguiente a la primera fecha hasta el de la segunda inclusive. Si ese mes todavía no se publicó, llegamos hasta el último disponible.',
    campos: [
      { id: 'monto', label: 'Monto en la primera fecha', tipo: 'dinero', valor: 100000 },
      { id: 'desde', label: 'Desde', tipo: 'fecha', valor: masFecha(hoyISO(), -12), nota: 'Contamos por mes: el día no cambia el resultado.' },
      { id: 'hasta', label: 'Hasta', tipo: 'fecha', valor: hoyISO() }
    ],
    calcular(v) {
      if (!(v.monto > 0)) return { error: 'Ingresá un monto.' };
      if (!vivo.listo) return ESPERA;
      if (!vivo.ipc || !vivo.ipc.length) return { error: 'No pudimos traer la inflación. Probá en un rato.' };
      if (!v.desde || !v.hasta) return { error: 'Elegí las dos fechas.' };
      const a = v.desde.slice(0, 7), b = v.hasta.slice(0, 7), primero = vivo.ipc[0][0], ultimo = vivo.ipc[vivo.ipc.length - 1][0];
      if (b <= a) return { error: 'La segunda fecha tiene que ser de un mes posterior a la primera.' };
      if (mas(a, 1) < primero) return { error: `Tenemos datos desde ${mes(primero)}. Elegí una fecha más cercana.` };
      const l = entre(mas(a, 1), b);
      if (!l.length) return { error: `El último dato publicado es el de ${mes(ultimo)}. Elegí una primera fecha anterior.` };
      const p = acumular(l), f = v.monto * (1 + p / 100), exp = [`Lo que en ${mes(a)} costaba ${pesos(v.monto)}, si subió igual que los precios, en ${mes(l[l.length - 1][0])} cuesta <strong>${pesos(f)}</strong>.`];
      if (b > ultimo) exp.push(`Llegamos hasta ${mes(ultimo)}, el último mes publicado.`);
      return { principal: { l: `Para comprar lo mismo necesitás`, v: f }, filas: [{ l: 'Inflación del período', v: p, f: 'pct' }, { l: 'Meses contados', v: l.length, f: 'entero' }, { l: 'Promedio por mes', v: (Math.pow(1 + p / 100, 1 / l.length) - 1) * 100, f: 'pct' }], explicacion: exp };
    },
    claves: [/inflacion (entre|desde|de)|cuanto (vale|valdria|seria) hoy|actualizar (un )?monto/],
    desdeTexto(h) { return { monto: h.montos.find(m => m < 1990 || m > 2100) }; } // los años no son montos
  });

  /* ---------- Partes con datos de ar/alquileres.html ---------- */
  const $ = id => document.getElementById(id);
  let rango = 12;
  function tablaAumentos() {
    const aj = mas(hoyISO(), hoyISO().slice(8) > '15' ? 1 : 0), filas = [1, 2, 3, 4, 6, 12].map(n => [n, porIPC(aj, n, 2)]);
    $('alquiler-titulo').textContent = `Cuánto aumentan los alquileres por IPC en ${mes(aj)}`;
    const falta = filas.some(([, r]) => r.faltan);
    $('alquiler-aumentos').innerHTML = `<div class="tabla-ancha cotizaciones"><table><thead><tr><th scope="col">Tu contrato aumenta</th><th scope="col">Aumento</th><th scope="col">Si pagás $ 600.000</th></tr></thead><tbody>${filas.map(([n, r]) => `<tr><th scope="row">${n === 1 ? 'Todos los meses' : n === 12 ? 'Una vez por año' : `Cada ${n} meses`}<small>${n === 1 ? mes(r.meses[0][0]) : `${mes(r.meses[0][0], r.meses[0][0].slice(0, 4) === r.meses[n - 1][0].slice(0, 4) ? { month: 'long' } : undefined)} ${n === 2 ? 'y' : 'a'} ${mes(r.meses[n - 1][0])}`}</small></th><td><strong>${pct(r.pct)}</strong></td><td>${pesos(6e5 * (1 + r.pct / 100))}</td></tr>`).join('')}</tbody></table></div><p class="aviso">Con los últimos meses publicados antes del aumento.${falta ? ' Falta un dato del INDEC, así que son valores estimados.' : ''} Si tu contrato cuenta otros meses, usá la calculadora de arriba.</p>`;
  }
  function resumen() {
    const u = vivo.ipc[vivo.ipc.length - 1], anio = entre(u[0].slice(0, 4) + '-01', u[0]);
    const ficha = (t, v, s) => `<div class="ficha-dolar"><h3>${t}</h3><p class="grande">${pct(v)}</p><p>${s}</p></div>`;
    $('inflacion-fichas').innerHTML = ficha('Último mes', u[1], mes(u[0])) + ficha('En el año', acumular(anio), anio.length > 1 ? `De enero a ${mes(u[0])}` : mes(u[0])) + ficha('En 12 meses', acumular(vivo.ipc.slice(-12)), `Hasta ${mes(u[0])}`);
  }
  function grafico() {
    const caja = $('inflacion-grafico'), l = vivo.ipc.slice(-rango);
    const W = Math.max(280, Math.min(caja.clientWidth - 36 || 700, 1100)), chico = W < 500, H = chico ? 240 : 320, m = { a: 24, b: 30, i: 44, d: 4 };
    const max = Math.max(...l.map(x => x[1]), 1), min = Math.min(...l.map(x => x[1]), 0), paso = [0.5, 1, 2, 5, 10, 20].find(p => (max - min) / p <= 5) || 50;
    const y1 = Math.ceil(max / paso) * paso, y0 = Math.floor(min / paso) * paso, ancho = (W - m.i - m.d) / l.length, barra = Math.min(24, ancho - 2);
    const Y = v => m.a + (y1 - v) / (y1 - y0) * (H - m.a - m.b), num = v => v.toLocaleString('es-AR', { maximumFractionDigits: 1 });
    let g = '';
    for (let v = y0; v <= y1 + 1e-9; v += paso) g += `<line x1="${m.i}" x2="${W - m.d}" y1="${Y(v)}" y2="${Y(v)}" class="grilla"/><text x="${m.i - 8}" y="${Y(v) + 4}" text-anchor="end">${num(v)} %</text>`;
    const cada = Math.ceil(l.length / (chico ? 4 : 12)), iMax = l.findIndex(x => x[1] === max);
    l.forEach(([f, v], i) => {
      const x = m.i + ancho * i, cx = x + ancho / 2, r = Math.min(4, barra / 2), h = Math.abs(Y(v) - Y(0)), rr = Math.min(r, h), s = v < 0 ? -1 : 1, b = barra / 2;
      const fin = l.length - 1 - i;
      g += `<g tabindex="0" data-i="${i}" aria-label="${mes(f)}: ${pct(v)}"><rect class="banda" x="${x}" y="${m.a}" width="${ancho}" height="${H - m.a - m.b}"/><path class="mes" d="M${cx - b},${Y(0)}V${Y(v) + s * rr}q0,${-s * rr} ${rr},${-s * rr}H${cx + b - rr}q${rr},0 ${rr},${s * rr}V${Y(0)}Z"/>${ancho >= 40 || i === iMax || fin === 0 ? `<text class="valor" x="${cx}" y="${Y(Math.max(v, 0)) - 6}" text-anchor="${fin === 0 && ancho < 40 ? 'end' : 'middle'}"${fin === 0 && ancho < 40 ? ` dx="${b}"` : ''}>${num(v)}</text>` : ''}</g>`;
      if (fin % cada === 0) g += `<text x="${fin === 0 && ancho < 50 ? W - m.d : cx}" y="${H - 8}" text-anchor="${fin === 0 && ancho < 50 ? 'end' : 'middle'}">${mes(f, { month: 'short', year: '2-digit' })}</text>`;
    });
    caja.innerHTML = `<div class="chips" role="group" aria-label="Período">${[[12, '1 año'], [24, '2 años'], [60, '5 años']].map(([d, t]) => `<button type="button" data-rango="${d}" aria-pressed="${d === rango}">${t}</button>`).join('')}</div><div class="lienzo"><svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="group" aria-label="Inflación de cada mes">${g}</svg><div class="globo" hidden></div></div>`;
    const svg = caja.querySelector('svg'), globo = caja.querySelector('.globo');
    const ver = e => {
      const q = e.target.closest('[data-i]'); if (!q) return;
      const i = +q.dataset.i, k = svg.getBoundingClientRect().width / W, x = (m.i + ancho * (i + 0.5)) * k;
      globo.hidden = false; globo.innerHTML = `<strong>${mes(l[i][0])}</strong><span>${pct(l[i][1])}</span>`;
      globo.style.top = '0'; globo.style.left = Math.max(0, x > W * k / 2 ? x - globo.offsetWidth - 14 : x + 14) + 'px';
    };
    const salir = () => { globo.hidden = true; };
    svg.addEventListener('pointerover', ver); svg.addEventListener('focusin', ver); svg.addEventListener('pointerleave', salir); svg.addEventListener('focusout', salir);
  }
  function tablaMeses() {
    const l = vivo.ipc.slice(-24).reverse();
    $('inflacion-meses').innerHTML = `<details class="comparar"><summary>Ver los últimos 24 meses en una tabla</summary><div class="tabla-ancha cotizaciones"><table><thead><tr><th scope="col">Mes</th><th scope="col">Del mes</th><th scope="col">En 12 meses</th></tr></thead><tbody>${l.map(([m, v]) => `<tr><th scope="row">${mes(m)}</th><td>${pct(v)}</td><td>${pct(acumular(entre(mas(m, -11), m)))}</td></tr>`).join('')}</tbody></table></div></details>`;
  }
  C.paginaAlquileres = function () {
    cargar().then(() => {
      if (!vivo.ipc || !vivo.ipc.length) { ['alquiler-aumentos', 'inflacion-fichas', 'inflacion-grafico'].forEach(i => { $(i).innerHTML = '<p>No pudimos traer los datos. Probá de nuevo en un rato.</p>'; }); return; }
      tablaAumentos(); resumen(); grafico(); tablaMeses();
      $('inflacion-grafico').addEventListener('click', e => { const b = e.target.closest('[data-rango]'); if (b) { rango = +b.dataset.rango; grafico(); } });
      let ancho = innerWidth;
      addEventListener('resize', () => { if (innerWidth !== ancho) { ancho = innerWidth; grafico(); } });
    });
  };
})();
