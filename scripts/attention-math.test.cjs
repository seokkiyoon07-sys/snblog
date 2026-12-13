// node --test scripts/attention-math.test.cjs
require('tsx/cjs');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  sentence,
  attention,
} = require('../src/components/concepts/illustrations/attentionMath.ts');
const near = (x, y) => assert.ok(Math.abs(x - y) < 1e-12, x + ' != ' + y);
test('Q times transposed K, scaling and causal softmax', () => {
  const { scores, weights, outputs } = attention(sentence(false), true);
  assert.deepEqual(scores[3], [1, 5, 2, 1, 3]);
  const e = x => Math.exp(x / Math.sqrt(2));
  near(weights[3][1], e(5) / (2 * e(1) + e(5) + e(2)));
  near(
    outputs[3][0],
    weights[3][1] + 0.2 * weights[3][2] + 0.5 * weights[3][3]
  );
  assert.deepEqual(weights[0], [1, 0, 0, 0, 0]);
});
test('same attention weights, different values for the two senses of 배', () => {
  const fruit = attention(sentence(false), true),
    ship = attention(sentence(true), true);
  assert.deepEqual(fruit.weights[3], ship.weights[3]);
  near(fruit.outputs[3][0], ship.outputs[3][1]);
  near(fruit.outputs[3][1], ship.outputs[3][0]);
  near(fruit.outputs[3][0] - ship.outputs[3][0], fruit.weights[3][1]);
});
test('all query edits and both mask states keep each row normalized', () => {
  for (const port of [false, true])
    for (const mask of [false, true])
      for (let i = 0; i < 5; i++)
        for (let q = -2; q <= 4; q++) {
          const tokens = sentence(port);
          tokens[i].q[0] = q;
          const { weights, outputs } = attention(tokens, mask);
          near(
            weights[i].reduce((sum, x) => sum + x, 0),
            1
          );
          weights[i].forEach((x, j) =>
            assert.ok(mask && j > i ? x === 0 : x > 0)
          );
          assert.ok(outputs[i].every(x => x >= 0 && x <= 1));
        }
});
