/* Cuánto rindió Mercado Pago en cada uno de los últimos 12 meses, contra la inflación.
   Uso: node herramientas/actualizar-rendimiento-mp.js   (cuando el INDEC publica la inflación, a mitad de mes)
   y después node herramientas/generar-paginas.js. Escribe herramientas/rendimiento-mp.json.
   El rendimiento sale del valor de cuotaparte de Mercado Fondo - Clase A, el fondo donde Mercado Pago invierte la plata. */
'use strict';
const fs = require('fs'), path = require('path');
const API = 'https://api.argentinadatos.com/v1/finanzas/', FONDO = 'Mercado Fondo - Clase A';
const iso = d => d.toISOString().slice(0, 10), mas = (f, n) => { const d = new Date(f + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
const traer = async r => { const x = await fetch(API + r); if (!x.ok) throw new Error(r + ' ' + x.status); return x.json(); };
const cuota = async f => { const x = (await traer('fci/mercadoDinero/' + f.replace(/-/g, '/')).catch(e => { if (/404/.test(e)) return []; throw e; })).find(x => x.fondo === FONDO); return x && x.vcp ? { f: x.fecha, v: x.vcp } : null; };
/* Valor al cierre de un día: la API no tiene todos los días, así que se interpola entre el dato anterior y el siguiente (el fondo sube parejo) */
async function alCierre(f) {
  let a = null, b = null;
  for (let i = 0; i < 45 && !a; i++) a = await cuota(mas(f, -i));
  if (a && a.f === f) return a.v;
  for (let i = 1; i < 45 && !b; i++) b = await cuota(mas(f, i));
  if (!a || !b) throw new Error('Sin datos cerca de ' + f);
  const t = x => Date.parse(x); return a.v * Math.pow(b.v / a.v, (t(f) - t(a.f)) / (t(b.f) - t(a.f)));
}
(async () => {
  const inflacion = (await traer('indices/inflacion')).slice(-12), salida = [];
  let antes = await alCierre(mas(inflacion[0].fecha.slice(0, 7) + '-01', -1));
  for (const { fecha, valor } of inflacion) {
    const v = await alCierre(fecha);
    salida.push({ mes: fecha.slice(0, 7), mp: +((v / antes - 1) * 100).toFixed(2), inflacion: valor });
    antes = v;
  }
  fs.writeFileSync(path.join(__dirname, 'rendimiento-mp.json'), JSON.stringify(salida, null, 1) + '\n');
  console.table(salida);
})();
