import * as T from 'three';
import { group, box, bead, solid, type Point } from './powerParts';
import { maxRpm, tau, type Frame } from './powerModel';

const steel = 0x6686a2,
  silver = 0xc5e3ed,
  water = 0x119feb,
  fire = 0xff621b;
type Motion = (time: number, level: number, flow: number) => void;

function glass(
  mesh: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>,
  opacity = 0.28
) {
  Object.assign(mesh.material, {
    transparent: true,
    opacity,
    depthWrite: false,
  });
  return mesh;
}
function cylinder(g: T.Group, p: Point, r: number, h: number, color: number) {
  return solid(g, new T.CylinderGeometry(r, r, h, 32), color, p);
}

// Animate markers along a fixed pipe or stream. Supply is independent of
// the sign chosen for the electrical experiment.
function stream(
  g: T.Group,
  path: Point[],
  radius: number,
  color: number,
  core: number,
  count: number
) {
  const curve = new T.CatmullRomCurve3(path.map(p => new T.Vector3(...p)));
  const tube = glass(
    solid(g, new T.TubeGeometry(curve, 64, radius, 12), color, [0, 0, 0]),
    0.52
  );
  const dots = Array.from({ length: count }, () =>
    bead(g, core, radius * 0.64)
  );
  const axis = new T.Vector3(0, 0, 1),
    tangent = new T.Vector3();
  return (flow: number, level: number) => {
    tube.material.opacity = level > 0 ? 0.44 : 0.19;
    dots.forEach((d, i) => {
      d.visible = level > 0;
      if (!d.visible) return;
      const t = (i / count + flow / curve.getLength()) % 1;
      curve.getPointAt(t, d.position);
      curve.getTangentAt(t, tangent);
      d.quaternion.setFromUnitVectors(axis, tangent);
      d.scale.set(0.5 + level * 0.5, 0.5 + level * 0.5, 0.75 + level * 0.95);
    });
  };
}

function boiler(g: T.Group, x: number, r: number) {
  const tank = group(g, x, 0.93);
  glass(cylinder(tank, [0, 0, 0], r, 1.65, 0x99ecff), 0.19);
  glass(cylinder(tank, [0, -0.33, 0], r * 0.97, 0.9, water), 0.65);
  for (const y of [-0.86, 0.86])
    cylinder(tank, [0, y, 0], r * 1.04, 0.14, silver);
  cylinder(tank, [0, 0.98, 0], 0.22, 0.18, steel);
  const bubbles = Array.from({ length: 18 }, (_, i) =>
    bead(tank, 0xe0fdff, 0.04 + (i % 4) * 0.012)
  );
  const steam = stream(
    g,
    [
      [x, 1.92, 0],
      [x, 2.18, 0],
      [x + 0.32, 2.29, 0],
      [2.03, 2.29, 0],
      [2.32, 2.08, 0],
      [2.33, 0.84, 0],
      [2.51, 0.56, 0],
      [3.95, 0.56, 0],
    ],
    0.164,
    0x81d1ff,
    0xffffff,
    14
  );
  return (flow: number, level: number) => {
    steam(flow * 1.55, level);
    bubbles.forEach((b, i) => {
      b.visible = i < level * bubbles.length;
      const t = (flow * 0.7 + i * 0.39) % 1;
      b.position.set(
        r * 0.72 * Math.sin(i * 5 + 0.18 * Math.sin(t * 8)),
        t * 1.42 - 0.7,
        r * 0.59 * Math.cos(i * 2.87)
      );
      b.scale.setScalar(0.65 + t);
    });
  };
}

