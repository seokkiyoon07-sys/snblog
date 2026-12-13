import * as T from 'three';

export type GpsState = {
  count: number;
  latitude: number;
  longitude: number;
  close: boolean;
  north: boolean;
};
const V = T.Vector3;
const rad = Math.PI / 180;
const target = new V(0, 0, 1);
const axes = [
  new V(-0.67, 0.255, 0.695),
  new V(0.67, 0.255, 0.695),
  new V(0, 0.655, 0.755),
].map(p => p.normalize());
const other = target
  .clone()
  .reflect(new V().crossVectors(axes[0], axes[1]).normalize());
const colors = [0x40f6ff, 0xffbe4e, 0xd796ff];

// Each point on the distance circle has the same dot product with the satellite axis.
function circle(axis: T.Vector3) {
  const center = axis.clone().multiplyScalar(axis.z);
  const u = target.clone().sub(center),
    v = new V().crossVectors(axis, u);
  return Array.from({ length: 241 }, (_, i) => {
    const a = (i * Math.PI) / 120;
    return center
      .clone()
      .addScaledVector(u, Math.cos(a))
      .addScaledVector(v, Math.sin(a))
      .multiplyScalar(1.003);
  });
}
function satellite(index: number) {
  const group = new T.Group();
  const metal = new T.MeshStandardMaterial({
    color: 0xe8efff,
    metalness: 0.35,
    roughness: 0.38,
  });
  const foil = new T.MeshStandardMaterial({
    color: 0xffb439,
    metalness: 0.28,
    roughness: 0.46,
  });
  const glass = new T.MeshStandardMaterial({
    color: 0x1645a1,
    emissive: 0x0a205d,
  });
  const rail = new T.MeshBasicMaterial({ color: 0x84bdff });
  function part(geo: T.BufferGeometry, mat: T.Material, x = 0, y = 0, z = 0) {
    const obj = new T.Mesh(geo, mat);
    obj.position.set(x, y, z);
    group.add(obj);
    return obj;
  }
  function box(
    w: number,
    h: number,
    d: number,
    m: T.Material,
    x = 0,
    y = 0,
    z = 0
  ) {
    return part(new T.BoxGeometry(w, h, d), m, x, y, z);
  }
  box(0.145, 0.17, 0.148, foil);
  box(0.16, 0.028, 0.16, metal, 0, 0.079);
  box(0.16, 0.025, 0.16, metal, 0, -0.079);
  box(0.36, 0.023, 0.023, metal);
  for (const side of [-1, 1]) {
    const x = side * 0.238;
    box(0.239, 0.133, 0.015, metal, x);
    box(0.227, 0.12, 0.015, glass, x, 0, 0.005);
    for (let k = -3; k <= 3; k++)
      box(0.002, 0.12, 0.003, rail, x + k * 0.029, 0, 0.013);
    for (let k = -1; k <= 1; k++)
      box(0.227, 0.002, 0.003, rail, x, k * 0.03, 0.013);
    box(0.01, 0.128, 0.019, metal, x);
    box(0.01, 0.165, 0.01, metal, 0.057 * side, 0, 0.075);
  }
  part(new T.CylinderGeometry(0.024, 0.039, 0.08, 16), metal, 0, -0.103);
  const dish = part(
    new T.SphereGeometry(0.114, 28, 12, 0, Math.PI * 2, 0, 0.94),
    new T.MeshStandardMaterial({ color: 0xf0f6ff, side: T.DoubleSide }),
    0,
    -0.231
  );
  dish.rotation.x = -0.35;
  part(new T.CylinderGeometry(0.005, 0.006, 0.084), metal, 0, -0.16, -0.024);
  part(
    new T.SphereGeometry(0.016, 12, 10),
    new T.MeshBasicMaterial({ color: colors[index] }),
    0,
    -0.203,
    -0.024
  );
  part(new T.CylinderGeometry(0.005, 0.004, 0.092), metal, 0.045, 0.135);
  part(new T.SphereGeometry(0.012), foil, 0.045, 0.183);
  group.rotation.set(-0.43, 0.32, [0.43, -0.43, 0.12][index], 'ZXY');
  group.position.copy(axes[index]).multiplyScalar(1.74);
  if (index === 2) group.scale.setScalar(0.76);
  return group;
}

