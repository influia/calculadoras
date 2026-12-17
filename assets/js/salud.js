/* Salud y deporte: orientativas, no reemplazan la consulta médica. */
(function () {
  'use strict';
  const C = window.Calc;
  const n = (x, d = 1) => x.toLocaleString('es', { maximumFractionDigits: d });
  const R = d => C.registrar(Object.assign({ pais: 'general', cat: 'salud', ayudaExtra: true }, d));
  const AVISO = ' Es una referencia general: para decisiones de salud consultá con un profesional.';
  const sexo = { id: 'sexo', label: 'Sexo', tipo: 'opciones', valor: 'mujer', opciones: [['mujer', 'Mujer'], ['varon', 'Varón']] };
  const fecha = s => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
  const f = d => d.toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const hoy = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

  R({
    id: 'imc', titulo: 'Calculadora de IMC (índice de masa corporal)',
    corto: 'Tu IMC y en qué rango estás.',
    desc: 'Calculá tu índice de masa corporal con tu peso y altura, y mirá en qué rango de la OMS estás.',
    ayuda: 'IMC = peso (kg) ÷ altura² (m). Rangos OMS para adultos: menos de 18,5 bajo peso; 18,5 a 24,9 normal; 25 a 29,9 sobrepeso; 30 o más obesidad. No distingue músculo de grasa.' + AVISO,
    campos: [{ id: 'peso', label: 'Peso', tipo: 'num', u: 'kg', valor: 70 }, { id: 'alt', label: 'Altura', tipo: 'num', u: 'cm', valor: 170 }],
    calcular(v) {
      if (!(v.peso > 0 && v.alt > 0)) return { error: 'Completá peso y altura.' };
      const m = v.alt / 100, imc = v.peso / (m * m);
      const r = imc < 18.5 ? 'bajo peso' : imc < 25 ? 'peso normal' : imc < 30 ? 'sobrepeso' : 'obesidad';
      return { principal: { l: 'Tu IMC', v: imc, f: 'num' }, filas: [{ l: 'Rango', v: r, f: 'texto' }, { l: 'Peso normal para tu altura', v: `${n(18.5 * m * m)} a ${n(24.9 * m * m)} kg`, f: 'texto' }],
        explicacion: [`Con ${n(v.peso)} kg y ${n(v.alt, 0)} cm tu IMC es ${n(imc)}: según la OMS, <strong>${r}</strong>.`] };
    },
    claves: [/\bimc\b|masa corporal/]
  });

  R({
    id: 'calorias', titulo: 'Calculadora de calorías diarias',
    corto: 'Cuántas calorías necesitás por día.',
    desc: 'Estimá tu gasto calórico diario según edad, peso, altura y actividad física, y cuánto comer para bajar o subir de peso.',
    ayuda: 'Usamos la ecuación de Mifflin-St Jeor para el metabolismo basal y la multiplicamos por un factor de actividad. Para bajar de peso de forma sostenible se suele restar 15 a 20 %.' + AVISO,
    campos: [sexo, { id: 'edad', label: 'Edad', tipo: 'num', u: 'años', valor: 35 }, { id: 'peso', label: 'Peso', tipo: 'num', u: 'kg', valor: 70 }, { id: 'alt', label: 'Altura', tipo: 'num', u: 'cm', valor: 170 },
      { id: 'act', label: 'Actividad física', tipo: 'opciones', valor: 1.375, opciones: [[1.2, 'Sedentaria'], [1.375, 'Ligera (1 a 3 días por semana)'], [1.55, 'Moderada (3 a 5 días)'], [1.725, 'Intensa (6 a 7 días)'], [1.9, 'Muy intensa o trabajo físico']] }],
    calcular(v) {
      if (!(v.peso > 0 && v.alt > 0 && v.edad > 0)) return { error: 'Completá todos los datos.' };
      const tmb = 10 * v.peso + 6.25 * v.alt - 5 * v.edad + (v.sexo === 'varon' ? 5 : -161), t = tmb * v.act;
      return { principal: { l: 'Calorías para mantener tu peso', v: t, f: 'entero', u: 'kcal/día' }, filas: [{ l: 'Metabolismo basal', v: tmb, f: 'entero', u: 'kcal' }, { l: 'Para bajar de peso (−20 %)', v: t * 0.8, f: 'entero', u: 'kcal' }, { l: 'Para subir de peso (+10 %)', v: t * 1.1, f: 'entero', u: 'kcal' }],
        explicacion: [`Tu cuerpo gasta unas ${n(tmb, 0)} kcal en reposo y, con tu actividad, unas <strong>${n(t, 0)} kcal por día</strong>.`] };
    },
    claves: [/caloria/]
  });

  R({
    id: 'agua-diaria', titulo: 'Cuánta agua tomar por día',
    corto: 'Litros de agua recomendados según tu peso y actividad.',
    desc: 'Estimá cuánta agua necesitás por día según tu peso, el ejercicio que hacés y el clima.',
    ayuda: 'Referencia: unos 35 ml por kilo de peso, más medio litro por cada media hora de ejercicio y un extra si hace calor. Parte del agua llega con los alimentos.' + AVISO,
    campos: [{ id: 'peso', label: 'Peso', tipo: 'num', u: 'kg', valor: 70 }, { id: 'ej', label: 'Minutos de ejercicio por día', tipo: 'num', valor: 30 }, { id: 'calor', label: '¿Hace calor?', tipo: 'opciones', valor: 'no', opciones: [['no', 'No'], ['si', 'Sí']] }],
    calcular(v) {
      if (!(v.peso > 0)) return { error: 'Ingresá tu peso.' };
      const l = v.peso * 0.035 + (v.ej || 0) / 30 * 0.5 + (v.calor === 'si' ? 0.5 : 0);
      return { principal: { l: 'Agua por día', v: l, f: 'num', u: 'litros' }, filas: [{ l: 'Vasos de 250 ml', v: Math.ceil(l / 0.25), f: 'entero', u: 'vasos' }] };
    },
    claves: [/agua/]
  });

  R({
    id: 'peso-ideal', titulo: 'Calculadora de peso ideal',
    corto: 'Rango de peso saludable para tu altura.',
    desc: 'Calculá tu peso ideal con las fórmulas más usadas (Devine, Robinson) y el rango saludable según el IMC.',
    ayuda: 'Devine: 50 kg (varón) o 45,5 kg (mujer) + 0,9 kg por cada cm por encima de 152,4 cm. El rango saludable sale de un IMC entre 18,5 y 24,9.' + AVISO,
    campos: [sexo, { id: 'alt', label: 'Altura', tipo: 'num', u: 'cm', valor: 170 }],
    calcular(v) {
      if (!(v.alt > 0)) return { error: 'Ingresá tu altura.' };
      const pulg = (v.alt - 152.4) / 2.54, var_ = v.sexo === 'varon';
      const dev = (var_ ? 50 : 45.5) + 2.3 * pulg, rob = (var_ ? 52 : 49) + (var_ ? 1.9 : 1.7) * pulg, m = v.alt / 100;
      return { principal: { l: 'Peso ideal (Devine)', v: dev, f: 'num', u: 'kg' }, filas: [{ l: 'Fórmula de Robinson', v: rob, f: 'num', u: 'kg' }, { l: 'Rango saludable (IMC)', v: `${n(18.5 * m * m)} a ${n(24.9 * m * m)} kg`, f: 'texto' }] };
    },
    claves: [/peso ideal/]
  });

  R({
    id: 'grasa-corporal', titulo: 'Calculadora de grasa corporal',
    corto: 'Porcentaje de grasa con una cinta métrica.',
    desc: 'Estimá tu porcentaje de grasa corporal con el método de la Marina de EE. UU.: solo necesitás medir cuello, cintura y (en mujeres) cadera.',
    ayuda: 'Fórmula de la Marina de EE. UU. con medidas en centímetros. El error típico es de 3 a 4 puntos.' + AVISO,
    campos: [sexo, { id: 'alt', label: 'Altura', tipo: 'num', u: 'cm', valor: 170 }, { id: 'cuello', label: 'Cuello', tipo: 'num', u: 'cm', valor: 34 }, { id: 'cintura', label: 'Cintura (a la altura del ombligo)', tipo: 'num', u: 'cm', valor: 80 }, { id: 'cadera', label: 'Cadera (solo mujeres)', tipo: 'num', u: 'cm', valor: 98 }],
    calcular(v) {
      const L = Math.log10;
      if (!(v.alt > 0 && v.cuello > 0 && v.cintura > v.cuello)) return { error: 'Revisá las medidas.' };
      const g = v.sexo === 'varon' ? 495 / (1.0324 - 0.19077 * L(v.cintura - v.cuello) + 0.15456 * L(v.alt)) - 450
        : 495 / (1.29579 - 0.35004 * L(v.cintura + (v.cadera || 0) - v.cuello) + 0.221 * L(v.alt)) - 450;
      const r = v.sexo === 'varon' ? (g < 14 ? 'atlético' : g < 18 ? 'en forma' : g < 25 ? 'promedio' : 'alto') : (g < 21 ? 'atlético' : g < 25 ? 'en forma' : g < 32 ? 'promedio' : 'alto');
      return { principal: { l: 'Grasa corporal', v: g, f: 'pct' }, filas: [{ l: 'Nivel', v: r, f: 'texto' }] };
    },
    claves: [/grasa corporal/]
  });

  R({
    id: 'frecuencia-cardiaca', titulo: 'Zonas de frecuencia cardíaca',
    corto: 'Tu frecuencia máxima y zonas de entrenamiento.',
    desc: 'Calculá tu frecuencia cardíaca máxima y las pulsaciones de cada zona de entrenamiento con el método de Karvonen.',
    ayuda: 'FC máxima = 208 − 0,7 × edad (Tanaka). Zonas de Karvonen: FC reposo + % × (FC máx − FC reposo).' + AVISO,
    campos: [{ id: 'edad', label: 'Edad', tipo: 'num', u: 'años', valor: 35 }, { id: 'rep', label: 'Pulsaciones en reposo', tipo: 'num', valor: 65 }],
    calcular(v) {
      if (!(v.edad > 0)) return { error: 'Ingresá tu edad.' };
      const max = 208 - 0.7 * v.edad, r = v.rep || 60, z = p => Math.round(r + p * (max - r));
      return { principal: { l: 'Frecuencia cardíaca máxima', v: max, f: 'entero', u: 'ppm' }, filas: [
        { l: 'Zona 1 · recuperación (50-60 %)', v: `${z(0.5)} a ${z(0.6)} ppm`, f: 'texto' }, { l: 'Zona 2 · quema de grasa (60-70 %)', v: `${z(0.6)} a ${z(0.7)} ppm`, f: 'texto' },
        { l: 'Zona 3 · aeróbica (70-80 %)', v: `${z(0.7)} a ${z(0.8)} ppm`, f: 'texto' }, { l: 'Zona 4 · umbral (80-90 %)', v: `${z(0.8)} a ${z(0.9)} ppm`, f: 'texto' }, { l: 'Zona 5 · máxima (90-100 %)', v: `${z(0.9)} a ${Math.round(max)} ppm`, f: 'texto' }] };
    },
    claves: [/frecuencia cardiaca|pulsaciones|zonas/]
  });

  R({
    id: 'fecha-de-parto', titulo: 'Calculadora de fecha probable de parto',
    corto: 'Fecha probable de parto y semanas de embarazo.',
    desc: 'Con la fecha de tu última menstruación calculamos la fecha probable de parto, las semanas de embarazo y el trimestre.',
    ayuda: 'Regla de Naegele: fecha de la última menstruación + 280 días, ajustada si tu ciclo no es de 28 días. La fecha exacta la confirma la ecografía.' + AVISO,
    campos: [{ id: 'fum', label: 'Primer día de tu última menstruación', tipo: 'fecha', valor: '2026-06-01' }, { id: 'ciclo', label: 'Duración de tu ciclo', tipo: 'num', u: 'días', valor: 28 }],
    calcular(v) {
      const d = fecha(v.fum); if (!d) return { error: 'Ingresá la fecha.' };
      const fpp = new Date(d); fpp.setDate(fpp.getDate() + 280 + ((v.ciclo || 28) - 28));
      const dias = Math.floor((new Date() - d) / 864e5), sem = Math.floor(dias / 7);
      return { principal: { l: 'Fecha probable de parto', v: f(fpp), f: 'texto' }, filas: dias >= 0 && dias < 300 ? [{ l: 'Semanas de embarazo hoy', v: `${sem} semanas y ${dias % 7} días`, f: 'texto' }, { l: 'Trimestre', v: sem < 14 ? 'Primero' : sem < 28 ? 'Segundo' : 'Tercero', f: 'texto' }] : [] };
    },
    claves: [/parto|embaraz/]
  });

  R({
    id: 'ovulacion', titulo: 'Calculadora de días fértiles y ovulación',
    corto: 'Tus próximos días fértiles según tu ciclo.',
    desc: 'Estimá el día de ovulación, la ventana fértil y la próxima menstruación.',
    ayuda: 'La ovulación ocurre unos 14 días antes de la siguiente menstruación. La ventana fértil va de 5 días antes a 1 día después. No es un método anticonceptivo confiable.' + AVISO,
    campos: [{ id: 'fum', label: 'Primer día de tu última menstruación', tipo: 'fecha', valor: hoy() }, { id: 'ciclo', label: 'Duración de tu ciclo', tipo: 'num', u: 'días', valor: 28 }],
    calcular(v) {
      const d = fecha(v.fum); if (!d || !(v.ciclo >= 20 && v.ciclo <= 45)) return { error: 'Revisá la fecha y la duración del ciclo (20 a 45 días).' };
      const sum = k => { const x = new Date(d); x.setDate(x.getDate() + k); return x; };
      const ov = v.ciclo - 14;
      return { principal: { l: 'Ovulación estimada', v: f(sum(ov)), f: 'texto' }, filas: [{ l: 'Ventana fértil', v: `${sum(ov - 5).toLocaleDateString('es')} al ${sum(ov + 1).toLocaleDateString('es')}`, f: 'texto' }, { l: 'Próxima menstruación', v: f(sum(v.ciclo)), f: 'texto' }] };
    },
    claves: [/ovulacion|dias fertiles|fertil/]
  });

  R({
    id: 'ciclos-de-sueno', titulo: 'Calculadora de ciclos de sueño',
    corto: 'A qué hora acostarte para despertarte descansado.',
    desc: 'El sueño va en ciclos de unos 90 minutos. Despertarte al final de un ciclo ayuda a levantarte mejor. Elegí tu hora de despertar.',
    ayuda: 'Restamos ciclos de 90 minutos a la hora de despertar, más unos 15 minutos que se tarda en dormirse.' + AVISO,
    campos: [{ id: 'hora', label: 'Hora a la que te tenés que despertar', tipo: 'hora', valor: '07:00' }],
    calcular(v) {
      const m = /^(\d{2}):(\d{2})$/.exec(v.hora || ''); if (!m) return { error: 'Elegí la hora.' };
      const base = +m[1] * 60 + +m[2], h = k => { let t = ((base - k * 90 - 15) % 1440 + 1440) % 1440; return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
      return { principal: { l: 'Hora ideal para acostarte (6 ciclos, 9 h)', v: h(6), f: 'texto' }, filas: [5, 4, 3].map(k => ({ l: `${k} ciclos (${n(k * 1.5)} h de sueño)`, v: h(k), f: 'texto' })),
        explicacion: ['Los adultos necesitan entre 5 y 6 ciclos por noche (7,5 a 9 horas).'] };
    },
    claves: [/sueno|dormir|acostarme/]
  });

  R({
    id: 'ritmo-carrera', titulo: 'Calculadora de ritmo para correr',
    corto: 'Ritmo por kilómetro y tiempos estimados para 5K, 10K, 21K y 42K.',
    desc: 'Ingresá la distancia y el tiempo de una carrera, y calculamos tu ritmo por kilómetro, tu velocidad y una estimación para otras distancias.',
    ayuda: 'Ritmo = tiempo ÷ distancia. Para otras distancias usamos la fórmula de Riegel: T2 = T1 × (D2 ÷ D1)^1,06.',
    campos: [{ id: 'km', label: 'Distancia', tipo: 'num', u: 'km', valor: 10 }, { id: 'min', label: 'Tiempo', tipo: 'num', u: 'minutos', valor: 55 }],
    calcular(v) {
      if (!(v.km > 0 && v.min > 0)) return { error: 'Completá distancia y tiempo.' };
      const mmss = m => { const s = Math.round(m * 60); return `${Math.floor(s / 3600) ? Math.floor(s / 3600) + ' h ' : ''}${Math.floor(s % 3600 / 60)} min ${String(s % 60).padStart(2, '0')} s`; };
      const t = d => v.min * Math.pow(d / v.km, 1.06);
      return { principal: { l: 'Ritmo por kilómetro', v: mmss(v.min / v.km).replace(/^0 min /, ''), f: 'texto' }, filas: [{ l: 'Velocidad', v: v.km / (v.min / 60), f: 'num', u: 'km/h' }, { l: '5 km', v: mmss(t(5)), f: 'texto' }, { l: '10 km', v: mmss(t(10)), f: 'texto' }, { l: 'Media maratón', v: mmss(t(21.0975)), f: 'texto' }, { l: 'Maratón', v: mmss(t(42.195)), f: 'texto' }] };
    },
    claves: [/correr|running|ritmo|maraton/]
  });

  R({
    id: 'proteinas', titulo: 'Cuántas proteínas necesito por día',
    corto: 'Gramos de proteína diarios según tu peso y objetivo.',
    desc: 'Calculá cuántas proteínas comer por día según tu peso, tu actividad y si buscás mantenerte o ganar músculo.',
    ayuda: 'Referencias habituales: 0,8 g por kilo para personas sedentarias, 1,2 a 1,6 g para activas y 1,6 a 2,2 g para ganar masa muscular.' + AVISO,
    campos: [{ id: 'peso', label: 'Peso', tipo: 'num', u: 'kg', valor: 70 }, { id: 'obj', label: 'Objetivo', tipo: 'opciones', valor: 1.4, opciones: [[0.8, 'Sedentario'], [1.4, 'Activo'], [1.9, 'Ganar músculo']] }],
    calcular(v) {
      if (!(v.peso > 0)) return { error: 'Ingresá tu peso.' };
      const g = v.peso * v.obj;
      return { principal: { l: 'Proteínas por día', v: g, f: 'entero', u: 'gramos' }, filas: [{ l: 'Por comida (4 comidas)', v: g / 4, f: 'entero', u: 'g' }, { l: 'Equivale a pechuga de pollo cocida', v: g / 0.31, f: 'entero', u: 'g' }] };
    },
    claves: [/proteina/]
  });
})();
