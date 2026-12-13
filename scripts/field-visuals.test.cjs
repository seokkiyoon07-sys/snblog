// node --test scripts/field-visuals.test.cjs
require('tsx/cjs');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const base = '../src/components/concepts/illustrations/field/';
const { access, dayLabel, overshoot, buffet, orbitPath } = require(
  base + 'models.ts'
);
const { fieldPlates } = require(base + 'index.ts');
test('both reading slots are registered for every integrated science and social studies unit', () => {
  const dir = path.resolve(__dirname, '../data/concepts');
  const files = fs
    .readdirSync(dir)
    .filter(n => /^s(ci|oc)[12]-.*\.json$/.test(n));
  assert.equal(files.length, 22);
  assert.deepEqual(
    Object.keys(fieldPlates).sort(),
    files.map(n => n.slice(0, -5)).sort()
  );
  for (const file of files) {
    const unit = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
    assert.ok(unit.creative_spark?.title && unit.math_history?.title);
    assert.deepEqual(Object.keys(fieldPlates[unit.slug]).sort(), [
      'history',
      'spark',
    ]);
  }
});
test('opening the south bridge shortens the hospital route but cannot change direct distance', () => {
  const closed = access(26, false),
    open = access(26, true);
  assert.equal(closed.cost[28], 24);
  assert.equal(open.cost[28], 6);
  assert.equal(closed.points[28].d, open.points[28].d);
  for (const home of [26, 9, 30]) {
    const a = access(home, false),
      b = access(home, true);
    assert.ok(a.cost.every((n, i) => n >= b.cost[i] && Number.isFinite(n)));
  }
});
test('the last plate and resource budget use only relevant inputs', () => {
  assert.equal(buffet(0, 1000), 6000);
  assert.equal(buffet(1, 3000), 0);
  assert.ok(buffet(2, 0) < 0);
  assert.equal(dayLabel(overshoot(1, 1)), '연내 초과 없음');
  assert.equal(dayLabel(overshoot(1, 365 / 205)), '7월 24일');
  assert.equal(dayLabel(overshoot(1, 365 / 99)), '4월 9일');
});
test('circular orbit holds radius and slower satellite can reach the surface', () => {
  const orbit = orbitPath(1);
  assert.equal(orbit.length, 241);
  assert.ok(
    orbit.every(([x, y]) => Math.abs(Math.hypot(x - 350, y - 130) - 86) < 1e-7)
  );
  assert.ok(orbitPath(0.6).length < 120);
});
test('source series, map layers and local archives have expected coverage', () => {
  const carbon = require(base + 'carbon.json'),
    soho = require(base + 'soho.json'),
    world = require(base + 'world.json');
  assert.equal(carbon.length, 814);
  assert.equal(carbon[0], 315.71);
  assert.ok(carbon.every(ppm => ppm > 300 && ppm < 450));
  assert.equal(soho.pumps.length, 13);
  assert.equal(soho.deaths.length, 578);
  assert.deepEqual(new Set(world.map(c => c.id)).size, world.length);
  assert.equal(world.find(c => c.id === 'KOR').happy, 6.058);
  for (const file of [
    'apollo.mp4',
    'apollo.jpg',
    'finches.webp',
    'photo51.webp',
    'snow.webp',
  ]) {
    assert.ok(
      fs.statSync(
        path.resolve(__dirname, '../public/images/problems/field', file)
      ).size > 10000
    );
  }
});
