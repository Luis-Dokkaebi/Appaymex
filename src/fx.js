/*
 * Pay Mex — tipo de cambio e importación: convierte el costo en pesos a la
 * moneda del proveedor y suma el seguro (prima del blindaje).
 * Tipos de cambio ilustrativos de la demo, no son cotizaciones reales.
 */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.PayMexFX = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /** Pesos mexicanos por 1 unidad de moneda extranjera (demo). */
  const RATES = Object.freeze({ CNY: 2.55, USD: 18.2 });

  const CURRENCIES = Object.freeze({
    CNY: Object.freeze({ code: 'CNY', symbol: '¥', name: 'yuan' }),
    USD: Object.freeze({ code: 'USD', symbol: 'US$', name: 'dólar' }),
  });

  /** Fábricas en China cobran en yuan; el resto, en dólares. */
  const ORIGIN_CURRENCY = Object.freeze({ China: 'CNY' });

  /**
   * Moneda en que paga el importador según el país de origen.
   * @param {string} origin
   * @returns {{ code: string, symbol: string, name: string }}
   */
  function currencyFor(origin) {
    return CURRENCIES[ORIGIN_CURRENCY[origin] || 'USD'];
  }

  /**
   * Cotización de importación: mercancía en moneda del proveedor, tipo de cambio y seguro.
   * @param {{ unitMXN: number, insuranceMXN: number, qty: number, origin: string }} input
   */
  function quoteImport(input) {
    const { unitMXN, insuranceMXN, qty, origin } = input;
    if (!(unitMXN > 0)) throw new RangeError('El costo por pieza debe ser mayor a 0');
    if (!(insuranceMXN >= 0)) throw new RangeError('El seguro no puede ser negativo');
    if (!Number.isInteger(qty) || qty <= 0) throw new RangeError('La cantidad debe ser al menos 1 pieza');
    const currency = currencyFor(origin);
    const rate = RATES[currency.code];
    const merchandiseMXN = unitMXN * qty;
    const insuranceTotal = insuranceMXN * qty;
    return Object.freeze({
      currency: currency.code,
      symbol: currency.symbol,
      currencyName: currency.name,
      rate,
      unitForeign: unitMXN / rate,
      merchandiseMXN,
      insuranceMXN: insuranceTotal,
      insurancePct: insuranceMXN / unitMXN,
      totalMXN: merchandiseMXN + insuranceTotal,
    });
  }

  return Object.freeze({ RATES, CURRENCIES, currencyFor, quoteImport });
});
