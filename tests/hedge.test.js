'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { fxInsurance } = require('../src/hedge.js');

const UNO = { side: 'exporta', amountUSD: 1000000, spotToday: 19.6, spotSettle: 17, premiumPct: 0.015 };
const near = (a, b) => Math.abs(a - b) < 1e-6;

test('exporter example: dollar falls to 17.00, client keeps 19.6M and Pay Mex keeps the premium', () => {
  const r = fxInsurance(UNO);
  assert.ok(near(r.expectedMXN, 19600000));
  assert.ok(near(r.premiumMXN, 294000));
  assert.ok(near(r.spotMXN, 17000000));
  assert.ok(near(r.marketLossMXN, 2600000));
  assert.ok(near(r.hedgePnlMXN, 2600000));
  assert.ok(near(r.payoutMXN, 2600000));
  assert.ok(near(r.clientNetMXN, 19600000));
  assert.ok(near(r.payMexResultMXN, 294000));
});

test('exporter: dollar rises, no payout and the short loses money for Pay Mex', () => {
  const r = fxInsurance({ ...UNO, spotSettle: 20.5 });
  assert.equal(r.payoutMXN, 0);
  assert.ok(near(r.clientNetMXN, 20500000));
  assert.ok(near(r.hedgePnlMXN, -900000));
  assert.ok(near(r.payMexResultMXN, 294000 - 900000));
});

test('importer: dollar rises, insurance pays the extra cost', () => {
  const r = fxInsurance({ ...UNO, side: 'importa', spotSettle: 21 });
  assert.ok(near(r.spotMXN, 21000000));
  assert.ok(near(r.marketLossMXN, 1400000));
  assert.ok(near(r.payoutMXN, 1400000));
  assert.ok(near(r.clientNetMXN, 19600000));
  assert.ok(near(r.payMexResultMXN, 294000));
});

test('importer: dollar falls, client pays less and gets no payout', () => {
  const r = fxInsurance({ ...UNO, side: 'importa' });
  assert.equal(r.payoutMXN, 0);
  assert.ok(near(r.clientNetMXN, 17000000));
});

test('fxInsurance rejects invalid inputs', () => {
  assert.throws(() => fxInsurance({ ...UNO, amountUSD: 0 }), RangeError);
  assert.throws(() => fxInsurance({ ...UNO, spotToday: -1 }), RangeError);
  assert.throws(() => fxInsurance({ ...UNO, spotSettle: 0 }), RangeError);
  assert.throws(() => fxInsurance({ ...UNO, premiumPct: 1 }), RangeError);
  assert.throws(() => fxInsurance({ ...UNO, side: 'otro' }), RangeError);
});
