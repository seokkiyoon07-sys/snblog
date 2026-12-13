import * as T from 'three';
import { upper, strikePose, type Leg } from './strike';

// Bake all rigid kit pieces onto one joint palette. Each player is one
// skinned draw plus the jersey decal, independent of the number of details.
function rig(root: T.Group, shirt: number, trim: number) {
  const uv: number[] = [];
  // Pattern coordinates belong to the rest pose, so the cloth moves with the limbs.
  const fabric = document.createElement('canvas');
  fabric.width = fabric.height = 512;
  const ink = fabric.getContext('2d')!;
  ink.fillStyle = 'white';
  ink.fillRect(0, 0, 512, 512);
  ink.fillStyle = '#18304b22';
  for (let i = 0; i < 512; i += 32) ink.fillRect(i, 0, 12, 470);
  for (let j = 0; j < 450; j += 23) {
    ink.strokeStyle = '#0b163824';
    ink.lineWidth = 3;
    ink.beginPath();
    ink.moveTo(0, j - 40);
    ink.lineTo(256, j + 20);
    ink.lineTo(512, j - 40);
    ink.stroke();
  }
  const fade = ink.createLinearGradient(0, 360, 0, 470);
  fade.addColorStop(0, '#14244500');
  fade.addColorStop(1, '#0b192e73');
  ink.fillStyle = fade;
  ink.fillRect(0, 360, 512, 110);
  ink.fillStyle = '#10213d44';
  ink.fillRect(0, 73, 512, 7);
  const kitMap = new T.CanvasTexture(fabric);
  kitMap.colorSpace = T.SRGBColorSpace;
  kitMap.anisotropy = 8;
  const trimColor = new T.Color(trim);
  root.updateMatrixWorld(true);
  const bones: T.Bone[] = [],
    parts: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[] = [];
  root.traverse(o => {
    if (o instanceof T.Bone) bones.push(o);
    if (o instanceof T.Mesh && o.material instanceof T.MeshStandardMaterial)
      parts.push(o);
  });
  const positions: number[] = [],
    normals: number[] = [],
    colors: number[] = [],
    ids: number[] = [],
    weights: number[] = [],
    faces: number[] = [];
  const materials = new Set<T.MeshStandardMaterial>();
  const tint = new T.Color();
  for (const part of parts) {
    const g = part.geometry;
    g.applyMatrix4(part.matrixWorld);
    const p = g.getAttribute('position'),
      n = g.getAttribute('normal');
    const offset = positions.length / 3;
    const bone = bones.indexOf(part.parent as T.Bone);
    for (let i = 0; i < p.count; i++) {
      positions.push(p.getX(i), p.getY(i), p.getZ(i));
      normals.push(n.getX(i), n.getY(i), n.getZ(i));
      // Fine variations around the fabric and under the chin.
      const y = p.getY(i);
      tint
        .copy(part.material.color)
        .multiplyScalar(
          (y > 1.49 && y < 1.61 ? 0.78 : 1) *
            (0.93 + 0.07 * Math.cos(48 * p.getX(i) + 5 * y))
        );
      const jersey = part.material.color.getHex() === shirt && y > 0.91;
      if (jersey && y > 1.45 && y < 1.53) tint.lerp(trimColor, 0.19);
      const u = 0.5 + p.getX(i) * 1.45;
      if (jersey) uv.push(u, 0.11 + (y - 0.9) * 1.38);
      else uv.push(0.5, 0.025);
      colors.push(tint.r, tint.g, tint.b);
      ids.push(bone, 0, 0, 0);
      weights.push(1, 0, 0, 0);
    }
    if (g.index)
      for (let k = 0; k < g.index.count; k++)
        faces.push(offset + g.index.getX(k));
    else for (let k = 0; k < p.count; k++) faces.push(offset + k);
    part.removeFromParent();
    g.dispose();
    materials.add(part.material);
  }
  materials.forEach(m => m.dispose());
  const body = new T.BufferGeometry();
  body.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  body.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  body.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
  body.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  body.setAttribute('skinIndex', new T.Uint16BufferAttribute(ids, 4));
  body.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4));
  body.setIndex(faces);
  const mesh = new T.SkinnedMesh(
    body,
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.64,
      map: kitMap,
    })
  );
  mesh.castShadow = true;
  mesh.frustumCulled = false;
  root.add(mesh);
  mesh.bind(new T.Skeleton(bones));
}
type Kit = 'striker' | 'wall' | 'keeper';
const white = 0xfafcff,
  navy = 0x142244;
