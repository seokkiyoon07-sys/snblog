import * as T from 'three';
import { group, solid, axle, box, wire, bead, type Point } from './powerParts';
import { createPowerInputs } from './powerInputs';
import { sources, tau, voltage, type Frame } from './powerModel';

const mint = 0x72ffdd,
  gold = 0xffad45,
  brass = 0xde772b,
  navy = 0x223f60,
  steel = 0xa3bdd7;

function label(
  parent: T.Object3D,
  text: string,
  x: number,
  y: number,
  z: number
) {
  const element = document.createElement('canvas');
  element.width = 256;
  element.height = 128;
  const ctx = element.getContext('2d')!;
  ctx.font = 'bold 94px Arial';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'white';
  ctx.shadowColor = '#102439';
  ctx.shadowBlur = 6;
  ctx.fillText(text, 128, 98);
  const map = new T.CanvasTexture(element);
  map.colorSpace = T.SRGBColorSpace;
  const sign = new T.Sprite(new T.SpriteMaterial({ map, depthWrite: false }));
  sign.position.set(x, y, z);
  sign.scale.set(1.12, 0.56, 1);
  parent.add(sign);
}

function lamp(root: T.Group) {
  const g = group(root, 3.5, 0);
  const glass = solid(
    g,
    new T.SphereGeometry(0.66, 48, 30),
    0xffd887,
    [0, 0.38, 0]
  );
  Object.assign(glass.material, {
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
  });
  for (let i = 0; i < 4; i++)
    solid(
      g,
      new T.CylinderGeometry(0.32, 0.31, 0.105, 32),
      i === 3 ? brass : steel,
      [0, -0.27 - i * 0.13, 0]
    );
  const filament = wire(
    g,
    gold,
    [
      [-0.13, -0.25, 0],
      [-0.18, 0.36, 0],
      [-0.08, 0.48, 0],
      [0, 0.28, 0],
      [0.1, 0.48, 0],
      [0.19, 0.36, 0],
      [0.13, -0.25, 0],
    ],
    0.028
  );
  const spark = bead(g, 0xffed8c, 0.25);
  spark.position.y = 0.38;
  const light = new T.PointLight(0xffb342, 0, 4);
  light.position.set(0, 0.38, 0.48);
  g.add(light);
  const mat = filament.material;
  mat.emissive.setHex(0xffb30e);
  return (intensity: number) => {
    mat.emissiveIntensity = 2 * intensity;
    glass.material.emissive.setHex(0xffb735);
    glass.material.emissiveIntensity = intensity;
    glass.material.opacity = 0.21 + 0.38 * intensity;
    light.intensity = 6 * intensity;
    spark.visible = intensity > 0.01;
    spark.scale.setScalar(Math.sqrt(intensity));
  };
}

