// node --test scripts/middle-math.test.cjs
require('tsx/cjs');
const test = require('node:test');
const assert = require('node:assert/strict');
const {
  A,
  B,
  centers,
  dist,
  dot,
  equalC,
  goal,
  plane,
  project,
  ramp,
  sub,
} = require('../src/components/concepts/illustrations/mid/geometry.ts');
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-8, a + ' != ' + b);
test('goal angle, maximum and undefined post', () => {
  const { t, r } = goal(12);
  assert.equal(t, 12);
  for (const y of [9, 16]) close(dist([0, y], [t, r]), r);
  for (const [x, d] of [
    [0, '0.00'],
    [6, '13.13'],
    [12, '16.26'],
    [24, '13.13'],
  ]) {
    const g = goal(x);
    assert.equal(g.degrees.toFixed(2), d);
    assert.equal(g.maximum, x === 12);
  }
  assert.equal(goal(0, 0, 16).degrees, null);
});
test('triangle presets and degeneracy threshold', () => {
  const t = centers([1, 3]);
  close(dist(t.O, [2.5, 5 / 6]), 0);
  close(dist(t.G, [2, 1]), 0);
  close(dist(t.H, [1, 4 / 3]), 0);
  const right = centers([1, 2]);
  assert.equal(right.right, 2);
  close(dist(right.O, [2.5, 0]), 0);
  close(dist(right.H, [1, 2]), 0);
  close(dist(centers([1, 1]).O, [2.5, -1.5]), 0);
  assert.ok(centers(equalC).equilateral);
  for (const c of [A, B, [1, 0], [1, 0.00499]]) assert.equal(centers(c), null);
  assert.ok(centers([1, 0.005]));
});
test('projection and circle invariants for both orientations', () => {
  const map = plane(260, 215, 54);
  for (const c of [
    [1, 3],
    [1, 1],
    [1, 2],
    equalC,
    [-1, 3],
    [1, -1.5],
    [6, -1.7],
  ]) {
    const t = centers(c);
    for (const [i, [a, b]] of t.sides.entries()) {
      const v = t.vertices[i];
      close(dist(t.O, v), dist(t.O, A));
      close(dot(sub(t.H, v), sub(a, b)), 0);
      for (const p of [t.I, ...t.ex]) {
        const foot = project(p, a, b);
        close(dist(p, foot), dist(p, project(p, A, B)));
        close(dist(map(foot), project(map(p), map(a), map(b))), 0);
      }
    }
  }
});
test('integer ramp checks', () => {
  for (const y of [29, 30, 31]) {
    const r = ramp(360, y);
    assert.equal(r.within, y <= 30);
    assert.equal(r.boundary, y === 30);
  }
  const edge = ramp(360, 30);
  assert.equal(edge.degrees.toFixed(2), '4.76');
  assert.equal((100 * edge.m).toFixed(2), '8.33');
});
