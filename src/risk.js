/*
 * Pay Mex — motor de riesgo demo: simulación de Monte Carlo del costo puesto
 * de una importación México–China y precio actuarial del blindaje.
 * Modelo ilustrativo, no es asesoría financiera.
 */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.PayMexRisk = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const UINT32 = 4294967296;
  const MIN_COST_FACTOR = 0.05;
  const FX_NOISE_SD = 0.02;

  /** Escenarios del mundo (suman 100%). shock = cambio relativo en costo puesto. */
  const REGIMES = Object.freeze([
    Object.freeze({ key: 'guerra', label: 'Guerra comercial / nuevos aranceles', p: 0.2, mean: 0.12, sd: 0.05 }),
    Object.freeze({ key: 'pesoFuerte', label: 'El peso se fortalece', p: 0.5, mean: -0.05, sd: 0.03 }),
    Object.freeze({ key: 'contenedores', label: 'Escasez de contenedores en China', p: 0.3, mean: 0.07, sd: 0.04 }),
  ]);

  /**
   * Generador pseudoaleatorio determinista (mulberry32).
   * @param {number} seed
   * @returns {() => number} valores en [0, 1)
   */
  function createRng(seed) {
    let a = seed >>> 0;
    return function next() {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / UINT32;
    };
  }

  /** Normal estándar por Box-Muller. */
  function gaussian(rng) {
    const u = 1 - rng();
    const v = rng();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  function pickRegime(rng) {
    const x = rng();
    let acc = 0;
    for (const r of REGIMES) {
      acc += r.p;
      if (x < acc) return r;
    }
    return REGIMES[REGIMES.length - 1];
  }

  /**
   * Simula n escenarios del costo puesto por pieza.
   * @param {{ baseCost: number, n: number, seed: number }} input
   * @returns {{ costs: number[], counts: Record<string, number> }}
   */
  function simulateLandedCost(input) {
    const { baseCost, n, seed } = input;
    if (!(baseCost > 0)) throw new RangeError('El costo base debe ser mayor a 0');
    if (!Number.isInteger(n) || n <= 0) throw new RangeError('Se necesitan escenarios: al menos 1');
    const rng = createRng(seed);
    const counts = Object.fromEntries(REGIMES.map((r) => [r.key, 0]));
    const costs = new Array(n);
    for (let i = 0; i < n; i++) {
      const r = pickRegime(rng);
      counts[r.key] += 1;
      const shock = r.mean + r.sd * gaussian(rng) + FX_NOISE_SD * gaussian(rng);
      costs[i] = Math.max(baseCost * MIN_COST_FACTOR, baseCost * (1 + shock));
    }
    return { costs, counts };
  }

  /**
   * Estadísticos de la distribución de costos.
   * @param {number[]} costs
   * @param {number} baseCost
   */
  function summarize(costs, baseCost) {
    const sorted = [...costs].sort((x, y) => x - y);
    const n = sorted.length;
    const at = (q) => sorted[Math.round(q * (n - 1))];
    const sum = sorted.reduce((s, c) => s + c, 0);
    const above = sorted.filter((c) => c > baseCost);
    const overrun = above.reduce((s, c) => s + (c - baseCost), 0);
    return {
      mean: sum / n,
      p5: at(0.05),
      p95: at(0.95),
      min: sorted[0],
      max: sorted[n - 1],
      shareAbove: above.length / n,
      expectedOverrun: overrun / n,
    };
  }

  /**
   * Costo fijo que paga el cliente: costo base + prima actuarial con recargo.
   * @param {number} baseCost
   * @param {{ expectedOverrun: number }} summary
   * @param {number} loading recargo sobre la pérdida esperada (0.25 = 25%)
   */
  function hedgedUnitCost(baseCost, summary, loading) {
    return baseCost + summary.expectedOverrun * (1 + loading);
  }

  /**
   * Histograma de frecuencias.
   * @param {number[]} values
   * @param {number} bins
   * @returns {{ min: number, max: number, counts: number[] }}
   */
  function histogram(values, bins) {
    const min = values.reduce((m, v) => Math.min(m, v), Infinity);
    const max = values.reduce((m, v) => Math.max(m, v), -Infinity);
    const width = (max - min) / bins || 1;
    const counts = new Array(bins).fill(0);
    values.forEach((v) => {
      counts[Math.min(bins - 1, Math.floor((v - min) / width))] += 1;
    });
    return { min, max, counts };
  }

  return Object.freeze({ REGIMES, createRng, simulateLandedCost, summarize, hedgedUnitCost, histogram });
});