function generator(root: T.Group) {
  const plant = group(root);
  const assembly = group(plant);
  const blades = group(plant);
  const rotor = group(assembly);
  axle(blades, -2.83, 0.105, 2.56, steel);
  axle(rotor, 0.31, 0.105, 3.76, steel);
  for (const x of [-1.32, 1.32]) {
    axle(assembly, x, 0.28, 0.18, navy);
    axle(assembly, x, 0.19, 0.23, steel);
  }
  for (const [polarity, color] of [
    [1, 0xe84042],
    [-1, 0x2477ed],
  ]) {
    box(assembly, color, [0, polarity * 1.42, 0], [2.32, 0.56, 1.97], 0.09);
    box(assembly, steel, [0, polarity * 1.75, 0], [2.19, 0.12, 1.82]);
    label(assembly, polarity === 1 ? 'N' : 'S', 0, polarity * 1.42, 1.01);
  }
  // Fixed field and a rectangular winding rotating about the x axis.
  for (const x of [-0.68, 0, 0.68])
    for (const z of [-0.53, 0.53]) {
      const line = solid(
        assembly,
        new T.CylinderGeometry(0.012, 0.012, 2.25, 6),
        mint,
        [x, 0, z]
      );
      Object.assign(line.material, {
        transparent: true,
        opacity: 0.58,
        depthWrite: false,
      });
      const arrow = solid(assembly, new T.ConeGeometry(0.067, 0.17, 10), mint, [
        x,
        -0.46,
        z,
      ]);
      arrow.rotation.x = Math.PI;
      arrow.material.emissive.setHex(0x308675);
    }
  // Wind around the shaft continuously, leading each end to a slip ring.
  const turns = 5;
  const pitch = 0.072;
  for (let i = 0; i < turns; i++) {
    const x = 1.08 - i * pitch,
      z = 0.94 - i * pitch;
    const coil = wire(
      rotor,
      0xff912d,
      [
        [x, 0, 0.16],
        [x, 0, z],
        [-x, 0, z],
        [-x, 0, -z],
        [x, 0, -z],
        [x, 0, -0.16],
      ],
      0.033
    );
    coil.material.emissive.setHex(0x743509);
    if (i < turns - 1) {
      wire(
        rotor,
        brass,
        [
          [x, 0, -0.16],
          [x, 0.17, 0],
          [x - pitch, 0, 0.16],
        ],
        0.027
      );
    }
  }
  for (const sign of [-1, 1]) {
    const x = sign === 1 ? 1.64 : 2.04;
    axle(rotor, x, 0.235, 0.17, brass);
    wire(rotor, brass, [
      [sign === 1 ? 1.08 : 1.08 - (turns - 1) * pitch, 0, sign * 0.16],
      [1.15, -0.14, sign * 0.16],
      [x, 0, sign * 0.16],
      [x, 0, sign * 0.22],
    ]);
    box(assembly, steel, [x, -0.31, 0], [0.19, 0.21, 0.25]);
    const y = -1.05 - sign * 0.2;
    wire(
      assembly,
      sign === 1 ? 0xfd6746 : 0x53c7ff,
      [
        [x, -0.4, 0],
        [x, y, 0],
        [3.5 + sign * 0.17, y, 0],
        [3.5 + sign * 0.17, -0.62, 0],
      ],
      0.05
    );
  }
  const wind = group(blades, -3.55);
  for (let i = 0; i < 3; i++) {
    const blade = group(wind);
    blade.rotation.x = (tau * i) / 3;
    const shape = new T.Shape();
    shape.moveTo(0, 0.16);
    shape.lineTo(0.18, 0.58);
    shape.quadraticCurveTo(0.16, 1.2, -0.04, 1.83);
    shape.lineTo(-0.11, 1.72);
    shape.lineTo(-0.12, 0.51);
    shape.closePath();
    solid(
      blade,
      new T.ExtrudeGeometry(shape, {
        depth: 0.07,
        bevelThickness: 0.025,
        bevelSize: 0.02,
        bevelSegments: 2,
      }),
      0xe3f6ff,
      [0, 0, 0]
    ).rotation.y = 0.98;
  }
  axle(wind, 0, 0.29, 0.38, 0x2888ad);
  solid(
    wind,
    new T.ConeGeometry(0.29, 0.42, 32),
    0xdafeff,
    [-0.4, 0, 0]
  ).rotation.z = Math.PI / 2;
  const water = group(blades, -3.45);
  axle(water, 0, 1, 0.14, navy);
  for (const x of [-0.36, 0.36]) {
    const ring = solid(water, new T.TorusGeometry(1.21, 0.08, 8, 56), steel, [
      x,
      0,
      0,
    ]);
    ring.rotation.y = Math.PI / 2;
  }
  for (let i = 0; i < 12; i++) {
    const b = group(water);
    b.rotation.x = (i * tau) / 12;
    box(b, 0x42add4, [0, 1.06, 0], [0.77, 0.58, 0.22], 0.1).rotation.x = 0.34;
  }
  const steam = group(blades);
  for (let i = 0; i < 3; i++) {
    const stage = group(steam, -3.97 + i * 0.55);
    axle(stage, 0, 0.54, 0.44, navy);
    for (let j = 0; j < 14; j++) {
      const blade = group(stage);
      blade.rotation.x = ((j + 0.25 * i) * tau) / 14;
      box(
        blade,
        i === 1 ? steel : 0xffb768,
        [0, 0.7 + 0.07 * i, 0],
        [0.34, 0.62 + 0.18 * i, 0.09]
      ).rotation.y = -0.63;
    }
  }
  const input = group(plant);
  const drive = createPowerInputs(input);
  return (f: Frame) => {
    plant.visible = !!sources[f.mode].rotor;
    if (!plant.visible) return;
    assembly.visible = f.view !== 'input';
    input.visible = f.view !== 'generator';
    blades.rotation.x = f.angle;
    rotor.rotation.x = f.angle;
    wind.visible = f.mode === 'wind';
    water.visible = f.mode === 'hydro';
    steam.visible = !(wind.visible || water.visible);
    if (input.visible) drive(f);
  };
}

