import * as T from 'three';
import { au, moonSpan, planets, sunDiameter } from './scaleStops';

const tau = 2 * Math.PI;

// A circular orbit viewed at an angle. The planet and its path share one plane.
function orbit() {
  const ring = new T.LineLoop(
    new T.BufferGeometry().setFromPoints(
      Array.from(
        { length: 256 },
        (_, i) =>
          new T.Vector3(Math.cos((tau * i) / 256), Math.sin((tau * i) / 256), 0)
      )
    ),
    new T.LineBasicMaterial({
      color: 0x8eb5e4,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    })
  );
  return ring;
}

function sun() {
  const group = new T.Group();
  const globe = new T.Mesh(
    new T.SphereGeometry(1, 72, 48),
    new T.ShaderMaterial({
      vertexShader: `
      varying vec3 sphere;
      varying vec3 facing;
      void main(){
        sphere=position;
        facing=normalize(normalMatrix*normal);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `
      varying vec3 sphere;
      varying vec3 facing;
      float hash(vec3 p){
        p=fract(p*.1031);
        p+=dot(p,p.yzx+33.33);
        return fract((p.x+p.y)*p.z);
      }
      float noise(vec3 p){
        vec3 i=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        vec2 v=vec2(0.,1.);
        return mix(mix(mix(hash(i),hash(i+v.yxx),f.x),
                       mix(hash(i+v.xyx),hash(i+v.yyx),f.x),f.y),
                   mix(mix(hash(i+v.xxy),hash(i+v.yxy),f.x),
                       mix(hash(i+v.xyy),hash(i+v.yyy),f.x),f.y),f.z);
      }
      void main(){
        float n=.36*noise(sphere*9.)+.38*noise(sphere*35.)+.26*noise(sphere*103.);
        float heat=clamp(1.8*n+.32*facing.z-.58,0.,1.);
        gl_FragColor=vec4(mix(vec3(1.,.22,.014),vec3(1.,1.,.65),heat),1.);
      }`,
    })
  );
  const halo = new T.Mesh(
    new T.PlaneGeometry(6, 6),
    new T.ShaderMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 v;void main(){
      float r=length(v-.5)*6.;
      float a=exp(-4.*max(0.,r-1.))+.16*(1.-smoothstep(1.,3.,r));
      gl_FragColor=vec4(1.,.39,.05,a);
    }`,
    })
  );
  group.add(halo, globe);
  return { group, globe };
}

// Banded gas giants. Distances and body sizes are controlled separately.
function planet(index: number, earthMap: T.Texture) {
  const { color } = planets[index];
  const material = new T.MeshStandardMaterial({ color, roughness: 0.82 });
  if (index === 2) {
    material.map = earthMap;
    material.color.setHex(0xffffff);
  }
  if (index === 4 || index === 5) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    for (let y = 0; y < 128; y++) {
      const band =
        Math.sin(y * 0.48) +
        0.34 * Math.sin(y * 1.53) +
        0.12 * Math.cos(y * 5.1);
      ctx.fillStyle =
        index === 4
          ? band > 0.58
            ? '#a95c43'
            : band < -0.46
              ? '#fff1d5'
              : '#e0ae81'
          : band > 0.46
            ? '#caa26b'
            : '#ffe1ac';
      ctx.fillRect(0, y, 256, 1);
    }
    material.map = new T.CanvasTexture(canvas);
    material.map.colorSpace = T.SRGBColorSpace;
    material.color.setHex(0xffffff);
  }
  const body = new T.Mesh(new T.SphereGeometry(1, 36, 24), material);
  if (index === 5) {
    for (const [inner, outer] of [
      [1.26, 1.79],
      [1.87, 2.17],
    ]) {
      const rings = new T.Mesh(
        new T.RingGeometry(inner, outer, 72),
        new T.MeshBasicMaterial({
          color: 0xfbd697,
          side: T.DoubleSide,
          transparent: true,
          opacity: 0.82,
        })
      );
      rings.rotation.set(1.22, -0.28, 0);
      body.add(rings);
    }
  }
  return body;
}

export type SolarView = {
  actual: boolean;
  selected: number;
  pin: HTMLSpanElement | null;
};

