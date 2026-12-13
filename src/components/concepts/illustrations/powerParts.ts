import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export type Point = [number, number, number];
export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
export function solid(
  parent: T.Object3D,
  geo: T.BufferGeometry,
  color: number,
  p: Point,
  metalness = 0.24
) {
  const m = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ color, metalness, roughness: 0.36 })
  );
  m.position.set(...p);
  parent.add(m);
  return m;
}
export function box(
  parent: T.Object3D,
  c: number,
  p: Point,
  size: Point,
  r = 0.04
) {
  return solid(parent, new RoundedBoxGeometry(...size, 2, r), c, p);
}
export function axle(
  parent: T.Object3D,
  x: number,
  r: number,
  length: number,
  color: number
) {
  const m = solid(
    parent,
    new T.CylinderGeometry(r, r, length, 40),
    color,
    [x, 0, 0],
    0.54
  );
  m.rotation.z = Math.PI / 2;
  return m;
}
export function wire(
  parent: T.Object3D,
  c: number,
  pts: Point[],
  radius = 0.035
) {
  const curve = new T.CurvePath<T.Vector3>();
  for (let i = 1; i < pts.length; i++)
    curve.add(
      new T.LineCurve3(new T.Vector3(...pts[i - 1]), new T.Vector3(...pts[i]))
    );
  const mesh = solid(
    parent,
    new T.TubeGeometry(curve, 80, radius, 8),
    c,
    [0, 0, 0],
    0.45
  );
  return { curve, material: mesh.material };
}
export function bead(parent: T.Object3D, color: number, r: number) {
  const ball = new T.Mesh(
    new T.SphereGeometry(r, 10, 8),
    new T.MeshBasicMaterial({ color })
  );
  parent.add(ball);
  return ball;
}