function directSource(root: T.Group) {
  const pv = group(root, -1.95, -0.37);
  pv.rotation.x = -0.43;
  box(pv, steel, [0, 0, 0], [4.25, 2.42, 0.14]);
  for (let x = -2; x <= 2; x++)
    for (let y = -1; y <= 1; y++) {
      box(
        pv,
        0x1b50ac,
        [x * 0.826, y * 0.776, 0.09],
        [0.776, 0.721, 0.048],
        0.02
      );
      for (let j = -1; j <= 1; j++)
        box(
          pv,
          0x81bef8,
          [x * 0.826 + j * 0.21, y * 0.776, 0.12],
          [0.018, 0.68, 0.01],
          0
        );
    }
  const sun = bead(pv, 0xffca54, 0.42);
  sun.position.set(-1.5, 1.63, 1.58);
  const rays = Array.from({ length: 24 }, () => bead(pv, 0xfff4d4, 0.025));
  const targets = rays.map(
    (_, i) =>
      new T.Vector3((i % 6) * 0.65 - 1.6, Math.floor(i / 6) * 0.54 - 0.9, 0.16)
  );
  rays.forEach((ray, i) => {
    ray.scale.z = 5;
    ray.quaternion.setFromUnitVectors(
      new T.Vector3(0, 0, 1),
      targets[i].clone().sub(sun.position).normalize()
    );
  });
  const cell = group(root, -1.86);
  const parts = [-1.45, -1.05, 0, 1.05, 1.45];
  parts.forEach((x, i) => {
    const plate = box(
      cell,
      [0x0473bb, 0x42c7ff, 0xffd98a, 0xff865a, 0xbf4322][i],
      [x, 0, 0],
      [0.25, 2.2, 1.58]
    );
    if (i === 2)
      Object.assign(plate.material, {
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
      });
  });
  label(cell, 'H₂', -1.45, 0.22, 0.98);
  label(cell, 'O₂', 1.45, 0.22, 0.98);
  label(cell, 'H⁺', 0, -0.45, 0.99);
  const ions = Array.from({ length: 12 }, () => bead(cell, 0xff83c6, 0.08));
  const drops = Array.from({ length: 6 }, () => bead(cell, 0x72deff, 0.11));
  // Both sources connect to the same load. Electrons leave the negative terminal.
  const circuit = group(root);
  const routes = [true, false].map(solar => {
    const path = group(circuit);
    const start: Point = solar ? [0.12, 0.23, -0.27] : [-3.31, 1.09, 0];
    const end: Point = solar ? [0.12, -0.97, 0.27] : [-0.41, -1.09, 0];
    const high = wire(
      path,
      0x4fbaff,
      [
        start,
        [start[0], 1.55, start[2]],
        [2.3, 1.55, 0],
        [2.3, -0.51, 0],
        [3.26, -0.51, 0],
      ],
      0.05
    );
    const low = wire(
      path,
      0xf28260,
      [[3.71, -0.51, 0], [3.71, -1.52, 0], [end[0], -1.52, end[2]], end],
      0.05
    );
    return { path, high: high.curve, low: low.curve };
  });
  const electrons = Array.from({ length: 19 }, () =>
    bead(circuit, 0xffed64, 0.076)
  );
  return (f: Frame) => {
    const solar = f.mode === 'solar';
    pv.visible = solar;
    cell.visible = f.mode === 'fuel';
    circuit.visible = pv.visible || cell.visible;
    if (!circuit.visible) return;
    const route = routes[solar ? 0 : 1];
    routes.forEach(r => {
      r.path.visible = r === route;
    });
    const { high, low } = route;
    const distance = high.getLength() + low.getLength();
    electrons.forEach((e, i) => {
      e.visible = f.input;
      const d = (f.time * 2.35 + (distance * i) / electrons.length) % distance;
      if (d < high.getLength()) high.getPoint(d / high.getLength(), e.position);
      else low.getPoint((d - high.getLength()) / low.getLength(), e.position);
    });
    if (solar) {
      sun.visible = f.input;
      rays.forEach((r, i) => {
        r.visible = f.input;
        r.position
          .copy(sun.position)
          .lerp(targets[i], (f.time * 1.15 + i * 0.45) % 1);
      });
    } else {
      ions.forEach((ion, i) => {
        ion.visible = f.input;
        ion.position.set(
          -1 + 2 * ((f.time * 0.7 + i * 0.56) % 1),
          Math.sin(i * 1.2) * 0.86,
          0.51 * Math.cos(i * 7)
        );
      });
      drops.forEach((drop, i) => {
        drop.visible = f.input;
        const t = (f.time * 0.9 + i / 6) % 1;
        drop.position.set(
          1.6 + t * 0.53,
          0.25 - 1.73 * t * t,
          0.33 * Math.cos(i)
        );
      });
    }
  };
}

