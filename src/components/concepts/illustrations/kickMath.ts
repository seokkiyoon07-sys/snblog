// Positive x goes to the shooter's right, d towards goal, y up. SI units.
export type Aim = -1 | 0 | 1;
export type Shot = {
  aim: Aim;
  slope: number;
  speed: number;
  spin: number;
  classic: boolean;
};
export const initialShot: Shot = {
  aim: 1,
  slope: 48,
  speed: 70,
  spin: 2,
  classic: false,
};
export const wallX = 9.15,
  goalX = 20,
  wallTop = 2.2,
  bar = 2.44,
  halfGoal = 3.66,
  radius = 0.11;
export const minSlope = 100 * (wallTop / wallX + 0.02 * wallX);
export const maxSlope = 100 * (bar / goalX + 0.02 * goalX);
export const height = (d: number, slope: number) =>
  d * (slope / 100 - 0.02 * d);
const gravity = 9.81,
  dt = 1 / 240,
  post = 0.06;
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
export const wallCenter = (aim: Aim) => (aim === 0 ? 0.85 : aim * 1.12);
export const resultNames = {
  wall: '벽에 막혔어요',
  post: '골포스트!',
  bar: '크로스바!',
  wide: '골문 옆으로',
  high: '골대 위로',
  save: '골키퍼 선방',
  goal: '골인!',
};
type Outcome = keyof typeof resultNames;
export type Point = { x: number; y: number; d: number; t: number };
type Motion = Point & { vx: number; vy: number; vd: number };
function launch(shot: Shot): Motion {
  const side = ((shot.classic ? 3.04 : 2.28) * shot.aim) / goalX;
  const b = shot.slope / 100;
  const vd = shot.classic
    ? Math.sqrt(gravity / 0.04)
    : shot.speed / 3.6 / Math.hypot(1, b, side);
  return {
    x: 0,
    y: shot.classic ? 0 : radius,
    d: 0,
    t: 0,
    vx: side * vd,
    vy: b * vd,
    vd,
  };
}

// These are game coefficients, not a calibration for a particular ball.
// Quadratic drag, a decaying sideways Magnus term perpendicular to velocity,
// and constant gravity. Integrate at 240 Hz, independent of display cadence.
function advance(p: Motion, shot: Shot, collision = false) {
  const drag = shot.classic ? 0 : 0.012 * Math.hypot(p.vx, p.vy, p.vd);
  const spin = shot.classic ? 0 : 0.037 * shot.spin * Math.exp(-0.23 * p.t);
  const ax = -drag * p.vx + spin * p.vd,
    ay = -gravity - drag * p.vy,
    ad = -drag * p.vd - spin * p.vx;
  p.x += dt * (p.vx + 0.5 * dt * ax);
  p.y += dt * (p.vy + 0.5 * dt * ay);
  p.d += dt * (p.vd + 0.5 * dt * ad);
  p.vx += dt * ax;
  p.vy += dt * ay;
  p.vd += dt * ad;
  p.t += dt;
  if ((collision || !shot.classic) && p.y < radius) {
    p.y = radius;
    p.vy = p.vy < -0.42 ? -p.vy * 0.48 : 0;
    const friction = p.vy > 0 ? 0.82 : 0.9997;
    p.vd *= friction;
    p.vx *= friction;
  }
}
function mix(a: Point, b: Point, k: number): Point {
  return {
    x: a.x + (b.x - a.x) * k,
    y: a.y + (b.y - a.y) * k,
    d: a.d + (b.d - a.d) * k,
    t: a.t + (b.t - a.t) * k,
  };
}
export function sample(frames: Point[], time: number) {
  const i = clamp(Math.floor(time / dt), 0, frames.length - 1);
  return mix(
    frames[i],
    frames[Math.min(i + 1, frames.length - 1)],
    clamp(time / dt - i, 0, 1)
  );
}
function crossing(frames: Point[], d: number) {
  const i = frames.findIndex(p => p.d >= d);
  if (i < 0) return frames[frames.length - 1];
  if (!i) return frames[0];
  return mix(
    frames[i - 1],
    frames[i],
    (d - frames[i - 1].d) / (frames[i].d - frames[i - 1].d)
  );
}
export function flight(shot: Shot) {
  const p = launch(shot);
  const path = [{ ...p }];
  while (p.d < goalX + 0.35 && p.t < 5) {
    advance(p, shot);
    path.push({ ...p });
  }
  return { path, wall: crossing(path, wallX), goal: crossing(path, goalX) };
}

// Invert the same flight model for touchscreen aiming. Speeds and spin stay fixed.
export function aimAt(shot: Shot, x: number, y: number): Shot {
  const offset = shot.classic ? 0 : flight({ ...shot, aim: 0 }).goal.x;
  const aim = x - offset < -1.15 ? -1 : x - offset > 1.15 ? 1 : 0;
  const target = { ...shot, aim } as Shot;
  let lo = shot.classic ? 40 : 20,
    hi = shot.classic ? 58 : 60;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (flight({ ...target, slope: mid }).goal.y < y) lo = mid + 1;
    else hi = mid;
  }
  target.slope = lo;
  return target;
}

