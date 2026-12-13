import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export type Experiment = 'dish' | 'fall';
type Model = {
  group: THREE.Group;
  update: (progress: number) => void;
};
const V = THREE.Vector3;
const up = new V(0, 1, 0);
const tau = Math.PI * 2;
const metal = (color: number, roughness = 0.32) =>
  new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness: 0.68,
    side: THREE.DoubleSide,
  });
const light = (color: number, opacity = 1) =>
  new THREE.MeshBasicMaterial({
    color,
    transparent: opacity < 1,
    opacity,
    depthWrite: opacity === 1,
  });

function mesh(
  group: THREE.Group,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  position = new V()
) {
  const object = new THREE.Mesh(geometry, material);
  object.position.copy(position);
  group.add(object);
  return object;
}

function ball(
  group: THREE.Group,
  center: THREE.Vector3,
  radius: number,
  material: THREE.Material
) {
  return mesh(
    group,
    new THREE.SphereGeometry(radius, 32, 20),
    material,
    center
  );
}

function rod(
  group: THREE.Group,
  a: THREE.Vector3,
  b: THREE.Vector3,
  radius: number,
  material: THREE.Material,
  tip = radius
) {
  const axis = b.clone().sub(a);
  const object = mesh(
    group,
    new THREE.CylinderGeometry(tip, radius, axis.length(), 16),
    material,
    a.clone().lerp(b, 0.5)
  );
  object.quaternion.setFromUnitVectors(up, axis.normalize());
  return object;
}

function curve(
  group: THREE.Group,
  points: THREE.Vector3[],
  radius: number,
  material: THREE.Material
) {
  return mesh(
    group,
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(points),
      points.length * 2,
      radius,
      6
    ),
    material
  );
}

function dishModel(spherical: boolean, side: boolean): Model {
  const group = new THREE.Group();
  const dish = new THREE.Group();
  group.add(dish);
  dish.rotation.z = side ? 0 : 0.23;
  const steel = metal(0x859fc1, 0.45);
  const edges = metal(0xd9e8f5);
  const dark = metal(0x283a52);
  const blue = light(0x58dfff);
  const gold = light(0xffb735);
  const white = light(0xfff5cb);
  const halo = light(0xffb72b, 0.19);
  const focalLength = 1.55;
  const radius = 2.48;
  // Match curvature at the vertex, then reflect each ray in the local surface normal.
  const curvatureRadius = 2 * focalLength;
  const height = (r: number) =>
    spherical
      ? curvatureRadius - Math.sqrt(curvatureRadius ** 2 - r * r)
      : (r * r) / (4 * focalLength);
  const point = (r: number, phi: number) =>
    new V(r * Math.sin(phi), height(r), r * Math.cos(phi));
  const profile = Array.from({ length: 49 }, (_, i) => {
    const r = (radius * i) / 48;
    return new THREE.Vector2(r, height(r));
  });
  const start = side ? Math.PI / 2 : 0;
  const sweep = side ? Math.PI : tau;
  mesh(dish, new THREE.LatheGeometry(profile, 96, start, sweep), steel);
  for (let ring = 1; ring <= 5; ring++) {
    const r = (radius * ring) / 5;
    const rim = mesh(
      dish,
      new THREE.TorusGeometry(r, ring === 5 ? 0.048 : 0.009, 8, 96, sweep),
      ring === 5 ? edges : dark,
      new V(0, height(r), 0)
    );
    rim.rotation.x = side ? -Math.PI / 2 : Math.PI / 2;
  }
  for (let rib = 0; rib < (side ? 13 : 24); rib++) {
    const phi = start + (tau * rib) / 24;
    const seam = side && (rib === 0 || rib === 12);
    curve(
      dish,
      profile.map(p => point(p.x, phi)),
      seam ? 0.024 : 0.009,
      seam ? white : dark
    );
  }
  // The receiver stays at the same location for both reflectors.
  const focus = new V(0, focalLength, 0);
  if (!side) {
    for (const phi of [0, tau / 3, (2 * tau) / 3]) {
      const foot = point(radius * 0.94, phi);
      rod(dish, foot, focus, 0.022, dark);
      ball(dish, foot, 0.055, edges);
    }
    rod(
      dish,
      focus,
      focus.clone().addScaledVector(up, 0.25),
      0.115,
      dark,
      0.075
    );
    rod(dish, new V(0, 1.73, 0), new V(0, 1.8, 0), 0.1, edges);
  }
  ball(dish, focus, 0.117, spherical ? dark : white);
  if (!spherical) ball(dish, focus, 0.25, halo);
  rod(group, new V(0, -1.19, 0), new V(0, -1.07, 0), 0.97, dark, 0.95);
  rod(group, new V(0, -1.07, 0), new V(0, -0.98, 0), 0.88, steel, 0.76);
  rod(group, new V(0, -0.98, 0), new V(0, -0.16, 0), 0.52, steel, 0.24);
  rod(group, new V(0, -0.38, 0), new V(0, -0.14, 0), 0.38, dark);
  ball(group, new V(0, -0.195, 0), 0.195, steel);
  for (const sign of [-1, 1]) {
    rod(
      group,
      new V(sign * 0.19, -0.76, 0),
      point(0.7, (sign * Math.PI) / 2).applyEuler(dish.rotation),
      0.045,
      edges
    );
  }

  const pulses: {
    path: THREE.LineCurve3[];
    dot: THREE.Mesh;
    length: number;
  }[] = [];
  const rings = side ? [0.47, 1.12, 1.8, 2.38] : [0.78, 1.62, 2.38];
  const startHeight = side ? 3.24 : 2.96;
  for (const r of rings) {
    const count = side ? 2 : 2 * Math.ceil(r);
    for (let i = 0; i < count; i++) {
      const phi = Math.PI / 2 + (tau * i) / count;
      const hit = point(r, phi);
      const from = new V(hit.x, startHeight, hit.z);
      const normal = new V(
        -hit.x,
        spherical ? curvatureRadius - hit.y : 2 * focalLength,
        -hit.z
      ).normalize();
      const reflected = new V(0, -1, 0).reflect(normal);
      const crossing = hit
        .clone()
        .addScaledVector(reflected, r / Math.hypot(reflected.x, reflected.z));
      rod(dish, from, hit, 0.014, blue);
      rod(
        dish,
        from.clone().lerp(hit, 0.28),
        from.clone().lerp(hit, 0.28).addScaledVector(up, -0.16),
        0.056,
        blue,
        0
      );
      rod(dish, hit, crossing, 0.021, gold);
      ball(dish, hit, 0.042, white);
      if (spherical) ball(dish, crossing, 0.065, gold);
      const path = [
        new THREE.LineCurve3(from, hit),
        new THREE.LineCurve3(hit, crossing),
      ];
      pulses.push({
        path,
        dot: ball(dish, from, 0.078, white),
        length: path[0].getLength() + path[1].getLength(),
      });
    }
  }
  const maxLength = Math.max(...pulses.map(pulse => pulse.length));
  return {
    group,
    update(progress) {
      for (const { dot, path, length } of pulses) {
        const distance = progress * maxLength;
        const first = path[0].getLength();
        dot.visible = progress > 0 && distance < length;
        if (dot.visible) {
          if (distance < first)
            path[0].getPoint(distance / first, dot.position);
          else
            path[1].getPoint(
              (distance - first) / (length - first),
              dot.position
            );
        }
      }
    },
  };
}

