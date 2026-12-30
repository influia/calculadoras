/* Páginas co/donde-rinde-mas.html y sv/donde-rinde-mas.html: qué banco paga más por tu monto y tu plazo.
   Lo que cambia de un país a otro está en PAISES: `cargar` devuelve { fecha, bancos: [{ n, coop, t: { plazo: tasa efectiva anual } }] }.
   El plazo 0 es la cuenta de ahorros. Si paga distinto según el saldo, va en `ah`, una tasa por cada escalón de `saldos`. */
(function () {
  'use strict';
  const C = window.Calc, HORAS = 6;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* Colombia: Superintendencia Financiera, datos.gov.co (CC BY-SA 4.0). La fuente da montos captados y tasas por día y banco */
  const CO = {
    '1-1': 'Banco de Bogotá', '1-2': 'Banco Popular', '1-6': 'Itaú', '1-7': 'Bancolombia', '1-9': 'Citibank', '1-12': 'GNB Sudameris', '1-13': 'BBVA', '1-23': 'Banco de Occidente', '1-30': 'Banco Caja Social', '1-39': 'Davivienda',
    '1-43': 'Banco Agrario', '1-49': 'AV Villas', '1-51': 'Ban100 (Credifinanciera)', '1-52': 'Bancamía', '1-53': 'Banco W', '1-54': 'Bancoomeva', '1-55': 'Banco Finandina', '1-56': 'Banco Falabella', '1-57': 'Banco Pichincha', '1-58': 'Coopcentral',
    '1-59': 'Santander', '1-60': 'Banco Mundo Mujer', '1-62': 'Mibanco', '1-63': 'Banco Serfinanza', '1-65': 'Lulo Bank', '1-67': 'Banco Unión', '1-68': 'Banco Contactar', '4-26': 'Tuya', '4-46': 'Coltefinanciera', '4-108': 'Iris', '4-117': 'Credifamilia',
    '4-118': 'Crezcamos', '4-121': 'Juriscoop', '4-124': 'RappiPay', '4-127': 'Bold', '4-128': 'Nu', '4-129': 'KOA', '4-130': 'Nequi', '4-131': 'Addi', '4-132': 'Plata', '32-1': 'Cooperativa Financiera de Antioquia (CFA)', '32-2': 'JFK Cooperativa Financiera', '32-4': 'Cotrafa', '32-5': 'Confiar'
  };
  const PLAZO_CO = { 10: 30, 50: 60, 70: 90, 90: 120, 110: 180, 130: 360 };
  function cargarCO() {
    const API = window.COLOMBIA_DATOS || 'https://www.datos.gov.co/resource/', url = q => API + 'axk9-g2nh.json?' + new URLSearchParams(q);
    const pedir = u => fetch(u).then(r => r.ok ? r.json() : Promise.reject(new Error(r.status)));
    return pedir(url({ $select: 'max(fechacorte) as f' })).then(([{ f }]) => {
      const d = new Date(f.slice(0, 10) + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - 13); // dos semanas, para que un día raro no mande
      return pedir(url({
        $select: 'tipoentidad,codigoentidad,uca,subcuenta,sum(monto) as m,sum(monto*tasa) as t,count(*) as n',
        $where: `fechacorte>='${d.toISOString().slice(0, 10)}' AND ((uca='1' AND subcuenta in('10','50','70','90','110','130','900','910')) OR (uca='7' AND subcuenta='10'))`,
        $group: 'tipoentidad,codigoentidad,uca,subcuenta', $limit: 5000
      })).then(l => {
        const b = {};
        l.forEach(x => {
          const k = `${+x.tipoentidad}-${+x.codigoentidad}`, m = +x.m, tasa = +x.t / m; if (!CO[k] || !(m > 0)) return;
          const e = b[k] || (b[k] = { n: CO[k], coop: k.startsWith('32-') || k === '1-58', t: {}, ofi: 0, tes: 0 });
          if (x.uca === '7') { if (tasa >= 0) e.t[0] = tasa; }
          else if (x.subcuenta === '900') e.ofi = m;
          else if (x.subcuenta === '910') e.tes = m;
          else if (+x.n >= 3 && m >= 50000 && tasa > 0 && tasa < 40) e.t[PLAZO_CO[x.subcuenta]] = tasa; // montos en miles de pesos
        });
        /* Sin captación en oficinas no reciben al público */
        return { fecha: f.slice(0, 10), bancos: Object.values(b).map(e => { if (!e.ofi) e.t = e.t[0] >= 0 ? { 0: e.t[0] } : {}; return { n: e.n, coop: e.coop, t: e.t, may: e.tes > e.ofi * 0.25 }; }).filter(e => Object.keys(e.t).length) };
      });
    });
  }
  /* El Salvador: informe mensual de la Superintendencia, resumido por herramientas/tasas-sv.py en la rama "datos-sv" */
  const cargarSV = () => fetch((window.SALVADOR_DATOS || 'https://raw.githubusercontent.com/influia/calculadoras/datos-sv/') + 'tasas.json').then(r => r.ok ? r.json() : Promise.reject(new Error(r.status))).then(d => ({ fecha: d.mes + '-15', bancos: d.depositos }));
  const PAISES = {
    co: {
      cargar: cargarCO, clave: 'rinde:co', locale: 'es-CO', simbolo: '$', plazos: [30, 60, 90, 120, 180, 360, 0], inicial: { monto: 5000000, plazo: 90, banco: '' }, ret: 4, inflacion: () => C.paises.co.datos.ipcNov,
      nombre: 'CDT', seguro: 50e6, textoSeguro: 'Fogafín cubre hasta $50 millones por persona y por entidad. Con tu monto conviene repartir entre dos o más bancos.'
    },
    sv: {
      cargar: cargarSV, clave: 'rinde:sv', locale: 'es-SV', simbolo: '$', plazos: [30, 60, 90, 120, 150, 180, 360, 0], saldos: [0, 1000, 2000, 5000, 10000, 20000, 60000, 120000], inicial: { monto: 3000, plazo: 360, banco: '' },
      ret: m => m >= 25000 ? 10 : 0, simple: true, inflacion: () => C.paises.sv.datos.inflacion, nombre: 'Depósito', unidad: 'por año', fecha: d => `Tasas de ${d.toLocaleDateString('es-SV', { month: 'long' })} de ${d.getFullYear()}`,
      seguro: 12054, textoSeguro: 'El IGD cubre hasta $12,054 por persona en cada entidad. Con tu monto conviene repartir entre dos o más.'
    }
  };

  let P, dat, est, todos = false;
  const plata = n => P.simbolo + (P.simple ? n : Math.round(n)).toLocaleString(P.locale, { useGrouping: 'always', ...(P.simple && { minimumFractionDigits: 2, maximumFractionDigits: 2 }) });
  const pct = n => n.toLocaleString(P.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%';
  const guardar = () => { try { localStorage.setItem(P.clave, JSON.stringify(est)); } catch (e) {} };
  const dias = () => est.plazo || 30; // la cuenta de ahorros se compara por un mes
  /* simple: interés simple con año de 360 días y dos decimales */
  const gana = tasa => est.monto * (P.simple ? tasa / 100 * dias() / 360 : Math.pow(1 + tasa / 100, dias() / 365) - 1);
  const tasaDe = (b, p) => p || !b.ah ? b.t[p] : b.ah[P.saldos.filter(x => est.monto > x).length - 1];
  const orden = p => dat.bancos.filter(b => tasaDe(b, p) != null).sort((a, b) => tasaDe(b, p) - tasaDe(a, p));
  const texto = () => est.plazo ? `${est.plazo} días` : 'un mes';

  function pintar() {
    const caja = $('ri-resultado'), l = orden(est.plazo);
    if (!(est.monto > 0)) { caja.innerHTML = '<p>Escribe cuánto dinero tienes.</p>'; return; }
    if (!l.length) { caja.innerHTML = '<p>No hay tasas recientes para ese plazo. Prueba con otro.</p>'; return; }
    const m = l[0], T = tasaDe(m, est.plazo), g = gana(T), tuyo = l.find(b => b.n === est.banco), max = T;
    const inf = est.monto * (Math.pow(1 + P.inflacion() / 100, dias() / 365) - 1), ret = typeof P.ret === 'function' ? P.ret(est.monto) : est.plazo ? P.ret : 0, neto = g * (1 - ret / 100);
    let h = `<p class="principal-l">${est.plazo ? `En un ${P.nombre === 'CDT' ? 'CDT' : P.nombre.toLowerCase()} a ${texto()}, el que más paga es` : 'La cuenta de ahorros que más paga es de'} <strong>${esc(m.n)}</strong>. Ganas</p><p class="principal">${plata(g)}</p>
      <p>Es una tasa de ${pct(T)} ${P.unidad || 'efectiva anual'}${est.plazo ? `. ${ret ? `Te descuentan ${plata(g - neto)} de retención y recibes` : 'Al final recibes'} <strong>${plata(est.monto + neto)}</strong>` : ', y puedes sacar el dinero cuando quieras' + (ret ? `. Te descuentan ${plata(g - neto)} de retención` : '')}.</p>`;
    if (est.banco) h += `<p class="diferencia">${!tuyo ? `${esc(est.banco)} no tiene tasa reciente para este plazo.` : tuyo === m ? `Tu banco, ${esc(est.banco)}, es el que más paga.` : `En ${esc(est.banco)} ganarías ${plata(gana(tasaDe(tuyo, est.plazo)))}: <strong>${plata(g - gana(tasaDe(tuyo, est.plazo)))} menos</strong>.`}</p>`;
    h += neto >= inf ? `<p>Le ganas a la inflación: para no perder necesitabas ${plata(inf)}.</p>` : `<p>No alcanza para ganarle a la inflación: necesitabas ${plata(inf)}.</p>`;
    if (est.monto > P.seguro) h += `<p class="aviso">${P.textoSeguro}</p>`;
    const ver = todos ? l : l.slice(0, 10); if (!todos && tuyo && !ver.includes(tuyo)) ver.push(tuyo);
    h += `<ol class="ga-lista ri-lista">${ver.map(b => { const t = tasaDe(b, est.plazo); return `<li class="${b === m ? 'primero' : ''}${b === tuyo ? ' tuyo' : ''}"><span class="ga-n">${esc(b.n)}${b === tuyo ? ' <small>Tu banco</small>' : ''}</span><strong>${pct(t)}</strong><span class="ch-b"><i style="width:${Math.max(1, t / max * 100).toFixed(1)}%"></i></span><small>Ganas ${plata(gana(t))}${b.coop ? ' · cooperativa' : ''}${b.may && est.plazo ? ' · capta mucho de grandes inversionistas' : ''}</small></li>`; }).join('')}</ol>`;
    if (l.length > 10 && !todos) h += `<button type="button" class="sec" data-todos>Ver los ${l.length}</button>`;
    caja.innerHTML = h;
  }
  function plazos() {
    /* El mejor plazo para el mismo dinero: la tasa más alta de cada uno */
    const f = P.plazos.map(p => { const l = orden(p); return l.length ? `<tr><th scope="row">${p ? `${p} días` : 'Cuenta de ahorros'}</th><td>${esc(l[0].n)}</td><td><strong>${pct(tasaDe(l[0], p))}</strong></td><td>${pct(tasaDe(l[l.length >> 1], p))}</td></tr>` : ''; });
    $('ri-plazos').innerHTML = `<div class="tabla-ancha"><table><thead><tr><th scope="col">Plazo</th><th scope="col">El que más paga</th><th scope="col">Tasa</th><th scope="col">La del medio</th></tr></thead><tbody>${f.join('')}</tbody></table></div>`;
  }

  C.paginaRinde = pais => {
    P = PAISES[pais]; est = { ...P.inicial };
    C.fijarPais(pais);
    C.paginaTexto('../');
    try { Object.assign(est, JSON.parse(localStorage.getItem(P.clave)) || {}); } catch (e) {}
    const CACHE = P.clave + ':datos', leer = () => { try { return JSON.parse(localStorage.getItem(CACHE)); } catch (e) { return null; } }, g = leer();
    const datos = g && Date.now() - g.t < HORAS * 36e5 ? Promise.resolve(g.d) : P.cargar().then(d => { if (d.bancos.length < 10) throw new Error('pocos'); try { localStorage.setItem(CACHE, JSON.stringify({ t: Date.now(), d })); } catch (e) {} return d; }).catch(e => { if (g && Date.now() - g.t < 15 * 864e5) return g.d; throw e; });
    datos.then(d => {
      dat = d;
      $('ri-fecha').textContent = P.fecha ? P.fecha(new Date(d.fecha + 'T12:00:00')) : `Tasas de las dos semanas hasta el ${new Date(d.fecha + 'T12:00:00').toLocaleDateString(P.locale, { day: 'numeric', month: 'long', year: 'numeric' })}`;
      $('ri-monto').value = est.monto.toLocaleString(P.locale, { useGrouping: 'always' });
      $('ri-plazo').innerHTML = P.plazos.map(p => `<option value="${p}"${p === est.plazo ? ' selected' : ''}>${p ? `${P.nombre} a ${p} días` : 'Cuenta de ahorros, sin plazo'}</option>`).join('');
      $('ri-banco').innerHTML = '<option value="">No comparar</option>' + d.bancos.map(b => b.n).sort((a, b) => a.localeCompare(b, 'es')).map(n => `<option${n === est.banco ? ' selected' : ''}>${esc(n)}</option>`).join('');
      $('ri-panel').hidden = $('ri-tabla').hidden = false;
      pintar(); plazos();
    }).catch(() => { $('ri-fecha').textContent = 'No pudimos traer las tasas. Intenta de nuevo en unos minutos.'; });
    const cambio = () => { todos = false; guardar(); pintar(); if (P.saldos) plazos(); };
    $('ri-monto').addEventListener('input', e => { const n = +e.target.value.replace(/\D/g, ''); est.monto = n; e.target.value = n ? n.toLocaleString(P.locale, { useGrouping: 'always' }) : ''; cambio(); });
    $('ri-plazo').addEventListener('change', e => { est.plazo = +e.target.value; cambio(); });
    $('ri-banco').addEventListener('change', e => { est.banco = e.target.value; cambio(); });
    $('ri-resultado').addEventListener('click', e => { if (e.target.closest('[data-todos]')) { todos = true; pintar(); } });
  };
})();
