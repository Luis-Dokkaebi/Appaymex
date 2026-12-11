/*
 * Pay Mex — lógica pura (sin DOM). Se usa en el navegador (window.PayMexLogic)
 * y en Node para las pruebas (module.exports).
 */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.PayMexLogic = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const MS_PER_DAY = 24 * 60 * 60 * 1000;
  const PERCENT = 100;
  const MONTHS_PER_YEAR = 12;

  /**
   * Formatea un monto en pesos mexicanos: $52,200.00
   * @param {number} amount
   * @param {{ decimals?: number }} [options]
   * @returns {string}
   */
  function formatMXN(amount, options) {
    const decimals = options && Number.isInteger(options.decimals) ? options.decimals : 2;
    const fixed = Math.abs(amount).toFixed(decimals);
    const [whole, frac] = fixed.split('.');
    const withCommas = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const sign = amount < 0 ? '-' : '';
    return `${sign}$${withCommas}${frac ? '.' + frac : ''}`;
  }

  /**
   * Días de calendario que faltan para la fecha objetivo (nunca negativo).
   * @param {Date} target
   * @param {Date} now
   * @returns {number}
   */
  function daysUntil(target, now) {
    const start = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const end = Date.UTC(target.getFullYear(), target.getMonth(), target.getDate());
    return Math.max(0, Math.round((end - start) / MS_PER_DAY));
  }

  /**
   * Precio unitario con descuento por volumen si aplica.
   * @param {{ price: number, bulk?: { minQty: number, pct: number } }} product
   * @param {number} qty
   * @returns {number}
   */
  function unitPrice(product, qty) {
    const bulk = product.bulk;
    if (!bulk || qty < bulk.minQty) return product.price;
    return Math.round(product.price * (PERCENT - bulk.pct)) / PERCENT;
  }

  /**
   * @param {{ price: number, bulk?: { minQty: number, pct: number } }} product
   * @param {number} qty
   * @returns {number}
   */
  function lineTotal(product, qty) {
    return Math.round(unitPrice(product, qty) * qty * PERCENT) / PERCENT;
  }

  /**
   * @param {ReadonlyArray<{ product: object, qty: number }>} cart
   * @returns {number}
   */
  function cartTotal(cart) {
    return cart.reduce((sum, line) => sum + lineTotal(line.product, line.qty), 0);
  }

  /**
   * Margen de utilidad sobre precio de venta, en % redondeado.
   * @param {number} cost
   * @param {number} salePrice
   * @returns {number}
   */
  function netMarginPct(cost, salePrice) {
    if (!(salePrice > 0)) return 0;
    return Math.round(((salePrice - cost) / salePrice) * PERCENT);
  }

  /**
   * Pago mensual fijo (amortización francesa).
   * @param {number} principal monto del crédito
   * @param {number} months plazo en meses
   * @param {number} annualRatePct tasa anual en %
   * @returns {number}
   */
  function monthlyPayment(principal, months, annualRatePct) {
    if (!Number.isFinite(principal) || principal < 0) {
      throw new RangeError('El monto debe ser un número positivo');
    }
    if (!Number.isInteger(months) || months <= 0) {
      throw new RangeError('El plazo debe ser de al menos 1 mes');
    }
    const r = annualRatePct / PERCENT / MONTHS_PER_YEAR;
    if (r === 0) return principal / months;
    return (principal * r) / (1 - Math.pow(1 + r, -months));
  }

  /**
   * Ajusta la cantidad a [min, max] y a múltiplos de step.
   * @param {number} qty
   * @param {{ min: number, max: number, step: number }} limits
   * @returns {number}
   */
  function clampQty(qty, limits) {
    if (!Number.isFinite(qty)) return limits.min;
    const stepped = Math.floor(qty / limits.step) * limits.step;
    return Math.min(limits.max, Math.max(limits.min, stepped));
  }

  return Object.freeze({
    formatMXN,
    daysUntil,
    unitPrice,
    lineTotal,
    cartTotal,
    netMarginPct,
    monthlyPayment,
    clampQty,
  });
});