function fallModel(): Model {
  const group = new THREE.Group();
  const brass = metal(0xe09c46, 0.23);
  const walnut = metal(0x603123, 0.65);
  const edge = metal(0x714022, 0.65);
  const cyan = light(0x77e5ff);
  const gold = light(0xffc456);
  const guide = light(0xffe3aa, 0.45);
  const shadow = light(0x1a0905, 0.54);
  const box = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    mat: THREE.Material
  ) => mesh(group, new THREE.BoxGeometry(w, h, d), mat, new V(x, y, z));
  // One unit of time advances one horizontal step. Downward distance is t².
  const position = (t: number) =>
    new V(-2.48 + 1.24 * t, 1.35 - 0.16 * t * t, 0);
  const first = position(0);
  const radius = 0.153;
  const floor = position(4).y - radius;
  box(0, floor - 0.12, 0, 6.3, 0.24, 1.65, walnut);
  box(0, floor - 0.12, 0, 6.34, 0.035, 1.68, brass);
  box(0, floor - 0.01, 0, 6.34, 0.035, 1.68, walnut);
  for (const x of [-2.85, 2.85]) {
    for (const z of [-0.6, 0.6]) {
      rod(
        group,
        new V(x, floor - 0.38, z),
        new V(x, floor - 0.24, z),
        0.13,
        brass,
        0.09
      );
    }
  }
  for (let i = 0; i <= 40; i++) {
    const x = position(i / 10).x;
    box(
      x,
      floor + 0.012,
      0.67,
      0.014,
      0.008,
      i % 10 === 0 ? 0.29 : 0.12,
      brass
    );
  }
  for (const z of [-0.31, 0.31]) {
    const x = -2.96;
    rod(group, new V(x, floor, z), new V(x, 1.23, z), 0.066, brass);
    for (const y of [floor, 1.04])
      rod(group, new V(x, y, z), new V(x, y + 0.15, z), 0.128, edge, 0.1);
  }
  box(-2.935, first.y - radius - 0.065, 0, 0.71, 0.13, 0.91, walnut);
  box(-2.935, first.y - radius - 0.01, 0, 0.74, 0.035, 0.93, brass);

  curve(
    group,
    Array.from({ length: 49 }, (_, i) => position(i / 12)),
    0.019,
    gold
  );
  rod(group, first, new V(first.x, position(4).y, 0), 0.011, cyan);
  for (let i = 0; i <= 4; i++) {
    const p = position(i);
    ball(group, p, 0.062, gold);
    if (i > 0) {
      ball(group, new V(first.x, p.y, 0), 0.046, cyan);
      for (let j = 0; j < 10; j++) {
        rod(
          group,
          new V(p.x, p.y + (j / 10) * (first.y - p.y), 0),
          new V(p.x, p.y + ((j + 0.5) / 10) * (first.y - p.y), 0),
          0.008,
          guide
        );
      }
    }
    if (i < 4)
      rod(
        group,
        new V(p.x, first.y, 0),
        new V(position(i + 1).x, first.y, 0),
        0.009,
        guide
      );
  }
  const bronze = ball(group, first, radius, brass);
  const blue = ball(group, first, radius, metal(0x20bdf8, 0.25));
  const level = box(0, 0, 0, 1, 0.014, 0.014, cyan);
  const spots = [blue, bronze].map(() =>
    mesh(group, new THREE.CircleGeometry(0.22, 40), shadow)
  );
  return {
    group,
    update(t) {
      const p = position(t);
      bronze.position.copy(p);
      blue.position.set(first.x, p.y, 0);
      blue.visible = t > 0;
      level.position.set((p.x + first.x) / 2, p.y, 0);
      level.scale.x = p.x - first.x;
      spots.forEach((spot, i) => {
        spot.position.set(i === 0 ? first.x : p.x, floor + 0.013, 0);
        spot.rotation.x = -Math.PI / 2;
      });
    },
  };
}

