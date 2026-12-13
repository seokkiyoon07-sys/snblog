import * as T from 'three';
import { player } from './footballer';
import { football } from './freeKickScene';

const V = T.Vector3;
const tau = Math.PI * 2;

function solid(g: T.BufferGeometry, color: number, roughness = 0.55) {
  return new T.Mesh(g, new T.MeshStandardMaterial({ color, roughness }));
}

// One schematic for both process generations. Physical lengths are shown
// separately by the two calibrated bars, never by the width of the gate.
function nanosheets() {
  const root = new T.Group();
  const block = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    color: number
  ) => {
    const part = solid(new T.BoxGeometry(w, h, d), color, 0.32);
    part.position.set(x, y, 0);
    part.material.metalness = 0.32;
    root.add(part);
    return part;
  };
  block(1, 0.075, 0.62, 0, -0.275, 0x31496c);
  block(1, 0.018, 0.62, 0, -0.229, 0x56c6ff);
  block(0.96, 0.052, 0.58, 0, -0.192, 0x617eaa);
  for (const side of [-1, 1]) {
    block(0.18, 0.414, 0.34, 0.36 * side, 0.042, 0x226bc8);
    block(0.18, 0.04, 0.34, 0.36 * side, 0.269, 0xffae52);
    block(0.125, 0.066, 0.237, 0.36 * side, 0.322, 0xffce88);
  }
  // Three silicon sheets between source and drain, surrounded by the gate.
  for (let i = 0; i < 3; i++) {
    const sheet = block(0.55, 0.047, 0.245, 0, i * 0.124 - 0.08, 0x61ffea);
    sheet.material.emissive.setHex(0x0a807a);
  }
  const gate = block(0.248, 0.49, 0.405, 0, 0.079, 0xffb240);
  gate.material.transparent = true;
  gate.material.opacity = 0.4;
  gate.material.depthWrite = false;
  gate.add(
    new T.LineSegments(
      new T.EdgesGeometry(gate.geometry),
      new T.LineBasicMaterial({ color: 0xffda91 })
    )
  );
  block(0.248, 0.036, 0.405, 0, 0.342, 0xffbb55);
  root.rotation.set(0.39, -0.55, 0);
  return root;
}

function lightWave() {
  const root = new T.Group();
  const points = Array.from(
    { length: 81 },
    (_, i) => new V(i / 80 - 0.5, 0.23 * Math.sin((tau * i) / 80), 0)
  );
  root.add(tube(points, 0.012, 0x3dffac));
  const axis = solid(new T.BoxGeometry(1, 0.004, 0.004), 0x7cdfe9);
  root.add(axis);
  return root;
}

