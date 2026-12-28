/* Inflación y sueldo en Argentina: calculadora y partes con datos de ar/inflacion-y-sueldo.html.
   La inflación la trae ar-alquileres.js (C.ipcAR), que tiene que cargarse antes. */
(function () {
  'use strict';
  const C = window.Calc, { vivo, cargar, mas, mes, acumular, entre, hoyISO, INDEC, DATOS } = C.ipcAR;
  /* RIPTE: sueldo bruto promedio de los trabajadores registrados estables. Se carga a mano, una vez por mes.
     Fuente: argentina.gob.ar/trabajo/seguridadsocial/ripte (contenidos con licencia CC BY 4.0). */
  const RIPTE = [
    ['2025-01', 1234658.40], ['2025-02', 1310357.80], ['2025-03', 1363510.33], ['2025-04', 1402606.61], ['2025-05', 1428661.30], ['2025-06', 1468135.75],
    ['2025-07', 1510680.81], ['2025-08', 1530297.32], ['2025-09', 1551831.75], ['2025-10', 1593047.33], ['2025-11', 1611851.61], ['2025-12', 1633547.00],
    ['2026-01', 1646344.54], ['2026-02', 1734357.18], ['2026-03', 1775664.12], ['2026-04', 1837609.35], ['2026-05', 1849727.96], ['2026-06', 1915878.76],
    ['2026-07', 1946028.12], ['2026-08', 1982518.19], ['2026-09', 2022244.09], ['2026-10', 2075243.68]
  ];
  const PRECIOS = '#ff8a6b', SUELDO = '#4fc1c6';
  const pct = n => C.fmt(n, 'pct', 'ar'), pesos = n => C.fmt(Math.round(n), 'dinero', 'ar');
  const corto = ym => mes(ym, { month: 'short', year: '2-digit' });

  /* Líneas de una o dos series mes a mes. series: [{ n: nombre, c: color, v: [números] }] */
  let nro = 0; const dibujos = {};
  function lineas(meses, series, { ancho, fmt, eje, titulo }) {
    const W = Math.max(270, Math.min(ancho || 600, 1100)), chico = W < 500, H = chico ? 220 : 280, m = { a: 14, d: 14, b: 28, i: chico ? 50 : 60 };
    const todos = series.flatMap(s => s.v), min = Math.min(...todos), max = Math.max(...todos);
    const bruto = (max - min || max * 0.1) / 4, mag = 10 ** Math.floor(Math.log10(bruto)), paso = [1, 2, 2.5, 5, 10].map(x => x * mag).find(x => x >= bruto);
    const y0 = Math.floor(min / paso) * paso, y1 = Math.ceil(max / paso) * paso, n = meses.length;
    const X = i => m.i + (n > 1 ? i / (n - 1) : 0) * (W - m.i - m.d), Y = v => H - m.b - (v - y0) / (y1 - y0) * (H - m.a - m.b);
    let g = '';
    for (let v = y0; v <= y1 + paso / 100; v += paso) g += `<line x1="${m.i}" x2="${W - m.d}" y1="${Y(v)}" y2="${Y(v)}" class="grilla"/><text x="${m.i - 8}" y="${Y(v) + 4}" text-anchor="end">${eje(v)}</text>`;
    const k = Math.min(n, chico ? 3 : 5);
    for (let j = 0; j < k; j++) { const i = Math.round(j * (n - 1) / (k - 1)); g += `<text x="${X(i)}" y="${H - 6}" text-anchor="${j === 0 ? 'start' : j === k - 1 ? 'end' : 'middle'}">${corto(meses[i])}</text>`; }
    const id = 'l' + (++nro % 8); dibujos[id] = { meses, series, fmt, X, Y, W, n, m };
    return `<div class="leyenda">${series.map(s => `<span><b style="background:${s.c}"></b>${s.n}</span>`).join('')}</div><div class="lienzo" data-lineas="${id}"><svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${titulo}">${g}${series.map(s => `<path d="M${s.v.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join('L')}" fill="none" stroke="${s.c}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`).join('')}<g class="cursor" visibility="hidden"><line y1="${m.a}" y2="${H - m.b}"/>${series.map(s => `<circle r="5" fill="${s.c}"/>`).join('')}</g></svg><div class="globo" hidden></div></div>`;
  }
  function apuntar(e) {
    const caja = e.target.closest && e.target.closest('[data-lineas]');
    document.querySelectorAll('[data-lineas]').forEach(o => { if (o !== caja) { o.querySelector('.cursor').setAttribute('visibility', 'hidden'); o.querySelector('.globo').hidden = true; } });
    if (!caja) return;
    const d = dibujos[caja.dataset.lineas], svg = caja.querySelector('svg'), r = svg.getBoundingClientRect(), k = r.width / d.W;
    const i = Math.max(0, Math.min(d.n - 1, Math.round(((e.clientX - r.left) / k - d.m.i) / (d.W - d.m.i - d.m.d) * (d.n - 1)))), x = d.X(i);
    const cur = svg.querySelector('.cursor'), l = cur.querySelector('line'), globo = caja.querySelector('.globo');
    cur.setAttribute('visibility', 'visible'); l.setAttribute('x1', x); l.setAttribute('x2', x);
    cur.querySelectorAll('circle').forEach((c, j) => { c.setAttribute('cx', x); c.setAttribute('cy', d.Y(d.series[j].v[i])); });
    globo.hidden = false; globo.innerHTML = `<strong>${mes(d.meses[i])}</strong>${d.series.map(s => `<span>${s.n}: ${d.fmt(s.v[i])}</span>`).join('')}`;
    globo.style.top = '4px'; globo.style.left = Math.max(0, x > d.W / 2 ? x * k - globo.offsetWidth - 12 : x * k + 12) + 'px';
  }

  const ESPERA = { error: 'Buscando los datos de inflación…' }, INICIO = 2017;
  const hace12 = mas(hoyISO().slice(0, 7), -12), anioHoy = +hoyISO().slice(0, 4);
  C.registrar({
    id: 'inflacion-y-sueldo', pais: 'ar', cat: 'trabajo', prioridad: 6, actualizado: '2026-12-28', cargar, requiere: ['paises/ar-alquileres.js'], despues: 'Calc.paginaSueldo()',
    dibujo: ['assets/img/sueldo.webp', 'Una calculadora con billetes en la mano sujeta un globo rojo con el signo de porcentaje'],
    titulo: 'Inflación y sueldo: ¿cuánto perdió tu sueldo?',
    corto: 'Cuánto perdió tu sueldo contra la inflación y cuánto tendrías que ganar hoy.',
    desc: 'Poné lo que ganabas antes y lo que ganás hoy. Te decimos si tu sueldo le ganó a la inflación y cuánto tendrías que cobrar para comprar lo mismo.',
    fuentesTitulo: 'De dónde salen los datos',
    fuentes: [INDEC, DATOS, { t: 'RIPTE, Secretaría de Trabajo (sueldo promedio registrado)', url: 'https://www.argentina.gob.ar/trabajo/seguridadsocial/ripte' }],
    ayuda: 'Juntamos la inflación de cada mes, desde el siguiente al de tu sueldo anterior hasta el último publicado, y la aplicamos a ese sueldo. Después lo comparamos con el de hoy.',
    campos: [
      { id: 'antes', label: 'Sueldo que ganabas antes', tipo: 'dinero', valor: 1000000 },
      { id: 'mes', label: '¿En qué mes lo cobrabas?', tipo: 'opciones', valor: hace12.slice(5), opciones: [...Array(12)].map((_, i) => { const v = String(i + 1).padStart(2, '0'); return [v, mes('2026-' + v, { month: 'long' })]; }) },
      { id: 'anio', label: '¿De qué año?', tipo: 'opciones', valor: hace12.slice(0, 4), opciones: [...Array(anioHoy - INICIO + 1)].map((_, i) => [String(anioHoy - i), String(anioHoy - i)]) },
      { id: 'hoy', label: 'Sueldo que ganás hoy', tipo: 'dinero', valor: 1200000, nota: 'Usá los dos en mano o los dos en bruto, sin mezclar.' }
    ],
    calcular(v) {
      if (!(v.antes > 0 && v.hoy > 0)) return { error: 'Escribí los dos sueldos.' };
      if (!vivo.listo) return ESPERA;
      if (!vivo.ipc || !vivo.ipc.length) return { error: 'No pudimos traer la inflación. Probá en un rato.' };
      const a = `${v.anio}-${v.mes}`, ultimo = vivo.ipc[vivo.ipc.length - 1][0], l = entre(mas(a, 1), ultimo);
      if (!l.length) return { error: `El último dato de inflación publicado es el de ${mes(ultimo)}. Elegí un mes anterior para poder comparar.` };
      const inf = acumular(l), necesario = v.antes * (1 + inf / 100), aum = (v.hoy / v.antes - 1) * 100, real = (v.hoy / necesario - 1) * 100;
      const empate = Math.abs(real) < 0.05, gana = real > 0, falta = Math.round(Math.abs(necesario - v.hoy)), exp = [];
      const filas = [{ l: aum < 0 ? 'Tu sueldo bajó' : 'Tu sueldo subió', v: Math.abs(aum), f: 'pct' }, { l: inf < 0 ? 'Los precios bajaron' : 'Los precios subieron', v: Math.abs(inf), f: 'pct' }];
      if (!empate) filas.push({ l: gana ? 'Ganaste poder de compra' : 'Perdiste poder de compra', v: Math.abs(real), f: 'pct' }, { l: gana ? 'Cobrás de más por mes, contra la inflación' : 'Te falta por mes', v: falta });
      if (!empate && !gana) filas.push({ l: 'Aumento que necesitás para empatar', v: (necesario / v.hoy - 1) * 100, f: 'pct' });
      /* Lo que hacía falta cobrar en cada mes para comprar lo mismo que al principio */
      let x = v.antes; const camino = [x, ...l.map(([, p]) => x *= 1 + p / 100)], meses = [a, ...l.map(([m]) => m)];
      if (empate) exp.push('Tu sueldo <strong>empató con la inflación</strong>: hoy te alcanza para lo mismo.');
      else if (gana) exp.push(`Tu sueldo <strong>le ganó a la inflación</strong>. Con ${pesos(v.hoy)} comprás más que con ${pesos(v.antes)} en ${mes(a)}.`);
      else {
        exp.push(`Con ${pesos(v.hoy)} comprás <strong>${pct(-real)} menos</strong> que en ${mes(a)} con ${pesos(v.antes)}.`);
        const cruce = camino.findIndex(y => y > v.hoy);
        if (cruce > 0) exp.push(`Tu sueldo de hoy habría alcanzado hasta ${mes(meses[cruce - 1])}. Desde ${mes(meses[cruce])} queda atrás de los precios.`);
      }
      exp.push(`Contamos la inflación hasta ${mes(ultimo)}, el último mes publicado.`);
      const caja = document.getElementById('res-0');
      const html = meses.length > 2 ? `<div class="sueldo-lineas"><p class="ch-sub">Lo que tenías que cobrar para comprar lo mismo</p>${lineas(meses, [{ n: 'Sueldo que necesitabas', c: PRECIOS, v: camino }, { n: 'Tu sueldo de hoy', c: SUELDO, v: meses.map(() => v.hoy) }], { ancho: caja && caja.clientWidth, fmt: pesos, eje: n => n >= 1e6 ? `${(n / 1e6).toLocaleString('es-AR', { maximumFractionDigits: 2 })} M` : n >= 1e3 ? `${Math.round(n / 1e3)} mil` : Math.round(n), titulo: 'Sueldo necesario mes a mes para empatar con la inflación, contra tu sueldo de hoy' })}</div>` : '';
      return { principal: { l: `Para comprar lo mismo que en ${mes(a)} tendrías que ganar`, v: Math.round(necesario) }, filas, html, explicacion: exp };
    },
    claves: [/(inflacion|precios).*(sueldo|salario)|(sueldo|salario).*(inflacion|precios)|(cuanto|que) (aumento|sueldo) (pedir|pido|tendria|deberia|necesito)|cuanto (tendria|deberia).*(ganar|cobrar)|perdio.*(sueldo|salario)|(sueldo|salario).*perd/],
    desdeTexto(h) { const [a, b] = h.montos.filter(m => m < 1990 || m > 2100); return { antes: a, hoy: b }; }
  });

  const $ = id => document.getElementById(id);
  function ultimoAumento() {
    const u = vivo.ipc[vivo.ipc.length - 1][0];
    const filas = [1, 2, 3, 4, 5, 6, 9, 12, 18, 24].map(n => { const m = mas(u, -n); return [m, acumular(entre(mas(m, 1), u)), n]; });
    $('sueldo-aumentos').innerHTML = `<div class="tabla-ancha cotizaciones"><table><thead><tr><th scope="col">Tu último aumento</th><th scope="col">Precios desde entonces</th><th scope="col">Si cobrás $ 1.000.000, para empatar</th></tr></thead><tbody>${filas.map(([m, p]) => `<tr><th scope="row">${mes(m)}</th><td><strong>${pct(p)}</strong></td><td>${pesos(1e6 * (1 + p / 100))}</td></tr>`).join('')}</tbody></table></div><p class="aviso">Con la inflación publicada hasta ${mes(u)}.</p>`;
  }
  function promedio() {
    /* Hasta el último mes que tienen las dos series */
    const ipc = Object.fromEntries(vivo.ipc), r = RIPTE.filter(([m]) => ipc[m] != null), [u, valor] = r[r.length - 1], [ini] = r[0];
    const hace = r.find(([m]) => m === mas(u, -12)), s = (valor / hace[1] - 1) * 100, p = acumular(entre(mas(u, -11), u)), real = ((1 + s / 100) / (1 + p / 100) - 1) * 100;
    const ficha = (t, v, x) => `<div class="ficha-dolar"><h3>${t}</h3><p class="grande">${v}</p><p>${x}</p></div>`, igual = Math.abs(real) < 0.05;
    $('sueldo-fichas').innerHTML = ficha('Sueldo promedio', pesos(valor), `En bruto, en ${mes(u)}`) + ficha('Subió en 12 meses', pct(s), `Los precios subieron ${pct(p)}`) + ficha('Poder de compra', igual ? 'Igual' : `${real > 0 ? '▲' : '▼'} ${pct(Math.abs(real))}`, igual ? 'Empató con la inflación en 12 meses' : `${real > 0 ? 'Le ganó a' : 'Perdió contra'} la inflación en 12 meses`);
    let x = 100; const precios = r.map(([m], i) => i ? (x *= 1 + ipc[m] / 100) : 100), sueldos = r.map(([, v]) => v / r[0][1] * 100), total = (sueldos[r.length - 1] / x - 1) * 100;
    $('sueldo-promedio').innerHTML = `<h3>Sueldos y precios desde ${mes(ini)}</h3><p class="aviso">Los dos arrancan en 100. ${Math.abs(total) < 0.05 ? 'En todo el período subieron lo mismo' : `En todo el período, el sueldo promedio ${total > 0 ? 'le ganó' : 'perdió'} ${total > 0 ? 'a' : 'contra'} los precios por ${pct(Math.abs(total))}`}.</p>` + lineas(r.map(([m]) => m), [{ n: 'Precios', c: PRECIOS, v: precios }, { n: 'Sueldo promedio', c: SUELDO, v: sueldos }], { ancho: $('sueldo-promedio').clientWidth - 38, fmt: n => n.toLocaleString('es-AR', { maximumFractionDigits: 1, minimumFractionDigits: 1 }), eje: n => Math.round(n), titulo: `Sueldo promedio registrado y precios desde ${mes(ini)}, con base 100` });
    $('sueldo-tabla').innerHTML = `<details class="comparar"><summary>Ver el sueldo promedio mes a mes</summary><div class="tabla-ancha cotizaciones"><table><thead><tr><th scope="col">Mes</th><th scope="col">Sueldo promedio</th><th scope="col">Subió</th><th scope="col">Inflación</th></tr></thead><tbody>${r.map(([m, v], i) => [m, v, i ? (v / r[i - 1][1] - 1) * 100 : null]).slice(1).reverse().map(([m, v, d]) => `<tr><th scope="row">${mes(m)}</th><td>${pesos(v)}</td><td>${pct(d)}</td><td>${pct(ipc[m])}</td></tr>`).join('')}</tbody></table></div></details>`;
  }
  C.paginaSueldo = function () {
    addEventListener('pointermove', apuntar); addEventListener('pointerdown', apuntar);
    cargar().then(() => {
      if (!vivo.ipc || !vivo.ipc.length) { ['sueldo-aumentos', 'sueldo-fichas', 'sueldo-promedio'].forEach(i => { $(i).innerHTML = '<p>No pudimos traer los datos. Probá de nuevo en un rato.</p>'; }); return; }
      ultimoAumento(); promedio();
      let ancho = innerWidth;
      addEventListener('resize', () => { if (innerWidth !== ancho) { ancho = innerWidth; promedio(); } });
    });
  };
})();