export function createScene(canvas: HTMLCanvasElement, experiment: Experiment) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-4, 4, 2, -2, 0.1, 50);
  const environment = new RoomEnvironment();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const map = pmrem.fromScene(environment, 0.04);
  scene.environment = map.texture;
  scene.environmentIntensity = 0.56;
  environment.dispose();
  pmrem.dispose();
  const isDish = experiment === 'dish';
  const key = new THREE.DirectionalLight(isDish ? 0xe4efff : 0xffe3ad, 1.7);
  key.position.set(-4, 6, 4);
  const rim = new THREE.DirectionalLight(isDish ? 0x759dff : 0xff9440, 1.5);
  rim.position.set(1, 2, -3);
  scene.add(key, rim);
  const models = new Map<string, Model>();
  let active: Model;
  const render = (
    spherical: boolean,
    side: boolean,
    yaw: number,
    pitch: number,
    time: number
  ) => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const mode = isDish ? `${spherical}-${side}` : 'fall';
    let model = models.get(mode);
    if (!model) {
      model = isDish ? dishModel(spherical, side) : fallModel();
      models.set(mode, model);
      scene.add(model.group);
    }
    if (active !== model) {
      if (active) active.group.visible = false;
      active = model;
      active.group.visible = true;
    }
    active.update(time);
    if (
      renderer.domElement.width !== Math.floor(w * renderer.getPixelRatio()) ||
      renderer.domElement.height !== Math.floor(h * renderer.getPixelRatio())
    )
      renderer.setSize(w, h, false);
    const tilt = Math.abs(Math.sin(yaw)) * Math.sin(pitch);
    const height = Math.max(
      isDish ? (side ? 5.12 : 5.85 + 0.6 * Math.sin(pitch)) : 4 + 3.9 * tilt,
      ((isDish ? 6.35 : 7.25) * h) / w
    );
    camera.top = height / 2;
    camera.bottom = -height / 2;
    camera.right = (height * w) / h / 2;
    camera.left = -camera.right;
    const center = new V(0, isDish ? 1.07 : -0.12, 0);
    camera.position
      .setFromSphericalCoords(12, Math.PI / 2 - pitch, yaw)
      .add(center);
    camera.lookAt(center);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  };
  return {
    render,
    dispose() {
      const materials = new Set<THREE.Material>();
      scene.traverse(obj => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          materials.add(obj.material);
        }
      });
      materials.forEach(material => material.dispose());
      map.dispose();
      renderer.dispose();
    },
  };
}
