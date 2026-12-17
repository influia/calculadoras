/* Matemática: sirven en cualquier país. */
(function () {
  'use strict';
  const C = window.Calc;
  const n = (x, d = 4) => x.toLocaleString('es', { maximumFractionDigits: d });
  const R = d => C.registrar(Object.assign({ pais: 'general', cat: 'matematica' }, d));
  const mcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const entero = x => Number.isInteger(x);

  R({
    id: 'regla-de-tres', titulo: 'Regla de tres simple',
    corto: 'Si A es a B, ¿cuánto es C?',
    desc: 'Resolvé una regla de tres directa o inversa en segundos.',
    ayuda: 'Directa: X = B × C ÷ A (si una cantidad sube, la otra también). Inversa: X = A × B ÷ C (si una sube, la otra baja; por ejemplo, más obreros tardan menos días).',
    campos: [{ id: 'a', label: 'Si A', tipo: 'num', valor: 3 }, { id: 'b', label: 'es a B', tipo: 'num', valor: 150 }, { id: 'c', label: 'entonces C', tipo: 'num', valor: 7 }, { id: 'tipo', label: 'Tipo', tipo: 'opciones', valor: 'directa', opciones: [['directa', 'Directa'], ['inversa', 'Inversa']] }],
    calcular(v) {
      if (!v.a || !v.c) return { error: 'A y C no pueden ser cero.' };
      const x = v.tipo === 'directa' ? v.b * v.c / v.a : v.a * v.b / v.c;
      return { principal: { l: 'X vale', v: x, f: 'num' }, explicacion: [v.tipo === 'directa' ? `${n(v.b)} × ${n(v.c)} ÷ ${n(v.a)} = <strong>${n(x)}</strong>` : `${n(v.a)} × ${n(v.b)} ÷ ${n(v.c)} = <strong>${n(x)}</strong>`] };
    },
    claves: [/regla de tres/]
  });

  R({
    id: 'variacion-porcentual', titulo: 'Calculadora de variación porcentual',
    corto: 'Cuánto subió o bajó algo, en porcentaje.',
    desc: 'Compará dos valores y calculá el porcentaje de aumento o disminución entre ellos.',
    ayuda: 'Variación = (valor nuevo − valor anterior) ÷ valor anterior × 100.',
    campos: [{ id: 'a', label: 'Valor anterior', tipo: 'num', valor: 80 }, { id: 'b', label: 'Valor nuevo', tipo: 'num', valor: 100 }],
    calcular(v) {
      if (!v.a) return { error: 'El valor anterior no puede ser cero.' };
      const p = (v.b - v.a) / Math.abs(v.a) * 100;
      return { principal: { l: p >= 0 ? 'Aumento' : 'Disminución', v: Math.abs(p), f: 'pct' }, filas: [{ l: 'Diferencia', v: v.b - v.a, f: 'num' }],
        explicacion: [`Pasar de ${n(v.a)} a ${n(v.b)} es ${p >= 0 ? 'un aumento' : 'una baja'} del <strong>${n(Math.abs(p), 2)} %</strong>.`] };
    },
    claves: [/variacion|cuanto (subio|aumento|bajo)/], prioridad: 2
  });

  R({
    id: 'promedio', titulo: 'Calculadora de promedio, mediana y moda',
    corto: 'Promedio de una lista de números.',
    desc: 'Escribí los números separados por espacios o punto y coma y obtené el promedio, la mediana, la moda, el mínimo y el máximo.',
    ayuda: 'Promedio = suma ÷ cantidad. Mediana = el valor del medio al ordenarlos. Moda = el que más se repite.',
    campos: [{ id: 'lista', label: 'Números', tipo: 'texto', valor: '7; 8,5; 6; 9; 7; 10', ph: 'Ej.: 7; 8,5; 6; 9' }],
    calcular(v) {
      const xs = String(v.lista).split(/[;\s]+/).map(s => C.leerNumero(s)).filter(isFinite);
      if (!xs.length) return { error: 'Escribí al menos un número.' };
      const s = [...xs].sort((a, b) => a - b), sum = xs.reduce((a, b) => a + b, 0), m = Math.floor(s.length / 2);
      const med = s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
      const cuenta = {}; xs.forEach(x => cuenta[x] = (cuenta[x] || 0) + 1);
      const max = Math.max(...Object.values(cuenta)), moda = max > 1 ? Object.keys(cuenta).filter(k => cuenta[k] === max).map(Number) : [];
      return { principal: { l: 'Promedio', v: sum / xs.length, f: 'num' }, filas: [{ l: 'Mediana', v: med, f: 'num' }, { l: 'Moda', v: moda.length ? moda.map(x => n(x)).join(' y ') : 'No hay', f: 'texto' }, { l: 'Mínimo', v: s[0], f: 'num' }, { l: 'Máximo', v: s[s.length - 1], f: 'num' }, { l: 'Cantidad de números', v: xs.length, f: 'entero' }, { l: 'Suma', v: sum, f: 'num' }],
        explicacion: [`Sumamos los ${xs.length} números (${n(sum)}) y dividimos por ${xs.length}: el promedio es <strong>${n(sum / xs.length)}</strong>.`] };
    },
    claves: [/promedio|media|mediana/]
  });

  R({
    id: 'potencias-raices', titulo: 'Calculadora de potencias y raíces',
    corto: 'Elevá un número o sacale la raíz que quieras.',
    desc: 'Calculá potencias (x elevado a n) y raíces (cuadrada, cúbica o cualquier índice).',
    ayuda: 'La raíz n-ésima de x es x elevado a 1/n.',
    campos: [{ id: 'x', label: 'Número', tipo: 'num', valor: 2 }, { id: 'e', label: 'Exponente o índice', tipo: 'num', valor: 10 }, { id: 'op', label: 'Operación', tipo: 'opciones', valor: 'pot', opciones: [['pot', 'Potencia'], ['raiz', 'Raíz']] }],
    calcular(v) {
      if (v.op === 'raiz' && !v.e) return { error: 'El índice no puede ser cero.' };
      if (v.op === 'raiz' && v.x < 0 && v.e % 2 === 0) return { error: 'No existe raíz par real de un número negativo.' };
      const r = v.op === 'pot' ? Math.pow(v.x, v.e) : Math.sign(v.x) * Math.pow(Math.abs(v.x), 1 / v.e);
      return { principal: { l: v.op === 'pot' ? `${n(v.x)} elevado a ${n(v.e)}` : `Raíz ${n(v.e)} de ${n(v.x)}`, v: r, f: 'num' } };
    },
    claves: [/potencia|raiz|elevado/]
  });

  R({
    id: 'ecuacion-cuadratica', titulo: 'Resolver ecuación cuadrática',
    corto: 'Raíces de ax² + bx + c = 0 con la fórmula resolvente.',
    desc: 'Ingresá los coeficientes a, b y c y obtené las soluciones, el discriminante y el vértice de la parábola.',
    ayuda: 'x = (−b ± √(b² − 4ac)) ÷ 2a. Si el discriminante es negativo, no hay soluciones reales.',
    campos: [{ id: 'a', label: 'a', tipo: 'num', valor: 1 }, { id: 'b', label: 'b', tipo: 'num', valor: -3 }, { id: 'c', label: 'c', tipo: 'num', valor: 2 }],
    calcular(v) {
      if (!v.a) return { error: '"a" no puede ser cero (sería una ecuación lineal).' };
      const d = v.b * v.b - 4 * v.a * v.c, xv = -v.b / (2 * v.a), yv = v.a * xv * xv + v.b * xv + v.c;
      const filas = [{ l: 'Discriminante', v: d, f: 'num' }, { l: 'Vértice', v: `(${n(xv)}; ${n(yv)})`, f: 'texto' }];
      if (d < 0) { const im = Math.sqrt(-d) / (2 * v.a); return { principal: { l: 'Soluciones complejas', v: `${n(xv)} ± ${n(Math.abs(im))}i`, f: 'texto' }, filas, explicacion: ['El discriminante es negativo: la parábola no corta el eje x.'] }; }
      const x1 = (-v.b + Math.sqrt(d)) / (2 * v.a), x2 = (-v.b - Math.sqrt(d)) / (2 * v.a);
      return { principal: { l: d === 0 ? 'Solución doble' : 'Soluciones', v: d === 0 ? `x = ${n(x1)}` : `x₁ = ${n(x1)} · x₂ = ${n(x2)}`, f: 'texto' }, filas };
    },
    claves: [/cuadratica|resolvente|bhaskara/]
  });

  R({
    id: 'mcd-mcm', titulo: 'Máximo común divisor y mínimo común múltiplo',
    corto: 'MCD y MCM de dos o más números.',
    desc: 'Escribí dos o más números enteros y obtené su máximo común divisor y su mínimo común múltiplo.',
    ayuda: 'Usamos el algoritmo de Euclides. MCM(a, b) = a × b ÷ MCD(a, b).',
    campos: [{ id: 'lista', label: 'Números enteros', tipo: 'texto', valor: '12 18 30', ph: 'Ej.: 12 18 30' }],
    calcular(v) {
      const xs = String(v.lista).split(/[;,\s]+/).map(Number).filter(x => entero(x) && x !== 0);
      if (xs.length < 2) return { error: 'Escribí al menos dos números enteros distintos de cero.' };
      const d = xs.reduce(mcd), m = xs.reduce((a, b) => Math.abs(a * b) / mcd(a, b));
      return { principal: { l: 'MCD', v: d, f: 'entero' }, filas: [{ l: 'MCM', v: m, f: 'entero' }] };
    },
    claves: [/mcd|mcm|comun divisor|comun multiplo/]
  });

  R({
    id: 'simplificar-fraccion', titulo: 'Simplificar fracciones',
    corto: 'Llevá una fracción a su forma más simple.',
    desc: 'Simplificá cualquier fracción y obtené su valor decimal y su porcentaje.',
    ayuda: 'Dividimos numerador y denominador por su máximo común divisor.',
    campos: [{ id: 'num', label: 'Numerador', tipo: 'num', valor: 18 }, { id: 'den', label: 'Denominador', tipo: 'num', valor: 24 }],
    calcular(v) {
      if (!v.den || !entero(v.num) || !entero(v.den)) return { error: 'Usá números enteros y un denominador distinto de cero.' };
      const d = mcd(v.num, v.den) || 1, s = v.den < 0 ? -1 : 1;
      return { principal: { l: 'Fracción simplificada', v: `${s * v.num / d}/${s * v.den / d}`, f: 'texto' }, filas: [{ l: 'Decimal', v: v.num / v.den, f: 'num' }, { l: 'Porcentaje', v: v.num / v.den * 100, f: 'pct' }],
        explicacion: [`Numerador y denominador se dividen por ${d}.`] };
    },
    claves: [/fraccion|simplific/]
  });

  R({
    id: 'factorial', titulo: 'Factorial, combinaciones y permutaciones',
    corto: 'n!, combinaciones y variaciones de n elementos.',
    desc: 'Calculá el factorial de un número y de cuántas formas se pueden elegir k elementos de n, con y sin importar el orden.',
    ayuda: 'n! = 1 × 2 × … × n. Combinaciones C(n, k) = n! ÷ (k! (n−k)!). Permutaciones P(n, k) = n! ÷ (n−k)!.',
    campos: [{ id: 'n', label: 'n (total)', tipo: 'num', valor: 10 }, { id: 'k', label: 'k (elegidos)', tipo: 'num', valor: 3 }],
    calcular(v) {
      if (!entero(v.n) || v.n < 0 || v.n > 170) return { error: 'n tiene que ser un entero entre 0 y 170.' };
      const f = k => { let r = 1; for (let i = 2; i <= k; i++) r *= i; return r; };
      const filas = [];
      if (entero(v.k) && v.k >= 0 && v.k <= v.n) filas.push({ l: `Combinaciones C(${v.n}, ${v.k})`, v: f(v.n) / (f(v.k) * f(v.n - v.k)), f: 'entero' }, { l: `Permutaciones P(${v.n}, ${v.k})`, v: f(v.n) / f(v.n - v.k), f: 'entero' });
      return { principal: { l: `${v.n}!`, v: f(v.n), f: 'entero' }, filas };
    },
    claves: [/factorial|combinaciones|permutacion/]
  });

  const geo = (id, titulo, corto, campos, fn, ayuda) => R({ id, titulo, corto, desc: corto, ayuda, campos, calcular: fn, claves: [new RegExp(titulo.split(' ').slice(-1)[0].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase())] });
  geo('area-circulo', 'Área y perímetro del círculo', 'Calculá el área, el perímetro y el diámetro de un círculo a partir del radio.',
    [{ id: 'r', label: 'Radio', tipo: 'num', valor: 5 }],
    v => v.r > 0 ? { principal: { l: 'Área', v: Math.PI * v.r * v.r, f: 'num', u: 'u²' }, filas: [{ l: 'Perímetro', v: 2 * Math.PI * v.r, f: 'num', u: 'u' }, { l: 'Diámetro', v: 2 * v.r, f: 'num', u: 'u' }] } : { error: 'Ingresá el radio.' },
    'Área = π × r². Perímetro = 2 × π × r.');
  geo('area-triangulo', 'Área del triángulo', 'Área de un triángulo con base y altura, o con sus tres lados (fórmula de Herón).',
    [{ id: 'a', label: 'Base o lado a', tipo: 'num', valor: 6 }, { id: 'b', label: 'Altura o lado b', tipo: 'num', valor: 4 }, { id: 'c', label: 'Lado c (solo para Herón; 0 si usás base y altura)', tipo: 'num', valor: 0 }],
    v => {
      if (!(v.a > 0 && v.b > 0)) return { error: 'Completá los datos.' };
      if (!(v.c > 0)) return { principal: { l: 'Área', v: v.a * v.b / 2, f: 'num', u: 'u²' } };
      const s = (v.a + v.b + v.c) / 2, q = s * (s - v.a) * (s - v.b) * (s - v.c);
      return q > 0 ? { principal: { l: 'Área (Herón)', v: Math.sqrt(q), f: 'num', u: 'u²' }, filas: [{ l: 'Perímetro', v: 2 * s, f: 'num', u: 'u' }] } : { error: 'Esos tres lados no forman un triángulo.' };
    }, 'Con base y altura: área = base × altura ÷ 2. Con tres lados: área = √(s(s−a)(s−b)(s−c)), con s = semiperímetro.');
  geo('area-rectangulo', 'Área del rectángulo', 'Área, perímetro y diagonal de un rectángulo o cuadrado.',
    [{ id: 'a', label: 'Largo', tipo: 'num', valor: 8 }, { id: 'b', label: 'Ancho', tipo: 'num', valor: 5 }],
    v => v.a > 0 && v.b > 0 ? { principal: { l: 'Área', v: v.a * v.b, f: 'num', u: 'u²' }, filas: [{ l: 'Perímetro', v: 2 * (v.a + v.b), f: 'num', u: 'u' }, { l: 'Diagonal', v: Math.hypot(v.a, v.b), f: 'num', u: 'u' }] } : { error: 'Completá largo y ancho.' },
    'Área = largo × ancho. Perímetro = 2 × (largo + ancho).');
  geo('volumen-cilindro', 'Volumen del cilindro', 'Volumen y superficie de un cilindro (tanques, macetas, caños).',
    [{ id: 'r', label: 'Radio de la base', tipo: 'num', valor: 0.5 }, { id: 'h', label: 'Altura', tipo: 'num', valor: 1.2 }],
    v => v.r > 0 && v.h > 0 ? { principal: { l: 'Volumen', v: Math.PI * v.r * v.r * v.h, f: 'num', u: 'u³' }, filas: [{ l: 'Si las medidas son en metros, litros', v: Math.PI * v.r * v.r * v.h * 1000, f: 'num', u: 'L' }, { l: 'Superficie total', v: 2 * Math.PI * v.r * (v.r + v.h), f: 'num', u: 'u²' }] } : { error: 'Completá radio y altura.' },
    'Volumen = π × r² × h.');
  geo('volumen-esfera', 'Volumen de la esfera', 'Volumen y superficie de una esfera a partir del radio.',
    [{ id: 'r', label: 'Radio', tipo: 'num', valor: 3 }],
    v => v.r > 0 ? { principal: { l: 'Volumen', v: 4 / 3 * Math.PI * v.r ** 3, f: 'num', u: 'u³' }, filas: [{ l: 'Superficie', v: 4 * Math.PI * v.r * v.r, f: 'num', u: 'u²' }] } : { error: 'Ingresá el radio.' },
    'Volumen = 4/3 × π × r³. Superficie = 4 × π × r².');

  R({
    id: 'pitagoras', titulo: 'Teorema de Pitágoras',
    corto: 'Calculá el lado que falta de un triángulo rectángulo.',
    desc: 'Ingresá dos lados de un triángulo rectángulo (dejá en 0 el que no sabés) y calculamos el tercero.',
    ayuda: 'Hipotenusa² = cateto a² + cateto b².',
    campos: [{ id: 'a', label: 'Cateto a', tipo: 'num', valor: 3 }, { id: 'b', label: 'Cateto b', tipo: 'num', valor: 4 }, { id: 'c', label: 'Hipotenusa', tipo: 'num', valor: 0 }],
    calcular(v) {
      const a = v.a || 0, b = v.b || 0, c = v.c || 0;
      if (a && b && !c) return { principal: { l: 'Hipotenusa', v: Math.hypot(a, b), f: 'num' } };
      if (c && (a || b) && !(a && b)) { const k = a || b; return c > k ? { principal: { l: 'Cateto que falta', v: Math.sqrt(c * c - k * k), f: 'num' } } : { error: 'La hipotenusa tiene que ser el lado más largo.' }; }
      return { error: 'Completá exactamente dos lados y dejá el otro en 0.' };
    },
    claves: [/pitagoras|hipotenusa|cateto/]
  });

  R({
    id: 'numeros-romanos', titulo: 'Conversor de números romanos',
    corto: 'Pasá de números a romanos y al revés.',
    desc: 'Escribí un número (del 1 al 3999) o un número romano y lo convertimos.',
    ayuda: 'I=1, V=5, X=10, L=50, C=100, D=500, M=1000. Un símbolo menor delante de uno mayor se resta (IV = 4).',
    campos: [{ id: 't', label: 'Número o número romano', tipo: 'texto', valor: '2026' }],
    calcular(v) {
      const t = String(v.t).trim().toUpperCase(), M = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
      if (/^\d+$/.test(t)) {
        let x = +t, r = ''; if (x < 1 || x > 3999) return { error: 'Usá un número entre 1 y 3999.' };
        for (const [k, s] of M) while (x >= k) { r += s; x -= k; }
        return { principal: { l: `${t} en romanos`, v: r, f: 'texto' } };
      }
      if (/^[MDCLXVI]+$/.test(t)) {
        const val = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 }; let s = 0;
        for (let i = 0; i < t.length; i++) s += val[t[i]] < (val[t[i + 1]] || 0) ? -val[t[i]] : val[t[i]];
        return { principal: { l: `${t} es`, v: s, f: 'entero' } };
      }
      return { error: 'Escribí un número o letras romanas (I, V, X, L, C, D, M).' };
    },
    claves: [/romano/]
  });

  R({
    id: 'nota-necesaria', titulo: 'Qué nota necesito para aprobar',
    corto: 'La nota que te falta en el último examen.',
    desc: 'Si tu nota final es un promedio ponderado, calculá cuánto necesitás sacar en el último examen para llegar a la nota de aprobación.',
    ayuda: 'Nota necesaria = (nota objetivo − promedio actual × peso ya evaluado) ÷ peso del examen que falta.',
    campos: [{ id: 'actual', label: 'Promedio de lo que ya rendiste', tipo: 'num', valor: 5.5 }, { id: 'peso', label: 'Peso del examen que falta', tipo: 'pct', valor: 40 }, { id: 'obj', label: 'Nota que necesitás en total', tipo: 'num', valor: 6 }],
    calcular(v) {
      if (!(v.peso > 0 && v.peso <= 100)) return { error: 'El peso tiene que estar entre 1 y 100 %.' };
      const p = v.peso / 100, x = (v.obj - v.actual * (1 - p)) / p;
      return { principal: { l: 'Nota que necesitás en el examen', v: Math.max(0, x), f: 'num' },
        explicacion: [x > 10 ? 'Aun sacando 10 no llegarías: hablá con tu docente sobre recuperatorios.' : x <= 0 ? '¡Ya tenés la nota asegurada!' : `Necesitás sacar <strong>${n(x, 2)}</strong> en el examen que vale el ${n(v.peso, 0)} % de la nota.`] };
    },
    claves: [/nota|aprobar|examen/]
  });
})();
