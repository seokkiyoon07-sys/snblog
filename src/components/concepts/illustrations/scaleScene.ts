import * as T from 'three';
import { scaleModels } from './scaleModels';
import { landmarks, nanoStops, pairLayout, stops } from './scaleStops';
import { solarScene, type SolarView } from './solarScene';

export async function createScaleScene(canvas: HTMLCanvasElement) {
  const texture = await new T.TextureLoader().loadAsync(
    '/images/problems/blue-marble.webp'
  );
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 100);
  camera.position.z = 50;
  const sun = new T.DirectionalLight(0xfff8ee, 3.05);
  sun.position.set(-4, 5, 3.7);
  const rim = new T.DirectionalLight(0x69cfff, 2.3);
  rim.position.set(2, 2, -3);
  scene.add(sun, rim, new T.HemisphereLight(0xdeeeff, 0x769cce, 1.28));
  const models = scaleModels(texture);
  scene.add(...models);
  const nanoLine = new T.Mesh(
    new T.BoxGeometry(1, 0.045, 0.045),
    new T.MeshBasicMaterial({ color: 0xffbc76 })
  );
  scene.add(nanoLine);
  const earth = landmarks[2];
  const solar = solarScene(texture, models[stops.indexOf(earth)]);
  scene.add(solar.root);
  const stars = [];
  for (let i = 0; i < 660; i++) {
    stars.push(Math.random() * 2 - 1, Math.random() * 2 - 1, -24);
  }
  const dust = new T.Points(
    new T.BufferGeometry().setAttribute(
      'position',
      new T.Float32BufferAttribute(stars, 3)
    ),
    new T.PointsMaterial({
      color: 0xabe6ff,
      transparent: true,
      opacity: 0.46,
      size: 1.24,
      sizeAttenuation: false,
    })
  );
  scene.add(dust);
  let width = 0,
    height = 0,
    rulerWidth = 0;
  // Use screen pixels for x/y and a bounded depth range. Log differences
  // give exact ratios without passing astronomical coordinates to the GPU.
  function draw(
    log: number | null,
    angle: number,
    tilt: number,
    elapsed: number,
    view: SolarView
  ) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    if (width !== w || height !== h) {
      width = w;
      height = h;
      renderer.setSize(w, h, false);
      camera.left = -w / 2;
      camera.right = w / 2;
      camera.top = h / 2;
      camera.bottom = -h / 2;
      camera.far = 100 + Math.max(width, height) * 40;
      camera.position.z = camera.far / 2;
      camera.updateProjectionMatrix();
      dust.scale.set(w * 0.64, h * 0.7, 1);
      dust.position.z = -camera.far * 0.4;
      rulerWidth = Math.min(h * 0.78, w * 0.78);
    }
    dust.rotation.z = elapsed * 0.003;
    const d = log === null ? Math.min(w * 0.262, h * 0.87) : rulerWidth;
    solar.root.visible = log !== null && log > earth.log;
    if (solar.root.visible && log !== null) {
      models.forEach(m => {
        m.visible = false;
      });
      nanoLine.visible = false;
      const field = solar.draw(10 ** log, w, h, d, elapsed, angle, tilt, view);
      canvas.parentElement?.style.setProperty('--ruler-width', field + 'px');
      renderer.render(scene, camera);
      return;
    }
    const schematic = log !== null && log <= nanoStops[1].log;
    const layout = log !== null && !schematic ? pairLayout(log, w, h) : [];
    // The transistor illustrates a process, not a three-nanometre object.
    // Carry the 3 nm measuring line into the gold particle comparison.
    const marker = layout.find(item => item.index === 1);
    nanoLine.visible = !!marker;
    if (marker) {
      nanoLine.scale.setScalar(marker.size);
      nanoLine.position.set(marker.x, marker.y - marker.size / 2 + 2, 0);
    }
    models.forEach((model, i) => {
      const stop = stops[i];
      const index = landmarks.indexOf(stop);
      const slot = layout.find(entry => entry.index === i);
      model.visible =
        log === null
          ? index !== -1
          : schematic
            ? i === 0
            : !stop.nano && !!slot && slot.size > 0;
      if (!model.visible) return;
      if (slot) {
        model.position.set(slot.x, slot.y, 0);
        model.scale.setScalar(slot.size);
      } else {
        model.position.set(schematic ? 0 : ((index - 1) * w) / 3, 0, 0);
        model.scale.setScalar(schematic ? d * 0.92 : d);
      }
      const drift = stop.nano
        ? 0.4 * Math.sin(elapsed * 0.85)
        : elapsed * (stop.spin ?? 0.18);
      if (stop.measure === '파장') {
        model.rotation.set(tilt + elapsed * 0.5, 0, 0);
      } else model.rotation.set(tilt, angle + drift, 0, 'XYZ');
    });
    renderer.render(scene, camera);
  }
  return {
    draw,
    dispose() {
      scene.traverse(o => {
        if (o instanceof T.SkinnedMesh) o.skeleton.dispose();
        if (o instanceof T.InstancedMesh) o.dispose();
        if (
          o instanceof T.Mesh ||
          o instanceof T.Points ||
          o instanceof T.Line
        ) {
          o.geometry.dispose();
          for (const mat of [o.material].flat()) {
            mat.map?.dispose();
            mat.dispose();
          }
        }
      });
      renderer.dispose();
    },
  };
}
