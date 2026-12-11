'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  formatMXN,
  daysUntil,
  unitPrice,
  lineTotal,
  cartTotal,
  netMarginPct,
  monthlyPayment,
  clampQty,
} = require('../src/logic.js');

test('formatMXN formats pesos with thousands separator and 2 decimals', () => {
  assert.equal(formatMXN(52200), '$52,200.00');
  assert.equal(formatMXN(58), '$58.00');
  assert.equal(formatMXN(0), '$0.00');
});

test('formatMXN can drop decimals for whole amounts', () => {
  assert.equal(formatMXN(52200, { decimals: 0 }), '$52,200');
});

test('daysUntil counts whole calendar days to the target date', () => {
  const now = new Date(2026, 11, 11, 15, 30);
  assert.equal(daysUntil(new Date(2026, 11, 24), now), 13);
  assert.equal(daysUntil(new Date(2026, 11, 11), now), 0);
});

test('daysUntil never returns a negative number', () => {
  const now = new Date(2026, 11, 26);
  assert.equal(daysUntil(new Date(2026, 11, 24), now), 0);
});

test('unitPrice applies bulk discount only at or above the threshold', () => {
  const product = { price: 58, bulk: { minQty: 1000, pct: 10 } };
  assert.equal(unitPrice(product, 999), 58);
  assert.equal(unitPrice(product, 1000), 52.2);
});

test('unitPrice returns base price when product has no bulk rule', () => {
  assert.equal(unitPrice({ price: 612 }, 5000), 612);
});

test('lineTotal multiplies discounted unit price by quantity', () => {
  const product = { price: 58, bulk: { minQty: 1000, pct: 10 } };
  assert.equal(lineTotal(product, 1000), 52200);
  assert.equal(lineTotal(product, 100), 5800);
});

test('cartTotal sums every line without mutating the cart', () => {
  const cart = Object.freeze([
    Object.freeze({ product: { price: 58, bulk: { minQty: 1000, pct: 10 } }, qty: 1000 }),
    Object.freeze({ product: { price: 189 }, qty: 100 }),
  ]);
  assert.equal(cartTotal(cart), 52200 + 18900);
});

test('cartTotal of an empty cart is zero', () => {
  assert.equal(cartTotal([]), 0);
});

test('netMarginPct computes margin over sale price, rounded', () => {
  assert.equal(netMarginPct(58, 149), 61);
  assert.equal(netMarginPct(189, 449), 58);
});

test('netMarginPct returns 0 when sale price is not positive', () => {
  assert.equal(netMarginPct(10, 0), 0);
});

test('monthlyPayment uses standard amortization', () => {
  // 100,000 at 24% annual over 12 months
  assert.equal(Math.round(monthlyPayment(100000, 12, 24)), 9456);
});

test('monthlyPayment with zero interest splits evenly', () => {
  assert.equal(monthlyPayment(12000, 12, 0), 1000);
});

test('monthlyPayment rejects invalid terms', () => {
  assert.throws(() => monthlyPayment(1000, 0, 10), /plazo/);
  assert.throws(() => monthlyPayment(-1, 12, 10), /monto/);
});

test('clampQty keeps quantity inside min and max and on whole steps', () => {
  assert.equal(clampQty(50, { min: 100, max: 10000, step: 100 }), 100);
  assert.equal(clampQty(20000, { min: 100, max: 10000, step: 100 }), 10000);
  assert.equal(clampQty(1049, { min: 100, max: 10000, step: 100 }), 1000);
  assert.equal(clampQty(Number.NaN, { min: 100, max: 10000, step: 100 }), 100);
});
