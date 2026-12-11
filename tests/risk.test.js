'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createRng, simulateLandedCost, summarize, hedgedUnitCost, REGIMES } = require('../src/risk.js');

test('createRng is deterministic for the same seed and stays in [0, 1)', () => {
  const a = createRng(42);
  const b = createRng(42);
  for (let i = 0; i < 1000; i++) {
    const x = a();
    assert.equal(x, b());
    assert.ok(x >= 0 && x < 1);
  }
});

test('createRng gives different sequences for different seeds', () => {
  assert.notEqual(createRng(1)(), createRng(2)());
});

test('regime probabilities add up to 1', () => {
  const total = REGIMES.reduce((s, r) => s + r.p, 0);
  assert.ok(Math.abs(total - 1) < 1e-9);
});

test('simulateLandedCost returns n scenarios with roughly the expected regime mix', () => {
  const { costs, counts } = simulateLandedCost({ baseCost: 58, n: 10000, seed: 7 });
  assert.equal(costs.length, 10000);
  assert.equal(counts.guerra + counts.pesoFuerte + counts.contenedores, 10000);
  assert.ok(Math.abs(counts.guerra - 2000) < 200);
  assert.ok(Math.abs(counts.pesoFuerte - 5000) < 250);
  assert.ok(Math.abs(counts.contenedores - 3000) < 220);
});

test('simulateLandedCost never returns a non-positive cost', () => {
  const { costs } = simulateLandedCost({ baseCost: 58, n: 5000, seed: 3 });
  assert.ok(costs.every((c) => c > 0));
});

test('simulateLandedCost rejects invalid input', () => {
  assert.throws(() => simulateLandedCost({ baseCost: 0, n: 10, seed: 1 }), /costo/);
  assert.throws(() => simulateLandedCost({ baseCost: 10, n: 0, seed: 1 }), /escenarios/);
});

test('summarize reports mean, percentiles and share of scenarios above the base cost', () => {
  const s = summarize([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5);
  assert.equal(s.mean, 5.5);
  assert.equal(s.p5, 1);
  assert.equal(s.p95, 10);
  assert.equal(s.shareAbove, 0.5);
  assert.equal(s.expectedOverrun, (1 + 2 + 3 + 4 + 5) / 10);
});

test('hedgedUnitCost adds a loaded actuarial premium on top of the base cost', () => {
  const s = summarize([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5);
  assert.equal(hedgedUnitCost(5, s, 0.2), 5 + 1.5 * 1.2);
});

test('with the default seed the hedged cost sits between base cost and the bad tail', () => {
  const { costs } = simulateLandedCost({ baseCost: 58, n: 10000, seed: 2026 });
  const s = summarize(costs, 58);
  const k = hedgedUnitCost(58, s, 0.25);
  assert.ok(k > 58);
  assert.ok(k < s.p95);
});

test('histogram puts every value in a bin, including the max', () => {
  const { histogram } = require('../src/risk.js');
  const h = histogram([1, 2, 2, 3, 10], 3);
  assert.equal(h.counts.reduce((a, b) => a + b, 0), 5);
  assert.deepEqual(h.counts, [4, 0, 1]);
});
