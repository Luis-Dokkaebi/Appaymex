'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { simulateFxPaths, coneFrom, assessRisk, addDays } = require('../src/orquesta.js');

const BASE = { spot: 2.55, days: 60, annualVol: 0.12, annualDrift: 0, n: 2000, seed: 11 };

test('simulateFxPaths is deterministic and starts every path at spot', () => {
  const a = simulateFxPaths(BASE);
  const b = simulateFxPaths(BASE);
  assert.equal(a.length, BASE.n);
  assert.equal(a[0].length, BASE.days + 1);
  assert.deepEqual(a[5], b[5]);
  assert.ok(a.every((p) => p[0] === BASE.spot));
});

test('simulateFxPaths rejects invalid inputs', () => {
  assert.throws(() => simulateFxPaths({ ...BASE, spot: 0 }), RangeError);
  assert.throws(() => simulateFxPaths({ ...BASE, days: 0 }), RangeError);
  assert.throws(() => simulateFxPaths({ ...BASE, annualVol: -0.1 }), RangeError);
  assert.throws(() => simulateFxPaths({ ...BASE, n: 0 }), RangeError);
});

test('coneFrom widens with time and keeps p5 <= p50 <= p95', () => {
  const cone = coneFrom(simulateFxPaths(BASE));
  assert.equal(cone.length, BASE.days + 1);
  cone.forEach((c) => assert.ok(c.p5 <= c.p50 && c.p50 <= c.p95));
  const width = (c) => c.p95 - c.p5;
  assert.equal(width(cone[0]), 0);
  assert.ok(width(cone[60]) > width(cone[30]));
});

test('assessRisk prices the premium above the expected claim and flags no breaker in calm markets', () => {
  const paths = simulateFxPaths(BASE);
  const r = assessRisk(paths, { amount: 100000, spot: 2.55, deductiblePct: 0.02, loading: 0.25, breakerPct: 0.25 });
  assert.ok(Math.abs(r.strike - 2.55 * 1.02) < 1e-12);
  assert.ok(r.probClaim > 0 && r.probClaim < 0.5);
  assert.ok(r.expectedClaimMXN > 0);
  assert.ok(Math.abs(r.premiumMXN - r.expectedClaimMXN * 1.25) < 1e-6);
  assert.ok(r.cvar995MXN >= r.var95MXN);
  assert.equal(r.breaker, false);
});

test('assessRisk trips the circuit breaker when volatility explodes', () => {
  const paths = simulateFxPaths({ ...BASE, annualVol: 0.9 });
  const r = assessRisk(paths, { amount: 100000, spot: 2.55, deductiblePct: 0.02, loading: 0.25, breakerPct: 0.25 });
  assert.equal(r.breaker, true);
});

test('addDays counts calendar days from 11 Dec 2026', () => {
  const d = addDays(new Date(2026, 11, 11), 60);
  assert.equal(d.getFullYear(), 2027);
  assert.equal(d.getMonth(), 1);
  assert.equal(d.getDate(), 9);
});

test('orchestration content has 2 architecture parts, 3 clusters of 3 agents, 5 phases and 2 shields', () => {
  const D = require('../src/orquesta-data.js');
  assert.equal(D.ARCHITECTURE.length, 2);
  assert.deepEqual(D.CLUSTERS.map((c) => c.agents.length), [3, 3, 3]);
  assert.equal(D.FLOW.length, 5);
  assert.equal(D.SHIELDS.length, 2);
  assert.ok(D.TITLE.includes('11 de diciembre'));
});
