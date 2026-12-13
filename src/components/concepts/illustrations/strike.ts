import { Bone, Matrix4, Quaternion, Vector3 } from 'three';

// Cross sections of the upper in ankle space [forward, half-width, bottom, top].
export const upper: [number, number, number, number][] = [
  [-0.076, 0.004, -0.032, -0.01],
  [-0.069, 0.035, -0.057, 0.015],
  [-0.04, 0.049, -0.069, 0.042],
  [0, 0.053, -0.071, 0.046],
  [0.04, 0.052, -0.068, 0.041],
  [0.077, 0.054, -0.065, 0.022],
  [0.112, 0.059, -0.064, 0.006],
  [0.15, 0.06, -0.063, -0.005],
  [0.182, 0.051, -0.06, -0.012],
  [0.205, 0.032, -0.055, -0.02],
  [0.216, 0.002, -0.043, -0.036],
];

export const runUp = 0.86;
export const contactTime = 0.01;

// On replay, stretch the 140 ms around impact fourfold relative to the
// rest of the replay. The flight and body still share one simulation clock.
export function replayClock(time: number) {
  const start = runUp - 0.07;
  return time - 0.75 * Math.min(0.56, Math.max(0, time - start));
}
// Start at first touch. The centre accelerates from rest through the boot contact.
export function flightTime(t: number) {
  if (t <= 0) return 0;
  return t < contactTime ? (t * t) / (2 * contactTime) : t - contactTime / 2;
}

// Interpolate in seconds. A repeated coordinate means a planted foot, with
// zero velocity at both ends. Limit the tangent at each change in direction.
type Key = [number, number, number, number, number, number];
function curve(keys: Key[]) {
  const tangent = keys.map((row, i) =>
    row.map((value, k) => {
      if (!i || i === keys.length - 1) return 0;
      const a = (value - keys[i - 1][k]) / (row[0] - keys[i - 1][0]);
      const b = (keys[i + 1][k] - value) / (keys[i + 1][0] - row[0]);
      return a * b > 0 ? (2 * a * b) / (a + b) : 0;
    })
  );
  return (time: number) => {
    const upperIndex = keys.findIndex(row => row[0] >= time);
    if (upperIndex < 0) return keys[keys.length - 1];
    if (!upperIndex) return keys[0];
    const i = upperIndex - 1,
      a = keys[i],
      b = keys[i + 1],
      h = b[0] - a[0];
    const f = (time - a[0]) / h;
    return a.map(
      (v, k) =>
        v +
        (b[k] - v) * f * f * (3 - 2 * f) +
        h * f * (1 - f) * ((1 - f) * tangent[i][k] - f * tangent[i + 1][k])
    );
  };
}

// Each row is [time, x, y, z, yaw, pitch]. World-space foot plants keep the
// sole still as the hips pass over it. +Z faces back towards the run-up.
const support = curve([
  [-0.86, -1.73, 0.084, 1.57, -0.52, 0],
  [-0.75, -1.73, 0.084, 1.57, -0.52, 0],
  [-0.61, -1.46, 0.246, 1.44, -0.57, -0.48],
  [-0.48, -1.2, 0.084, 1.035, -0.56, 0],
  [-0.39, -1.2, 0.084, 1.035, -0.56, 0],
  [-0.3, -0.99, 0.265, 0.97, -0.45, -0.7],
  [-0.212, -0.545, 0.218, 0.356, -0.27, 0.06],
  [-0.142, -0.315, 0.084, 0.065, -0.09, 0],
  [0.112, -0.315, 0.084, 0.065, -0.09, 0],
  [0.19, -0.315, 0.132, 0.04, -0.09, -0.29],
  [0.28, -0.305, 0.27, -0.02, -0.12, -0.79],
  [0.41, -0.28, 0.35, -0.215, -0.21, -0.87],
  [0.6, -0.285, 0.084, -0.91, -0.16, 0],
]);
const boot = curve([
  [-0.86, -1.405, 0.084, 1.71, -0.58, 0],
  [-0.64, -1.405, 0.084, 1.71, -0.58, 0],
  [-0.526, -1.2, 0.316, 1.55, -0.74, -0.84],
  [-0.38, -0.695, 0.113, 0.965, -0.66, -0.08],
  [-0.33, -0.631, 0.084, 0.797, -0.65, 0],
  [-0.285, -0.631, 0.084, 0.797, -0.65, 0],
  [-0.218, -0.516, 0.33, 0.945, -0.65, -1.02],
  [-0.149, -0.35, 0.685, 1.035, -0.57, -1.83],
  [-0.108, -0.223, 0.747, 0.964, -0.5, -1.88],
  [-0.068, -0.122, 0.477, 0.804, -0.54, -1.27],
  [-0.032, -0.074, 0.227, 0.582, -0.66, -0.79],
  [-0.012, -0.064, 0.162, 0.387, -0.755, -0.535],
  [0, -0.065, 0.159, 0.238, -0.78, -0.44],
  [0.006, -0.065, 0.166, 0.177, -0.78, -0.405],
  [0.012, -0.063, 0.179, 0.124, -0.77, -0.37],
  [0.05, -0.042, 0.317, -0.244, -0.57, -0.15],
  [0.112, -0.12, 0.705, -0.693, -0.26, 0.22],
  [0.176, -0.244, 0.96, -0.843, 0.055, 0.46],
  [0.25, -0.239, 0.74, -0.854, 0.145, 0.11],
  [0.328, -0.09, 0.34, -0.733, 0.06, -0.11],
  [0.407, 0.041, 0.084, -0.679, -0.05, 0],
  [0.68, 0.041, 0.084, -0.679, -0.05, 0],
]);
// Hip translation, pelvic rotation and counter-rotation of the shoulders.
const body = curve([
  [-0.86, -1.57, 0.922, 1.63, -0.5, -0.4],
  [-0.69, -1.4, 0.86, 1.5, -0.62, -0.25],
  [-0.54, -1.145, 0.925, 1.225, -0.72, -0.18],
  [-0.445, -0.992, 0.848, 1.065, -0.41, -0.81],
  [-0.35, -0.79, 0.892, 0.867, -0.26, -0.91],
  [-0.281, -0.635, 0.836, 0.723, -0.36, -0.6],
  [-0.193, -0.447, 0.923, 0.535, -0.64, -0.23],
  [-0.14, -0.337, 0.88, 0.398, -0.73, 0.06],
  [-0.078, -0.245, 0.817, 0.258, -0.57, 0.2],
  [0, -0.162, 0.836, 0.102, -0.095, -0.055],
  [0.095, -0.107, 0.872, -0.087, 0.54, -0.48],
  [0.18, -0.096, 0.89, -0.239, 0.82, -0.62],
  [0.305, -0.077, 0.93, -0.453, 0.585, -0.315],
  [0.415, -0.06, 0.84, -0.617, 0.235, -0.062],
  [0.62, -0.1, 0.905, -0.8, -0.175, -0.25],
  [0.83, -0.116, 0.91, -0.83, -0.105, -0.155],
]);