function combustion(parent: T.Group): Motion {
  const drum = boiler(parent, -0.74, 1.23);
  box(parent, steel, [-0.74, -1.91, 0], [2.82, 0.3, 2.45]);
  box(parent, 0x552633, [-0.74, -0.94, -0.95], [2.75, 1.9, 0.2]);
  for (const x of [-2.03, 0.55]) {
    box(parent, 0x884034, [x, -0.93, -0.25], [0.19, 1.88, 1.61]);
    for (let i = 0; i < 6; i++)
      box(parent, 0xc5643b, [x, -1.66 + i * 0.29, 0.61], [0.26, 0.24, 0.14]);
  }
  // Conveyor and coal enter the open front of the furnace.
  box(parent, steel, [-2.16, -1.6, 1], [2.15, 0.18, 0.69]);
  const coal = Array.from({ length: 6 }, () =>
    solid(parent, new T.DodecahedronGeometry(0.18), 0x192137, [0, 0, 1])
  );
  const flames = Array.from({ length: 17 }, (_, i) => {
    const flame = solid(
      parent,
      new T.ConeGeometry(0.22, 1, 10),
      i % 2 ? fire : 0xffc32f,
      [0, 0, 0]
    );
    flame.material.emissive.setHex(i % 2 ? 0xff3800 : 0xffbd0d);
    return flame;
  });
  const light = new T.PointLight(0xff7100, 3, 4);
  light.position.set(-0.8, -0.85, 0.34);
  parent.add(light);
  return (time, level, flow) => {
    drum(flow, level);
    coal.forEach((c, i) => {
      c.position.x = -3.12 + ((i / 6 + flow * 0.25) % 1) * 2.26;
      c.position.y = -1.38;
      c.rotation.z = i - flow;
    });
    light.intensity = level * (7 + Math.sin(time * 12));
    flames.forEach((f, i) => {
      f.visible = level > 0;
      const h =
        (0.48 + 1.16 * level) *
        (0.8 +
          0.22 * Math.sin(time * 9 + i * 23) +
          0.12 * Math.cos(time * 14 - i));
      f.scale.set(0.7 + 0.55 * level, h, 1);
      f.rotation.z = 0.17 * Math.sin(time * 6 + i);
      f.position.set(
        -1.78 + (i % 6) * 0.41,
        -1.7 + h / 2,
        0.82 - Math.floor(i / 6) * 0.46
      );
    });
  };
}

// A pressurized-water plant: separate primary coolant and steam paths.
function fission(parent: T.Group): Motion {
  const vessel = group(parent, -1.76, -0.22);
  glass(cylinder(vessel, [0, 0, 0], 1.04, 3.1, 0x42abda), 0.23);
  for (const y of [-1.55, 1.55]) {
    cylinder(vessel, [0, y, 0], 1.13, 0.19, steel);
    solid(vessel, new T.SphereGeometry(1, 32, 16), silver, [0, y, 0]).scale.y =
      0.39;
  }
  const fuel = Array.from({ length: 7 }, (_, i) => {
    const a = (tau * i) / 7;
    const rod = cylinder(
      vessel,
      [0.7 * Math.sin(a), -0.37, 0.7 * Math.cos(a)],
      0.107,
      1.85,
      0xfa7940
    );
    rod.material.emissive.setHex(0xff4d0b);
    return rod;
  });
  const drum = boiler(parent, 1.03, 0.68);
  const coolant = stream(
    parent,
    [
      [-1.76, 0.8, 0],
      [-1.1, 1.02, 0],
      [0.55, 1.02, 0],
      [1.34, 0.78, 0],
      [0.71, 0.59, 0],
      [1.33, 0.29, 0],
      [1, -0.93, 0],
      [0.75, -1.31, 0],
      [-1.55, -1.31, 0],
      [-1.76, 0.8, 0],
    ],
    0.116,
    0xe07239,
    0xffb161,
    22
  );
  const heat = new T.PointLight(0xff7133, 2, 3);
  heat.position.set(0, 0, 0);
  vessel.add(heat);
  const split = group(vessel, 0, 0.84, 0.86);
  const fragments = [-1, 1].map(side => {
    const part = group(split);
    for (let i = 0; i < 7; i++) {
      const ball = bead(part, i % 2 ? 0xff9249 : 0xffdb79, 0.113);
      ball.position.set(
        0.114 * Math.cos(i * 2.4),
        0.145 * Math.sin(i * 2.4),
        0.08 * Math.cos(i * 1.3)
      );
    }
    return { part, side };
  });
  const incoming = bead(split, 0xffffff, 0.076);
  const pulse = bead(split, 0xffdf67, 0.32);
  Object.assign(pulse.material, { transparent: true, depthWrite: false });
  return (time, level, flow) => {
    drum(flow, level);
    coolant(flow * 1.5, level);
    heat.intensity = level * 5;
    fuel.forEach(
      (rod, i) =>
        (rod.material.emissiveIntensity =
          level * (1.5 + 0.45 * Math.sin(time * 3 + i)))
    );
    const t = (flow * 0.27) % 1;
    incoming.visible = level > 0 && t < 0.38;
    incoming.position.x = -0.92 + t * 2.35;
    const expansion = T.MathUtils.smoothstep(t, 0.38, 0.86);
    pulse.scale.setScalar(0.55 + expansion * 1.9);
    pulse.material.opacity = level > 0 && t > 0.38 ? (1 - expansion) * 0.78 : 0;
    fragments.forEach(({ part, side }) => {
      part.position.set(
        side * (0.106 + expansion * 0.58),
        side * expansion * 0.22,
        0
      );
      part.scale.setScalar(1 - T.MathUtils.smoothstep(t, 0.84, 1));
    });
  };
}