function rim(color: number, strength: number, outer = false) {
  return new T.ShaderMaterial({
    uniforms: {
      tint: { value: new T.Color(color) },
      strength: { value: strength },
      outer: { value: outer },
    },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: outer ? T.BackSide : T.FrontSide,
    vertexShader: `
      varying float facing;
      void main(){
        facing = abs(normalize(normalMatrix * normal).z);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader: `
      varying float facing;
      uniform vec3 tint;
      uniform float strength;
      uniform bool outer;
      void main(){
        float z = clamp(facing,0.,1.);
        float glow = outer ? pow(smoothstep(0.,.34,z),3.) : .06+pow(1.-z,2.2);
        gl_FragColor = vec4(tint,strength*glow);
      }`,
  });
}

function shell(radius: number, color: number, strength: number, outer = false) {
  const m = new T.Mesh(
    new T.SphereGeometry(radius, 80, 48),
    rim(color, strength, outer)
  );
  m.renderOrder = outer ? 1 : 3;
  return m;
}

function tube(points: T.Vector3[], radius: number, color: number) {
  return solid(
    new T.TubeGeometry(
      new T.CatmullRomCurve3(points),
      points.length * 2,
      radius,
      7
    ),
    color,
    0.34
  );
}

function cell() {
  const root = new T.Group();
  const nucleus = solid(new T.SphereGeometry(0.197, 48, 32), 0x803ae1, 0.32);
  nucleus.position.set(-0.052, 0.025, 0);
  root.add(
    nucleus,
    shell(0.5, 0x75fff6, 1.25),
    shell(0.534, 0x16cdd9, 0.68, true)
  );
  const core = shell(0.207, 0xd5a4ff, 1.1);
  nucleus.add(core);
  // Coiled endoplasmic reticulum curves around the nucleus.
  for (let i = 0; i < 8; i++) {
    const line = Array.from({ length: 48 }, (_, k) => {
      const a = (k / 47) * 4.4 + 0.6 + i * 0.41;
      const r = 0.225 + 0.012 * Math.sin(a * 7 + i) + 0.016 * (i % 3);
      return new V(
        r * Math.cos(a),
        r * Math.sin(a),
        (i - 3.5) * 0.042 + 0.028 * Math.cos(a * 5)
      );
    });
    nucleus.add(tube(line, 0.012, i % 2 ? 0x2ac6c4 : 0x488be4));
  }
  // Mitochondria with visible folds along their long axis.
  for (let i = 0; i < 9; i++) {
    const a = (tau * i) / 9,
      z = 0.18 * Math.cos(i * 2.8),
      r = 0.355 - 0.07 * Math.abs(z);
    const mito = new T.Group();
    mito.position.set(r * Math.cos(a), r * Math.sin(a), z);
    mito.rotation.set(
      0.27 * Math.sin(i),
      0.35 * Math.cos(i),
      a + 0.35 * Math.sin(3 * i),
      'ZYX'
    );
    const body = solid(
      new T.CapsuleGeometry(0.042, 0.11, 6, 12),
      0xef5b28,
      0.26
    );
    const folds = Array.from(
      { length: 29 },
      (_, k) => new V(0.024 * Math.sin(k * 0.88), -0.067 + k * 0.0048, 0.038)
    );
    mito.add(body, tube(folds, 0.008, 0xffce65));
    root.add(mito);
  }
  const spheres = new T.InstancedMesh(
    new T.SphereGeometry(1, 8, 6),
    new T.MeshStandardMaterial({ roughness: 0.26 }),
    360
  );
  const transform = new T.Matrix4();
  for (let i = 0; i < spheres.count; i++) {
    const r = 0.004 + (0.011 * (i % 8)) / 8;
    const p = new V().setFromSphericalCoords(
      0.23 + (0.249 * ((i * 83) % 359)) / 359,
      Math.acos(1 - (2 * i) / 360),
      i * 2.4
    );
    transform.makeScale(r, r, r).setPosition(p);
    spheres.setMatrixAt(i, transform);
    spheres.setColorAt(i, new T.Color([0x6be1ff, 0xb6ffdf, 0xb999ff][i % 3]));
  }
  root.add(spheres);
  return root;
}

function pollen() {
  const root = solid(new T.IcosahedronGeometry(0.365, 4), 0xffa313);
  const spikes = new T.InstancedMesh(
    new T.ConeGeometry(0.055, 0.18, 8),
    new T.MeshStandardMaterial({ color: 0xffda68 }),
    140
  );
  const node = new T.Object3D();
  for (let i = 0; i < spikes.count; i++) {
    node.position.setFromSphericalCoords(
      0.41,
      Math.acos(1 - (2 * (i + 0.5)) / spikes.count),
      i * 2.4
    );
    node.quaternion.setFromUnitVectors(
      new V(0, 1, 0),
      node.position.clone().normalize()
    );
    node.updateMatrix();
    spikes.setMatrixAt(i, node.matrix);
  }
  root.add(spikes);
  return root;
}

function marble() {
  const root = new T.Group();
  root.add(shell(0.5, 0x70d6ff, 1.1), shell(0.514, 0x66bbff, 0.52, true));
  for (let i = 0; i < 4; i++) {
    const path = Array.from({ length: 45 }, (_, k) => {
      const a = (k * Math.PI) / 44,
        r = 0.235 * Math.sin(a),
        p = (i * Math.PI) / 2 + a * 1.8;
      return new V(r * Math.cos(p), 0.399 * Math.cos(a), r * Math.sin(p));
    });
    root.add(tube(path, 0.072, [0xff5b3c, 0x4686ff, 0xffb737, 0xfff4ca][i]));
  }
  return root;
}

function person() {
  const { root } = player('wall', 7, 0xe2a478);
  root.rotation.y = Math.PI - 0.48;
  root.updateMatrixWorld(true);
  const bounds = new T.Box3().setFromObject(root, true);
  root.position.y = -(bounds.max.y + bounds.min.y) / 2;
  const group = new T.Group();
  group.add(root);
  group.scale.setScalar(1 / (bounds.max.y - bounds.min.y));
  return group;
}

function pine() {
  const root = solid(new T.CylinderGeometry(0.006, 0.038, 1, 10), 0x864825);
  for (let i = 0; i < 11; i++) {
    const r = 0.253 - 0.02 * i;
    const leaves = solid(
      new T.ConeGeometry(r, 0.32 - 0.013 * i, 13, 1),
      [0x137461, 0x208664, 0x44a45e][i % 3]
    );
    leaves.rotation.y = i * 1.76;
    leaves.position.y = -0.18 + 0.058 * i;
    root.add(leaves);
  }
  return root;
}

function tower() {
  const root = solid(new T.BoxGeometry(0.26, 1, 0.26), 0x22466a, 0.23);
  const floors = new T.InstancedMesh(
    new T.BoxGeometry(0.268, 0.006, 0.268),
    new T.MeshStandardMaterial({ color: 0xa5cbe7 }),
    38
  );
  for (let i = 0; i < 38; i++)
    floors.setMatrixAt(i, new T.Matrix4().makeTranslation(0, i / 38 - 0.49, 0));
  root.add(floors);
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      const corner = solid(new T.BoxGeometry(0.016, 1, 0.016), 0xc0c7d9);
      corner.position.set(0.128 * s, 0, 0.128 * t);
      root.add(corner);
    }
  root.rotation.y = 0.46;
  return root;
}

function terrain(island: boolean) {
  const geo = new T.PlaneGeometry(1, 1, 72, 72).rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = [];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i);
    const ridge =
      0.55 * Math.sin(17 * x + 8 * z) +
      0.25 * Math.sin(33 * z - 17 * x) +
      0.2 * Math.cos(68 * x - 47 * z);
    const y = Math.max(
      0,
      1 - Math.hypot(x * 2, z * 2.7) * (1.28 + ridge * 0.33)
    );
    const level = Math.min(1, y * (1 + 0.35 * ridge));
    // Trim the square corners to keep the rotating base within its slot.
    const clip = Math.max(1, Math.hypot(x, z) * 2);
    pos.setX(i, x / clip);
    pos.setZ(i, z / clip);
    pos.setY(i, level * (island ? 0.29 : 1));
    colors.push(
      ...new T.Color(
        !y
          ? island
            ? 0x1baacf
            : 0x295444
          : level < 0.08 && island
            ? 0xf7d297
            : level < 0.39
              ? 0x578c51
              : level < 0.65 || island
                ? 0x867d72
                : 0xf1fcff
      ).toArray()
    );
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  const land = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({
      vertexColors: true,
      flatShading: true,
      side: T.DoubleSide,
    })
  );
  land.rotation.x = island ? 0.67 : 0.24;
  land.position.y = -0.5 + 0.5 * Math.sin(land.rotation.x);
  return land;
}

function rock(detail: number, amplitude: number, color: number) {
  const geo = new T.IcosahedronGeometry(0.5, detail);
  const pos = geo.attributes.position;
  const colors = [];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i);
    const n =
      0.55 * Math.cos(x * 12 + y * 8) +
      0.25 * Math.sin(z * 37 - y * 14) +
      0.2 * Math.cos(y * 94 + x * 98 + z * 33);
    const r = 1 + amplitude * n;
    pos.setXYZ(i, x * r, y * r, z * r);
    colors.push(
      ...new T.Color(color).multiplyScalar(0.88 + 0.39 * n).toArray()
    );
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  // Restore the unit dimensions after adding the surface relief.
  geo.center();
  const size = geo.boundingBox!.getSize(new V());
  geo.scale(1 / size.x, 1 / size.y, 1 / size.z);
  geo.computeVertexNormals();
  return new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ vertexColors: true, flatShading: true })
  );
}

export function scaleModels(map: T.Texture) {
  map.colorSpace = T.SRGBColorSpace;
  const earth = new T.Mesh(
    new T.SphereGeometry(0.5, 112, 80),
    new T.MeshPhongMaterial({ map, shininess: 8, specular: 0x162334 })
  );
  earth.add(shell(0.501, 0x379bff, 0.93), shell(0.53, 0x459cff, 0.84, true));
  earth.rotation.set(0.51, -Math.PI * 1.18, -0.17, 'ZXY');
  const ball = football();
  ball.scale.setScalar(1 / 0.22);
  const transistor = nanosheets();
  const models = [
    transistor,
    transistor.clone(),
    solid(new T.IcosahedronGeometry(0.5, 2), 0xffb339, 0.22),
    lightWave(),
    cell(),
    pollen(),
    rock(1, 0.3, 0xffba73),
    marble(),
    ball,
    person(),
    pine(),
    tower(),
    terrain(false),
    terrain(true),
    rock(7, 0.32, 0xa49084),
    rock(30, 0.058, 0xcbd5df),
    earth,
  ];
  return models.map(model => {
    const pivot = new T.Group();
    pivot.add(model);
    return pivot;
  });
}