export async function createGlobe(
  canvas: HTMLCanvasElement,
  labels: HTMLElement[]
) {
  const [texture, region] = await Promise.all(
    ['blue-marble', 'korea'].map(file =>
      new T.TextureLoader().loadAsync('/images/problems/' + file + '.webp')
    )
  );
  texture.colorSpace = region.colorSpace = T.SRGBColorSpace;
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 15);
  const globe = new T.Mesh(
    new T.SphereGeometry(1, 192, 128),
    new T.MeshPhongMaterial({ map: texture, shininess: 7, specular: 0x070c12 })
  );
  // NASA D1 tile crop covers 114–141° E, 24–51° N.
  const detail = new T.Mesh(
    new T.SphereGeometry(
      1.0004,
      96,
      96,
      294 * rad,
      27 * rad,
      39 * rad,
      27 * rad
    ),
    new T.MeshPhongMaterial({ map: region, shininess: 7, specular: 0x070c12 })
  );
  globe.add(detail);
  scene.add(globe, new T.AmbientLight(0xb0d6ff, 0.88));
  const sun = new T.DirectionalLight(0xfff7ec, 2.9);
  sun.position.set(-3, 4, 4);
  const edge = new T.DirectionalLight(0x84baff, 1.6);
  edge.position.set(5, 1, -2);
  scene.add(sun, edge);
  for (const outside of [false, true]) {
    scene.add(
      new T.Mesh(
        new T.SphereGeometry(outside ? 1.055 : 1.001, 192, 128),
        new T.ShaderMaterial({
          side: outside ? T.BackSide : T.FrontSide,
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
          vertexShader:
            'varying float nz; void main(){nz=abs((normalMatrix*normal).z); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader:
            'varying float nz; void main(){gl_FragColor=vec4(.22,.64,1.,' +
            (outside ? '0.62*pow(min(1.,nz*3.1),5.)' : '0.82*pow(1.-nz,2.5)') +
            ');}',
        })
      )
    );
  }
  const signals = axes.map((axis, i) => {
    const layer = new T.Group(),
      sat = satellite(i);
    layer.add(sat);
    scene.add(layer);
    const ring = new T.CatmullRomCurve3(circle(axis));
    const color = colors[i];
    const material = new T.MeshBasicMaterial({ color });
    const path = new T.Mesh(new T.TubeGeometry(ring, 240, 0.004, 6), material);
    layer.add(path);
    const local = new T.Mesh(
      new T.TubeGeometry(ring, 240, 0.0003, 6),
      material
    );
    layer.add(local);
    const halo = new T.Mesh(
      new T.TubeGeometry(ring, 240, 0.012, 6),
      new T.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
      })
    );
    layer.add(halo);
    const ray = new T.Line(
      new T.BufferGeometry().setFromPoints([sat.position, target]),
      new T.LineDashedMaterial({
        color,
        dashSize: 0.027,
        gapSize: 0.018,
        transparent: true,
        opacity: 0.85,
      })
    );
    ray.computeLineDistances();
    layer.add(ray);
    const pulse = new T.Mesh(new T.SphereGeometry(0.014, 12, 10), material);
    layer.add(pulse);
    return { layer, sat, pulse, path, halo, ray, local };
  });
  let frame = 0,
    zoom = 0;
  let state: GpsState | undefined;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  function project(label: HTMLElement, position: T.Vector3) {
    const point = position.clone().project(camera);
    label.style.left = (point.x + 1) * 50 + '%';
    label.style.top = (1 - point.y) * 50 + '%';
  }
  function layout() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const extent = Math.max(2.01, (3.24 * h) / w);
    const half = (extent / 2) * Math.pow(0.211 / extent, zoom);
    camera.top = half;
    camera.bottom = -half;
    camera.right = (half * w) / h;
    camera.left = -camera.right;
    const dx =
      (127.5 - (state?.longitude ?? 127.5)) * rad * Math.cos(37.1 * rad);
    const dy = (37.1 - (state?.latitude ?? 37.1)) * rad;
    camera.position.set(
      dx * zoom,
      (0.37 + Math.max(0, extent - 2.01) * 0.21) * (1 - zoom) + dy * zoom,
      6
    );
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const scale = Math.max(0.08, half) * Math.max(1, 410 / w);
    signals.forEach(({ sat, path, halo, pulse, ray, local }, i) => {
      path.visible = halo.visible = ray.visible = pulse.visible = zoom < 0.64;
      local.visible = zoom >= 0.64;
      sat.visible = zoom < 0.45;
      pulse.scale.setScalar(scale);
      project(labels[i], sat.position);
    });
    project(labels[3], target);
    project(labels[4], other);
  }
  const observer = new ResizeObserver(() => {
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    layout();
    renderer.render(scene, camera);
  });
  observer.observe(canvas);
  let active = true;
  function draw(t: number) {
    if (!state || !active) return;
    const goal = state.close ? 1 : 0;
    if (zoom !== goal) {
      zoom =
        reduce.matches || Math.abs(goal - zoom) < 0.003
          ? goal
          : zoom + (goal - zoom) * 0.12;
      layout();
    }
    const receiver = state.north ? other : target;
    signals.forEach(({ sat, pulse }, i) =>
      pulse.position.lerpVectors(
        sat.position,
        receiver,
        (t / 1950 + i * 0.32) % 1
      )
    );
    renderer.render(scene, camera);
    if (!reduce.matches && zoom !== 1) frame = requestAnimationFrame(draw);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    draw(performance.now());
  }
  const visibility = new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting;
    refresh();
  });
  visibility.observe(canvas);
  reduce.addEventListener('change', refresh);
  return {
    update(next: GpsState) {
      state = next;
      globe.quaternion
        .setFromAxisAngle(new V(1, 0, 0), next.latitude * rad)
        .multiply(
          new T.Quaternion().setFromAxisAngle(
            new V(0, 1, 0),
            -Math.PI / 2 - next.longitude * rad
          )
        );
      const destination = next.north ? other : target;
      signals.forEach(({ layer, ray }, i) => {
        layer.visible = i < next.count;
        const vertices = ray.geometry.getAttribute('position');
        vertices.setXYZ(1, destination.x, destination.y, destination.z);
        vertices.needsUpdate = true;
        ray.geometry.computeBoundingSphere();
      });
      layout();
      refresh();
    },
    dispose() {
      observer.disconnect();
      visibility.disconnect();
      cancelAnimationFrame(frame);
      reduce.removeEventListener('change', refresh);
      scene.traverse(o => {
        if (o instanceof T.Mesh || o instanceof T.Line) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
      region.dispose();
      texture.dispose();
      renderer.dispose();
    },
  };
}
