// node --test scripts/free-kick.test.cjs
require('tsx/cjs');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  initialShot,
  simulate,
  sample,
  radius,
  wallX,
  goalX,
  height,
} = require('../src/components/concepts/illustrations/kickMath.ts');

const kick = (changes = {}) => simulate({ ...initialShot, ...changes });
const near = (a, b) => assert.ok(Math.abs(a - b) < 0.0001, a + ' != ' + b);

test('textbook mode reproduces the quadratic and its discrete scoring interval', () => {
  for (let slope = 40; slope <= 58; slope++) {
    const s = kick({ classic: true, slope });
    near(s.wall.y, height(wallX, slope));
    near(s.goal.y, height(goalX, slope));
    assert.equal(s.scored, slope >= 43 && slope <= 52);
  }
});

test('launch speed, drag, spin and lateral symmetry', () => {
  const s = kick();
  near(s.speed, initialShot.speed);
  assert.ok(s.goal.t > goalX / s.path[0].vd);
  assert.ok(kick({ speed: 94 }).goal.t < s.goal.t);
  assert.ok(s.goal.x > kick({ spin: 0 }).goal.x);
  const mirror = kick({ aim: -1, spin: -initialShot.spin });
  near(mirror.goal.x, -s.goal.x);
  near(mirror.goal.y, s.goal.y);
  near(mirror.goal.t, s.goal.t);
});

test('deflections count only when the entire ball goes in, and the net slows it down', () => {
  for (const [shot, outcome, scored] of [
    [{}, 'goal', true],
    [{ spin: 3 }, 'post', true],
    [{ spin: 3.5 }, 'post', false],
    [{ spin: 4 }, 'wide', false],
    [{ slope: 51 }, 'bar', true],
    [{ slope: 52 }, 'bar', false],
    [{ aim: 0 }, 'save', false],
    [{ slope: 20 }, 'wall', false],
    [{ slope: 60 }, 'high', false],
  ]) {
    const s = kick(shot);
    assert.equal(s.outcome, outcome);
    assert.equal(s.scored, scored);
    assert.ok(
      s.frames.every(
        p => p.y >= radius && Object.values(p).every(Number.isFinite)
      )
    );
    if (scored) assert.ok(s.frames.some(p => p.d >= goalX + radius));
    else assert.equal(s.netHit, undefined);
  }
  const s = kick();
  assert.ok(s.netHit.t > s.contact.t);
  assert.ok(s.frames.some(p => p.t > s.netHit.t && p.vd < 0));
  assert.ok(s.frames.at(-1).d > goalX);
});

test('render samples share a fixed 240 Hz timeline, including the last frame', () => {
  const { frames, duration } = kick();
  near(frames[1].t, 1 / 240);
  for (const fps of [30, 60, 120]) {
    for (let i = 0; i / fps < duration; i++) {
      const p = sample(frames, i / fps);
      const expected = frames[i * (240 / fps)];
      for (const key of ['x', 'y', 'd', 't']) near(p[key], expected[key]);
    }
  }
  near(sample(frames, duration + 1).d, frames.at(-1).d);
});

const { Bone, Vector3 } = require('three');
const {
  strikePose,
  upper,
  flightTime,
  contactTime,
  runUp,
  replayClock,
} = require('../src/components/concepts/illustrations/strike.ts');

test('the support foot stays planted and the boot reaches the ball at first touch', () => {
  const pelvis = new Bone();
  const legs = [-1, 1].map(side => {
    const hip = new Bone(),
      knee = new Bone(),
      foot = new Bone();
    hip.position.set(side * 0.108, -0.014, 0);
    knee.position.y = -0.421;
    foot.position.y = -0.414;
    pelvis.add(hip);
    hip.add(knee);
    knee.add(foot);
    return { hip, knee, foot, side };
  });
  const ball = new Vector3(0, radius, 0);
  for (const speed of [58, 70, 94]) {
    let plant;
    for (const ms of [-140, -80, -32, -16, -8, -2, 0, 12, 50, 100]) {
      const { origin, yaw } = strikePose(ms / 1000, speed, legs);
      pelvis.position.copy(origin);
      pelvis.rotation.y = yaw;
      pelvis.updateMatrixWorld(true);
      const left = legs[0].foot.getWorldPosition(new Vector3());
      plant ??= left;
      near(left.distanceTo(plant), 0);
      if (ms > 0) continue;
      let distance = Infinity;
      for (const [z, w, lo, hi] of upper) {
        for (let i = 0; i < 24; i++) {
          const angle = (Math.PI * i) / 12;
          const vertex = new Vector3(
            w * Math.cos(angle),
            (lo + hi + (hi - lo) * Math.sin(angle)) / 2,
            -z
          );
          vertex.applyMatrix4(legs[1].foot.matrixWorld);
          assert.ok(vertex.y >= 0);
          distance = Math.min(distance, ball.distanceTo(vertex));
        }
      }
      if (ms < 0) assert.ok(distance > radius);
      else assert.ok(Math.abs(distance - radius) < 0.001);
    }
  }
});

test('live and slow motion use the same instant for the kick and launch', () => {
  near(replayClock(runUp + 0.21), runUp);
  near(replayClock(runUp + 0.21 + 0.04), runUp + 0.01);
  near(replayClock(runUp + 0.42 + 0.15), runUp + 0.15);
  near(flightTime(-0.001), 0);
  near(flightTime(0), 0);
  near(flightTime(contactTime), contactTime / 2);
  near(flightTime(contactTime / 2), contactTime / 8);
  near(flightTime(1 + contactTime / 2), 1);
});