export type Leg = { hip: Bone; knee: Bone; foot: Bone; side: number };
const thigh = 0.421,
  shin = 0.414;
const up = new Vector3(0, 1, 0);
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));

// Two-bone inverse kinematics, keeping the knee in the forward bending plane.
function placeLeg(
  { hip, knee, foot, side }: Leg,
  target: number[],
  origin: Vector3,
  yaw: number
) {
  const [, x, y, z, heading, pitch] = target;
  const axis = new Vector3(x, y, z)
    .sub(origin)
    .applyAxisAngle(up, -yaw)
    .sub(hip.position);
  const length = Math.min(axis.length(), thigh + shin - 0.0001);
  axis.normalize();
  const hinge = new Vector3(1, 0, 0).applyAxisAngle(
    up,
    heading * 0.46 - yaw - side * 0.09
  );
  hinge.addScaledVector(axis, -axis.dot(hinge)).normalize();
  const angle = Math.acos(
    (thigh * thigh + length * length - shin * shin) / (2 * thigh * length)
  );
  const localY = axis.negate().applyAxisAngle(hinge, angle);
  hip.quaternion.setFromRotationMatrix(
    new Matrix4().makeBasis(
      hinge,
      localY,
      new Vector3().crossVectors(hinge, localY)
    )
  );
  knee.rotation.x = -Math.acos(
    (length * length - thigh * thigh - shin * shin) / (2 * thigh * shin)
  );
  const orientation = new Quaternion().setFromAxisAngle(up, heading - yaw);
  foot.quaternion
    .copy(hip.quaternion)
    .multiply(knee.quaternion)
    .invert()
    .multiply(orientation);
  foot.rotateX(pitch);
}

export function strikePose(t: number, speed: number, legs: Leg[]) {
  // A harder shot shortens the final knee extension, without changing the plant.
  const power = clamp((speed - 58) / 36);
  const phase =
    t * (1 + (power - 0.333) * 0.38 * (1 - ease((Math.abs(t) - 0.035) / 0.09)));
  const [, x, h, z, yaw, shoulders] = body(t);
  const left = support(t),
    right = boot(phase);
  const origin = new Vector3(x, h, z);
  for (const leg of legs) {
    const target = leg.side === 1 ? right : left;
    const joint = leg.hip.position.clone().applyAxisAngle(up, yaw).add(origin);
    const reachSq =
      (thigh + shin - 0.002) ** 2 -
      (joint.x - target[1]) ** 2 -
      (joint.z - target[3]) ** 2;
    if (reachSq > 0)
      origin.y = Math.min(
        origin.y,
        target[2] + Math.sqrt(reachSq) - leg.hip.position.y
      );
  }
  for (const leg of legs)
    placeLeg(leg, leg.side === 1 ? right : left, origin, yaw);
  return { origin, yaw, shoulders, left, right };
}