function hydro(g: T.Group): Motion {
  // Reservoir cross section. The penstock brings the water down to the paddles.
  box(g, 0x344957, [-1.62, -1.23, 0], [3.44, 1.72, 2.45]);
  glass(box(g, water, [-1.65, 0.74, 0], [3.33, 2.13, 2.35]), 0.8);
  box(g, 0x37cce7, [-1.65, 1.82, 0], [3.35, 0.06, 2.37]).material.roughness = 1;
  for (const z of [-1, 0, 1]) {
    const buttress = box(g, steel, [0.54, 0.02, z], [0.52, 4.37, 0.42]);
    buttress.rotation.z = 0.25;
  }
  box(g, silver, [0.16, 0.02, 0], [0.46, 4.33, 2.6]).rotation.z = 0.16;
  box(g, steel, [-0.16, 2.17, 0], [0.88, 0.22, 2.85]);
  box(g, 0x176d99, [2.56, -1.97, 0], [5.32, 0.38, 2.46]).material.roughness = 1;
  const gate = box(g, 0xffb23c, [-0.13, 0.88, 1.34], [0.59, 1, 0.14]);
  const pipe = stream(
    g,
    [
      [-2.86, 0.95, 1.22],
      [-0.36, 0.95, 1.22],
      [0.33, 0.84, 1.24],
      [1.5, -0.39, 1.24],
      [2.48, -0.62, 1.12],
      [3.41, -0.64, 1.06],
    ],
    0.241,
    0x136fb7,
    0x7defff,
    16
  );
  const foam = Array.from({ length: 30 }, (_, i) =>
    bead(g, i % 2 ? 0xa7f7ff : 0x36cfff, 0.065)
  );
  const ripples = Array.from({ length: 7 }, (_, i) =>
    box(
      g,
      0xa2f4ff,
      [-0.88 - (i % 3) * 0.82, 1.86, Math.sin(i * 7) * 0.95],
      [0.44, 0.02, 0.044]
    )
  );
  return (time, level, flow) => {
    gate.position.y = 0.95 + level * 0.92;
    pipe(flow * 2, level);
    ripples.forEach(
      (r, i) =>
        (r.position.x = -0.88 - (i % 3) * 0.82 + 0.25 * Math.sin(flow + i))
    );
    foam.forEach((p, i) => {
      p.visible = i < level * foam.length;
      const t = (flow * 0.75 + i * 0.32) % 1;
      p.position.set(
        3.22 + t * (1 + 0.5 * Math.cos(i * 21)),
        -0.62 - 0.33 * t - 0.83 * t * t,
        1.08 - 0.36 * t + 0.2 * Math.sin(i)
      );
      p.scale.y = 1 + t * 2;
    });
  };
}