export function createPowerScene(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-5, 5, 3, -3, 0.1, 60);
  const key = new T.DirectionalLight(0xfff4db, 2.8);
  key.position.set(-3, 5, 6);
  const rim = new T.DirectionalLight(0x92d9ff, 3.2);
  rim.position.set(2, 3, -6);
  scene.add(key, rim, new T.HemisphereLight(0xe4f4ff, 0x96b5df, 1.65));
  const root = group(scene);
  const ac = generator(root),
    dc = directSource(root),
    output = group(root),
    light = lamp(output);
  let width = 0,
    height = 0;
  function draw(f: Frame) {
    if (!canvas.clientWidth || !canvas.clientHeight) return;
    if (width !== canvas.clientWidth || height !== canvas.clientHeight) {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      renderer.setSize(width, height, false);
    }
    const aspect = width / height;
    const view = sources[f.mode].rotor ? f.view : 'generator';
    output.visible = view !== 'input';
    const wide = view === 'all';
    const input = view === 'input';
    root.position.x = wide ? 3.1 : input ? 5.92 : 0;
    const half = Math.max(
      wide ? 7.98 : input ? 5.44 : 5.15,
      aspect *
        ((wide ? 3.05 : input ? 2.99 : 2.28) +
          (wide ? 5 : 2.9) * Math.abs(Math.sin(f.pitch) * Math.sin(f.yaw)))
    );
    camera.left = -half;
    camera.right = half;
    camera.top = half / aspect;
    camera.bottom = -camera.top;
    camera.position.setFromSphericalCoords(15, Math.PI / 2 - f.pitch, f.yaw);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    ac(f);
    dc(f);
    light(
      sources[f.mode].rotor
        ? Math.abs(voltage(f.angle, f.rpm))
        : Number(f.input)
    );
    renderer.render(scene, camera);
  }
  return {
    draw,
    dispose() {
      scene.traverse(o => {
        if (o instanceof T.Mesh || o instanceof T.Sprite) {
          o.geometry.dispose();
          for (const material of [o.material].flat()) {
            material.map?.dispose();
            material.dispose();
          }
        }
      });
      renderer.dispose();
    },
  };
}
