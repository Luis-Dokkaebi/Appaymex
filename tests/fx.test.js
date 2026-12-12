'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { RATES, currencyFor, quoteImport } = require('../src/fx.js');

test('China pays in yuan, other origins pay in dollars', () => {
  assert.equal(currencyFor('China').code, 'CNY');
  assert.equal(currencyFor('Bangladesh').code, 'USD');
  assert.equal(currencyFor('Vietnam').code, 'USD');
  assert.equal(currencyFor('Desconocido').code, 'USD');
});

test('quoteImport converts the peso cost to the supplier currency', () => {
  const q = quoteImport({ unitMXN: 58, insuranceMXN: 2, qty: 1000, origin: 'China' });
  assert.equal(q.currency, 'CNY');
  assert.equal(q.rate, RATES.CNY);
  assert.ok(Math.abs(q.unitForeign * q.rate - 58) < 1e-9);
});

test('quoteImport adds the insurance to the merchandise total', () => {
  const q = quoteImport({ unitMXN: 58, insuranceMXN: 2, qty: 1000, origin: 'China' });
  assert.equal(q.merchandiseMXN, 58000);
  assert.equal(q.insuranceMXN, 2000);
  assert.equal(q.totalMXN, 60000);
  assert.ok(Math.abs(q.insurancePct - 2 / 58) < 1e-9);
});

test('quoteImport rejects invalid inputs', () => {
  assert.throws(() => quoteImport({ unitMXN: 0, insuranceMXN: 1, qty: 10, origin: 'China' }), RangeError);
  assert.throws(() => quoteImport({ unitMXN: 10, insuranceMXN: -1, qty: 10, origin: 'China' }), RangeError);
  assert.throws(() => quoteImport({ unitMXN: 10, insuranceMXN: 1, qty: 0, origin: 'China' }), RangeError);
});
