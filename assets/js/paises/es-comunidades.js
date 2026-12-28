/* España: calculadora de compra de vivienda de cada comunidad. Lo demás (IRPF, herencias, coche usado, días hábiles)
   es una sola calculadora nacional que recuerda la última comunidad vista, para no repetir 19 páginas iguales. */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.es.util, Z = C.zonas.es;
  const { n, boe, salida, error, din, op, COR } = U;
  const FUENTES = [
    { t: 'Hacienda: tributación autonómica, medidas de 2026', url: 'https://www.hacienda.gob.es/es-ES/Areas%20Tematicas/Financiacion%20Autonomica/Paginas/Tributacion%20Autonomica.aspx' },
    { t: 'Impuesto de transmisiones, RDL 1/1993 (BOE)', url: boe('BOE-A-1993-25359') }
  ];
  for (const c of Z.lista) {
    const nueva = c.impuesto !== 'IPSI';
    U.R({
      id: c.id + '/comprar-vivienda', provincia: c, cat: 'hogar', titulo: `Impuesto al comprar una vivienda ${c.en}`, tituloCorto: 'Comprar una vivienda', corto: nueva ? 'ITP de segunda mano, o IVA y AJD si es nueva.' : 'ITP de una vivienda de segunda mano.',
      desc: `Calcula el ${nueva ? `ITP de un piso de segunda mano o el ${c.impuesto || 'IVA'} y el AJD de uno nuevo` : 'ITP de un piso de segunda mano'} ${c.en}, con los tipos ${c.red.length ? 'reducidos y sus requisitos' : 'vigentes'}.`,
      fuentes: FUENTES,
      campos: [din('p', 'Precio de la vivienda', 180000, 'Si el valor de referencia del Catastro es mayor, escribe ese.'),
        ...(nueva ? [op('t', 'La vivienda es', 'usada', [['usada', 'De segunda mano'], ['nueva', 'Nueva']])] : []),
        ...(c.red.length ? [op('r', 'Tu caso', '', [['', 'Ninguno de estos: tipo general'], ...c.red.map(r => [r.id, r.n])])] : [])],
      calcular(v) {
        if (!(v.p > 0)) return error('Escribe el precio.');
        const nu = v.t === 'nueva', x = Z.compra(c, v.p, nu, v.r), g = Z.compra(c, v.p, nu), r = c.red.find(y => y.id === v.r), ah = g.impuesto - x.impuesto;
        const filas = Z.lista.map(o => ({ o, y: Z.compra(o, v.p, nu) })).filter(q => q.y).map(q => ({ id: q.o.id, l: q.o.nombre, v: q.y.impuesto, url: `es/${q.o.id}/comprar-vivienda.html` })).sort((a, b) => a.v - b.v);
        return salida('Impuestos de la compra', x.impuesto, [...(nu ? [[c.impuesto === 'IGIC' ? 'IGIC (7 %)' : 'IVA (10 %)', x.iva], [`Actos jurídicos documentados (${n(x.tipoAjd)} %)`, x.ajd]] : [['Tipo medio del ITP', x.tipo, 'pct']]), ah > 0.5 && ['Ahorras frente al tipo general', ah], ['Precio con impuestos', v.p + x.impuesto]],
          [x.pasa ? `El precio pasa del máximo de ${C.fmt(r.max, 'dinero', 'es')} para ese caso, así que se aplica el tipo general.` : '', c.unico && !nu ? `${c.nombre} aplica un solo tipo a todo el precio, según el valor de la vivienda.` : '', nu && r && r.ajdNota ? r.ajdNota : '', nu && c.id === 'pais-vasco' ? 'La primera entrega de una vivienda está exenta de AJD en el País Vasco.' : '', c.id === 'canarias' && nu ? 'El 7 % es el tipo general del IGIC. Hay tipos menores para algunas viviendas habituales y protegidas.' : '', c.ciudad ? 'El tipo del 6 % se queda en la mitad por la bonificación de Ceuta y Melilla.' : '', 'Aparte pagas la notaría, el registro y, si quieres, una gestoría. Tienes 30 días hábiles para presentar el impuesto, o el plazo que fije la comunidad.'],
          { ranking: { titulo: 'La misma compra en cada comunidad', filas, actual: c.id, nota: 'Con el tipo general de cada una, sin reducciones.' } });
      }
    });
    c.calcs.push('es/' + c.id + '/comprar-vivienda');
  }
})();