function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const node = new T.Bone();
  node.position.set(x, y, z);
  parent.add(node);
  return node;
}

export function player(kit: Kit, number: number, skin: number) {
  const shooter = kit === 'striker',
    keeper = kit === 'keeper';
  const shirt = shooter ? 0x1245cb : keeper ? 0xffba16 : 0xc71936;
  const shorts = shooter ? white : keeper ? 0x232539 : 0x141821;
  const trim = shooter ? 0x58e5ff : keeper ? navy : white;
  const boots = shooter ? 0xff5628 : number % 2 ? 0x101320 : 0xffe65f;
  const root = new T.Group(),
    pelvis = group(root, 0, 0.94),
    chest = group(pelvis);
  const materials = new Map<number, T.MeshStandardMaterial>();
  function mesh(
    parent: T.Object3D,
    g: T.BufferGeometry,
    color: number,
    x = 0,
    y = 0,
    z = 0
  ) {
    if (!materials.has(color))
      materials.set(
        color,
        new T.MeshStandardMaterial({ color, roughness: 0.76 })
      );
    const model = new T.Mesh(g, materials.get(color));
    model.position.set(x, y, z);
    parent.add(model);
    return model;
  }
  function oval(
    parent: T.Object3D,
    c: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number
  ) {
    const model = mesh(parent, new T.SphereGeometry(1, 16, 12), c, x, y, z);
    model.scale.set(w, h, d);
    return model;
  }
  // Elliptical cross sections, ordered from the lower edge to the upper edge.
  function form(
    parent: T.Object3D,
    color: number,
    sections: [number, number, number, number?][]
  ) {
    const pos: number[] = [],
      index: number[] = [];
    const sides = 32;
    sections.forEach(([y, w, d, z = 0], row) => {
      for (let i = 0; i < sides; i++) {
        const a = (2 * Math.PI * i) / sides;
        pos.push(w * Math.cos(a), y, z + d * Math.sin(a));
        if (row) {
          const j = (row - 1) * sides + i,
            k = (row - 1) * sides + ((i + 1) % sides);
          index.push(j, j + sides, k, k, j + sides, k + sides);
        }
      }
    });
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setIndex(index);
    geo.computeVertexNormals();
    return mesh(parent, geo, color);
  }
  function band(
    parent: T.Object3D,
    y: number,
    width: number,
    height: number,
    color: number
  ) {
    return mesh(
      parent,
      new T.CylinderGeometry(width, width * 0.98, height, 20),
      color,
      0,
      y
    );
  }
  form(chest, shirt, [
    [-0.039, 0.202, 0.167],
    [-0.024, 0.206, 0.17],
    [0.012, 0.194, 0.149],
    [0.044, 0.186, 0.136],
    [0.1, 0.169, 0.123],
    [0.22, 0.17, 0.119],
    [0.38, 0.209, 0.137],
    [0.485, 0.235, 0.13],
    [0.53, 0.228, 0.112],
    [0.58, 0.109, 0.088],
    [0.59, 0.08, 0.08],
  ]);
  form(pelvis, shorts, [
    [-0.16, 0.186, 0.122],
    [-0.09, 0.218, 0.154],
    [-0.055, 0.214, 0.153],
    [-0.01, 0.187, 0.135],
  ]);
  band(chest, 0.613, 0.074, 0.125, skin);
  band(chest, 0.582, 0.094, 0.027, trim);
  // Custom numbered jersey printed on the back of the kit.
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;
  ctx.textAlign = 'center';
  ctx.fillStyle = keeper ? '#17213c' : 'white';
  ctx.font = 'bold 36px Arial';
  ctx.fillText(shooter ? 'A Z U R' : 'S C', 128, 43);
  ctx.font = '900 212px Arial';
  ctx.fillText(String(number), 128, 257, 241);
  ctx.fillRect(94, 281, 68, 6);
  ctx.font = 'bold 16px Arial';
  ctx.fillText('A T H L E T I C', 128, 310);
  ctx.fillStyle = '#ffffff88';
  ctx.fillRect(20, 21, 31, 3);
  ctx.fillRect(205, 21, 31, 3);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const print = new T.Mesh(
    new T.PlaneGeometry(0.279, 0.348, 16, 8),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false })
  );
  print.position.set(0, 0.346, 0.144);
  chest.add(print);
  // The number follows the curvature across the shoulder blades.
  const positions = print.geometry.getAttribute('position');
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    positions.setZ(i, -1.22 * x * x);
  }
  const head = group(chest, 0, 0.745, -0.022);
  oval(head, skin, 0, 0.005, 0, 0.102, 0.131, 0.111);
  oval(head, skin, 0, -0.052, -0.037, 0.086, 0.077, 0.08);
  oval(head, skin, 0, -0.016, -0.113, 0.018, 0.026, 0.014);
  const hair = [
    0x180f16, 0x241b19, 0x5b3522, 0x151015, 0x32261f, 0x947254, 0x201715,
  ][number % 7];
  if (number % 3 === 0) {
    oval(head, hair, 0, -0.084, -0.038, 0.084, 0.056, 0.074);
  }
  oval(head, hair, 0, 0.058, 0.014, 0.108, 0.099, 0.115);
  oval(head, hair, 0, 0.009, 0.065, 0.095, 0.1, 0.063);
  for (let k = -2; k <= 2; k++)
    oval(
      head,
      hair,
      k * 0.033,
      0.108 - Math.abs(k) * 0.009,
      -0.04,
      0.045,
      0.052,
      0.075
    ).rotation.x = 0.3;
  // Tapered hairline and a narrow mouth, visible on the replay camera.
  oval(head, 0x68352b, 0, -0.056, -0.115, 0.026, 0.004, 0.004);
  oval(head, hair, 0, 0.069, -0.065, 0.096, 0.04, 0.062);
  for (let k = -4; k <= 4; k++) {
    oval(
      head,
      hair,
      k * 0.02,
      0.112 - Math.abs(k) * 0.008,
      -0.058,
      0.027,
      0.044,
      0.057
    ).rotation.z = -0.3;
  }
  if (!shooter) {
    oval(chest, trim, -0.106, 0.409, -0.119, 0.024, 0.027, 0.008);
    oval(chest, navy, -0.106, 0.41, -0.126, 0.014, 0.016, 0.004);
  }
  const legs: Leg[] = [];
  const arms: { shoulder: T.Bone; elbow: T.Bone; side: number }[] = [];
  for (const side of [-1, 1]) {
    oval(head, skin, 0.1 * side, -0.019, 0.009, 0.018, 0.029, 0.016);
    oval(head, 0x392929, 0.041 * side, 0.003, -0.101, 0.017, 0.007, 0.008);
    oval(head, hair, 0.041 * side, 0.023, -0.101, 0.026, 0.006, 0.009);
    const shoulder = group(chest, 0.212 * side, 0.475);
    oval(shoulder, shirt, 0, 0, 0, 0.086, 0.086, 0.092);
    form(shoulder, shirt, [
      [-0.199, 0.077, 0.081],
      [-0.1, 0.084, 0.09],
      [0.012, 0.085, 0.087],
    ]);
    band(shoulder, -0.183, 0.082, 0.023, trim);
    if (shooter && side === -1) band(shoulder, -0.126, 0.086, 0.056, 0xffd332);
    for (let i = 0; i < 2; i++) {
      oval(
        shoulder,
        trim,
        0.076 * side,
        -0.047,
        0.019 - i * 0.033,
        0.009,
        0.077,
        0.008
      );
    }
    const armColor = keeper ? shirt : skin;
    form(shoulder, armColor, [
      [-0.304, 0.046, 0.046],
      [-0.238, 0.059, 0.067],
      [-0.146, 0.067, 0.068],
    ]);
    const elbow = group(shoulder, 0, -0.3);
    oval(elbow, armColor, 0, 0, 0, 0.05, 0.052, 0.05);
    form(elbow, armColor, [
      [-0.253, 0.034, 0.035],
      [-0.178, 0.044, 0.043],
      [-0.076, 0.056, 0.054],
      [0.005, 0.049, 0.05],
    ]);
    band(elbow, -0.232, 0.04, 0.038, keeper ? navy : shooter ? white : skin);
    oval(
      elbow,
      keeper ? white : skin,
      0,
      -0.301,
      0,
      keeper ? 0.071 : 0.043,
      keeper ? 0.113 : 0.084,
      keeper ? 0.084 : 0.052
    );
    oval(
      elbow,
      keeper ? white : skin,
      -side * 0.031,
      -0.286,
      -0.036,
      0.026,
      0.042,
      0.025
    );
    for (let j = 0; j < 4; j++) {
      oval(
        elbow,
        keeper ? white : skin,
        (j - 1.5) * (keeper ? 0.026 : 0.018),
        keeper ? -0.39 : -0.36,
        -0.012,
        keeper ? 0.016 : 0.011,
        keeper ? 0.049 : 0.034,
        keeper ? 0.024 : 0.016
      );
    }
    arms.push({ shoulder, elbow, side });
    const hip = group(pelvis, side * 0.108, -0.014);
    oval(hip, shorts, 0, -0.079, 0.005, 0.096, 0.09, 0.114);
    form(hip, shorts, [
      [-0.258, 0.1, 0.106],
      [-0.22, 0.102, 0.11],
      [-0.175, 0.098, 0.115],
      [-0.076, 0.111, 0.127],
      [0, 0.087, 0.102],
    ]);
    band(hip, -0.247, 0.109, 0.019, shooter ? shirt : trim);
    oval(hip, trim, side * 0.106, -0.14, 0, 0.008, 0.108, 0.012);
    form(hip, skin, [
      [-0.43, 0.065, 0.07],
      [-0.365, 0.077, 0.081],
      [-0.22, 0.092, 0.104],
    ]);
    const knee = group(hip, 0, -0.421);
    oval(knee, skin, 0, 0, -0.005, 0.066, 0.071, 0.072);
    form(knee, skin, [
      [-0.113, 0.066, 0.068],
      [0.004, 0.064, 0.065],
    ]);
    form(knee, shirt, [
      [-0.43, 0.044, 0.05],
      [-0.395, 0.052, 0.06],
      [-0.368, 0.048, 0.054],
      [-0.26, 0.056, 0.064, 0.01],
      [-0.166, 0.076, 0.082, 0.013],
      [-0.085, 0.069, 0.074],
    ]);
    band(knee, -0.09, 0.078, 0.03, trim);
    band(knee, -0.126, 0.078, 0.011, trim);
    const foot = group(knee, 0, -0.414);
    if (shooter) {
      // Shaped forefoot, heel cup, plate and studs for the pitch-level camera.
      const points: number[] = [],
        indices: number[] = [];
      upper.forEach(([d, w, lo, hi], j) => {
        for (let i = 0; i < 24; i++) {
          const a = (i * Math.PI) / 12;
          points.push(
            w * Math.cos(a),
            (lo + hi + (hi - lo) * Math.sin(a)) / 2,
            -d
          );
          if (j) {
            const a = (j - 1) * 24 + i,
              b = (j - 1) * 24 + ((i + 1) % 24);
            indices.push(a, a + 24, b, b, a + 24, b + 24);
          }
        }
      });
      const shoe = new T.BufferGeometry();
      shoe.setAttribute('position', new T.Float32BufferAttribute(points, 3));
      shoe.setIndex(indices);
      shoe.computeVertexNormals();
      mesh(foot, shoe, boots);
      oval(foot, navy, 0, 0.031, 0, 0.053, 0.018, 0.059);
      oval(foot, navy, 0, -0.06, -0.063, 0.055, 0.012, 0.138);
      oval(foot, 0xffad29, 0, -0.061, -0.131, 0.057, 0.01, 0.074);
      oval(foot, boots, 0, -0.065, 0.024, 0.047, 0.009, 0.049);
      for (const s of [-1, 1]) {
        for (const d of [-0.043, 0.007, 0.095, 0.143, 0.175]) {
          mesh(
            foot,
            new T.CylinderGeometry(0.011, 0.008, 0.018, 8),
            navy,
            s * (d > 0.16 ? 0.021 : 0.031),
            -0.075,
            -d
          );
        }
        for (let i = 0; i < 3; i++) {
          oval(
            foot,
            i === 0 ? navy : white,
            s * 0.052,
            -0.018,
            -0.053 - i * 0.021,
            0.005,
            0.027,
            0.006
          ).rotation.x = 0.67;
        }
      }
      for (let i = 0; i < 5; i++) {
        oval(
          foot,
          white,
          0,
          0.039 - i * 0.008,
          -0.04 - i * 0.015,
          0.03,
          0.003,
          0.004
        ).rotation.y = (i % 2 ? 1 : -1) * 0.16;
      }
    } else {
      oval(foot, boots, 0, -0.031, -0.065, 0.065, 0.047, 0.15);
      oval(foot, boots, 0, -0.003, -0.016, 0.063, 0.055, 0.09);
      oval(foot, navy, 0, -0.064, -0.07, 0.063, 0.017, 0.146);
      oval(
        foot,
        white,
        0.055 * side,
        -0.029,
        -0.069,
        0.011,
        0.012,
        0.064
      ).rotation.x = 0.16;
      for (let j = 0; j < 4; j++)
        oval(foot, trim, 0, -0.002, -0.105 - j * 0.017, 0.043, 0.006, 0.004);
    }
    legs.push({ hip, knee, foot, side });
  }
  rig(root, shirt, trim);
  function pose(jump: number, dive: number) {
    chest.rotation.x = keeper ? -0.18 : 0;
    head.rotation.set(0.055, (number - 3) * 0.036, 0);
    pelvis.position.y = keeper ? 0.85 : 0.92 + jump * 0.375;
    for (const { shoulder, elbow, side } of arms) {
      if (keeper) {
        shoulder.rotation.set(
          0.58 * (1 - dive),
          0,
          side * (0.73 + dive * 2.24)
        );
        elbow.rotation.x = 0.4 * (1 - dive);
      } else {
        shoulder.rotation.set(0.15 + 0.18 * jump, 0, side * 0.105);
        elbow.rotation.set(0.55, 0, -side * 0.95);
      }
    }
    for (const { hip, knee, foot, side } of legs) {
      const bend = keeper
        ? 0.77 * (1 - dive) + (side === 1 ? 0.48 : 0.08) * dive
        : 0.09 + jump * 0.28;
      hip.rotation.set(
        bend * 0.48,
        0,
        side * (keeper ? 0.26 - 0.18 * dive : 0.085)
      );
      knee.rotation.x = -bend;
      foot.rotation.set(-bend * 0.5, -side * 0.1, 0);
    }
  }

  function kick(t: number, speed: number) {
    const frame = strikePose(t, speed, legs);
    const { origin, yaw, shoulders } = frame;
    pelvis.position.set(0, origin.y, 0);
    pelvis.rotation.y = yaw;
    const pulse = (peak: number, width: number) =>
      Math.exp(-(((t - peak) / width) ** 2));
    const running = pulse(-0.49, 0.245);
    const pump = running * Math.sin((t + 0.48) * 19);
    const wind = pulse(-0.092, 0.135);
    const impact = pulse(0.018, 0.136);
    const follow = pulse(0.179, 0.18);
    const land = pulse(0.41, 0.11);
    const lean = 0.18 * wind + 0.24 * impact + 0.09 * follow;
    const bow =
      0.075 + 0.28 * running + 0.19 * impact + 0.31 * follow + 0.17 * land;
    chest.rotation.set(-bow, shoulders - yaw, lean, 'YZX');
    head.rotation.set(
      0.04 - 0.28 * wind - 0.19 * impact + 0.25 * follow,
      -0.82 * shoulders,
      -lean * 0.75,
      'YXZ'
    );
    for (const { shoulder, elbow, side } of arms) {
      const left = side === -1;
      const open = left
        ? 1.27 * wind + 0.48 * impact + 0.15 * follow
        : 0.17 * wind + 0.08 * impact + 0.5 * follow;
      const drive = left
        ? 0.48 * wind - 0.82 * follow
        : -0.86 * wind + 0.65 * follow;
      shoulder.rotation.set(
        0.06 + side * pump * 0.75 + drive,
        0,
        side * (0.17 + open + 0.17 * land),
        'XZY'
      );
      elbow.rotation.set(
        0.26 +
          running * 0.79 +
          (left ? 0.19 * wind : 0.66 * impact + 0.34 * follow),
        0,
        -side * 0.14
      );
    }
    return frame;
  }
  if (!shooter) pose(0, 0);
  return { root, pose, kick };
}
