/* Página ar/cuando-cobro.html: con el beneficio y el final del DNI, muestra la fecha y el monto */
(function () {
  'use strict';
  const C = window.Calc, A = C.anses, CLAVE = 'calc:anses';
  const pesos = n => '$\u00a0' + Math.round(n).toLocaleString('es-AR');
  const cerca = n => 'cerca de $\u00a0' + (Math.floor(n / 100) * 100).toLocaleString('es-AR');
  const isoHoy = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Argentina/Buenos_Aires' });
  const texto = (iso, op) => new Date(iso + 'T12:00:00').toLocaleDateString('es-AR', op);
  const dia = iso => texto(iso, { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');
  const mesDe = m => texto(m + '-15', { month: 'long' });
  const mesAnio = m => mesDe(m) + ' de ' + m.slice(0, 4);
  const $ = id => document.getElementById(id);

  let e = { ben: 'minima', dni: null, haber: '', hijos: 1, disc: 0, zona: false };
  try { e = { ...e, ...JSON.parse(localStorage.getItem(CLAVE)) }; } catch (x) { /* sin datos guardados */ }
  if (!A.BENEFICIOS.some(b => b[0] === e.ben)) e.ben = 'minima';
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(e)); } catch (x) { /* navegación privada */ } };

  const opciones = (n, v) => [...Array(n)].map((_, i) => `<option value="${i}" ${i === v ? 'selected' : ''}>${i}</option>`).join('');
  function extras() {
    const ultimo = Object.keys(A.MONTOS).pop(), previo = new Date(ultimo + '-15T12:00:00'); previo.setMonth(previo.getMonth() - 1);
    if (e.ben === 'mas') return `<div class="campo"><label for="an-haber">Tu haber bruto de ${previo.toLocaleDateString('es-AR', { month: 'long' })} (opcional)</label><input id="an-haber" type="text" inputmode="decimal" autocomplete="off" placeholder="Ej.: 600.000"><small>Sin el bono ni el aguinaldo, y antes de los descuentos. Está en tu recibo.</small></div>`;
    const zona = `<label class="tilde"><input id="an-zona" type="checkbox" ${e.zona ? 'checked' : ''}> Vivo en la Patagonia, La Pampa o el partido de Patagones</label>`;
    if (e.ben === 'auh') return `<div class="campos"><div class="campo"><label for="an-hijos">Hijos sin discapacidad</label><select id="an-hijos">${opciones(6, e.hijos)}</select></div><div class="campo"><label for="an-disc">Hijos con discapacidad</label><select id="an-disc">${opciones(6, e.disc)}</select></div></div>${zona}`;
    return e.ben === 'aue' ? zona : '';
  }

  const fila = (l, v) => `<li><span>${l}</span><span class="num">${v}</span></li>`;
  /* Montos del mes: { titulo, valor, filas, nota } */
  function monto(m) {
    if (e.ben === 'suaf') return { valor: `Entre ${cerca(m.suaf[0]).slice(9)} y ${cerca(m.suaf[1]).slice(9)}`, titulo: 'por hijo, aproximado', filas: [], nota: 'Depende del ingreso de tu grupo familiar: a menor ingreso, más alto es el monto. Son valores generales. Por discapacidad y en algunas zonas se paga más.' };
    if (e.ben === 'auh' || e.ben === 'aue') {
      const total = e.ben === 'aue' ? (e.zona ? m.auhZona : m.auh) : e.hijos * (e.zona ? m.auhZona : m.auh) + e.disc * (e.zona ? m.auhZonaDisc : m.auhDisc);
      if (!total) return { valor: '—', titulo: 'elegí cuántos hijos tenés', filas: [], nota: '' };
      const v = m.aproximado ? cerca : pesos;
      return { valor: v(total * 0.8), titulo: 'el 80 % que se cobra por mes', filas: [['Monto completo', v(total)], ['Queda retenido (20 %)', v(total * 0.2)]], nota: `${e.ben === 'auh' ? 'El 20 % retenido se cobra después de presentar la Libreta AUH.' : 'El 20 % retenido se cobra al acreditar el nacimiento o la interrupción del embarazo.'} No incluye la Tarjeta Alimentar.` };
    }
    let haber = { minima: m.minimo, puam: m.puam, pnc: m.pnc, madres: m.minimo }[e.ben];
    if (e.ben === 'mas') {
      const n = C.leerNumero(e.haber);
      if (!(n > 0)) return { valor: `Aumento del ${m.movilidad.toLocaleString('es-AR')} %`, titulo: 'para ver tu monto, completá tu haber', filas: [], nota: '' };
      haber = A.haberNuevo(n, m);
    }
    const b = A.bono(haber, m), filas = [[e.ben === 'mas' ? 'Haber con aumento' : 'Haber', pesos(haber)], ['Bono', b ? pesos(b) : 'No te corresponde']];
    if (e.ben === 'minima' || e.ben === 'mas') {
      const p = A.pami(haber, m); filas.push(['Descuento de PAMI', '−\u00a0' + pesos(p)]);
      return { valor: pesos(haber + b - p), titulo: 'en mano, estimado', filas, nota: `${e.ben === 'mas' && haber === m.minimo ? 'Con ese haber cobrás la mínima, así que fijate en esa opción para ver tu fecha. ' : ''}Si tenés préstamos, moratoria u otros descuentos, vas a cobrar menos.` };
    }
    return { valor: pesos(haber + b), titulo: 'antes de descuentos', filas, nota: 'Es el bono completo. Si cobrás otra jubilación o pensión, puede ser menor.' };
  }

  function resultado() {
    const caja = $('an-res'), hoy = isoHoy(), grupo = A.grupoDe(e.ben);
    if (e.dni === null) { caja.innerHTML = '<p>Tocá el último número de tu DNI y te mostramos la fecha y el monto.</p>'; $('an-anio').innerHTML = ''; return; }
    const f = A.proxima(grupo, e.dni, hoy);
    let h = '';
    if (f) {
      const faltan = Math.round((Date.parse(f) - Date.parse(hoy)) / 864e5);
      h += `<div class="principal-l">Tu próximo cobro</div><div class="principal fecha-cobro">${dia(f)}</div><p>${faltan === 0 ? '<strong>Es hoy.</strong>' : faltan === 1 ? 'Es mañana.' : `Faltan ${faltan} días.`}</p>`;
    } else {
      h += `<div class="principal-l">Tu próximo cobro</div><p><strong>${grupo === 'auh' ? 'Todavía no tenemos la próxima fecha.' : 'Todavía no cargamos el próximo calendario.'}</strong> Consultala en <a href="https://www.anses.gob.ar/" target="_blank" rel="noopener">anses.gob.ar</a> o llamando al 130.</p>`;
    }
    const cargados = Object.keys(A.MONTOS), ultimo = cargados.pop();
    /* Mes del cobro, o el actual si no hay fecha: si no está cargado, se muestra el último con su nombre */
    const mes = f ? f.slice(0, 7) : hoy.slice(0, 7), vigente = !!A.MONTOS[mes], m = A.MONTOS[vigente ? mes : ultimo], r = monto(m);
    if (!vigente) h += `<p class="alerta">Todavía no cargamos los montos de ${mesAnio(mes)}. Los de abajo son los de <strong>${mesAnio(ultimo)}</strong> y pueden haber cambiado.</p>`;
    h += `<div class="principal-l">Monto de ${mesAnio(vigente ? mes : ultimo)}</div><div class="monto-cobro">${r.valor}</div><p class="aviso">${r.titulo}</p>`;
    if (r.filas.length) h += `<ul class="filas">${r.filas.map(x => fila(...x)).join('')}</ul>`;
    if (r.nota) h += `<p>${r.nota}</p>`;
    if (vigente && /-(06|12)$/.test(mes) && !['auh', 'suaf', 'aue'].includes(e.ben)) h += '<p>Este mes también se paga medio aguinaldo, que no está sumado acá.</p>';
    if (m.aproximado && grupo === 'auh') h += `<p class="aviso">Valor aproximado: aplicamos el aumento del ${m.movilidad.toLocaleString('es-AR')} % al monto anterior, hasta tener el oficial.</p>`;
    h += `<p class="aviso">Revisado el ${texto(m.revisado, { day: 'numeric', month: 'long', year: 'numeric' })}.</p>`;
    caja.innerHTML = h;

    const filas = Object.keys(A.CALENDARIO).map(k => [k, A.fecha(k, grupo, e.dni)]);
    $('an-anio').innerHTML = `<h2>Tus fechas de ${filas[0][0].slice(0, 4)}</h2><p>DNI terminado en ${e.dni} · ${A.BENEFICIOS.find(b => b[0] === e.ben)[1]}</p>` + (grupo === 'auh'
      ? `<p>El calendario anual de ANSES no incluye este beneficio, así que mostramos solo las fechas ya anunciadas: ${filas.filter(x => x[1]).map(x => dia(x[1])).join(', ')}.</p>`
      : `<ol class="meses-cobro">${filas.map(([k, x]) => `<li class="${x === f ? 'sigue' : x < hoy ? 'paso' : ''}"><span>${mesDe(k)}</span><strong>${texto(x, { weekday: 'short', day: 'numeric' })}</strong>${x === f ? '<small>El próximo</small>' : x < hoy ? '<small>Ya pasó</small>' : /-(06|12)$/.test(k) ? '<small>Con aguinaldo</small>' : ''}</li>`).join('')}</ol>`);
  }

  function pintarExtras() { $('an-extras').innerHTML = extras(); if ($('an-haber')) $('an-haber').value = e.haber; }

  C.paginaAnses = function () {
    C.paginaTexto('../');
    $('an-form').innerHTML = `<div class="campo"><label for="an-ben">¿Qué cobrás?</label><select id="an-ben">${A.BENEFICIOS.map(([k, n]) => `<option value="${k}" ${k === e.ben ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="campo"><span class="rotulo" id="an-dni-l">¿En qué número termina tu DNI?</span><div class="digitos" role="group" aria-labelledby="an-dni-l">${[...Array(10)].map((_, i) => `<button type="button" data-dni="${i}" aria-pressed="${i === e.dni}">${i}</button>`).join('')}</div><small>Solo el último número. No hace falta el DNI completo.</small></div><div id="an-extras"></div>`;
    pintarExtras(); resultado();
    const cambio = () => { guardar(); resultado(); };
    $('an-form').addEventListener('click', ev => {
      const b = ev.target.closest('[data-dni]'); if (!b) return;
      e.dni = +b.dataset.dni;
      document.querySelectorAll('[data-dni]').forEach(x => x.setAttribute('aria-pressed', x === b));
      cambio();
    });
    $('an-form').addEventListener('change', ev => {
      const t = ev.target;
      if (t.id === 'an-ben') { e.ben = t.value; pintarExtras(); }
      else if (t.id === 'an-hijos') e.hijos = +t.value;
      else if (t.id === 'an-disc') e.disc = +t.value;
      else if (t.id === 'an-zona') e.zona = t.checked;
      else return;
      cambio();
    });
    $('an-form').addEventListener('input', ev => { if (ev.target.id === 'an-haber') { e.haber = ev.target.value; cambio(); } });
    $('an-form').addEventListener('submit', ev => ev.preventDefault());
  };
})();
