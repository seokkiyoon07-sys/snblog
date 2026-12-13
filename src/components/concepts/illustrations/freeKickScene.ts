import * as T from 'three';
import { kickAudio } from './kickSound';
import { runUp, flightTime, contactTime, replayClock } from './strike';
import { player } from './footballer';
import {
  simulate,
  initialShot,
  sample,
  wallCenter,
  radius,
  halfGoal,
  aimAt,
  wallX,
  goalX,
  bar,
  type Simulation,
} from './kickMath';

const V = T.Vector3;
const clampX = (x: number) => Math.max(-4.5, Math.min(4.5, x));
const unit = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (t: number) => unit(t) ** 2 * (3 - 2 * unit(t));
function texture(size: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  paint(c.getContext('2d')!);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}
function grass() {
  const map = texture(1024, c => {
    for (let j = 0; j < 2; j++) {
      c.fillStyle = j ? '#286e45' : '#338049';
      c.fillRect(0, j * 512, 1024, 512);
    }
    let seed = 139;
    const rand = () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < 250000; i++) {
      c.fillStyle = rand() > 0.47 ? '#10301b42' : '#9bd36b31';
      c.fillRect(
        rand() * 1024,
        rand() * 1024,
        rand() * 1.5 + 0.65,
        rand() * 3 + 0.9
      );
    }
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(21, 12);
  map.anisotropy = 8;
  return map;
}
export function football() {
  const ball = new T.Group();
  ball.add(
    new T.Mesh(
      new T.SphereGeometry(0.11, 40, 28),
      new T.MeshStandardMaterial({ color: 0xffffff })
    )
  );
  const geo = new T.IcosahedronGeometry(1);
  const points: T.Vector3[] = [];
  const attribute = geo.getAttribute('position');
  for (let i = 0; i < attribute.count; i++) {
    const p = new V().fromBufferAttribute(attribute, i);
    if (!points.some(q => p.distanceTo(q) < 0.01)) points.push(p);
  }
  geo.dispose();
  // Recessed panel seams and curved inlays, projected onto the sphere.
  const inlay = new T.MeshStandardMaterial({
    color: 0x091933,
    roughness: 0.48,
  });
  const accent = new T.MeshStandardMaterial({ color: 0xc9ff23 });
  const seamVertices: T.Vector3[] = [];
  const at = (a: T.Vector3, b: T.Vector3, w: number) =>
    a.clone().lerp(b, w).normalize().multiplyScalar(0.1104);
  const verts: T.Vector3[] = [],
    stripe: T.Vector3[] = [];
  for (const p of points) {
    const neighbors = points.filter(
      q => p.distanceTo(q) > 0.01 && p.distanceTo(q) < 1.15
    );
    const axis = neighbors[0].clone().cross(p).normalize(),
      ortho = p.clone().cross(axis);
    const az = (v: T.Vector3) => Math.atan2(v.dot(axis), v.dot(ortho));
    neighbors.sort((a, b) => az(a) - az(b));
    const ring = neighbors.map(q => at(p, q, 1 / 3));
    for (let i = 0; i < 5; i++) {
      const a = ring[i],
        b = ring[(i + 1) % 5];
      seamVertices.push(a, at(p, neighbors[i], 2 / 3), a, b);
      const top = p.clone().multiplyScalar(0.1105);
      for (let j = 0; j < 6; j++) {
        const c = at(a, b, j / 6),
          d = at(a, b, (j + 1) / 6);
        for (let k = 0; k < 6; k++) {
          const u = at(top, c, k / 6),
            v = at(top, d, k / 6),
            w = at(top, c, (k + 1) / 6),
            z = at(top, d, (k + 1) / 6);
          const face = k === 4 && i % 2 === 0 ? stripe : verts;
          face.push(u, v, z, u, z, w);
        }
      }
    }
  }
  for (const [faces, mat] of [
    [verts, inlay],
    [stripe, accent],
  ] as const) {
    const shape = new T.BufferGeometry().setFromPoints(faces);
    shape.setAttribute(
      'normal',
      new T.Float32BufferAttribute(
        faces.flatMap(v => v.clone().normalize().toArray()),
        3
      )
    );
    mat.side = T.DoubleSide;
    ball.add(new T.Mesh(shape, mat));
  }
  ball.add(
    new T.LineSegments(
      new T.BufferGeometry().setFromPoints(seamVertices),
      new T.LineBasicMaterial({ color: 0x667487 })
    )
  );
  return ball;
}

export async function createMatch(canvas: HTMLCanvasElement) {
  const backdrop = await new T.TextureLoader().loadAsync(
    '/images/problems/free-kick-stadium.webp'
  );
  backdrop.colorSpace = T.SRGBColorSpace;
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(24, 1, 0.05, 110);
  scene.background = new T.Color(0x030918);
  const light = new T.DirectionalLight(0xfff7ed, 2.15);
  light.position.set(8, 16, -18);
  light.target.position.z = -9;
  light.castShadow = true;
  light.shadow.mapSize.set(2048, 2048);
  Object.assign(light.shadow.camera, {
    left: -13,
    right: 13,
    bottom: -13,
    top: 13,
    near: 1,
    far: 45,
  });
  light.shadow.camera.updateProjectionMatrix();
  light.shadow.bias = -0.00023;
  light.shadow.normalBias = 0.012;
  light.shadow.radius = 2;
  scene.add(light.target);
  const rim = new T.DirectionalLight(0xc6dcff, 1.85);
  rim.position.set(-5, 5, 4);
  scene.add(light, rim, new T.HemisphereLight(0xe3ebff, 0xb8c9b2, 1.48));
  const pitch = new T.Mesh(
    new T.PlaneGeometry(92, 86),
    new T.MeshLambertMaterial({ map: grass(), color: 0xd6e3e6 })
  );
  pitch.rotation.x = -Math.PI / 2;
  pitch.position.z = -10;
  pitch.receiveShadow = true;
  scene.add(pitch);
  backdrop.wrapS = T.RepeatWrapping;
  backdrop.repeat.x = 5;
  const stand = new T.Mesh(
    new T.CylinderGeometry(34, 34, 11.2, 144, 1, true),
    new T.MeshBasicMaterial({ map: backdrop, side: T.BackSide })
  );
  stand.position.set(0, 5.55, -10);
  // Bloom is confined to small additive sprites instead of a full-screen filter.
  const glow = texture(256, c => {
    const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, '#fcffffe0');
    g.addColorStop(0.12, '#d4ecff80');
    g.addColorStop(0.42, '#87c2ff26');
    g.addColorStop(1, '#3774ff00');
    c.fillStyle = g;
    c.fillRect(0, 0, 256, 256);
  });
  const dots = texture(256, c => {
    c.fillStyle = '#ffffff';
    for (let i = 0; i < 18; i++)
      for (let j = 0; j < 3; j++) c.fillRect(4 + i * 14, 10 + j * 82, 11, 68);
  });
  for (let i = -5; i <= 5; i++) {
    const a = (i + 0.5) * 0.39;
    const lamps = new T.Mesh(
      new T.PlaneGeometry(4.6, 0.42),
      new T.MeshBasicMaterial({
        map: dots,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      })
    );
    lamps.position.set(Math.sin(a) * 32, 7.55, -10 - Math.cos(a) * 32);
    lamps.rotation.y = -a;
    scene.add(lamps);
    const halo = new T.Sprite(
      new T.SpriteMaterial({
        map: glow,
        blending: T.AdditiveBlending,
        depthWrite: false,
        opacity: 0.9,
      })
    );
    halo.position.copy(lamps.position);
    halo.scale.set(13, 7, 1);
    scene.add(halo);
  }
  scene.add(stand);
  // Illuminated pitch-side boards. The artwork is baked once and repeated.
  const ads = texture(1024, c => {
    c.fillStyle = '#071929';
    c.fillRect(0, 0, 1024, 1024);
    c.fillStyle = '#152d43';
    c.fillRect(0, 80, 1024, 865);
    c.fillStyle = '#a8ff39';
    c.fillRect(0, 25, 1024, 36);
    c.fillStyle = '#05121e';
    c.fillRect(0, 680, 1024, 344);
    c.scale(1, 9);
    c.fillStyle = '#f2fff6';
    c.font = 'italic 900 60px Arial';
    c.fillText('SN  ACADEMY', 35, 79, 388);
    c.fillStyle = '#bfff51';
    c.font = '900 52px Arial';
    c.fillText('PLAY   THE   MATH', 494, 77, 485);
    c.fillRect(458, 31, 6, 60);
  });
  ads.wrapS = T.RepeatWrapping;
  ads.repeat.x = -17;
  ads.anisotropy = 16;
  ads.minFilter = T.LinearFilter;
  ads.generateMipmaps = false;
  const ring = new T.Mesh(
    new T.CylinderGeometry(29, 29, 0.85, 120, 1, true),
    new T.MeshBasicMaterial({ map: ads, side: T.BackSide })
  );
  ring.position.set(0, 0.42, -6);
  scene.add(ring);
  const white = new T.MeshBasicMaterial({ color: 0xf6fff7 });
  function line(x: number, z: number, w: number, d: number) {
    const stripe = new T.Mesh(new T.PlaneGeometry(w, d), white);
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(x, 0.006, z);
    scene.add(stripe);
  }
  line(0, -20, 52, 0.105);
  line(0, -3.5, 40.3, 0.115);
  line(0, -14.5, 18.3, 0.1);
  for (const sign of [-1, 1]) line(9.15 * sign, -17.25, 0.105, 5.5);
  const arc = new T.Mesh(
    new T.RingGeometry(9.1, 9.21, 90, 1, Math.PI + 0.646, Math.PI - 1.292),
    white
  );
  arc.rotation.x = -Math.PI / 2;
  arc.position.set(0, 0.008, -9);
  scene.add(arc);
  line(0, -9, 0.18, 0.18);
  const post = new T.MeshStandardMaterial({ color: 0xffffff });
  function pole(a: T.Vector3, b: T.Vector3, r = 0.064) {
    const obj = new T.Mesh(
      new T.CylinderGeometry(r, r, a.distanceTo(b), 12),
      post
    );
    obj.position.addVectors(a, b).multiplyScalar(0.5);
    obj.quaternion.setFromUnitVectors(
      new V(0, 1, 0),
      b.clone().sub(a).normalize()
    );
    obj.castShadow = true;
    scene.add(obj);
  }
  const net: T.Vector3[] = [];
  const side = halfGoal + 0.06;
  // The back panel is a connected lattice with fixed edges and a flexible centre.
  const knot = (i: number, k: number) =>
    new V(side * (i / 23 - 1), (bar * k) / 16, -21.55);
  for (let i = 0; i <= 46; i++)
    for (let k = 0; k <= 16; k++) {
      if (k < 16) net.push(knot(i, k), knot(i, k + 1));
      if (i < 46) net.push(knot(i, k), knot(i + 1, k));
    }
  for (const i of [-side, side]) {
    pole(new V(i, 0, -20), new V(i, bar + 0.06, -20));
    pole(new V(i, 0, -21.55), new V(i, bar, -21.55), 0.035);
    pole(new V(i, bar, -20), new V(i, bar, -21.55), 0.033);
    for (let k = 0; k <= 10; k++)
      net.push(new V(i, 0, -20 - k * 0.155), new V(i, bar, -20 - k * 0.155));
  }
  pole(new V(-side, bar + 0.06, -20), new V(side, bar + 0.06, -20));
  for (let i = 0; i <= 46; i++) {
    const x = side * (i / 23 - 1);
    net.push(new V(x, bar, -21.55), new V(x, bar, -20));
  }
  for (let i = 0; i <= 16; i++) {
    const y = (i * bar) / 16;

    for (const x of [-side, side])
      net.push(new V(x, y, -20), new V(x, y, -21.55));
  }
  for (let i = 0; i <= 10; i++)
    net.push(
      new V(-side, bar, -20 - i * 0.155),
      new V(side, bar, -20 - i * 0.155)
    );
  const meshNet = new T.LineSegments(
    new T.BufferGeometry().setFromPoints(net),
    new T.LineBasicMaterial({
      color: 0xf6fbff,
      transparent: true,
      opacity: 0.61,
    })
  );
  scene.add(meshNet);
  const shade = texture(128, c => {
    const g = c.createRadialGradient(64, 64, 4, 64, 64, 64);
    g.addColorStop(0, '#02130cce');
    g.addColorStop(0.46, '#03160770');
    g.addColorStop(1, '#00100000');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  function shadow(width: number, depth: number) {
    const obj = new T.Mesh(
      new T.PlaneGeometry(width, depth),
      new T.MeshBasicMaterial({
        map: shade,
        transparent: true,
        depthWrite: false,
      })
    );
    obj.rotation.x = -Math.PI / 2;
    scene.add(obj);
    return obj;
  }
  function person(p: ReturnType<typeof player>) {
    const contact = shadow(1.17, 0.87),
      cast = shadow(0.91, 3.18);
    cast.rotation.z = 0.58;
    cast.material.opacity = 0.44;
    scene.add(p.root);
    return {
      ...p,
      position(x: number, y: number, z: number) {
        p.root.position.set(x, y, z);
        contact.position.set(x, 0.017, z);
        cast.position.set(x - 0.37, 0.016, z + 0.57);
      },
    };
  }
  const kicker = person(player('striker', 10, 0xcf895f));
  const wall = [0xc88b68, 0x8f4d34, 0xe3aa78, 0xc4774c, 0x743e32].map(
    (skin, i) => person(player('wall', i + 2, skin))
  );
  const keeper = person(player('keeper', 1, 0xbf8159));
  const ball = football(),
    spot = shadow(0.38, 0.28);
  const ballGroup = new T.Group();
  ballGroup.add(ball);
  scene.add(ballGroup);
  const soleShadows = [shadow(0.23, 0.39), shadow(0.23, 0.39)];
  const chips = new T.InstancedMesh(
    new T.TetrahedronGeometry(1),
    new T.MeshLambertMaterial(),
    36
  );
  chips.frustumCulled = false;
  scene.add(chips);
  const blade = new T.Object3D();
  const turf = Array.from({ length: chips.count }, (_, i) => {
    chips.setColorAt(
      i,
      new T.Color([0x42721a, 0x91ba3f, 0x425417, 0x4e371d][i % 4])
    );
    return {
      vx: Math.sin(i * 37) * 1.25,
      vy: 1.1 + (1.65 * ((i * 17) % 37)) / 37,
      vz: -0.35 - ((i * 11) % 23) * 0.14,
      scale: 0.009 + 0.007 * (i % 3),
    };
  });
  function divot(age: number, speed: number) {
    chips.visible = age > 0 && age < 0.47;
    if (!chips.visible) return;
    turf.forEach(({ vx, vy, vz, scale }, i) => {
      const t = Math.max(0, age - 0.003 * (i % 6));
      const y = t * (vy - 4.905 * t);
      blade.position.set(
        0.018 + t * vx,
        Math.max(0, y),
        0.185 + (t * vz * speed) / 70
      );
      blade.rotation.set(17 * t + i, i * 7, t * 24);
      const size = y > 0 ? scale : 0;
      blade.scale.set(size * 0.34, size, size * 0.26);
      blade.updateMatrix();
      chips.setMatrixAt(i, blade.matrix);
    });
    chips.instanceMatrix.needsUpdate = true;
  }
  ball.children[0].castShadow = true;
  const netPoints = meshNet.geometry.getAttribute(
    'position'
  ) as T.BufferAttribute;
  const netBase = netPoints.array.slice();
  netPoints.setUsage(T.DynamicDrawUsage);
  // One batched predictor. During play it becomes a tapered streak of past samples.
  const track = new T.InstancedMesh(
    new T.SphereGeometry(1, 8, 6),
    new T.MeshBasicMaterial({
      color: 0xfaffc6,
      transparent: true,
      opacity: 0.95,
    }),
    51
  );
  track.frustumCulled = false;
  const dot = new T.Matrix4();
  const focus = new T.Mesh(
    new T.RingGeometry(0.19, 0.223, 48),
    new T.MeshBasicMaterial({
      color: 0xd9ff42,
      depthTest: false,
      transparent: true,
    })
  );
  focus.renderOrder = 3;
  scene.add(track, focus);
  const arrow = new T.Mesh(
    new T.ConeGeometry(0.063, 0.092, 4),
    new T.MeshBasicMaterial({ color: 0xd6ff46 })
  );
  arrow.rotation.z = Math.PI;
  scene.add(arrow);
  const view = new V(),
    turn = new V();
  const run = runUp;
  const sound = kickAudio();
  let audible = true;
  let frame = 0,
    elapsed = -1,
    replay = false,
    rendered = 0,
    begin = 0;
  let simulation = simulate(initialShot);
  let netMoved = false;
  function updateNet(t: number) {
    const hit = simulation.netHit;
    const age = hit ? t - hit.t : 0;
    if (age <= 0 && !netMoved) return;
    netMoved = age > 0;
    for (let i = 0; i < netPoints.count; i++) {
      const x = netBase[3 * i],
        y = netBase[3 * i + 1],
        z = netBase[3 * i + 2];
      let sway = 0;
      if (hit && age > 0 && z < -21.5) {
        const dist = Math.hypot(hit.x - x, hit.y - y);
        const phase = Math.max(0, age - 0.032 * dist);
        const edges =
          unit((halfGoal - Math.abs(x)) * 3) *
          unit((bar - y) * 4) *
          unit(y * 4);
        sway =
          edges *
          Math.exp(-0.72 * dist * dist - 6 * phase) *
          1.08 *
          Math.sin(phase * 18);
      }
      netPoints.setZ(i, z - sway);
    }
    netPoints.needsUpdate = true;
  }

  function paint() {
    const {
      shot,
      contact,
      wall: atWall,
      goal,
      keeper: keep,
      frames,
      path,
      outcome,
    } = simulation;
    const preview = elapsed < 0;
    const strike = elapsed - run;
    const t = flightTime(strike);
    const step = preview ? 0 : unit(elapsed / run);
    const after = Math.max(0, t - contact.t);
    const point = sample(frames, t);
    const end = outcome === 'wall' ? atWall : goal;
    const direction = keep.direction;
    const plant = smooth(step);
    const heading = -Math.atan2(path[0].vx, path[0].vd);
    const { origin, left, right } = kicker.kick(strike, simulation.speed);
    const cos = Math.cos(heading),
      sin = Math.sin(heading);
    kicker.position(
      origin.x * cos + origin.z * sin,
      0,
      origin.z * cos - origin.x * sin
    );
    kicker.root.rotation.y = heading;
    soleShadows.forEach((shadow, i) => {
      const [, x, y, z, yaw] = i ? right : left;
      shadow.position.set(x * cos + z * sin, 0.019, z * cos - x * sin);
      shadow.rotation.z = heading + yaw;
      shadow.material.opacity = 0.86 * unit(1 - (y - 0.084) * 4.5);
    });
    divot(strike, simulation.speed);
    arrow.visible = preview;
    arrow.position.set(kicker.root.position.x, 2.035, kicker.root.position.z);
    const closeUp = replay && strike < 0.057;
    keeper.root.visible = !closeUp;
    wall.forEach((p, i) => {
      p.root.visible = !closeUp;
      if (closeUp) return;
      const j = (t - atWall.t + (i - 2) * 0.008) / 0.28;
      const jump =
        Math.max(0, 1 - j * j) -
        0.071 * Math.exp(-(((Math.abs(j) - 1.17) * 5) ** 2));
      const dodge =
        smooth((t - atWall.t) / 0.4) * (outcome === 'wall' ? 0.18 : 0.07);
      p.position(
        wallCenter(shot.aim) + (i - 2) * 0.518,
        0,
        -wallX + (i % 2) * 0.04 - dodge
      );
      p.root.rotation.y = Math.PI + shot.aim * 0.12 + dodge * (i % 2 ? 1 : -1);
      p.pose(jump, 0);
    });
    const canDive = outcome !== 'wall' && goal.y < 3.5;
    const dive = canDive ? smooth((t - goal.t + 0.53) / 0.5) : 0;
    const landing = canDive ? smooth((t - goal.t + 0.02) / 0.5) : 0;
    const targetY = keep.y;
    const tilt =
      dive * (0.38 + 1.09 * unit(keep.stretch / 2.22)) * (1 - landing) +
      landing * 1.5;
    const reach = (keep.stretch - 1.13 * Math.sin(tilt)) * dive;
    const hip =
      0.86 * (1 - dive) +
      dive *
        (Math.max(0.29, targetY - 1.1 * Math.cos(tilt)) * (1 - landing) +
          0.28 * landing) +
      0.21 * Math.sin(Math.PI * dive);
    keeper.position(
      keep.start + direction * (reach + 0.18 * landing),
      0,
      -19.65
    );
    keeper.root.rotation.set(0, Math.PI, -direction * tilt, 'ZXY');
    keeper.root.position.x -= direction * 0.85 * Math.sin(tilt);
    keeper.root.position.y = hip - 0.85 * Math.cos(tilt);
    keeper.pose(0, dive);
    updateNet(t);
    const squeeze = Math.sin(Math.PI * unit(strike / contactTime)) * 0.145;
    ballGroup.position.set(
      point.x,
      Math.max(radius, point.y) + squeeze * 0.034,
      -point.d
    );
    ballGroup.scale.set(1 + squeeze * 0.46, 1 + squeeze * 0.36, 1 - squeeze);
    const spin = shot.classic ? 0 : shot.spin;
    turn.set(1.8, -spin, -0.1 * shot.aim).normalize();
    ball.quaternion.setFromAxisAngle(
      turn,
      Math.max(0, t) * Math.hypot(1.8, spin) * 2 * Math.PI
    );
    spot.position.set(point.x, 0.024, -point.d);
    spot.material.opacity = 1 / (1 + 0.64 * point.y);
    track.visible = preview || (t > 0.11 && after === 0);
    if (track.visible) {
      track.count = preview ? 51 : 14;
      for (let i = 0; i < track.count; i++) {
        const f = (i + 1) / track.count;
        const pos = sample(
          preview ? path : frames,
          preview ? f * goal.t : Math.max(0, t - (1 - f) * 0.138)
        );
        const s = preview ? 0.012 + 0.022 * f : 0.008 + 0.038 * f * f;
        dot
          .makeScale(s, s, s)
          .setPosition(pos.x, Math.max(radius, pos.y), -pos.d);
        track.setMatrixAt(i, dot);
      }
      track.instanceMatrix.needsUpdate = true;
    }
    focus.visible = preview;
    focus.material.color.setHex(simulation.inside ? 0xdfff48 : 0xff805a);
    focus.position.set(goal.x, Math.max(radius, goal.y), -19.86);

    const side = Math.sign(end.x) || 1;
    const follow = smooth(unit(t / Math.max(0.6, contact.t)));
    const settle = smooth(after / 0.91);
    const width = unit((camera.aspect - 1.06) / 0.7);
    const baseFov = 29 - 5 * width;
    const endY = Math.min(4.25, Math.max(0.6, end.y));
    if (closeUp) {
      // Pitch-level insert: track the last step, then hold the boot and ball in frame.
      const detail = smooth((strike + 0.45) / 0.4);
      const drift = unit((strike + 0.12) / 0.2);
      camera.position.set(
        3.15 - 1.24 * detail,
        1.05 - 0.76 * detail,
        2.28 - 2.63 * detail - 0.32 * drift
      );
      view.set(
        origin.x * (1 - detail),
        0.87 - 0.54 * detail + point.y * 0.32 * smooth(t / 0.05),
        origin.z * (1 - detail) +
          0.28 * detail -
          0.42 * drift -
          point.d * 0.61 * smooth(t / 0.042)
      );
      camera.fov = 31 - 7 * detail + (1 - width) * 7;
    } else if (replay) {
      // Offset broadcast view, holding the last point of contact through the rebound.
      camera.position.set(
        4.65 + 2.2 * follow,
        1.13 + 1.35 * follow,
        6.4 - 17.2 * follow
      );
      view.set(
        point.x * 0.86 + end.x * 0.14,
        Math.max(0.95, point.y * 0.78 + 0.27),
        -Math.max(0.65, point.d)
      );
      camera.fov = baseFov + 5 - 6 * follow;
    } else {
      const push = outcome === 'wall' ? 5.75 : 14.35;
      camera.position.set(
        -0.48 +
          1.99 * plant * (1 - follow) +
          side * follow * 0.32 +
          end.x * 0.19 * follow,
        1.56 - 0.26 * plant + follow * 1.83 - 0.28 * settle,
        7.92 - 1.52 * plant * (1 - follow) - push * follow - 0.82 * settle
      );
      const aimY = 0.91 + 0.037 * plant;
      view.set(
        (-0.48 + 0.45 * plant) * (1 - follow) +
          follow * clampX(end.x * 0.74) +
          0.18 * settle * (point.x - end.x),
        aimY * (1 - follow) +
          follow * (1.03 + endY * 0.39) +
          Math.sin(Math.PI * follow) * Math.max(0, point.y - 2) * 0.8 -
          0.36 * settle,
        -1 - (Math.min(20, end.d) - 1) * follow
      );
      camera.fov =
        baseFov +
        3.8 * Math.sin(Math.PI * follow) -
        follow * (1.75 + settle * 1.2);
    }
    if (strike > 0 && strike < 0.19 && !replay) {
      const impulse = (Math.exp(-strike * 23) * simulation.speed) / 70;
      camera.position.y += 0.032 * impulse * Math.sin(87 * strike);
      camera.fov += 1.55 * impulse * Math.sin(43 * strike);
    }
    camera.lookAt(view);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    rendered++;
  }
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const aspect = Math.abs(w / h - 16 / 9) < 0.01 ? 16 / 9 : w / h;
    const pixels =
      aspect > 1.45
        ? 1920
        : Math.min(1440, Math.ceil(w * Math.max(1.5, devicePixelRatio)));
    const height = Math.min(1280, Math.round(pixels / aspect));
    const width = Math.round(height * aspect);
    if (canvas.width !== width || canvas.height !== height)
      renderer.setSize(width, height, false);
    camera.aspect = aspect;
    paint();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  return {
    target(clientX: number, clientY: number) {
      const bounds = canvas.getBoundingClientRect();
      const pointer = new T.Vector2(
        (2 * (clientX - bounds.left)) / bounds.width - 1,
        1 - (2 * (clientY - bounds.top)) / bounds.height
      );
      const ray = new T.Raycaster();
      ray.setFromCamera(pointer, camera);
      const hit = ray.ray.intersectPlane(
        new T.Plane(new V(0, 0, 1), goalX),
        new V()
      );
      if (!hit || Math.abs(hit.x) > 4.6 || hit.y < -0.7 || hit.y > 4.2)
        return null;
      return aimAt(simulation.shot, hit.x, hit.y);
    },
    preview(next: Simulation) {
      cancelAnimationFrame(frame);
      simulation = next;
      elapsed = -1;
      replay = false;
      paint();
    },
    setSound(enabled: boolean) {
      audible = enabled;
      if (enabled) sound.prepare();
      else sound.mute();
    },
    shoot(next: Simulation, done: (fps: number) => void, slow = false) {
      cancelAnimationFrame(frame);
      simulation = next;
      replay = slow;
      if (audible) sound.prepare();
      let struck = false;
      const rate = slow ? 0.48 : 1;
      const length = run + contactTime / 2 + simulation.duration;
      begin = 0;
      rendered = 0;
      const tick = (now: number) => {
        if (!begin) begin = now;
        const time = (now - begin) * 0.001 * rate;
        elapsed = Math.min(length, slow ? replayClock(time) : time);
        if (!struck && elapsed >= run) {
          struck = true;
          if (audible && elapsed < run + 0.1)
            sound.play(simulation.speed, slow);
        }
        paint();
        if (elapsed < length) frame = requestAnimationFrame(tick);
        else
          done(Math.round(((rendered - 1) * 1000) / Math.max(1, now - begin)));
      };
      frame = requestAnimationFrame(tick);
    },
    dispose() {
      sound.dispose();
      observer.disconnect();
      cancelAnimationFrame(frame);
      const mats = new Set<T.Material>();
      scene.traverse(o => {
        if (
          o instanceof T.Mesh ||
          o instanceof T.Line ||
          o instanceof T.Sprite
        ) {
          if (o instanceof T.SkinnedMesh) o.skeleton.dispose();
          o.geometry.dispose();
          mats.add(o.material);
        }
      });
      mats.forEach(m => {
        if ('map' in m && m.map instanceof T.Texture) m.map.dispose();
        m.dispose();
      });
      light.shadow.dispose();
      chips.dispose();
      track.dispose();
      renderer.dispose();
    },
  };
}
