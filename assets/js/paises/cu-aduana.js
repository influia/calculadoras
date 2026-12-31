/* Cuba: cuánto se paga en la Aduana. Lo usan las calculadoras de cu-impuestos.js y la página cu/aduana.html (cu-aduana-ui.js).
   Reglas: Resolución 335 de 2020 (equipaje, en pesos a 24 por dólar), Resolución 204 de 2022 y 9 de 2026 (envíos), 197 y 340 de 2026 (exceso comercial, en dólares). */
(function () {
  'use strict';
  const C = window.Calc, U = C.paises.cu.util, { pos, porTramos } = U;
  const A = {
    tasa: 24, libre: 50.99, tope: 1000, envioLibre: 30, envioTope: 500, kg: 10, servicioEnvio: 100,
    residente: [4, 8], otros: [100, 200], comercial: [[0, 15], [2000, 20], [4000, 25], [6000, 30]],
    servicio: [[200, 2], [500, 4], [1000, 8], [2000, 13], [4000, 20], [6000, 25], [Infinity, 50]],
    /* Valor con el que la Aduana cuenta cada artículo: [nombre, dólares, máximo por persona] */
    articulos: {
      celular: ['Celular', 80, 5], laptop: ['Laptop', 250, 3], tablet: ['Tableta', 100, 3], pc: ['Computadora de mesa', 200, 3],
      tv32: ['Televisor de hasta 32 pulgadas', 250, 2], tv42: ['Televisor de 33 a 42 pulgadas', 400, 2], tv43: ['Televisor de más de 42 pulgadas', 500, 2],
      aire: ['Aire acondicionado de hasta 9,000 BTU', 150, 2], refri: ['Refrigerador', 300, 2], congelador: ['Congelador', 350, 2], lavadora: ['Lavadora', 100, 2],
      arrocera: ['Olla arrocera o multipropósito', 20, 2], freidora: ['Freidora de aire', 40, 2], micro: ['Microondas', 50, 2], cocina: ['Cocina eléctrica sin horno', 100, 2],
      batidora: ['Batidora o licuadora', 15, 2], cafetera: ['Cafetera eléctrica', 15, 2], plancha: ['Plancha', 10, 2], secador: ['Secador o plancha de pelo', 20, 2],
      planta900: ['Planta eléctrica de hasta 900 VA', 200, 2], planta1500: ['Planta eléctrica de 900 a 1,500 VA', 500, 2], planta: ['Planta eléctrica de más de 1,500 VA', 950, 2],
      estacion1: ['Estación de energía de hasta 1,500 W', 300, 2], estacion3: ['Estación de energía de 1,500 a 3,000 W', 400, 2], bocina: ['Equipo de música portátil', 50, 2]
    },
    /* Comercial: impuesto por tramos, redondeado hacia arriba, más el servicio máximo */
    exceso: x => x > 0 ? { imp: Math.ceil(porTramos(x, A.comercial)), serv: A.servicio.find(s => x <= s[0])[1] } : { imp: 0, serv: 0 },
    /* valor: dólares de lo que sí paga. primera: residente en Cuba y primera importación del año */
    equipaje(valor, primera) {
      const v = Math.min(valor, A.tope), [a, b] = primera ? A.residente : A.otros, usd = pos(Math.min(v, 500.99) - A.libre) * a / 100 + pos(v - 500.99) * b / 100;
      return { usd, cup: usd * A.tasa, sobra: pos(valor - A.tope), ...A.exceso(pos(valor - A.tope)) };
    },
    /* Paquete personal: 30 dólares libres y 30% del resto, en pesos, más 100 de servicio */
    envio(valor) { const v = Math.min(valor, A.envioTope), usd = pos(v - A.envioLibre) * 0.3; return { usd, cup: usd * A.tasa + A.servicioEnvio, sobra: pos(valor - A.envioTope) }; }
  };
  U.aduana = A;
})();