export function simulate(shot: Shot) {
  const { path, wall, goal } = flight(shot);
  const r = shot.classic ? 0 : radius;
  const covered = Math.abs(wall.x - wallCenter(shot.aim)) <= 1.31 + r;
  const cleared = !covered || wall.y > wallTop + r;
  const inside =
    Math.abs(goal.x) < halfGoal - r && goal.y < bar - r && goal.y > 0;
  const side = Math.sign(goal.x) || 1;
  const keeperStart = -0.65 * (shot.aim || 1);
  const direction = Math.sign(goal.x - keeperStart) || side;
  const reach = shot.classic
    ? 2.38
    : clamp(0.78 + (goal.t - 0.3) * 1.7, 1.25, 2.86);
  const stretch = Math.min(reach, Math.abs(goal.x - keeperStart));
  const keeperY = clamp(goal.y, 0.35, 2.16);
  const save = shot.classic
    ? shot.aim === 0
    : Math.hypot(goal.x - keeperStart, 1.1 * (goal.y - 1.14)) < reach + 0.1;
  let outcome: Outcome = 'goal';
  let impact = path.length - 1;
  let normal: { x: number; y: number; d: number } | undefined;
  for (let i = 1; i < path.length; i++) {
    const p = path[i];
    if (!cleared && p.d >= wallX - r) {
      outcome = 'wall';
      impact = i;
      break;
    }
    if (save && inside && p.d >= goalX - 0.36) {
      outcome = 'save';
      impact = i;
      break;
    }
    if (!shot.classic && Math.abs(p.d - goalX) <= post + radius) {
      const x = Math.abs(p.x) - halfGoal - post,
        y = p.y - bar - post,
        z = p.d - goalX;
      if (Math.hypot(x, z) <= post + radius && y <= 0) {
        outcome = 'post';
        impact = i;
        normal = { x: Math.sign(p.x) * x, y: 0, d: z };
        break;
      }
      if (Math.hypot(y, z) <= post + radius && x <= 0) {
        outcome = 'bar';
        impact = i;
        normal = { x: 0, y, d: z };
        break;
      }
    }
    if (p.d >= goalX + r) {
      outcome = inside
        ? 'goal'
        : Math.abs(goal.x) >= halfGoal - r
          ? 'wide'
          : 'high';
      impact = i;
      break;
    }
  }
  const contact = { ...path[impact] };
  const frames = path.slice(0, impact + 1);
  const p = { ...contact };
  if (normal) {
    const n = normal;
    const v =
      (1.62 * (p.vx * n.x + p.vy * n.y + p.vd * n.d)) /
      (n.x * n.x + n.y * n.y + n.d * n.d);
    p.vx -= v * n.x;
    p.vy -= v * n.y;
    p.vd -= v * n.d;
    p.vx *= 0.72;
    p.vy *= 0.72;
    p.vd *= 0.72;
  } else if (outcome === 'wall' || outcome === 'save') {
    p.vd *= -0.32;
    p.vx = outcome === 'save' ? direction * 5 : -p.vx * 0.6;
    p.vy = outcome === 'save' ? 2.2 : -1;
  }
  let netHit: Point | undefined;
  let scored = outcome === 'goal';
  while (p.t < contact.t + 0.96) {
    const beforeLine = p.d < goalX + radius;
    advance(p, shot, true);
    // A glancing strike can still deflect in. Count the whole ball crossing.
    if (
      normal &&
      beforeLine &&
      p.d >= goalX + radius &&
      Math.abs(p.x) < halfGoal - radius &&
      p.y < bar - radius
    ) {
      scored = true;
    }
    if (scored) {
      if (!netHit && p.d >= goalX + 1.43) netHit = { ...p };
      if (netHit) {
        const deflection = p.d - goalX - 1.43;
        if (deflection > 0) p.vd -= dt * (460 * deflection + 24 * p.vd);
        p.vx *= 0.985;
        p.vy *= 0.996;
      }
      if (Math.abs(p.x) > halfGoal - radius) {
        p.x = Math.sign(p.x) * (halfGoal - radius);
        p.vx *= -0.24;
      }
      if (p.y > bar - radius) {
        p.y = bar - radius;
        p.vy = -Math.abs(p.vy) * 0.4;
      }
    }
    frames.push({ ...p });
  }
  return {
    shot,
    frames,
    path,
    wall,
    goal,
    inside,
    cleared,
    covered,
    contact,
    netHit,
    outcome,
    scored,
    result:
      scored && normal
        ? (outcome === 'post' ? '골포스트' : '크로스바') + ' 맞고 골인!'
        : resultNames[outcome],
    duration: frames[frames.length - 1].t,
    keeper: { start: keeperStart, direction, stretch, y: keeperY },
    speed: Math.hypot(path[0].vx, path[0].vy, path[0].vd) * 3.6,
  };
}
export type Simulation = ReturnType<typeof simulate>;