export function solarScene(map: T.Texture, earthModel: T.Group) {
  const root = new T.Group();
  const lunar = new T.Group(),
    system = new T.Group();
  root.add(lunar, system);
  const earth = earthModel.clone();
  const moon = new T.Mesh(
    new T.IcosahedronGeometry(1, 4),
    new T.MeshStandardMaterial({ color: 0xd7dde3, flatShading: true })
  );
  const lunarPath = orbit();
  lunar.add(earth, moon, lunarPath);
  const star = sun();
  const plane = new T.Group();
  system.add(star.group, plane);
  const orbits = planets.map((data, i) => {
    const path = orbit(),
      body = planet(i, map);
    plane.add(path, body);
    return { path, body, data };
  });
  const point = new T.Vector3();
  const earthM = planets[2].km * 1000;
  const viewAngle = (tilt: number) =>
    T.MathUtils.clamp(0.96 + tilt, -1.38, 1.38);
  function draw(
    span: number,
    w: number,
    h: number,
    rulerWidth: number,
    time: number,
    angle: number,
    tilt: number,
    view: SolarView
  ) {
    const { actual, selected, pin } = view;
    const arriving = T.MathUtils.smoothstep(
      Math.log(span),
      Math.log(earthM),
      Math.log(moonSpan)
    );
    const transition = T.MathUtils.smoothstep(span, moonSpan, sunDiameter);
    const departed = T.MathUtils.smoothstep(span, sunDiameter, sunDiameter * 2);
    // Leave room for the lunar orbit alongside the Sun at their shared stop.
    const paired = transition * (1 - departed);
    const startSize = Math.min(w * 0.49, h * 0.69);
    const d = T.MathUtils.lerp(
      T.MathUtils.lerp(startSize, rulerWidth, arriving),
      Math.min(rulerWidth, w * 0.49),
      paired
    );
    const field = Math.min(w * 0.435, h * 0.7);
    lunar.visible = departed < 1;
    system.visible = transition > 0;
    if (lunar.visible) {
      lunar.position.x =
        (0.18 * (1 - arriving) - 0.26 * transition - departed * 0.6) * w;
      // The diagram unfolds the orbit around the shrinking Earth. In
      // true scale the Moon enters the frame only when it fits.
      const r =
        (d / 2) * (actual || span >= moonSpan ? moonSpan / span : arriving);
      const a = time * 0.32 + angle;
      lunarPath.rotation.x = tilt + 0.44;
      lunarPath.scale.setScalar(r);
      moon.position.set(
        r * Math.cos(a),
        r * Math.sin(a) * Math.cos(tilt + 0.44),
        r * Math.sin(a) * Math.sin(tilt + 0.44)
      );
      moon.scale.setScalar(
        actual ? (d * 3475e3) / span / 2 : d * 0.023 * arriving
      );
      earth.rotation.set(tilt, angle + time * 0.086, 0);
      earth.scale.setScalar(
        Math.max(actual ? 0 : d * 0.155, (d * earthM) / span)
      );
    }
    if (!system.visible) return d;
    system.position.x =
      (1 - transition) * w * (actual ? 1 : 0.43) + 0.18 * w * paired;
    const zoom = T.MathUtils.smoothstep(
      Math.log10(span),
      Math.log10(sunDiameter),
      Math.log10(2 * au)
    );
    const radius = actual ? d / 2 : T.MathUtils.lerp(d / 2, field, zoom);
    const starSize = Math.max(
      actual ? 0 : radius * 0.093,
      (d * sunDiameter) / span / 2
    );
    star.group.scale.setScalar(
      actual || span >= sunDiameter
        ? starSize
        : (Math.min(rulerWidth, w * 0.49) * transition) / 2
    );
    star.globe.rotation.y = time * 0.1 + angle;
    star.globe.rotation.x = tilt;
    plane.rotation.set(viewAngle(tilt), 0, angle, 'XYZ');
    // In the diagram, map each orbit to a readable radius and smoothly zoom
    // through the same anchor distances as the true-scale view.
    const chart = (distance: number) =>
      0.21 +
      (0.79 * Math.log(distance / planets[0].au)) /
        Math.log(planets[7].au / planets[0].au);
    const extent = span / (2 * au);
    const framing = extent < 0.387 ? (0.21 * extent) / 0.387 : chart(extent);
    orbits.forEach(({ path, body, data }, i) => {
      const r = radius * (actual ? data.au / extent : chart(data.au) / framing);
      const chosen = i === selected;
      path.visible = body.visible = r < Math.max(w, h) * 4;
      path.scale.setScalar(r);
      path.material.color.setHex(chosen ? 0x63ffdc : 0x98bfe8);
      path.material.opacity = chosen ? 0.98 : 0.42;
      const a =
        [0.7, 3.7, 2.35, 5.23, 0.25, 3.43, 1.23, 5.55][i] +
        (time * 0.18) / data.years;
      body.position.set(r * Math.cos(a), r * Math.sin(a), 0);
      const size = actual
        ? (data.km * 500 * d) / span
        : Math.max(
            3,
            field * [0.022, 0.032, 0.035, 0.027, 0.063, 0.05, 0.043, 0.04][i]
          );
      body.scale.setScalar(size);
      body.rotation.set(-plane.rotation.x, time * 0.2, i === 5 ? 0.43 : 0);
      if (chosen && pin) {
        point.copy(body.position).applyEuler(plane.rotation);
        const x = w / 2 + point.x + system.position.x,
          y = h / 2 - point.y;
        pin.hidden = !body.visible || x < 0 || x > w || y < 0 || y > h;
        pin.style.left = Math.max(29, Math.min(w - 29, x)) + 'px';
        pin.style.top = (y < h / 2 ? y + size + 15 : y - size - 15) + 'px';
      }
    });
    return d;
  }
  return { root, draw };
}