function wind(g: T.Group): Motion {
  // A flexible windsock straightens as the wind rises.
  const mast = cylinder(g, [-2.62, -0.46, 0], 0.054, 3.48, silver);
  mast.material.metalness = 0.55;
  const sock = group(g, -2.6, 1.24);
  const panels = Array.from({ length: 6 }, (_, i) => {
    const slice = solid(
      sock,
      new T.CylinderGeometry(
        0.33 - i * 0.037,
        0.293 - i * 0.037,
        0.41,
        16,
        1,
        true
      ),
      i % 2 ? 0xf5f5e9 : 0xff5123,
      [i * 0.397, 0, 0]
    );
    slice.rotation.z = Math.PI / 2;
    slice.material.side = T.DoubleSide;
    return slice;
  });
  const tower = solid(
    g,
    new T.CylinderGeometry(0.1, 0.22, 2.35, 20),
    silver,
    [3.96, -1.19, 0]
  );
  tower.rotation.z = 0.03;
  box(g, silver, [3.93, -0.08, 0], [0.52, 0.45, 0.46]);
  box(g, 0x39826c, [0.64, -2.41, 0], [7.66, 0.18, 2.23]).material.roughness = 1;
  for (const [i, x] of [-2.66, -1.74, -1.09, 0.36, 1.3].entries()) {
    const tree = group(g, x, -2.34, -0.55);
    cylinder(tree, [0, 0.18, 0], 0.058, 0.35, 0x9e7651);
    for (let k = 0; k < 3; k++)
      solid(
        tree,
        new T.ConeGeometry(0.32 - 0.05 * k, 0.6, 9),
        [0x0e8368, 0x27ab86, 0x74d6a1][k],
        [0, 0.48 + 0.18 * k, 0]
      );
    tree.scale.setScalar(0.68 + 0.24 * (i % 3));
  }
  const streaks = Array.from({ length: 16 }, (_, i) => {
    const arrow = group(g);
    box(arrow, 0x90e4ff, [0, 0, 0], [0.68, 0.029, 0.035]);
    solid(
      arrow,
      new T.ConeGeometry(0.1, 0.2, 9),
      0xa6edff,
      [0.39, 0, 0]
    ).rotation.z = -Math.PI / 2;
    arrow.position.y = -1.34 + (i % 5) * 0.77;
    arrow.position.z = Math.sin(i * 8) * 0.8;
    return arrow;
  });
  return (time, level, flow) => {
    sock.rotation.z = -1.51 * (1 - Math.sqrt(level));
    panels.forEach(
      (p, i) => (p.position.y = i * 0.031 * level * Math.sin(time * 6 - i))
    );
    streaks.forEach((s, i) => {
      s.visible = i < level * streaks.length;
      s.position.x = -2.97 + ((flow * 0.42 + i * 0.382) % 1) * 6.42;
      s.scale.x = 0.63 + level * 0.55;
    });
  };
}

export function createPowerInputs(parent: T.Group) {
  function build(factory: (g: T.Group) => Motion) {
    const g = group(parent, -7);
    return { g, update: factory(g) };
  }
  const models = {
    thermal: build(combustion),
    nuclear: build(fission),
    hydro: build(hydro),
    wind: build(wind),
  };
  return (f: Frame) => {
    if (f.mode === 'solar' || f.mode === 'fuel') return;
    const model = models[f.mode];
    for (const entry of Object.values(models))
      entry.g.visible = entry === model;
    model.update(f.time, Math.abs(f.rpm) / maxRpm, f.flow);
  };
}
