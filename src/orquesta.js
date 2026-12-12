/*
 * Pay Mex — motor de la orquestación de agentes: cono de Monte Carlo del tipo
 * de cambio (movimiento browniano geométrico diario), métricas de riesgo de
 * cola (VaR 95%, CVaR 99.5%), prima de la póliza y freno de suscripción.
 * Modelo ilustrativo, no es asesoría financiera.
 */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./risk.js'));
  } else {
    root.PayMexOrquesta = factory(root.PayMexRisk);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (risk) {
  'use strict';

  const DAYS_PER_YEAR = 365;
  const VAR_Q = 0.95;
  const CVAR_Q = 0.995;

  function gaussian(rng) {
    const u = 1 - rng();
    const v = rng();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  /**
   * Trayectorias diarias del tipo de cambio (pesos por unidad de divisa).
   * @param {{ spot: number, days: number, annualVol: number, annualDrift: number, n: number, seed: number }} input
   * @returns {number[][]} n trayectorias de days + 1 puntos
   */
  function simulateFxPaths(input) {
    const { spot, days, annualVol, annualDrift, n, seed } = input;
    if (!(spot > 0)) throw new RangeError('El tipo de cambio debe ser mayor a 0');
    if (!Number.isInteger(days) || days <= 0) throw new RangeError('El plazo debe ser de al menos 1 día');
    if (!(annualVol >= 0)) throw new RangeError('La volatilidad no puede ser negativa');
    if (!Number.isInteger(n) || n <= 0) throw new RangeError('Se necesita al menos 1 escenario');
    const rng = risk.createRng(seed);
    const dt = 1 / DAYS_PER_YEAR;
    const driftStep = (annualDrift - (annualVol * annualVol) / 2) * dt;
    const volStep = annualVol * Math.sqrt(dt);
    return Array.from({ length: n }, () => {
      const path = new Array(days + 1);
      path[0] = spot;
      for (let d = 1; d <= days; d++) {
        path[d] = path[d - 1] * Math.exp(driftStep + volStep * gaussian(rng));
      }
      return path;
    });
  }

  const quantile = (sorted, q) => sorted[Math.round(q * (sorted.length - 1))];

  /**
   * Percentiles 5, 50 y 95 por día: el cono de Monte Carlo.
   * @param {number[][]} paths
   * @returns {{ day: number, p5: number, p50: number, p95: number }[]}
   */
  function coneFrom(paths) {
    return paths[0].map((_, day) => {
      const sorted = paths.map((p) => p[day]).sort((a, b) => a - b);
      return { day, p5: quantile(sorted, 0.05), p50: quantile(sorted, 0.5), p95: quantile(sorted, VAR_Q) };
    });
  }

  /**
   * Riesgo de un importador que debe pagar `amount` en divisa al vencimiento.
   * Pierde si la divisa sube (el peso se deprecia). La póliza paga lo que pase del strike.
   * @param {number[][]} paths
   * @param {{ amount: number, spot: number, deductiblePct: number, loading: number, breakerPct: number }} cfg
   */
  function assessRisk(paths, cfg) {
    const { amount, spot, deductiblePct, loading, breakerPct } = cfg;
    if (!(amount > 0)) throw new RangeError('El monto debe ser mayor a 0');
    const strike = spot * (1 + deductiblePct);
    const terminal = paths.map((p) => p[p.length - 1]).sort((a, b) => a - b);
    const n = terminal.length;
    const claims = terminal.map((s) => Math.max(0, s - strike));
    const expectedClaimMXN = (amount * claims.reduce((a, c) => a + c, 0)) / n;
    const tail = terminal.slice(Math.floor(CVAR_Q * n));
    const tailLoss = tail.reduce((a, s) => a + Math.max(0, s - spot), 0) / Math.max(1, tail.length);
    const cvar995MXN = amount * tailLoss;
    const exposureMXN = amount * spot;
    return Object.freeze({
      strike,
      exposureMXN,
      probClaim: claims.filter((c) => c > 0).length / n,
      expectedClaimMXN,
      premiumMXN: expectedClaimMXN * (1 + loading),
      var95MXN: amount * Math.max(0, quantile(terminal, VAR_Q) - spot),
      cvar995MXN,
      worstRate: terminal[n - 1],
      breaker: cvar995MXN / exposureMXN > breakerPct,
    });
  }

  /** Fecha + días naturales. */
  function addDays(date, days) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
  }

  return Object.freeze({ simulateFxPaths, coneFrom, assessRisk, addDays });
});
