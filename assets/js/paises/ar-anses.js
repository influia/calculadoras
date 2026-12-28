/* ANSES: calendario de pagos y montos de cada mes, para ar/cuando-cobro.html.
   CADA MES hay que hacer dos cosas (ver README, "ANSES"):
   1. Sumar el mes nuevo a MONTOS, con su resolución.
   2. Sumar el mes a AUH_CONFIRMADO cuando ANSES publique las fechas de AUH.
   Si falta un mes, la página lo dice y muestra el último cargado con su nombre: nunca lo hace pasar por vigente. */
(function () {
  'use strict';
  const C = window.Calc;

  /* Resolución ANSES 329/2026: primer día de cobro. minima: un día por terminación de DNI (0 a 9).
     mas y pnc: un día cada dos terminaciones (0 y 1, 2 y 3, …) */
  const CALENDARIO = {
    '2027-01': { minima: [11, 12, 13, 14, 15, 18, 19, 20, 21, 22], mas: [25, 26, 27, 28, 29], pnc: [11, 12, 13, 14, 15] },
    '2027-02': { minima: [10, 11, 11, 12, 12, 15, 16, 17, 18, 19], mas: [22, 23, 24, 25, 26], pnc: [10, 11, 11, 12, 12] },
    '2027-03': { minima: [8, 9, 10, 11, 12, 15, 16, 17, 18, 19], mas: [22, 23, 29, 30, 31], pnc: [8, 9, 10, 11, 12] },
    '2027-04': { minima: [9, 12, 13, 14, 15, 16, 19, 20, 21, 22], mas: [23, 26, 27, 28, 29], pnc: [9, 12, 13, 14, 15] },
    '2027-05': { minima: [10, 11, 12, 13, 14, 17, 18, 19, 20, 21], mas: [24, 26, 27, 28, 31], pnc: [10, 11, 12, 13, 14] },
    '2027-06': { minima: [8, 9, 10, 11, 14, 15, 16, 17, 18, 22], mas: [23, 24, 25, 28, 29], pnc: [8, 9, 10, 11, 14] },
    '2027-07': { minima: [8, 12, 13, 14, 15, 16, 19, 20, 21, 22], mas: [23, 26, 27, 28, 29], pnc: [8, 12, 13, 14, 15] },
    '2027-08': { minima: [9, 10, 11, 12, 13, 17, 18, 19, 20, 23], mas: [24, 25, 26, 27, 30], pnc: [9, 10, 11, 12, 13] },
    '2027-09': { minima: [8, 9, 10, 13, 14, 15, 16, 17, 20, 21], mas: [22, 23, 24, 27, 28], pnc: [8, 9, 10, 13, 14] },
    '2027-10': { minima: [8, 12, 13, 14, 15, 18, 19, 20, 21, 22], mas: [25, 26, 27, 28, 29], pnc: [8, 12, 13, 14, 15] },
    '2027-11': { minima: [8, 9, 10, 11, 12, 15, 16, 17, 18, 19], mas: [22, 23, 24, 25, 26], pnc: [8, 9, 10, 11, 12] },
    '2027-12': { minima: [9, 10, 10, 13, 14, 14, 15, 15, 16, 16], mas: [17, 20, 21, 22, 23], pnc: [9, 9, 10, 10, 10] }
  };
  /* La resolución anual no incluye AUH, embarazo ni SUAF. En estos meses ya se sabe que cobran con el calendario "minima" */
  const AUH_CONFIRMADO = ['2027-01'];

  /* aproximado: los montos familiares salen de aplicar el aumento a los de diciembre (Res. 328/2026), hasta que salga la resolución del mes */
  const MONTOS = {
    '2027-01': {
      revisado: '2026-12-28', movilidad: 1.52, minimo: 460694.41, maximo: 3100037.10, puam: 368555.53, pnc: 322486.09, bono: 70000,
      aproximado: true, auh: 165553.74, auhDisc: 539052.93, auhZona: 215220.37, auhZonaDisc: 700769.21, suaf: [17432, 82788.54]
    }
  };

  const BENEFICIOS = [
    ['minima', 'Jubilación o pensión mínima', 'minima'],
    ['mas', 'Jubilación o pensión de más de la mínima', 'mas'],
    ['puam', 'PUAM (pensión para mayores de 65)', 'minima'],
    ['pnc', 'Pensión no contributiva por invalidez o vejez', 'pnc'],
    ['madres', 'Pensión para madres de siete hijos', 'pnc'],
    ['auh', 'Asignación Universal por Hijo (AUH)', 'auh'],
    ['aue', 'Asignación por Embarazo', 'auh'],
    ['suaf', 'Asignaciones familiares (SUAF)', 'auh']
  ];
  const grupoDe = b => BENEFICIOS.find(x => x[0] === b)[2];

  /* Fecha ISO de cobro, o null si todavía no se publicó */
  function fecha(mes, grupo, dni) {
    if (grupo === 'auh') { if (!AUH_CONFIRMADO.includes(mes)) return null; grupo = 'minima'; }
    const c = CALENDARIO[mes]; if (!c) return null;
    return `${mes}-${String(c[grupo][grupo === 'minima' ? dni : Math.floor(dni / 2)]).padStart(2, '0')}`;
  }
  /* Primera fecha que todavía no pasó */
  const proxima = (grupo, dni, hoy) => Object.keys(CALENDARIO).map(m => fecha(m, grupo, dni)).find(f => f && f >= hoy) || null;

  const cent = n => Math.round(n * 100) / 100;
  /* PAMI: 3 % hasta la mínima y 6 % de lo que la supera (Ley 19.032, art. 8) */
  const pami = (haber, m) => cent(Math.min(haber, m.minimo) * 0.03 + Math.max(0, haber - m.minimo) * 0.06);
  /* El bono completa hasta la mínima más $ 70.000 (Decreto 1524/2026) */
  const bono = (haber, m) => cent(Math.max(0, Math.min(m.bono, m.minimo + m.bono - haber)));
  /* Haber del mes a partir del bruto del mes anterior */
  const haberNuevo = (anterior, m) => Math.max(m.minimo, cent(anterior * (1 + m.movilidad / 100)));

  /* Aviso para la franja de la portada: cuándo empieza el próximo mes de pagos */
  C.paises.ar.avisos = hoy => {
    const inicio = Object.keys(CALENDARIO).map(m => new Date(`${fecha(m, 'minima', 0)}T00:00`)).find(f => f >= hoy);
    return inicio && inicio - hoy <= 31 * 864e5 ? [{ texto: `ANSES empieza a pagar las jubilaciones el ${inicio.toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '')}`, url: 'ar/cuando-cobro.html' }] : [];
  };

  C.anses = { CALENDARIO, AUH_CONFIRMADO, MONTOS, BENEFICIOS, grupoDe, fecha, proxima, pami, bono, haberNuevo };
})();
