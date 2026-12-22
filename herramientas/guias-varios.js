/* Guías de las calculadoras de matemática, salud, fechas, conversiones y hogar.
   Mismo formato que guias.js. Los ejemplos usan los valores con los que abre cada calculadora,
   salvo los de fechas, que usan fechas fijas para que no queden viejos. */
'use strict';

const SALUD = 'Es una referencia general y no reemplaza la consulta con un profesional de la salud.';

module.exports = {
  'general/regla-de-tres': {
    intro: [
      'La regla de tres sirve para encontrar un valor desconocido cuando dos cantidades son proporcionales. Es directa si, cuando una sube, la otra también sube (más kilos, más precio). Es inversa si, cuando una sube, la otra baja (más obreros, menos días).',
      'En la directa, X = B × C ÷ A. En la inversa, X = A × B ÷ C.'
    ],
    ejemplo: 'Si 3 kilos cuestan 150, ¿cuánto cuestan 7 kilos? Es una regla de tres directa: 150 × 7 ÷ 3 = 350.',
    faq: [
      ['¿Cómo sé si es directa o inversa?', 'Preguntate qué pasa con una cantidad si la otra aumenta. Si también aumenta, es directa. Si disminuye, es inversa.'],
      ['¿Cómo se hace una regla de tres inversa?', 'Se multiplican los dos valores conocidos de la misma fila y se divide por el tercero. Si 4 obreros tardan 6 días, 8 obreros tardan 4 × 6 ÷ 8 = 3 días.']
    ]
  },

  'general/variacion-porcentual': {
    intro: [
      'La variación porcentual mide cuánto cambió un valor respecto de otro, en porcentaje. Sirve para precios, sueldos, ventas o cualquier número que compares en el tiempo.',
      'Se calcula restando el valor anterior al nuevo, dividiendo por el anterior y multiplicando por 100.'
    ],
    ejemplo: 'Si algo pasó de 80 a 100, aumentó 20, que es un 25 % (20 ÷ 80 × 100).',
    faq: [
      ['¿Cómo calculo el porcentaje de aumento?', '(valor nuevo − valor anterior) ÷ valor anterior × 100.'],
      ['¿Por qué bajar de 100 a 80 no es un 25 %?', 'Porque se divide por el valor de partida. De 100 a 80 es una baja del 20 %.']
    ]
  },

  'general/promedio': {
    intro: [
      'Escribí una lista de números y obtené el promedio, la mediana y la moda. El promedio es la suma dividida por la cantidad. La mediana es el valor del medio al ordenarlos. La moda es el que más se repite.',
      'La mediana es útil cuando hay valores muy altos o muy bajos que distorsionan el promedio.'
    ],
    ejemplo: 'Con las notas 7; 8,5; 6; 9; 7 y 10, el promedio es 7,92, la mediana es 7,75 y la moda es 7.',
    faq: [
      ['¿Qué diferencia hay entre promedio y mediana?', 'El promedio suma todo y divide. La mediana es el valor central. Si hay un valor extremo, la mediana lo representa mejor.'],
      ['¿Cómo escribo los números con decimales?', 'Usá coma decimal y separá los números con espacios o punto y coma, por ejemplo: 7; 8,5; 6.']
    ]
  },

  'general/potencias-raices': {
    intro: [
      'Una potencia multiplica un número por sí mismo varias veces: 2 elevado a 3 es 2 × 2 × 2 = 8. Una raíz es la operación inversa: la raíz cúbica de 8 es 2.',
      'Cualquier raíz se puede calcular como una potencia: la raíz n-ésima de x es x elevado a 1/n.'
    ],
    ejemplo: '2 elevado a 10 es 1.024. La raíz décima de 1.024 es 2.',
    faq: [
      ['¿Cuánto es cualquier número elevado a 0?', '1, siempre que el número no sea 0.'],
      ['¿Se puede sacar la raíz cuadrada de un número negativo?', 'No en los números reales. El resultado es un número complejo.']
    ]
  },

  'general/ecuacion-cuadratica': {
    intro: [
      'Una ecuación cuadrática tiene la forma ax² + bx + c = 0. Se resuelve con la fórmula resolvente: x = (−b ± √(b² − 4ac)) ÷ 2a.',
      'El discriminante (b² − 4ac) te dice cuántas soluciones hay: si es positivo hay dos, si es cero hay una y si es negativo no hay soluciones reales.'
    ],
    ejemplo: 'Para x² − 3x + 2 = 0 (a = 1, b = −3, c = 2), el discriminante es 1 y las soluciones son x₁ = 2 y x₂ = 1. El vértice de la parábola está en (1,5; −0,25).',
    faq: [
      ['¿Qué es el discriminante?', 'Es b² − 4ac, la parte de adentro de la raíz en la fórmula resolvente. Indica cuántas soluciones reales tiene la ecuación.'],
      ['¿Qué es el vértice?', 'Es el punto más bajo (o más alto) de la parábola. Su x vale −b ÷ 2a.']
    ]
  },

  'general/mcd-mcm': {
    intro: [
      'El máximo común divisor (MCD) es el número más grande que divide a todos los números dados. El mínimo común múltiplo (MCM) es el número más chico que es múltiplo de todos.',
      'El MCD sirve para simplificar fracciones y el MCM para sumar fracciones con distinto denominador.'
    ],
    ejemplo: 'Para 12, 18 y 30, el MCD es 6 y el MCM es 180.',
    faq: [
      ['¿Cómo se calcula el MCM de dos números?', 'Multiplicá los dos números y dividí por su MCD. Por ejemplo, MCM(12, 18) = 12 × 18 ÷ 6 = 36.'],
      ['¿Qué es el algoritmo de Euclides?', 'Es un método para hallar el MCD dividiendo sucesivamente y quedándote con el resto, hasta que el resto da cero.']
    ]
  },

  'general/simplificar-fraccion': {
    intro: [
      'Para simplificar una fracción se dividen el numerador y el denominador por su máximo común divisor. Así obtenés la fracción equivalente más chica.',
      'La calculadora también te da el valor decimal y el porcentaje.'
    ],
    ejemplo: '18/24 se simplifica dividiendo por 6 y queda 3/4, que es 0,75 o 75 %.',
    faq: [
      ['¿Cómo paso una fracción a porcentaje?', 'Dividí el numerador por el denominador y multiplicá por 100. 3/4 = 0,75 = 75 %.'],
      ['¿Cuándo una fracción ya está simplificada?', 'Cuando el único número que divide al numerador y al denominador es 1.']
    ]
  },

  'general/factorial': {
    intro: [
      'El factorial de n (n!) es el producto de todos los números enteros de 1 a n. Se usa para contar de cuántas maneras se pueden ordenar o elegir cosas.',
      'Las combinaciones cuentan grupos en los que no importa el orden. Las permutaciones cuentan grupos en los que sí importa.'
    ],
    ejemplo: '10! es 3.628.800. De 10 personas se pueden elegir 3 de 120 formas si no importa el orden, y de 720 si importa (por ejemplo, para primer, segundo y tercer puesto).',
    faq: [
      ['¿Cuánto es 0!?', 'Por definición, 0! = 1.'],
      ['¿Cuál es la diferencia entre combinación y permutación?', 'En la combinación el orden no importa (elegir 3 personas para un equipo). En la permutación sí (elegir un podio).']
    ]
  },

  'general/area-circulo': {
    intro: [
      'El área de un círculo es π × radio². El perímetro, o circunferencia, es 2 × π × radio. El diámetro es el doble del radio.',
      'Las unidades del resultado son las mismas que usaste para el radio: si pusiste centímetros, el área queda en centímetros cuadrados.'
    ],
    ejemplo: 'Un círculo de radio 5 tiene un área de 78,54, un perímetro de 31,42 y un diámetro de 10.',
    faq: [
      ['¿Cómo calculo el área si tengo el diámetro?', 'Dividí el diámetro por 2 para obtener el radio y usá la fórmula π × r².'],
      ['¿Cuánto vale π?', 'Aproximadamente 3,14159.']
    ]
  },

  'general/area-triangulo': {
    intro: [
      'Si conocés la base y la altura, el área del triángulo es base × altura ÷ 2. Si conocés los tres lados, se usa la fórmula de Herón.',
      'La altura es la distancia perpendicular desde la base hasta el vértice opuesto, no el largo de un lado inclinado.'
    ],
    ejemplo: 'Un triángulo de base 6 y altura 4 tiene un área de 12.',
    faq: [
      ['¿Qué es la fórmula de Herón?', 'Calcula el área con los tres lados: √(s(s−a)(s−b)(s−c)), donde s es la mitad del perímetro.'],
      ['¿Cómo calculo el área de un triángulo rectángulo?', 'Multiplicá los dos catetos y dividí por 2.']
    ]
  },

  'general/area-rectangulo': {
    intro: [
      'El área de un rectángulo es largo × ancho y el perímetro es 2 × (largo + ancho). La diagonal sale del teorema de Pitágoras.',
      'Sirve para calcular metros cuadrados de un ambiente, un terreno o una pared.'
    ],
    ejemplo: 'Un rectángulo de 8 por 5 tiene un área de 40, un perímetro de 26 y una diagonal de 9,43.',
    faq: [
      ['¿Cómo calculo los metros cuadrados de una habitación?', 'Multiplicá el largo por el ancho en metros. Una habitación de 4 × 3 tiene 12 m².'],
      ['¿Y si el ambiente tiene forma de L?', 'Dividilo en dos rectángulos, calculá cada uno y sumalos.']
    ]
  },

  'general/volumen-cilindro': {
    intro: [
      'El volumen de un cilindro es π × radio² × altura. Sirve para tanques de agua, macetas, caños o latas.',
      'Si las medidas están en metros, el volumen queda en metros cúbicos: cada metro cúbico son 1.000 litros.'
    ],
    ejemplo: 'Un tanque de 0,5 m de radio y 1,2 m de alto tiene un volumen de 0,94 m³, es decir, unos 942 litros.',
    faq: [
      ['¿Cómo paso de metros cúbicos a litros?', 'Multiplicá por 1.000. 1 m³ = 1.000 litros.'],
      ['¿Qué pongo si tengo el diámetro?', 'Dividilo por 2 para obtener el radio.']
    ]
  },

  'general/volumen-esfera': {
    intro: [
      'El volumen de una esfera es 4/3 × π × radio³ y su superficie es 4 × π × radio².'
    ],
    ejemplo: 'Una esfera de radio 3 tiene un volumen de 113,1 y una superficie de 113,1 (con radio 3 los dos números coinciden).',
    faq: [
      ['¿Qué pasa con el volumen si duplico el radio?', 'Se multiplica por 8, porque el radio está al cubo.'],
      ['¿Cómo calculo el volumen de media esfera?', 'Calculá el de la esfera entera y dividí por 2.']
    ]
  },

  'general/pitagoras': {
    intro: [
      'En un triángulo rectángulo, el cuadrado de la hipotenusa es igual a la suma de los cuadrados de los catetos: h² = a² + b².',
      'Con dos lados podés calcular el tercero. Dejá en 0 el que no conocés.'
    ],
    ejemplo: 'Con catetos de 3 y 4, la hipotenusa es 5 (√(9 + 16)).',
    faq: [
      ['¿Cómo calculo un cateto si tengo la hipotenusa?', 'Cateto = √(hipotenusa² − otro cateto²).'],
      ['¿Para qué sirve en la vida real?', 'Para verificar que una esquina esté a escuadra, medir la diagonal de una pantalla o calcular el largo de una escalera.']
    ]
  },

  'general/numeros-romanos': {
    intro: [
      'Los números romanos usan siete letras: I = 1, V = 5, X = 10, L = 50, C = 100, D = 500 y M = 1000. Se suman de izquierda a derecha, salvo cuando una letra menor está delante de una mayor: ahí se resta (IV = 4, IX = 9).',
      'La calculadora convierte en los dos sentidos, del 1 al 3999.'
    ],
    ejemplo: '2026 en números romanos es MMXXVI (1000 + 1000 + 10 + 10 + 5 + 1).',
    faq: [
      ['¿Cómo se escribe 4 en números romanos?', 'IV: un 1 delante del 5 se resta.'],
      ['¿Por qué el máximo es 3999?', 'Porque en la notación clásica no se repite una letra más de tres veces y no hay un símbolo para 5000.']
    ]
  },

  'general/nota-necesaria': {
    intro: [
      'Si tu nota final es un promedio ponderado, esta calculadora te dice cuánto necesitás sacar en el último examen para llegar a la nota que buscás.',
      'Poné tu promedio hasta ahora, cuánto pesa el examen que falta y la nota final que necesitás.'
    ],
    ejemplo: 'Con un promedio de 5,5 en lo que ya rendiste, un examen final que pesa el 40 % y una nota de aprobación de 6, necesitás sacar 6,75.',
    faq: [
      ['¿Qué es un promedio ponderado?', 'Un promedio en el que cada nota pesa distinto. Por ejemplo, el parcial vale 60 % y el final 40 %.'],
      ['¿Y si el resultado da más de 10?', 'Significa que con ese examen solo ya no alcanza para llegar a la nota buscada.']
    ]
  },

  'general/calorias': {
    intro: [
      'Tu gasto calórico diario depende de tu metabolismo basal (lo que gasta tu cuerpo en reposo) y de tu actividad física. La calculadora usa la ecuación de Mifflin-St Jeor, una de las más precisas.',
      'Para bajar de peso de forma sostenible se suele comer entre un 15 % y un 20 % menos que el gasto diario. ' + SALUD
    ],
    ejemplo: 'Una mujer de 35 años, 70 kg y 1,70 m, con actividad ligera, gasta unas 1.961 kcal por día. Su metabolismo basal es de 1.427 kcal. Para bajar de peso, la referencia es unas 1.569 kcal por día.',
    faq: [
      ['¿Cuántas calorías necesito por día?', 'Depende de tu sexo, edad, peso, altura y actividad. En adultos suele estar entre 1.600 y 3.000 kcal.'],
      ['¿Qué es el metabolismo basal?', 'Las calorías que tu cuerpo gasta en reposo para respirar, mantener la temperatura y que funcionen los órganos.']
    ]
  },

  'general/agua-diaria': {
    intro: [
      'Una referencia simple es tomar unos 35 ml de agua por kilo de peso por día, más medio litro por cada media hora de ejercicio y un extra si hace calor.',
      'Parte del agua llega con los alimentos, como frutas, verduras y sopas. ' + SALUD
    ],
    ejemplo: 'Una persona de 70 kg que hace 30 minutos de ejercicio por día necesita unos 2,95 litros, unos 12 vasos de 250 ml.',
    faq: [
      ['¿Cuánta agua hay que tomar por día?', 'Como referencia, unos 35 ml por kilo de peso. Para 70 kg son unos 2,5 litros, más lo que pierdas con el ejercicio.'],
      ['¿El mate y el café cuentan?', 'Sí, aportan líquido, aunque conviene que la mayor parte sea agua.']
    ]
  },

  'general/peso-ideal': {
    intro: [
      'No hay un único peso ideal. Las fórmulas de Devine y Robinson dan una referencia según tu altura y sexo, y el rango saludable sale de un IMC entre 18,5 y 24,9.',
      'Estas fórmulas no tienen en cuenta tu masa muscular ni tu contextura. ' + SALUD
    ],
    ejemplo: 'Para una mujer de 1,70 m, la fórmula de Devine da 61,4 kg y la de Robinson 60,8 kg. El rango saludable según el IMC va de 53,5 a 72 kg.',
    faq: [
      ['¿Cuál es el peso ideal para mi altura?', 'Cualquier peso que te deje un IMC entre 18,5 y 24,9 se considera saludable. La calculadora te muestra ese rango.'],
      ['¿Por qué hay varias fórmulas?', 'Porque son aproximaciones estadísticas. Usalas como referencia, no como un número exacto.']
    ]
  },

  'general/grasa-corporal': {
    intro: [
      'El método de la Marina de EE. UU. estima tu porcentaje de grasa corporal con una cinta métrica: altura, cuello, cintura y, en mujeres, cadera.',
      'Tiene un margen de error de 3 a 4 puntos, pero sirve para seguir tu evolución. ' + SALUD
    ],
    ejemplo: 'Una mujer de 1,70 m, con 34 cm de cuello, 80 cm de cintura y 98 cm de cadera, tiene alrededor de un 29 % de grasa corporal, un nivel promedio.',
    faq: [
      ['¿Dónde mido la cintura?', 'A la altura del ombligo, sin apretar la cinta y sin meter la panza.'],
      ['¿Qué porcentaje de grasa es saludable?', 'Como referencia, entre 10 % y 20 % en varones y entre 18 % y 30 % en mujeres, según la edad.']
    ]
  },

  'general/frecuencia-cardiaca': {
    intro: [
      'La frecuencia cardíaca máxima se estima con la fórmula de Tanaka: 208 − 0,7 × edad. Las zonas de entrenamiento salen del método de Karvonen, que tiene en cuenta tus pulsaciones en reposo.',
      'Entrenar en cada zona tiene un objetivo distinto: recuperación, resistencia, mejora aeróbica o velocidad. ' + SALUD
    ],
    ejemplo: 'Una persona de 35 años con 65 pulsaciones en reposo tiene una frecuencia máxima de 184. La zona 2 va de 136 a 148 pulsaciones y la zona 3 de 148 a 160.',
    faq: [
      ['¿Cómo mido mis pulsaciones en reposo?', 'A la mañana, apenas te despertás y antes de levantarte, contá los latidos durante un minuto.'],
      ['¿Por qué no uso 220 menos la edad?', 'Es una fórmula más vieja y menos precisa. La de Tanaka se ajusta mejor en adultos.']
    ]
  },

  'general/fecha-de-parto': {
    intro: [
      'La fecha probable de parto se calcula con la regla de Naegele: se suman 280 días (40 semanas) al primer día de la última menstruación, ajustando si tu ciclo no dura 28 días.',
      'Solo un 4 % de los bebés nace exactamente en esa fecha. La ecografía del primer trimestre es la que la confirma. ' + SALUD
    ],
    ejemplo: 'Si el primer día de tu última menstruación fue el 1 de junio de 2026 y tu ciclo dura 28 días, la fecha probable de parto es el lunes 8 de marzo de 2027.',
    faq: [
      ['¿Cuántas semanas dura un embarazo?', 'Unas 40 semanas contadas desde el primer día de la última menstruación.'],
      ['¿Qué pasa si mi ciclo es más largo?', 'La ovulación ocurre más tarde, así que la fecha de parto se corre. La calculadora lo ajusta según la duración de tu ciclo.']
    ]
  },

  'general/ovulacion': {
    intro: [
      'La ovulación ocurre unos 14 días antes de la menstruación siguiente. Los días más fértiles van de 5 días antes a 1 día después de la ovulación.',
      'Es una estimación: el ciclo puede variar de un mes a otro, así que no sirve como método anticonceptivo. ' + SALUD
    ],
    ejemplo: 'Si tu última menstruación empezó el 22 de diciembre de 2026 y tu ciclo dura 28 días, la ovulación sería el 5 de enero de 2027. La ventana fértil va del 31 de diciembre al 6 de enero, y la próxima menstruación sería el 19 de enero.',
    faq: [
      ['¿Cuáles son mis días fértiles?', 'Los 5 días anteriores a la ovulación, el día de la ovulación y el siguiente.'],
      ['¿Sirve si mi ciclo es irregular?', 'Es menos preciso. Conviene registrar varios ciclos o consultar con tu ginecóloga o ginecólogo.']
    ]
  },

  'general/ciclos-de-sueno': {
    intro: [
      'El sueño se organiza en ciclos de unos 90 minutos. Si te despertás al final de un ciclo, te levantás más despejado que si te despertás en medio de uno.',
      'La calculadora resta ciclos de 90 minutos a tu hora de despertar y suma unos 15 minutos para dormirte. Un adulto necesita entre 5 y 6 ciclos. ' + SALUD
    ],
    ejemplo: 'Si te tenés que despertar a las 7:00, lo ideal es acostarte a las 21:45 (6 ciclos) o a las 23:15 (5 ciclos).',
    faq: [
      ['¿Cuántas horas hay que dormir?', 'Los adultos necesitan entre 7 y 9 horas, es decir, unos 5 o 6 ciclos.'],
      ['¿Todos los ciclos duran 90 minutos?', 'En promedio sí, pero pueden durar entre 80 y 110 minutos según la persona.']
    ]
  },

  'general/ritmo-carrera': {
    intro: [
      'El ritmo de carrera es el tiempo que tardás en recorrer un kilómetro. Se calcula dividiendo el tiempo total por la distancia.',
      'Para estimar tu tiempo en otras distancias se usa la fórmula de Riegel, que tiene en cuenta que el ritmo baja a medida que la carrera es más larga.'
    ],
    ejemplo: 'Si corrés 10 km en 55 minutos, tu ritmo es de 5 min 30 s por kilómetro, a 10,9 km/h. Con ese nivel, una media maratón te llevaría unas 2 h 1 min.',
    faq: [
      ['¿Cómo calculo mi ritmo por kilómetro?', 'Dividí el tiempo total en minutos por los kilómetros. 55 minutos ÷ 10 km = 5,5 minutos, es decir, 5 min 30 s.'],
      ['¿Las estimaciones para maratón son exactas?', 'Son aproximadas y suponen que entrenaste para esa distancia.']
    ]
  },

  'general/proteinas': {
    intro: [
      'La cantidad de proteínas que necesitás depende de tu peso y tu actividad. La referencia es 0,8 g por kilo si sos sedentario, de 1,2 a 1,6 g si sos activo y de 1,6 a 2,2 g si buscás ganar músculo.',
      'Conviene repartirlas en varias comidas a lo largo del día. ' + SALUD
    ],
    ejemplo: 'Una persona activa de 70 kg necesita unos 98 g de proteínas por día, unos 25 g por comida si come cuatro veces. Equivale a unos 316 g de pechuga de pollo cocida.',
    faq: [
      ['¿Qué alimentos tienen más proteínas?', 'Carnes, pescado, huevos, lácteos, legumbres como lentejas y garbanzos, tofu y frutos secos.'],
      ['¿Es malo comer muchas proteínas?', 'En personas sanas, hasta 2 g por kilo se considera seguro. Si tenés un problema renal, consultá con tu médico.']
    ]
  },

  'general/edad': {
    intro: [
      'Ingresá tu fecha de nacimiento y la calculadora te dice tu edad exacta en años, meses y días, cuántos días viviste y cuánto falta para tu próximo cumpleaños.',
      'También podés calcular la edad que tenías o vas a tener en cualquier otra fecha.'
    ],
    ejemplo: 'Una persona nacida el 15 de mayo de 1990 tenía, el 22 de diciembre de 2026, 36 años, 7 meses y 7 días. Llevaba 13.370 días vividos y había nacido un martes.',
    faq: [
      ['¿Cómo calculo mi edad exacta?', 'Restá el año de nacimiento al año actual y restá uno si todavía no pasó tu cumpleaños. La calculadora además te da los meses y días.'],
      ['¿Cómo sé qué día de la semana nací?', 'La calculadora te lo muestra. También podés usar la calculadora de día de la semana.']
    ]
  },

  'general/dias-entre-fechas': {
    intro: [
      'Contá los días entre dos fechas, o cuántos faltan para un viaje, un vencimiento o un cumpleaños. La calculadora también te da semanas, meses y horas.',
      'No cuenta el día de inicio. Si querés incluir los dos días, sumá uno.'
    ],
    ejemplo: 'Entre el 22 de diciembre de 2026 y el 22 de diciembre de 2027 hay 365 días, que son 52,14 semanas.',
    faq: [
      ['¿Se cuenta el primer día?', 'No. Del 1 al 2 de enero hay 1 día. Si necesitás contar ambos, sumá uno al resultado.'],
      ['¿Y si quiero solo días hábiles?', 'Usá la calculadora de días hábiles, que excluye fines de semana y feriados.']
    ]
  },

  'general/sumar-dias': {
    intro: [
      'Sumá o restá días, semanas o meses a una fecha. Sirve para calcular plazos, vencimientos, fechas de entrega o el fin de una licencia.'
    ],
    ejemplo: 'Si al 22 de diciembre de 2026 le sumás 90 días, llegás al lunes 22 de marzo de 2027.',
    faq: [
      ['¿Cómo cuento un plazo de 30 días?', 'Sumá 30 días a la fecha de inicio. Si el plazo es en días hábiles, usá la calculadora de días hábiles.'],
      ['¿Qué pasa si sumo un mes al 31 de enero?', 'Como febrero no tiene 31 días, el resultado pasa a los primeros días de marzo.']
    ]
  },

  'general/dias-habiles': {
    intro: [
      'Los días hábiles son de lunes a viernes, sin contar los feriados. La calculadora cuenta los días entre dos fechas, incluidas ambas, y resta los feriados que le indiques.',
      'Los feriados cambian según el país y el año, así que escribí cuántos caen en días de semana dentro del período.'
    ],
    ejemplo: 'Entre el 22 de diciembre de 2026 y el 22 de diciembre de 2027 hay 366 días corridos, contando ambos, y 262 días de lunes a viernes. Si en ese período hay 15 feriados en días de semana, quedan 247 días hábiles.',
    faq: [
      ['¿Cuántos días hábiles tiene un año?', 'Unos 260 días de lunes a viernes. En Argentina, después de restar los feriados, quedan alrededor de 245.'],
      ['¿Los sábados son hábiles?', 'Para la mayoría de los trámites no. Algunos plazos legales o bancarios tienen sus propias reglas.']
    ]
  },

  'general/dia-de-la-semana': {
    intro: [
      'Elegí cualquier fecha, pasada o futura, y te decimos qué día de la semana es, el número de semana del año y el número de día del año.'
    ],
    ejemplo: 'El 1 de enero de 2000 fue sábado. Fue el día 1 del año, pero según la norma ISO pertenece a la semana 52 de 1999.',
    faq: [
      ['¿Qué es la semana ISO?', 'Es la numeración internacional de semanas. La semana 1 es la que contiene el primer jueves del año.'],
      ['¿Funciona con fechas muy viejas?', 'Sí, usa el calendario gregoriano, vigente en la mayoría de los países desde el siglo XVI.']
    ]
  },

  'general/horas-trabajadas': {
    intro: [
      'Calculá cuántas horas trabajaste en el día y en la semana con tu hora de entrada, la de salida y el descanso. Si ponés lo que cobrás por hora, también te dice cuánto ganaste.',
      'Si la salida es más temprano que la entrada, se entiende que terminaste al día siguiente, como en un turno noche.'
    ],
    ejemplo: 'Si entrás a las 9:00, salís a las 18:00 y tenés una hora de descanso, trabajás 8 horas por día. En 5 días son 40 horas por semana.',
    faq: [
      ['¿Cómo paso minutos a horas decimales?', 'Dividí los minutos por 60. 7 h 30 min son 7,5 horas.'],
      ['¿El descanso se cuenta como trabajado?', 'Depende del convenio. Si no se paga, restalo como hace la calculadora.']
    ]
  },

  'general/anio-bisiesto': {
    intro: [
      'Un año es bisiesto si tiene 366 días, con el 29 de febrero. Lo es si se puede dividir por 4, salvo los años divisibles por 100 que no lo son por 400.',
      'Por eso 1900 no fue bisiesto y 2000 sí.'
    ],
    ejemplo: '2026 no es bisiesto: tiene 365 días. Los próximos bisiestos son 2028, 2032 y 2036.',
    faq: [
      ['¿Por qué existen los años bisiestos?', 'Porque la Tierra tarda unos 365,24 días en dar la vuelta al Sol. Cada cuatro años se suma un día para compensar.'],
      ['¿2100 será bisiesto?', 'No, porque es divisible por 100 pero no por 400.']
    ]
  },

  'general/semanas-y-meses': {
    intro: [
      'Convertí cualquier cantidad de tiempo entre segundos, minutos, horas, días, semanas, meses y años.',
      'Como los meses y los años no tienen siempre los mismos días, usamos promedios: 30,44 días por mes y 365,25 días por año.'
    ],
    ejemplo: '1.000 días son 142,86 semanas, unos 32,85 meses o 2,74 años.',
    faq: [
      ['¿Cuántas semanas tiene un año?', '52 semanas y 1 día (o 2 días en los años bisiestos).'],
      ['¿Cuántos días tiene un mes en promedio?', '30,44 días.']
    ]
  },

  'general/longitud': {
    intro: [
      'Convertí medidas de longitud entre el sistema métrico (milímetros, centímetros, metros, kilómetros) y el anglosajón (pulgadas, pies, yardas, millas).',
      'Es útil para pantallas, ropa, herramientas o mapas que vienen en pulgadas o millas.'
    ],
    ejemplo: '32 pulgadas son 81,28 centímetros. Por eso un televisor de 32" mide unos 81 cm de diagonal.',
    faq: [
      ['¿Cuántos centímetros tiene una pulgada?', '2,54 cm.'],
      ['¿Cuántos kilómetros tiene una milla?', '1,609 km.']
    ]
  },

  'general/peso': {
    intro: [
      'Convertí pesos entre gramos, kilos y toneladas, y libras y onzas, que se usan mucho en recetas y productos de Estados Unidos.'
    ],
    ejemplo: '10 libras son 4,54 kilos, es decir, 160 onzas.',
    faq: [
      ['¿Cuántos kilos es una libra?', '0,4536 kg, casi medio kilo.'],
      ['¿Cuántos gramos tiene una onza?', '28,35 g.']
    ]
  },

  'general/volumen': {
    intro: [
      'Convertí volúmenes entre mililitros, litros, metros cúbicos y galones, y también medidas de cocina como tazas, cucharadas y cucharaditas.',
      'Las medidas de cocina son aproximadas: 1 taza = 240 ml, 1 cucharada = 15 ml y 1 cucharadita = 5 ml.'
    ],
    ejemplo: '2 tazas son 480 mililitros, que equivalen a 32 cucharadas.',
    faq: [
      ['¿Cuántos mililitros tiene una taza?', 'Unos 240 ml en las recetas, aunque una taza de té común suele tener entre 200 y 250 ml.'],
      ['¿Cuántos litros tiene un galón?', 'El galón de Estados Unidos tiene 3,785 litros.']
    ]
  },

  'general/superficie': {
    intro: [
      'Convertí superficies entre metros cuadrados, hectáreas, kilómetros cuadrados, pies cuadrados y acres. Sirve para terrenos, campos y propiedades.'
    ],
    ejemplo: '1 hectárea son 10.000 m², que equivalen a 2,47 acres.',
    faq: [
      ['¿Cuántos metros cuadrados tiene una hectárea?', '10.000 m², por ejemplo un cuadrado de 100 por 100 metros.'],
      ['¿Cuántos metros cuadrados tiene un acre?', '4.046,86 m².']
    ]
  },

  'general/velocidad': {
    intro: [
      'Convertí velocidades entre kilómetros por hora, metros por segundo, millas por hora y nudos.'
    ],
    ejemplo: '60 millas por hora son 96,56 km/h, unos 26,8 metros por segundo.',
    faq: [
      ['¿Cómo paso km/h a m/s?', 'Dividí por 3,6. 36 km/h son 10 m/s.'],
      ['¿Qué es un nudo?', 'Es una milla náutica por hora, unos 1,852 km/h. Se usa en navegación y aviación.']
    ]
  },

  'general/temperatura': {
    intro: [
      'Pasá temperaturas entre grados Celsius, Fahrenheit y Kelvin. Para pasar de Celsius a Fahrenheit, multiplicá por 9/5 y sumá 32. Para pasar a Kelvin, sumá 273,15.'
    ],
    ejemplo: '100 °F son 37,78 °C, apenas por encima de la temperatura normal del cuerpo.',
    faq: [
      ['¿Cómo paso de Fahrenheit a Celsius?', 'Restá 32 y multiplicá por 5/9. (100 − 32) × 5 ÷ 9 = 37,78 °C.'],
      ['¿A cuántos grados Fahrenheit hierve el agua?', 'A 212 °F, que son 100 °C.']
    ]
  },

  'general/datos': {
    intro: [
      'Convertí unidades de información entre bits, bytes, kilobytes, megas, gigas y teras. Usamos múltiplos de 1024, como los sistemas operativos.',
      'Los fabricantes de discos usan múltiplos de 1000. Por eso un disco de 1 TB aparece en la computadora con unos 931 GB.'
    ],
    ejemplo: '1 gigabyte son 1.024 megabytes, o 8.589.934.592 bits.',
    faq: [
      ['¿Qué diferencia hay entre un bit y un byte?', 'Un byte tiene 8 bits. Las velocidades de internet se miden en bits (Mbps) y los archivos en bytes (MB).'],
      ['¿Cuánto tarda en bajar 1 GB con 100 megas?', 'Unos 86 segundos: 1 GB son unos 8.590 megabits, que divididos por 100 Mbps dan unos 86 segundos.']
    ]
  },

  'general/presion': {
    intro: [
      'Convertí presiones entre PSI, bar, atmósferas y kilopascales. Es útil para inflar las cubiertas del auto o la bici, o para leer un manómetro.'
    ],
    ejemplo: '32 PSI son 2,21 bar, una presión típica para las cubiertas de un auto.',
    faq: [
      ['¿Cuántos PSI tiene un bar?', '14,5 PSI.'],
      ['¿Qué presión llevan las cubiertas del auto?', 'La que indica el fabricante, en el manual o en el marco de la puerta del conductor. Suele estar entre 30 y 35 PSI.']
    ]
  },

  'general/energia': {
    intro: [
      'Convertí energía entre kilovatios hora, calorías, kilocalorías, julios y BTU.',
      'Ojo: en los envases de alimentos, "calorías" casi siempre significa kilocalorías.'
    ],
    ejemplo: '2.000 kilocalorías, la dieta de referencia de las etiquetas, son 8.368 kilojulios o 2,32 kWh.',
    faq: [
      ['¿Cuántos julios tiene una caloría?', '4,184 julios. Una kilocaloría tiene 4.184 julios.'],
      ['¿Qué es un kWh?', 'Es la energía que consume un aparato de 1.000 vatios durante una hora. Es la unidad de la factura de luz.']
    ]
  },

  'general/potencia': {
    intro: [
      'Convertí potencia entre vatios, kilovatios, caballos de fuerza (HP), caballos de vapor (CV), frigorías por hora y BTU por hora.'
    ],
    ejemplo: '100 HP son 74,57 kW, o 101,39 CV.',
    faq: [
      ['¿Qué diferencia hay entre HP y CV?', 'Son parecidos: 1 HP equivale a 1,014 CV. HP se usa en Estados Unidos y CV en Europa.'],
      ['¿Cuántos BTU son 3000 frigorías?', 'Unos 12.000 BTU por hora.']
    ]
  },

  'general/angulos': {
    intro: [
      'Convertí ángulos entre grados, radianes y gradianes. Una vuelta completa son 360 grados, 2π radianes o 400 gradianes.'
    ],
    ejemplo: '180 grados son π radianes (3,14) o 200 gradianes.',
    faq: [
      ['¿Cómo paso de grados a radianes?', 'Multiplicá por π y dividí por 180.'],
      ['¿Cuántos grados tiene un radián?', 'Unos 57,3 grados.']
    ]
  },

  'general/consumo-combustible': {
    intro: [
      'El consumo de un auto se expresa de distintas formas: en Argentina se suele usar kilómetros por litro, en Europa litros cada 100 km y en Estados Unidos millas por galón.'
    ],
    ejemplo: 'Un auto que hace 12 km por litro consume 8,33 litros cada 100 km, o 28,23 millas por galón.',
    faq: [
      ['¿Cómo paso de km/l a litros cada 100 km?', 'Dividí 100 por los km por litro. 100 ÷ 12 = 8,33 L/100 km.'],
      ['¿Qué consumo es bueno?', 'En autos nafteros chicos, entre 13 y 16 km por litro en ruta.']
    ]
  },

  'general/propina': {
    intro: [
      'Calculá la propina sobre la cuenta y cuánto le toca pagar a cada uno. En Argentina se suele dejar alrededor del 10 % en restaurantes.'
    ],
    ejemplo: 'Con una cuenta de $ 60.000, un 10 % de propina y 4 personas, la propina es $ 6.000 y cada uno paga $ 16.500.',
    faq: [
      ['¿Cuánta propina se deja en Argentina?', 'Lo habitual es un 10 % en restaurantes y bares.'],
      ['¿La propina se calcula antes o después de los descuentos?', 'Lo más justo es calcularla sobre el total antes de descuentos, porque el servicio fue el mismo.']
    ]
  },

  'general/dividir-gastos': {
    intro: [
      'Ideal para un viaje, un asado o un regalo compartido. Anotá cuánto puso cada persona y la calculadora te dice cuánto le corresponde a cada uno y quién le tiene que transferir a quién.',
      'Busca la menor cantidad de transferencias para que todos queden a mano.'
    ],
    ejemplo: 'Si Ana puso $ 30.000, Lu $ 15.000, Pedro $ 5.000 y Juan nada, el gasto total es $ 50.000 y a cada uno le corresponden $ 12.500. Juan le paga $ 12.500 a Ana, Pedro le paga $ 5.000 a Ana y $ 2.500 a Lu.',
    faq: [
      ['¿Cómo escribo los nombres?', 'Cada persona con lo que pagó, separadas por punto y coma: Ana 30000; Juan 0; Lu 15000.'],
      ['¿Y si alguien no participa de todos los gastos?', 'Hacé una cuenta por cada gasto con las personas que participaron y después sumá los resultados.']
    ]
  },

  'general/consumo-electrico': {
    intro: [
      'Calculá cuánto consume un aparato y cuánto te cuesta. Necesitás su potencia en vatios, que figura en la etiqueta, las horas de uso y el precio del kWh, que sale de tu factura.',
      'El consumo en kWh es la potencia por las horas, dividido 1000.'
    ],
    ejemplo: 'Un aparato de 1.500 W usado 4 horas por día durante 30 días consume 180 kWh por mes. Con el kWh a $ 150, cuesta $ 27.000 por mes.',
    faq: [
      ['¿Dónde veo el precio del kWh?', 'En tu factura de luz, en el cargo variable. Si hay varios escalones, usá el del tramo en el que estás.'],
      ['¿Qué aparatos consumen más?', 'Los que generan calor o frío: estufas eléctricas, termotanques, aires acondicionados, hornos y planchas.']
    ]
  },

  'general/costo-viaje': {
    intro: [
      'Calculá cuánto sale un viaje en auto: litros de combustible, costo total con peajes y cuánto paga cada uno si lo dividen.'
    ],
    ejemplo: 'Un viaje de 800 km ida y vuelta, con un auto que hace 12 km por litro, nafta a $ 1.500 y $ 10.000 de peajes, cuesta $ 110.000. Entre 3 personas son $ 36.667 cada una.',
    faq: [
      ['¿Qué consumo pongo?', 'El de ruta de tu auto. Si no lo sabés, medilo con la calculadora de consumo real.'],
      ['¿Conviene ir a menor velocidad?', 'Sí. Por encima de 110 km/h el consumo sube bastante por la resistencia del aire.']
    ]
  },

  'general/pintura': {
    intro: [
      'Calculá la superficie de las paredes de un ambiente, descontá puertas y ventanas y obtené cuántos litros de pintura comprar.',
      'Una pintura látex rinde entre 8 y 12 m² por litro por mano. Se suelen dar dos manos.'
    ],
    ejemplo: 'Un ambiente de 4 × 3 m con 2,6 m de alto y 4 m² de aberturas tiene 32,4 m² de paredes. Con 2 manos y un rendimiento de 10 m² por litro, necesitás 6,5 litros, así que conviene comprar 8.',
    faq: [
      ['¿Cuántos litros de pintura necesito para una habitación?', 'Para una de 3 × 4 m, unos 6 a 8 litros para dos manos de paredes, sin el techo.'],
      ['¿Dónde veo el rendimiento?', 'En la lata. Si la pared es nueva o muy porosa, rinde menos.']
    ]
  },

  'general/ceramicos': {
    intro: [
      'Calculá cuántos metros cuadrados y cuántas cajas de cerámico o porcelanato comprar, sumando el desperdicio por cortes.',
      'Con colocación recta se suele sumar entre un 5 % y un 10 %. En diagonal, un 15 %.'
    ],
    ejemplo: 'Un piso de 4 × 3,5 m tiene 14 m². Con un 10 % de desperdicio son 15,4 m², es decir, 7 cajas de 2,2 m².',
    faq: [
      ['¿Cuánto desperdicio tengo que calcular?', 'Entre 5 % y 10 % para colocación recta y 15 % para diagonal o piezas grandes.'],
      ['¿Conviene comprar de más?', 'Sí, una caja extra sirve para reemplazar piezas rotas en el futuro con el mismo tono.']
    ]
  },

  'general/frigorias': {
    intro: [
      'Calculá las frigorías que necesita un aire acondicionado según el tamaño del ambiente, el sol y la cantidad de personas.',
      'Como referencia se usan unas 50 frigorías por metro cúbico, más un extra por sol directo o último piso y por cada persona. Para casos especiales, consultá con un instalador.'
    ],
    ejemplo: 'Un ambiente de 16 m² con 2,6 m de alto y 2 personas necesita unas 2.230 frigorías por hora. El equipo comercial más cercano es uno de 2.250 frigorías.',
    faq: [
      ['¿Cuántas frigorías necesito por metro cuadrado?', 'Entre 130 y 150 frigorías por m² con techos de 2,6 m, más si da el sol de frente.'],
      ['¿Cuántas frigorías es un equipo de 3000?', 'Son 3.000 frigorías por hora, unos 12.000 BTU, suficientes para unos 20 m².']
    ]
  },

  'general/hormigon': {
    intro: [
      'Calculá el volumen de hormigón para una losa o un contrapiso y una estimación de cemento, arena y piedra.',
      'Para un hormigón común (1:3:3) se usan unas 7 bolsas de cemento de 50 kg por metro cúbico. Son valores orientativos: confirmalos con tu constructor.'
    ],
    ejemplo: 'Una losa de 5 × 4 m y 10 cm de espesor lleva 2 m³ de hormigón, unos 2,1 m³ con un 5 % de margen. Necesitás unas 15 bolsas de cemento, 1,05 m³ de arena y 1,26 m³ de piedra.',
    faq: [
      ['¿Cuántas bolsas de cemento lleva un metro cúbico?', 'Para un hormigón común, unas 7 bolsas de 50 kg.'],
      ['¿Qué espesor tiene un contrapiso?', 'Suele tener entre 8 y 12 cm.']
    ]
  },

  'general/rendimiento-auto': {
    intro: [
      'Para medir el consumo real de tu auto, llená el tanque, poné el cuentakilómetros parcial en cero y, en la próxima carga, volvé a llenar el tanque. Dividí los kilómetros recorridos por los litros que cargaste.'
    ],
    ejemplo: 'Si recorriste 450 km y cargaste 38 litros, tu auto hace 11,84 km por litro (8,44 litros cada 100 km). Con el litro a $ 1.500, cada kilómetro te cuesta $ 126,67.',
    faq: [
      ['¿Por qué tengo que llenar el tanque las dos veces?', 'Porque así los litros que cargás son exactamente los que gastaste en ese recorrido.'],
      ['¿Por qué consumo más en ciudad?', 'Por las frenadas y arranques, el tránsito y el tiempo en marcha lenta.']
    ]
  },

  'general/edad-mascota': {
    intro: [
      'La regla de multiplicar por 7 no es exacta. Los perros y los gatos maduran muy rápido los primeros dos años, que equivalen a unos 24 años humanos.',
      'Después, cada año suma unos 4 años humanos en gatos y perros chicos, 5 en medianos y de 6 a 7 en grandes, que envejecen más rápido.'
    ],
    ejemplo: 'Un perro mediano de 5 años tiene unos 39 años humanos (24 por los dos primeros años, más 5 por cada uno de los otros tres).',
    faq: [
      ['¿Un año de perro son 7 años humanos?', 'No exactamente. El primer año equivale a unos 15 años humanos y el segundo a unos 9.'],
      ['¿Los gatos envejecen igual que los perros?', 'Se parecen a los perros chicos: después de los dos años, suman unos 4 años humanos por año.']
    ]
  }
};
