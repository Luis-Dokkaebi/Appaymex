'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { PROFILES, PAINS, CLUSTERS } = require('../src/clientes-data.js');

test('there are three client profiles with unique ids', () => {
  assert.equal(PROFILES.length, 3);
  assert.equal(new Set(PROFILES.map((p) => p.id)).size, 3);
});

test('there are four pains in the diagnosis', () => {
  assert.equal(PAINS.length, 4);
});

test('five clusters hold agents 1 to 33 in order, each once', () => {
  assert.equal(CLUSTERS.length, 5);
  const ids = CLUSTERS.flatMap((c) => c.agents.map((a) => a.n));
  assert.deepEqual(ids, Array.from({ length: 33 }, (_, i) => i + 1));
});
