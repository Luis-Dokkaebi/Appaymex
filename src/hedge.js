/*
 * Pay Mex — seguro cambiario paramétrico ("la tarjeta de reversa del UNO").
 * El cliente paga una prima y recibe (o paga) el valor pactado en pesos sin
 * importar el tipo de cambio. Pay Mex cubre con una posición contraria:
 * short USD/MXN si el cliente exporta, long si importa.
 * Modelo ilustrativo, no es asesoría financiera.
 */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.PayMexHedge = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /** exporta: cobra dólares y pierde si el dólar baja. importa: paga dólares y pierde si sube. */
  const SIDE_SIGN = Object.freeze({ exporta: 1, importa: -1 });

  /**
   * Resultado del seguro al liquidar la operación.
   * @param {{ side: 'exporta'|'importa', amountUSD: number, spotToday: number, spotSettle: number, premiumPct: number }} input
   */
  function fxInsurance(input) {
    const { side, amountUSD, spotToday, spotSettle, premiumPct } = input;
    const sign = SIDE_SIGN[side];
    if (!sign) throw new RangeError('La operación debe ser "exporta" o "importa"');
    if (!(amountUSD > 0)) throw new RangeError('El monto en dólares debe ser mayor a 0');
    if (!(spotToday > 0) || !(spotSettle > 0)) throw new RangeError('El tipo de cambio debe ser mayor a 0');
    if (!(premiumPct >= 0 && premiumPct < 1)) throw new RangeError('La prima debe estar entre 0% y 100%');

    const expectedMXN = amountUSD * spotToday;
    const spotMXN = amountUSD * spotSettle;
    const premiumMXN = expectedMXN * premiumPct;
    const hedgePnlMXN = (spotToday - spotSettle) * amountUSD * sign;
    const marketLossMXN = Math.max(0, hedgePnlMXN);
    const payoutMXN = marketLossMXN;
    const clientNetMXN = spotMXN + sign * payoutMXN;

    return Object.freeze({
      side,
      expectedMXN,
      spotMXN,
      premiumMXN,
      marketLossMXN,
      hedgePnlMXN,
      payoutMXN,
      clientNetMXN,
      payMexResultMXN: premiumMXN + hedgePnlMXN - payoutMXN,
    });
  }

  return Object.freeze({ fxInsurance });
});
